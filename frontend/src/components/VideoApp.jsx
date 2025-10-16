import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import VideoPlayer from "./VideoPlayer";
import OverlayControls from "./OverlayControls";

const VideoApp = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [url, setUrl] = useState("");

  // Load URL from URL params or localStorage on mount
  useEffect(() => {
    const urlFromParams = searchParams.get('stream');
    const savedUrl = localStorage.getItem('video_url');
    
    if (urlFromParams) {
      setUrl(urlFromParams);
      localStorage.setItem('video_url', urlFromParams);
    } else if (savedUrl) {
      setUrl(savedUrl);
    } else {
      // If no URL available, redirect to landing page
      navigate('/', { replace: true });
    }
  }, [searchParams, navigate]);

  // Save URL to localStorage when it changes
  const handleUrlChange = (newUrl) => {
    setUrl(newUrl);
    if (newUrl.trim()) {
      localStorage.setItem('video_url', newUrl.trim());
      // Update URL params
      const newSearchParams = new URLSearchParams();
      newSearchParams.set('stream', newUrl.trim());
      navigate(`/app?${newSearchParams.toString()}`, { replace: true });
    } else {
      localStorage.removeItem('video_url');
      // Remove stream param when URL is cleared
      navigate('/app', { replace: true });
    }
  };

  // Handle going back to landing page
  const handleBackToLanding = () => {
    navigate('/', { replace: true });
  };

  return (
    <div className="app-container min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50 p-2 md:p-4 text-gray-900">
      <div className="flex gap-6 h-[calc(100vh-40px)]">
        {/* Left side - Video Player with Title and Controls (75%) */}
        <div className="w-3/4 flex flex-col">
          {/* Title and URL Input */}
          <div className="mb-2">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl md:text-2xl font-extrabold mb-1 text-gray-900">
                Livestream Player with <span className="text-indigo-600">Overlays</span>
              </h1>
              <button
                onClick={handleBackToLanding}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors shadow-sm mb-1 cursor-pointer"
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
                className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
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

export default VideoApp;