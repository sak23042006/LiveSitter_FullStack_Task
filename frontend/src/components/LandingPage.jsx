import React, { useState, useEffect } from "react";
import { Play, Users, Tv } from "lucide-react";

const LandingPage = ({ onStartWatching }) => {
  const [streamUrl, setStreamUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Default demo stream for visitors
  const demoUrl = "cam1";

  useEffect(() => {
    // Auto-set demo URL for visitors
    setStreamUrl(demoUrl);
  }, []);

  const handleStartWatching = async () => {
    if (!streamUrl.trim()) {
      alert("Please enter a valid RTSP URL");
      return;
    }

    setIsLoading(true);
    try {
      // Pass the URL to parent component to start the main app
      await onStartWatching(streamUrl.trim());
    } catch (error) {
      console.error("Error starting stream:", error);
      alert("Failed to start stream. Please check the URL and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleStartWatching();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50 flex flex-col justify-center items-center p-4">
      <div className="max-w-4xl w-full text-center">
        {/* Hero Section */}
        <div className="mb-12">
          <div className="flex justify-center mb-6">
            <div className="bg-indigo-600 p-4 rounded-full">
              <Tv className="w-12 h-12 text-white" />
            </div>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Live<span className="text-indigo-600">Sitter</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-600 mb-4">
            Professional Livestream Player with Custom Overlays
          </p>
          
          <p className="text-lg text-gray-500 max-w-2xl mx-auto">
            Watch RTSP livestreams with interactive overlays. Add logos, text, and custom elements 
            to enhance your viewing experience.
          </p>
        </div>

        {/* Features Section */}
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <Play className="w-8 h-8 text-indigo-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Easy Streaming</h3>
            <p className="text-gray-600">
              Input any RTSP URL and start watching instantly with full playback controls
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <Users className="w-8 h-8 text-indigo-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Custom Overlays</h3>
            <p className="text-gray-600">
              Add and manage logos, text, and custom overlays with drag-and-drop positioning
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <Tv className="w-8 h-8 text-indigo-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Live Experience</h3>
            <p className="text-gray-600">
              Real-time streaming with professional-grade controls and overlay management
            </p>
          </div>
        </div>

        {/* Stream Input Section */}
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200 max-w-2xl mx-auto">
          <h2 className="text-2xl font-semibold mb-6 text-gray-900">
            Start Watching Livestream
          </h2>
          
          <div className="mb-6">
            <label htmlFor="streamUrl" className="block text-sm font-medium text-gray-700 mb-2">
              RTSP Stream URL
            </label>
            <input
              id="streamUrl"
              type="text"
              placeholder="Enter RTSP URL (e.g., rtsp://example.com/stream) or cam1, cam2..."
              value={streamUrl}
              onChange={(e) => setStreamUrl(e.target.value)}
              onKeyPress={handleKeyPress}
              className="w-full p-4 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-lg"
            />
          </div>

          <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-800">
              <strong>Demo Stream:</strong> Try the pre-loaded demo stream or enter your own RTSP URL.
              You can also use simple IDs like "cam1" for test streams.
            </p>
          </div>

          <button
            onClick={handleStartWatching}
            disabled={isLoading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold py-4 px-6 rounded-lg transition duration-200 flex items-center justify-center text-lg"
          >
            {isLoading ? (
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Loading Stream...
              </div>
            ) : (
              <div className="flex items-center">
                <Play className="w-5 h-5 mr-2" />
                Start Watching
              </div>
            )}
          </button>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-gray-500">
          <p>
            Need help? Try using RTSP.me or similar services to create test streams.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;