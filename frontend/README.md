# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

# Backend (Flask + MongoDB)

This service provides CRUD operations for overlays and a helper stream-info endpoint.

Requirements

- Python 3.11+
- MongoDB (local or remote)
- Install requirements: pip install -r requirements.txt

Running locally

1. Ensure MongoDB is running and MONGO_URI environment variable is set (optional).
2. From backend/app run:

   ```bash
   export FLASK_APP=main.py
   export FLASK_ENV=development
   flask run --host=0.0.0.0 --port=5000
   ```

Or use the provided Docker setup in docker-compose.yml which wires ffmpeg/nginx/mongo/backend/frontend.

API Endpoints (examples)

- GET /api/overlays
  Response: 200 OK
  ```json
  [{ "_id": "...", "content": "...", "position": {...}, ... }]
  ```

- POST /api/overlays
  Body JSON:
  ```json
  { "content": "Hello", "position": {"x":10,"y":10}, "size": {"width":150,"height":50} }
  ```
  Response: 201 Created -> created overlay

- GET /api/overlays/:id
- PUT /api/overlays/:id
- DELETE /api/overlays/:id

- GET /api/streams/:stream_id
  Returns JSON { "hlsUrl": "http://.../live/<stream_id>/stream.m3u8" }

Notes

- HLS base host used by /api/streams is configurable using HLS_BASE_URL environment variable.
- The docker-compose.yml wires nginx to serve HLS on :8080 under /live.

# Frontend Documentation

React-based livestream player with interactive overlay management system.

## Overview

The frontend provides:
- HLS/RTSP livestream playback using HLS.js
- Interactive overlay management with drag & resize
- Real-time overlay positioning on video
- Responsive design with TailwindCSS
- API integration for persistent overlay storage

## Quick Start

### Development Setup

1. **Install dependencies**:
   ```bash
   cd frontend
   npm install
   ```

2. **Configure environment**:
   ```bash
   # Create .env file
   echo "VITE_API_BASE=http://localhost:5000/api" > .env
   echo "VITE_HLS_BASE=http://localhost:8080/live" >> .env
   ```

3. **Start development server**:
   ```bash
   npm run dev
   ```

4. **Access application**:
   Open http://localhost:5173 in your browser

### Production Build

```bash
npm run build
npm run preview  # Test production build locally
```

## Features

### 🎥 Video Playback
- **HLS Streaming**: Automatic HLS.js integration for cross-browser compatibility
- **RTSP Support**: Backend conversion from RTSP to HLS
- **Video Controls**: Native HTML5 controls (play, pause, volume, seek)
- **Responsive Player**: Maintains aspect ratio across devices

### 🏷️ Overlay Management
- **Text Overlays**: Add custom text with automatic styling
- **Logo Overlays**: Display images from URLs with error handling
- **Interactive Positioning**: Drag overlays with mouse/touch
- **Resizable Elements**: Resize handles with visual feedback
- **Real-time Updates**: Changes persist immediately to backend

### 🎨 User Interface
- **Split Layout**: Video player (75%) + overlay controls (25%)
- **Responsive Design**: Adapts to mobile and desktop screens
- **Visual Feedback**: Hover states, transitions, loading indicators
- **Accessibility**: Keyboard navigation and screen reader support

## User Guide

### Getting Started

1. **Enter Stream URL**:
   - **HLS URL**: `http://example.com/playlist.m3u8`
   - **RTSP URL**: `rtsp://example.com/stream`
   - **Stream ID**: `cam1` (for demo stream)

2. **Video will automatically load** in the player area

### Managing Overlays

#### Adding Overlays

1. **Select Overlay Type**:
   - 📝 **Text Overlay**: For adding text labels
   - 🖼️ **Logo URL**: For displaying images

2. **Enter Content**:
   - **Text**: Type your message
   - **Logo**: Paste image URL (JPEG, PNG, GIF supported)

3. **Click "Add Overlay"** to create

#### Positioning & Sizing

1. **Hover over overlay** to reveal interactive handles
2. **Drag to move**: Click and drag the overlay body
3. **Resize**: Use the blue handle in bottom-right corner
4. **Boundaries**: Overlays are constrained to video area

#### Editing Overlays

1. **Click "Edit" button** on any overlay in the list
2. **Change type** between text and logo
3. **Update content** in the input field
4. **Click "Save"** to apply changes
5. **Click "Cancel"** to discard changes

#### Deleting Overlays

- Click the **"Del" button** to remove an overlay
- Deletion is immediate and cannot be undone

### Keyboard Shortcuts

- **Space**: Play/pause video (when video is focused)
- **Arrow Keys**: Seek video (when video is focused)
- **Escape**: Cancel overlay editing mode

## Technical Implementation

### Component Architecture

```
App.jsx                     # Main application container
├── VideoPlayer.jsx         # HLS video player with overlay container
├── OverlayControls.jsx     # Overlay management interface  
└── OverlayElement.jsx      # Individual draggable/resizable overlay
```

### Key Technologies

