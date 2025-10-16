import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Play, Users, Tv } from "lucide-react";

const LandingPage = () => {
  const navigate = useNavigate();
  const [streamUrl, setStreamUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Default demo stream for visitors  
  const demoUrl = "cam1";
  
  // Working test streams (these work in the current Docker setup)
  const testStreams = [
    { name: "Demo Stream", url: "cam1", description: "Local demo stream (always available)" },
    { name: "HLS Test Stream", url: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8", description: "Public HLS test stream" },
    { name: "Big Buck Bunny", url: "rtsp://wowzaec2demo.streamlock.net/vod/mp4:BigBuckBunny_115k.mov", description: "Public RTSP test (may require network access)" }
  ];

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
      // Save the stream URL and navigate to the app
      const urlToUse = streamUrl.trim();
      localStorage.setItem('video_url', urlToUse);
      
      // Navigate to app with stream parameter
      const searchParams = new URLSearchParams();
      searchParams.set('stream', urlToUse);
      navigate(`/app?${searchParams.toString()}`);
    } catch (error) {
      console.error("Error starting stream:", error);
      alert("Failed to start stream. Please check the URL and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50 flex flex-col p-4">
      {/* Main Content Container */}
      <div className="flex-1 flex flex-col">
        
        {/* Top Section: Hero (Left) + Stream Input (Right) */}
        <div className="flex-1 flex items-center">
          <div className="w-full flex flex-col lg:flex-row gap-8 max-w-7xl mx-auto">
            
            {/* Left Side - Hero Section */}
            <div className="lg:w-1/2 flex flex-col justify-center text-left">
              <div className="flex items-center mb-6">
                <div className="bg-indigo-600 p-4 rounded-full mr-4">
                  <Tv className="w-12 h-12 text-white" />
                </div>
                <h1 className="text-5xl md:text-6xl font-bold text-gray-900">
                  Live<span className="text-indigo-600">Sitter</span>
                </h1>
              </div>
              
              <h2 className="text-2xl md:text-3xl text-gray-600 mb-6 font-semibold">
                Professional Livestream Player with Custom Overlays
              </h2>
              
              <p className="text-lg text-gray-500 leading-relaxed">
                Watch RTSP livestreams with interactive overlays. Add logos, text, and custom elements 
                to enhance your viewing experience.
              </p>
            </div>

            {/* Right Side - Stream Input Section */}
            <div className="lg:w-1/2 flex items-center justify-center">
              <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200 w-full max-w-xl">
                <h3 className="text-2xl font-semibold mb-6 text-gray-900">
                  Start Watching Livestream
                </h3>
                
                <div className="mb-6">
                  <label htmlFor="streamUrl" className="block text-sm font-medium text-gray-700 mb-2">
                    RTSP Stream URL
                  </label>
                  <input
                    id="streamUrl"
                    type="text"
                    placeholder="Enter RTSP URL or cam1, cam2..."
                    value={streamUrl}
                    onChange={(e) => setStreamUrl(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>

                {/* Test Stream Options */}
                <div className="mb-6 space-y-3">
                  <p className="text-sm font-medium text-gray-700">Quick Test Options:</p>
                  <div className="space-y-2">
                    {testStreams.map((stream, index) => (
                      <button
                        key={index}
                        onClick={() => setStreamUrl(stream.url)}
                        className="text-left p-3 text-indigo-600 hover:bg-indigo-50 rounded-lg border border-indigo-200 transition-colors w-full cursor-pointer"
                      >
                        <div className="font-medium text-sm">{stream.name}</div>
                        <div className="text-gray-500 text-xs">{stream.description}</div>
                        <div className="text-indigo-400 text-xs font-mono mt-1 break-all">{stream.url}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-6 p-3 bg-amber-50 rounded-lg border border-amber-200">
                  <p className="text-xs text-amber-800">
                    <strong>Network Note:</strong> External RTSP streams may not work in Docker due to network restrictions. 
                    Use the demo stream "cam1" for testing overlay features, or deploy to a server with full network access.
                  </p>
                </div>

                <button
                  onClick={handleStartWatching}
                  disabled={isLoading}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold py-3 px-6 rounded-lg transition duration-200 flex items-center justify-center cursor-pointer"
                >
                  {isLoading ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Loading Stream...
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <Play className="w-4 h-4 mr-2" />
                      Start Watching
                    </div>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section - Features */}
        <div className="mt-16 mb-8">
          <div className="max-w-6xl mx-auto">
            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
                <Play className="w-8 h-8 text-indigo-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Easy Streaming</h3>
                <p className="text-gray-600 text-sm">
                  Input any RTSP URL and start watching instantly with full playback controls
                </p>
              </div>
              
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
                <Users className="w-8 h-8 text-indigo-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Custom Overlays</h3>
                <p className="text-gray-600 text-sm">
                  Add and manage logos, text, and custom overlays with drag-and-drop positioning
                </p>
              </div>
              
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
                <Tv className="w-8 h-8 text-indigo-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Live Experience</h3>
                <p className="text-gray-600 text-sm">
                  Real-time streaming with professional-grade controls and overlay management
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;