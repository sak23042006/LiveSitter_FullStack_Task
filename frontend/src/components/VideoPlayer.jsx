import React, { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import { Play, Pause, Volume2, VolumeX, RotateCcw } from "lucide-react";
import { getStreamInfo, createStream, waitForStream } from "../services/api";

/**
 * VideoPlayer
 * Props:
 *  - inputUrl: either a direct HLS URL (.m3u8) or an RTSP URL or a stream id
 */

// Only save time for non-live streams
const saveTimeToStorage = (inputUrl, time, isLive) => {
  if (inputUrl && !isLive && time > 0) {
    localStorage.setItem(`video_time_${inputUrl}`, time.toString());
  }
};

// Load saved time from localStorage (only for non-live streams)
const loadTimeFromStorage = (inputUrl, isLive) => {
  if (inputUrl && !isLive) {
    const savedTime = localStorage.getItem(`video_time_${inputUrl}`);
    return savedTime ? parseFloat(savedTime) : 0;
  }
  return 0;
};

export default function VideoPlayer({ inputUrl }) {
  const videoRef = useRef(null);
  const hlsRef = useRef(null);
  const timeUpdateIntervalRef = useRef(null);
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const resolveHlsUrl = async (url) => {
    if (!url) return { hlsUrl: null, isLive: false };
    
    setIsLoading(true);
    setError(null);
    
    try {
      if (url.endsWith(".m3u8") || url.startsWith("http://") || url.startsWith("https://")) {
        // Assume live if it's an HLS URL
        const streamIsLive = url.includes("live") || url.startsWith("rtsp://");
        return { hlsUrl: url, isLive: streamIsLive };
      }
      
      if (url.startsWith("rtsp://")) {
        // RTSP streams are always live
        try {
          const res = await createStream(url);
          
          // If stream is starting, wait for it to be ready
          if (res.status === 'starting') {
            const readyStatus = await waitForStream(res.streamId);
            return { hlsUrl: readyStatus.hlsUrl, isLive: true };
          }
          
          return { hlsUrl: res.hlsUrl, isLive: true };
        } catch (err) {
          console.error("RTSP conversion failed:", err);
          let errorMessage = "Failed to convert RTSP stream.";
          
          if (err.response?.status === 400) {
            errorMessage = err.response.data.error || errorMessage;
          } else if (err.message) {
            errorMessage = err.message;
          }
          
          throw new Error(errorMessage);
        }
      }
      
      // treat as stream id
      try {
        const info = await getStreamInfo(url);
        // Check if it's a live stream based on the response
        const streamIsLive = info.isLive !== undefined ? info.isLive : true;
        return { hlsUrl: info.hlsUrl, isLive: streamIsLive };
      } catch (err) {
        console.warn("getStreamInfo failed:", err);
        throw new Error("Stream not found. Please check the stream ID.");
      }
    } catch (error) {
      setError(error.message);
      return { hlsUrl: null, isLive: false };
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      const result = await resolveHlsUrl(inputUrl);
      if (!mounted || !videoRef.current || !result.hlsUrl) return;

      const { hlsUrl, isLive: streamIsLive } = result;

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
      
      // Setup video event listeners
      const handleLoadStart = () => setIsLoading(true);
      const handleCanPlay = () => {
        setIsLoading(false);
        setError(null);
      };
      const handleError = () => {
        setIsLoading(false);
        setError("Failed to load video stream");
      };

      video.addEventListener('loadstart', handleLoadStart);
      video.addEventListener('canplay', handleCanPlay);
      video.addEventListener('error', handleError);
      
      // Setup HLS
      if (Hls.isSupported()) {
        const hls = new Hls();
        hlsRef.current = hls;
        hls.loadSource(hlsUrl);
        hls.attachMedia(video);
        
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          // Only seek for non-live streams
          if (!streamIsLive) {
            const savedTime = loadTimeFromStorage(inputUrl, streamIsLive);
            if (savedTime > 0 && video.duration > savedTime) {
              video.currentTime = savedTime;
            }
          }
        });

        hls.on(Hls.Events.ERROR, (event, data) => {
          if (data.fatal) {
            setError("Stream playback error");
            setIsLoading(false);
          }
        });
      } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = hlsUrl;
        
        video.addEventListener('loadedmetadata', () => {
          // Only seek for non-live streams
          if (!streamIsLive) {
            const savedTime = loadTimeFromStorage(inputUrl, streamIsLive);
            if (savedTime > 0 && video.duration > savedTime) {
              video.currentTime = savedTime;
            }
          }
        });
      } else {
        setError("HLS not supported in this browser");
        setIsLoading(false);
        return;
      }

      // Setup time tracking (only for non-live streams)
      if (!streamIsLive) {
        const handleTimeUpdate = () => {
          if (video && !video.paused) {
            const time = video.currentTime;
            saveTimeToStorage(inputUrl, time, streamIsLive);
          }
        };

        video.addEventListener('timeupdate', handleTimeUpdate);

        // Save time periodically (every 5 seconds) when playing
        timeUpdateIntervalRef.current = setInterval(() => {
          if (video && !video.paused && video.currentTime > 0) {
            saveTimeToStorage(inputUrl, video.currentTime, streamIsLive);
          }
        }, 5000);
      }

      return () => {
        video.removeEventListener('loadstart', handleLoadStart);
        video.removeEventListener('canplay', handleCanPlay);
        video.removeEventListener('error', handleError);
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

  if (error) {
    return (
      <div className="video-player h-full flex flex-col">
        <div className="video-frame relative bg-red-50 rounded-lg overflow-hidden shadow-lg flex items-center justify-center" style={{ aspectRatio: '17/9', maxHeight: '100%' }}>
          <div className="text-center p-6">
            <div className="text-red-600 text-xl mb-2">⚠️ Stream Error</div>
            <p className="text-red-700">{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="video-player h-full flex flex-col">
      <div className="video-frame relative bg-black rounded-lg overflow-hidden shadow-lg" style={{ aspectRatio: '17/9', maxHeight: '100%' }}>
        {/* Loading overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center z-20">
            <div className="text-white text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
              <p>Loading stream...</p>
            </div>
          </div>
        )}
        
        <video 
          ref={videoRef} 
          controls 
          className="w-full h-full object-contain bg-black"
          crossOrigin="anonymous"
          playsInline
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