#### Video Playback
- **HLS.js**: JavaScript library for HLS playback
- **HTML5 Video**: Native video element with custom controls
- **Cross-browser Support**: Automatic fallback for Safari native HLS

#### Interactive Elements
- **react-draggable**: Drag functionality for overlays
- **react-resizable**: Resize handles and constraints
- **React Portals**: Render overlays directly over video element

#### Styling & UI
- **TailwindCSS**: Utility-first CSS framework
- **CSS Grid/Flexbox**: Responsive layout system
- **CSS Transitions**: Smooth hover and interaction effects

### State Management

#### Local State (React useState)
```javascript
// App.jsx
const [url, setUrl] = useState("");           // Current stream URL

// VideoPlayer.jsx  
const [videoRef, hlsRef] = useRef();          // Video and HLS instances

// OverlayControls.jsx
const [overlays, setOverlays] = useState([]); // Overlay list from API
const [text, setText] = useState("");         // Input field state
const [editingId, setEditingId] = useState(); // Currently editing overlay
```

#### API Integration
- **Axios Client**: Centralized HTTP client with base URL configuration
- **Async/Await**: Modern promise handling for API calls
- **Error Handling**: User-friendly error messages and fallbacks
- **Optimistic Updates**: UI updates before API confirmation

### Data Flow

1. **Initial Load**:
   ```
   App → OverlayControls → API.getOverlays() → setState(overlays)
   ```

2. **Stream Playback**:
   ```
   User Input → VideoPlayer → resolveHlsUrl() → HLS.js → Video Element
   ```

3. **Overlay Creation**:
   ```
   User Input → OverlayControls → API.createOverlay() → Update Local State
   ```

4. **Overlay Positioning**:
   ```
   Drag Event → OverlayElement → onUpdate() → API.updateOverlay()
   ```

## Configuration

### Environment Variables

Create `frontend/.env`:

```env
# Backend API endpoint
VITE_API_BASE=http://localhost:5000/api

# HLS streaming base URL  
VITE_HLS_BASE=http://localhost:8080/live

# Optional: Custom video player settings
VITE_VIDEO_AUTOPLAY=false
VITE_VIDEO_MUTED=false
```

### Build Configuration

#### Vite Configuration (`vite.config.js`)
```javascript
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:5000",    // Proxy API calls in development
      "/stream": "http://localhost:5000"  // Proxy stream requests
    }
  }
});
```

#### TailwindCSS Configuration (`tailwind.config.cjs`)
```javascript
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Custom color palette
      }
    }
  }
};
```

## API Integration

### Service Layer (`src/services/api.js`)

Centralized API client with error handling:

```javascript
import axios from "axios";

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE,
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
});

// Overlay operations
export async function getOverlays() {
  const res = await client.get("/overlays");
  return res.data;
}

export async function createOverlay(payload) {
  const res = await client.post("/overlays", payload);
  return res.data;
}

// Stream operations
export async function getStreamInfo(streamId) {
  const res = await client.get(`/streams/${streamId}`);
  return res.data;
}
```

### Error Handling

```javascript
// Component usage
try {
  const overlay = await API.createOverlay(newOverlay);
  setOverlays(prev => [...prev, overlay]);
} catch (err) {
  console.error("Create overlay failed", err);
  // Show user-friendly error message
}
```

## Styling Guide

### TailwindCSS Classes

#### Layout
- `min-h-screen`: Full viewport height
- `flex gap-6`: Horizontal layout with spacing  
- `w-3/4 w-1/4`: 75%/25% split layout
- `max-w-4xl mx-auto`: Centered container

#### Interactive Elements
- `hover:bg-blue-700`: Hover state changes
- `focus:ring-2 focus:ring-blue-500`: Focus indicators
- `transition-opacity`: Smooth transitions
- `cursor-move cursor-nw-resize`: Interactive cursors

#### Video Player
- `aspect-ratio: 17/9`: Widescreen video ratio
- `object-contain`: Preserve aspect ratio
- `bg-black`: Video background color

#### Overlays
- `absolute pointer-events-auto`: Positioned overlays
- `bg-yellow-400/80`: Semi-transparent backgrounds
- `border-2 border-yellow-600`: Visible boundaries
- `shadow-lg`: Drop shadows for depth

### Custom CSS

#### Overlay Interactions (`src/index.css`)
```css
.react-draggable-dragging {
  transition: none !important;
  z-index: 1000 !important;
}

.react-resizable-handle-se {
  opacity: 0;
  transition: opacity 0.2s ease;
}

.react-resizable:hover .react-resizable-handle-se {
  opacity: 1;
}
```

## Testing

### Manual Testing Checklist

#### Video Playback
- [ ] HLS URL loads and plays
- [ ] RTSP URL converts to HLS successfully  
- [ ] Stream ID resolves to correct HLS URL
- [ ] Video controls work (play, pause, volume)
- [ ] Video maintains aspect ratio on resize

#### Overlay Management
- [ ] Text overlays create successfully
- [ ] Logo overlays load images correctly
- [ ] Invalid image URLs show error state
- [ ] Overlays can be dragged within video bounds
- [ ] Overlays can be resized with handles
- [ ] Edit mode allows content/type changes
- [ ] Delete removes overlays immediately
- [ ] Overlays persist after page refresh

