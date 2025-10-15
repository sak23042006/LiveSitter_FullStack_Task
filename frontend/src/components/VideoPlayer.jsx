import React, { useEffect, useRef } from "react";
import Hls from "hls.js";
import { getStreamInfo, createStream } from "../services/api";

/**
 * VideoPlayer
 * Props:
 *  - inputUrl: either a direct HLS URL (.m3u8) or an RTSP URL or a stream id
 */
// Save current time to localStorage periodically
const saveTimeToStorage = (inputUrl, time) => {
  if (inputUrl) {
    localStorage.setItem(`video_time_${inputUrl}`, time.toString());
  }
};

// Load saved time from localStorage
const loadTimeFromStorage = (inputUrl) => {
  if (inputUrl) {
    const savedTime = localStorage.getItem(`video_time_${inputUrl}`);
    return savedTime ? parseFloat(savedTime) : 0;
  }
  return 0;
};

export default function VideoPlayer({ inputUrl }) {
  const videoRef = useRef(null);
  const hlsRef = useRef(null);
  const timeUpdateIntervalRef = useRef(null);

  const resolveHlsUrl = async (url) => {
    if (!url) return null;
    if (url.endsWith(".m3u8") || url.startsWith("http://") || url.startsWith("https://")) {
      return url;
    }
    if (url.startsWith("rtsp://")) {
      // ask backend to create/start conversion and return HLS URL
      try {
        const res = await createStream(url);
        return res.hlsUrl;
      } catch (err) {
        console.warn("createStream failed:", err);
        // fallback to default demo stream
        const base = import.meta.env.VITE_HLS_BASE || "http://localhost:8080/live";
        return `${base}/cam1/stream.m3u8`;
      }
    }
    // treat as stream id
    try {
      const info = await getStreamInfo(url);
      return info.hlsUrl;
    } catch (err) {
      console.warn("getStreamInfo failed:", err);
      return null;
    }
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      const hlsUrl = await resolveHlsUrl(inputUrl);
      if (!mounted || !videoRef.current || !hlsUrl) return;

      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }

      // Clear existing time tracking
      if (timeUpdateIntervalRef.current) {
        clearInterval(timeUpdateIntervalRef.current);
        timeUpdateIntervalRef.current = null;
      }

      const video = videoRef.current;
      
      // Setup HLS
      if (Hls.isSupported()) {
        const hls = new Hls();
        hlsRef.current = hls;
        hls.loadSource(hlsUrl);
        hls.attachMedia(video);
        
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          // Load saved time and seek to it
          const savedTime = loadTimeFromStorage(inputUrl);
          if (savedTime > 0 && video.duration > savedTime) {
            video.currentTime = savedTime;
          }
        });
      } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = hlsUrl;
        
        video.addEventListener('loadedmetadata', () => {
          // Load saved time and seek to it
          const savedTime = loadTimeFromStorage(inputUrl);
          if (savedTime > 0 && video.duration > savedTime) {
            video.currentTime = savedTime;
          }
        });
      } else {
        console.warn("No HLS support in this browser");
      }

      // Setup time tracking
      const handleTimeUpdate = () => {
        if (video && !video.paused) {
          const time = video.currentTime;
          saveTimeToStorage(inputUrl, time);
        }
      };

      video.addEventListener('timeupdate', handleTimeUpdate);

      // Also save time periodically (every 5 seconds) when playing
      timeUpdateIntervalRef.current = setInterval(() => {
        if (video && !video.paused && video.currentTime > 0) {
          saveTimeToStorage(inputUrl, video.currentTime);
        }
      }, 5000);

      return () => {
        video.removeEventListener('timeupdate', handleTimeUpdate);
      };
    })();

    return () => {
      mounted = false;
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
      if (timeUpdateIntervalRef.current) {
        clearInterval(timeUpdateIntervalRef.current);
        timeUpdateIntervalRef.current = null;
      }
    };
  }, [inputUrl]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeUpdateIntervalRef.current) {
        clearInterval(timeUpdateIntervalRef.current);
      }
    };
  }, []);

  return (
    <div className="video-player h-full flex flex-col">
      <div className="video-frame relative bg-black rounded-lg overflow-hidden shadow-lg" style={{ aspectRatio: '17/9', maxHeight: '100%' }}>
        <video 
          ref={videoRef} 
          controls 
          className="w-full h-full object-contain bg-black"
          crossOrigin="anonymous"
          playsInline
          muted={false}
          style={{ maxWidth: '100%', maxHeight: '100%' }}
        />
        {/* Overlay container - positioned above video */}
        <div 
          id="video-overlay-container" 
          className="absolute inset-0 pointer-events-none"
          style={{ zIndex: 10 }}
        >
          {/* Overlays will be rendered here by OverlayControls */}
        </div>
      </div>
    </div>
  );
}
