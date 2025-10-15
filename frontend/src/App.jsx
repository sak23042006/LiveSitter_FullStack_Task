import React, { useState, useEffect } from "react";
import VideoPlayer from "./components/VideoPlayer";
import OverlayControls from "./components/OverlayControls";
import LandingPage from "./components/LandingPage";
import './index.css'

export default function App() {
  const [url, setUrl] = useState("");
  const [showLanding, setShowLanding] = useState(true);

  // Load URL from localStorage on mount
  useEffect(() => {
    const savedUrl = localStorage.getItem('video_url');
    if (savedUrl) {
      setUrl(savedUrl);
      // If there's a saved URL, skip landing page
      setShowLanding(false);
    }
  }, []);

  // Save URL to localStorage when it changes
  const handleUrlChange = (newUrl) => {
    setUrl(newUrl);
    if (newUrl.trim()) {
      localStorage.setItem('video_url', newUrl.trim());
    } else {
      localStorage.removeItem('video_url');
    }
  };

  // Handle starting from landing page
  const handleStartWatching = async (streamUrl) => {
    setUrl(streamUrl);
    localStorage.setItem('video_url', streamUrl);
    setShowLanding(false);
  };

  // Handle going back to landing page
  const handleBackToLanding = () => {
    setShowLanding(true);
  };

  // Show landing page if no stream is active
  if (showLanding) {
    return <LandingPage onStartWatching={handleStartWatching} />;
  }

  return (
    <div className="app-container min-h-screen bg-gradient-to-b from-white to-gray-50 p-2 md:p-4 text-gray-900">
      <div className="flex gap-6 h-[calc(100vh-40px)]">
        {/* Left side - Video Player with Title and Controls (75%) */}
        <div className="w-3/4 flex flex-col">
          {/* Title and URL Input */}
          <div className="mb-2">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl md:text-2xl font-extrabold mb-1">
                Livestream Player with Overlays
              </h1>
              <button
                onClick={handleBackToLanding}
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg text-sm font-medium transition-colors"
              >
                Back to Home
              </button>
            </div>
            <div className="url-input">
              <input
                type="text"
                placeholder="Enter RTSP or HLS URL (e.g., rtsp:// or http://...m3u8) or stream id (cam1)"
                value={url}
                onChange={(e) => handleUrlChange(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
          
          {/* Video Player */}
          <div className="flex-1">
            <VideoPlayer inputUrl={url} />
          </div>
        </div>

        {/* Right side - Overlay Controls (25%) */}
        <div className="w-1/4">
          <OverlayControls />
        </div>
      </div>
    </div>
  );
}
