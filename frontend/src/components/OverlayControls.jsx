import React, { useState, useEffect } from "react";
import OverlayElement from "./OverlayElement";
import * as API from "../services/api";

/**
 * OverlayControls
 * - Loads overlays from backend
 * - Allows creating text overlays
 * - Renders OverlayElement which handles drag/resize and calls onUpdate
 */
export default function OverlayControls() {
  const [overlays, setOverlays] = useState([]);
  const [text, setText] = useState("");
  const [contentType, setContentType] = useState("text"); // "text" or "logo"
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [editType, setEditType] = useState("text");
  
  // Error and loading states
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await API.getOverlays();
        if (mounted) setOverlays(data);
      } catch (err) {
        console.error("Failed to fetch overlays", err);
        if (mounted) {
          setError("Failed to load overlays. Please refresh the page.");
        }
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();
    return () => (mounted = false);
  }, []);

  const addOverlay = async () => {
    if (!text.trim()) {
      setError("Please enter some content for the overlay.");
      return;
    }
    
    setIsCreating(true);
    setError(null);
    
    const newOverlay = {
      content: text.trim(),
      type: contentType,
      position: { x: 50, y: 50 },
      size: { width: contentType === "logo" ? 100 : 150, height: contentType === "logo" ? 100 : 50 },
      zIndex: 1,
      enabled: true,
    };
    
    try {
      const created = await API.createOverlay(newOverlay);
      setOverlays((p) => [...p, created]);
      setText("");
      setError(null);
    } catch (err) {
      console.error("Create overlay failed", err);
      const errorMessage = err.response?.data?.error || "Failed to create overlay. Please try again.";
      setError(errorMessage);
    } finally {
      setIsCreating(false);
    }
  };

  const startEdit = (overlay) => {
    setEditingId(overlay._id);
    setEditContent(overlay.content);
    setEditType(overlay.type || "text");
  };

  const saveEdit = async () => {
    if (!editContent.trim()) {
      setError("Please enter some content for the overlay.");
      return;
    }
    
    if (!editingId) return;
    
    const overlay = overlays.find(o => o._id === editingId);
    if (!overlay) return;
    
    setError(null);
    
    // Create update payload with only changed fields
    const updatePayload = {
      content: editContent.trim(),
      type: editType
    };
    
    // Adjust size if type changed
    if (editType === "logo" && overlay.type !== "logo") {
      updatePayload.size = { width: 100, height: 100 };
    } else if (editType === "text" && overlay.type === "logo") {
      updatePayload.size = { width: 150, height: 50 };
    }
    
    try {
      const updatedDoc = await API.updateOverlay(editingId, updatePayload);
      setOverlays((prev) => prev.map((o) => (o._id === updatedDoc._id ? updatedDoc : o)));
      setEditingId(null);
      setEditContent("");
      setEditType("text");
      setError(null);
    } catch (err) {
      console.error("Update overlay failed", err);
      const errorMessage = err.response?.data?.error || "Failed to update overlay. Please try again.";
      setError(errorMessage);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditContent("");
    setEditType("text");
  };

  const updateOverlay = async (updated) => {
    try {
      // Create update payload with only position and size changes
      const updatePayload = {
        position: updated.position,
        size: updated.size
      };
      const updatedDoc = await API.updateOverlay(updated._id, updatePayload);
      setOverlays((prev) => prev.map((o) => (o._id === updatedDoc._id ? updatedDoc : o)));
      setError(null);
    } catch (err) {
      console.error("Update overlay failed", err);
      const errorMessage = err.response?.data?.error || "Failed to move overlay. Please try again.";
      setError(errorMessage);
    }
  };

  const deleteOverlay = async (id) => {
    if (!confirm("Are you sure you want to delete this overlay?")) {
      return;
    }
    
    setError(null);
    
    try {
      await API.deleteOverlay(id);
      setOverlays((p) => p.filter((o) => o._id !== id));
      setError(null);
    } catch (err) {
      console.error("Delete overlay failed", err);
      const errorMessage = err.response?.data?.error || "Failed to delete overlay. Please try again.";
      setError(errorMessage);
    }
  };

  return (
    <div className="overlay-controls h-full p-4 bg-white rounded-xl shadow-lg border border-gray-100 flex flex-col">
      <h2 className="text-lg font-semibold mb-3 text-gray-900">Manage <span className="text-indigo-600">Overlays</span></h2>
      
      {/* Error Display */}
      {error && (
        <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700 text-sm">{error}</p>
          <button 
            onClick={() => setError(null)}
            className="mt-1 text-red-600 text-xs hover:text-red-800"
          >
            Dismiss
          </button>
        </div>
      )}
      
      <div className="add-overlay mb-4">
        <div className="space-y-2">
          <select
            value={contentType}
            onChange={(e) => setContentType(e.target.value)}
            className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="text">📝 Text Overlay</option>
            <option value="logo">🖼️ Logo URL</option>
          </select>
          <input
            type="text"
            placeholder={contentType === "text" ? "Enter overlay text..." : "Enter logo URL..."}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
          <button
            onClick={addOverlay}
            disabled={isCreating}
            className="w-full px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-lg text-sm font-medium flex items-center justify-center transition-colors"
          >
            {isCreating ? (
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Creating...
              </div>
            ) : (
              "Add Overlay"
            )}
          </button>
        </div>
      </div>

      <div className="overlay-list flex-1 border border-dashed border-gray-200 rounded bg-gray-50 overflow-y-auto scrollbar-hide">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-2"></div>
              <p className="text-gray-500 text-sm">Loading overlays...</p>
            </div>
          </div>
        ) : overlays.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No overlays yet. Add some text above to create overlays on the video.</p>
        ) : (
          <div className="p-2">
            {overlays.map((o) => (
              <div key={o._id} className="mb-2 bg-white border rounded-lg p-2">
                {editingId === o._id ? (
                  <div className="bg-blue-50 border border-blue-200 rounded p-2">
                    <div className="space-y-2">
                      <select
                        value={editType}
                        onChange={(e) => setEditType(e.target.value)}
                        className="w-full p-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-indigo-400 focus:border-indigo-400"
                      >
                        <option value="text">📝 Text</option>
                        <option value="logo">🖼️ Logo</option>
                      </select>
                      <input
                        type="text"
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        placeholder={editType === "text" ? "Edit text..." : "Edit logo URL..."}
                        className="w-full p-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-indigo-400 focus:border-indigo-400"
                      />
                      <div className="flex gap-1">
                        <button
                          onClick={saveEdit}
                          className="flex-1 px-2 py-1 bg-indigo-600 text-white rounded text-xs hover:bg-indigo-700 transition-colors"
                        >
                          Save
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="flex-1 px-2 py-1 bg-gray-400 text-white rounded text-xs hover:bg-gray-500 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className={`px-2 py-0.5 text-xs rounded-full ${(o.type || "text") === "logo" ? "bg-purple-100 text-purple-700" : "bg-green-100 text-green-700"}`}>
                        {(o.type || "text") === "logo" ? "🖼️" : "📝"}
                      </span>
                      <div className="flex gap-1">
                        <button
                          onClick={() => startEdit(o)}
                          className="px-2 py-0.5 bg-indigo-600 text-white rounded text-xs hover:bg-indigo-700 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteOverlay(o._id)}
                          className="px-2 py-0.5 bg-red-500 text-white rounded text-xs hover:bg-red-600 transition-colors"
                        >
                          Del
                        </button>
                      </div>
                    </div>
                    <div className="text-xs font-medium truncate mb-1" title={o.content}>
                      {o.content}
                    </div>
                    <div className="text-xs text-gray-500">
                      ({o.position.x}, {o.position.y}) • {o.size.width}×{o.size.height}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        
        {/* Render actual overlays on the video */}
        {typeof window !== 'undefined' && document.getElementById('video-overlay-container') && (
          overlays.map((o) => (
            <OverlayElement key={o._id} overlay={o} onUpdate={updateOverlay} container="video-overlay-container" />
          ))
        )}
      </div>
    </div>
  );
}
