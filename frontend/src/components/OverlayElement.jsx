import React, { useRef } from "react";
import { createPortal } from "react-dom";
import Draggable from "react-draggable";
import { ResizableBox } from "react-resizable";
import "react-resizable/css/styles.css";

export default function OverlayElement({ overlay, onUpdate, container }) {
  const nodeRef = useRef(null);
  const dragHandleRef = useRef(null);
  
  // Get dynamic constraints based on container
  const getConstraints = () => {
    if (container) {
      const containerElement = document.getElementById(container);
      if (containerElement) {
        const rect = containerElement.getBoundingClientRect();
        return {
          minConstraints: [30, 20],
          maxConstraints: [Math.max(rect.width - overlay.position.x, 50), Math.max(rect.height - overlay.position.y, 30)]
        };
      }
    }
    return {
      minConstraints: [30, 20],
      maxConstraints: [500, 300]
    };
  };
  
  // Enhanced onUpdate with bounds checking
  const handleUpdate = (updatedOverlay) => {
    if (container) {
      const containerElement = document.getElementById(container);
      if (containerElement) {
        const rect = containerElement.getBoundingClientRect();
        
        // Ensure overlay stays within bounds
        const maxX = rect.width - updatedOverlay.size.width;
        const maxY = rect.height - updatedOverlay.size.height;
        
        updatedOverlay.position.x = Math.max(0, Math.min(updatedOverlay.position.x, maxX));
        updatedOverlay.position.y = Math.max(0, Math.min(updatedOverlay.position.y, maxY));
      }
    }
    onUpdate(updatedOverlay);
  };
  
  // If container is specified, render overlay into that container (for video overlays)
  if (container) {
    const containerElement = document.getElementById(container);
    if (!containerElement) return null;
    
    const constraints = getConstraints();
    
    return createPortal(
      <Draggable
        nodeRef={nodeRef}
        defaultPosition={overlay.position}
        onStop={(_, data) => handleUpdate({ ...overlay, position: { x: data.x, y: data.y } })}
        handle=".drag-handle"
        bounds="parent"
      >
        <div ref={nodeRef} className="absolute pointer-events-auto group overlay-element">
          <ResizableBox
            width={overlay.size.width}
            height={overlay.size.height}
            onResizeStop={(_, { size }) => handleUpdate({ ...overlay, size })}
            minConstraints={constraints.minConstraints}
            maxConstraints={constraints.maxConstraints}
            resizeHandles={['se']}
            handleStyles={{
              se: {
                bottom: '-8px',
                right: '-8px',
                width: '20px',
                height: '20px',
                background: '#3b82f6',
                border: '2px solid white',
                borderRadius: '4px',
                cursor: 'nw-resize',
                opacity: 0,
                transition: 'opacity 0.2s ease',
                backgroundImage: `url("data:image/svg+xml,%3csvg width='12' height='12' xmlns='http://www.w3.org/2000/svg'%3e%3cpath d='M12 12V6h-2v4H6v2h6zM6 12v-2H2V6H0v6h6z' fill='white'/%3e%3c/svg%3e")`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'center'
              }
            }}
          >
            <div className="relative w-full h-full">
              {/* Drag handle - invisible overlay that covers the content */}
              <div 
                ref={dragHandleRef}
                className="drag-handle absolute inset-0 cursor-move z-10 opacity-0 group-hover:opacity-20 bg-blue-500 transition-opacity"
              />
              
              {/* Content container */}
              <div className="flex items-center justify-center bg-yellow-400/80 border-2 border-yellow-600 text-center font-bold text-black w-full h-full rounded shadow-lg overlay-content">
                {(overlay.type || "text") === "logo" ? (
                  <img 
                    src={overlay.content} 
                    alt="Overlay Logo"
                    className="w-full h-full object-contain pointer-events-none overlay-content"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'block';
                    }}
                  />
                ) : (
                  <span className="pointer-events-none select-none overlay-content">{overlay.content}</span>
                )}
                {(overlay.type || "text") === "logo" && (
                  <div className="hidden text-xs text-red-600 p-1 pointer-events-none overlay-content">
                    ❌ Failed to load image
                  </div>
                )}
              </div>
            </div>
          </ResizableBox>
        </div>
      </Draggable>,
      containerElement
    );
  }

  // Default rendering (for management UI)
  const defaultConstraints = getConstraints();
  
  return (
    <Draggable
      nodeRef={nodeRef}
      defaultPosition={overlay.position}
      onStop={(_, data) => handleUpdate({ ...overlay, position: { x: data.x, y: data.y } })}
      handle=".drag-handle"
    >
      <div ref={nodeRef} className="absolute group overlay-element">
        <ResizableBox
          width={overlay.size.width}
          height={overlay.size.height}
          onResizeStop={(_, { size }) => handleUpdate({ ...overlay, size })}
          minConstraints={defaultConstraints.minConstraints}
          maxConstraints={defaultConstraints.maxConstraints}
          resizeHandles={['se']}
          handleStyles={{
            se: {
              bottom: '-8px',
              right: '-8px',
              width: '20px',
              height: '20px',
              background: '#3b82f6',
              border: '2px solid white',
              borderRadius: '4px',
              cursor: 'nw-resize',
              opacity: 0,
              transition: 'opacity 0.2s ease',
              backgroundImage: `url("data:image/svg+xml,%3csvg width='12' height='12' xmlns='http://www.w3.org/2000/svg'%3e%3cpath d='M12 12V6h-2v4H6v2h6zM6 12v-2H2V6H0v6h6z' fill='white'/%3e%3c/svg%3e")`,
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'center'
            }
          }}
        >
          <div className="relative w-full h-full">
            {/* Drag handle */}
            <div className="drag-handle absolute inset-0 cursor-move z-10 opacity-0 group-hover:opacity-20 bg-blue-500 transition-opacity" />
            
            {/* Content container */}
            <div className="flex items-center justify-center bg-white/40 border border-gray-300 text-center font-bold text-black w-full h-full overlay-content">
              {(overlay.type || "text") === "logo" ? (
                <img 
                  src={overlay.content} 
                  alt="Overlay Logo"
                  className="w-full h-full object-contain pointer-events-none overlay-content"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'block';
                  }}
                />
              ) : (
                <span className="pointer-events-none select-none overlay-content">{overlay.content}</span>
              )}
              {(overlay.type || "text") === "logo" && (
                <div className="hidden text-xs text-red-600 p-1 pointer-events-none overlay-content">
                  ❌ Failed to load image
                </div>
              )}
            </div>
          </div>
        </ResizableBox>
      </div>
    </Draggable>
  );
}