#### Responsive Design
- [ ] Layout adapts to mobile screens
- [ ] Touch interactions work on mobile
- [ ] Keyboard navigation functions correctly
- [ ] Screen readers can access controls

### Browser Compatibility

#### Supported Browsers
- **Chrome 90+**: Full HLS.js support
- **Firefox 88+**: Full HLS.js support  
- **Safari 14+**: Native HLS + fallback
- **Edge 90+**: Full HLS.js support

#### Known Issues
- **Safari < 14**: Limited HLS.js features
- **iOS Safari**: Fullscreen limitations
- **Firefox**: Hardware acceleration may be required for 4K streams

## Performance Optimization

### Bundle Size Optimization
- **Tree Shaking**: Automatic unused code elimination
- **Code Splitting**: Dynamic imports for heavy components
- **Asset Optimization**: Image compression and lazy loading

### Runtime Performance  
- **React.memo**: Prevent unnecessary overlay re-renders
- **useCallback**: Stable function references for drag handlers
- **Debouncing**: Limit API calls during rapid overlay adjustments

### Memory Management
- **HLS.js Cleanup**: Properly destroy HLS instances
- **Event Listeners**: Remove listeners in useEffect cleanup
- **Large Video Files**: Automatic segment cleanup via HLS

## Deployment

### Static Site Deployment

1. **Build production assets**:
   ```bash
   npm run build
   ```

2. **Deploy `dist/` folder** to:
   - **Netlify**: Drag and drop deployment
   - **Vercel**: Git integration
   - **AWS S3**: Static website hosting
   - **GitHub Pages**: Actions workflow

### Docker Deployment

```dockerfile
# Multi-stage build for production
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --silent
COPY . .
RUN npm run build

FROM nginx:stable-alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 3000
CMD ["nginx", "-g", "daemon off;"]
```

### Environment Configuration

#### Production Environment Variables
```env
VITE_API_BASE=https://api.yourapp.com/api
VITE_HLS_BASE=https://streams.yourapp.com/live
```

#### Nginx Configuration (if serving with nginx)
```nginx
server {
    listen 80;
    location / {
        root /usr/share/nginx/html;
        try_files $uri $uri/ /index.html;
    }
    
    # API proxy (optional)
    location /api/ {
        proxy_pass http://backend:5000/api/;
    }
}
```

## Troubleshooting

### Common Issues

#### Video Won't Play
```
Issue: Video element shows loading spinner indefinitely
Solutions:
1. Check HLS URL accessibility: curl http://localhost:8080/live/cam1/stream.m3u8
2. Verify CORS headers on HLS server
3. Check browser console for HLS.js errors
4. Test with a different browser/device
```

#### Overlays Not Appearing
```
Issue: Overlays create successfully but don't show on video
Solutions:
1. Verify #video-overlay-container element exists
2. Check CSS z-index values
3. Ensure overlays have pointer-events: auto
4. Inspect overlay position values (should be positive)
```

#### API Connection Failed
```
Issue: Overlay operations return network errors
Solutions:
1. Verify backend is running: curl http://localhost:5000/api/health
2. Check VITE_API_BASE environment variable
3. Inspect browser Network tab for failed requests
4. Verify CORS configuration on backend
```

#### Build/Development Issues
```
Issue: npm run dev fails to start
Solutions:
1. Clear node_modules: rm -rf node_modules && npm install
2. Check Node.js version: node --version (requires 16+)
3. Verify package.json dependencies
4. Check for port conflicts (default: 5173)
```

### Debug Mode

Enable detailed logging by adding to your component:

```javascript
// Add to VideoPlayer.jsx for HLS debugging
useEffect(() => {
  if (hlsRef.current) {
    hlsRef.current.on(Hls.Events.ERROR, (event, data) => {
      console.error('HLS Error:', data);
    });
  }
}, []);
```

## Contributing

### Development Workflow

1. **Setup development environment**:
   ```bash
   npm install
   cp .env.example .env  # Configure environment
   npm run dev
   ```

2. **Code style**:
   - Use ESLint configuration provided
   - Follow React Hooks best practices
   - Maintain TailwindCSS utility approach

3. **Testing changes**:
   - Test with multiple video sources
   - Verify overlay persistence
   - Check responsive behavior
   - Validate accessibility features

### Component Guidelines

- **Single Responsibility**: Each component has a clear purpose
- **Props Interface**: Use TypeScript-style prop documentation
- **Error Boundaries**: Handle errors gracefully
- **Performance**: Use React.memo and useCallback appropriately

### File Organization

```
src/
├── components/          # Reusable UI components
│   ├── VideoPlayer.jsx   
│   ├── OverlayControls.jsx
│   └── OverlayElement.jsx
├── services/           # API and external service integration
│   └── api.js
├── styles/            # Global styles and themes
│   └── index.css
├── utils/             # Helper functions and utilities
└── App.jsx            # Main application entry point
```
