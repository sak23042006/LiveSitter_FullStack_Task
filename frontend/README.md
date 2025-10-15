# Frontend - React App

React-based livestream player with interactive overlay management.

**Features**: HLS.js video player, interactive overlays, drag & resize, TailwindCSS UI

## 🚀 Development

```bash
npm install
npm run dev          # Development server (port 5173)
npm run build        # Production build
npm run preview      # Test build locally
```

**Environment** (create `.env`):
```env
VITE_API_BASE=http://localhost:5000/api
VITE_HLS_BASE=http://localhost:8080/live
```

## ✨ Key Features

- **Video Player**: HLS.js integration with RTSP support
- **Interactive Overlays**: Drag, resize, and edit text/logo overlays  
- **Responsive UI**: Split layout (75% video, 25% controls)
- **Real-time Updates**: Changes persist to backend immediately

## 📖 Usage

**Stream Input**: Enter RTSP, HLS URL, or stream ID (`cam1` for demo)  
**Add Overlays**: Select text/logo type → enter content → "Add Overlay"  
**Position/Resize**: Drag overlays, use bottom-right handle to resize  
**Edit/Delete**: Use buttons in overlay list panel

## 🏗️ Architecture

**Components**: `App.jsx` → `VideoPlayer.jsx` + `OverlayControls.jsx` → `OverlayElement.jsx`

**Tech Stack**:
- **Video**: HLS.js + HTML5 video
- **Interactions**: react-draggable + react-resizable  
- **UI**: TailwindCSS + CSS transitions
- **State**: React hooks + Axios API calls

## 🔧 Development

**State Management**: React hooks + Axios for API integration  
**Data Flow**: User action → Component state → API call → UI update  
**Browser Support**: Chrome, Firefox, Safari, Edge (HLS.js fallbacks)

## 🔧 Configuration & Build

**Vite Config**: React + TailwindCSS plugins, dev proxy for API calls  
**Dependencies**: React 19, HLS.js, react-draggable, react-resizable, TailwindCSS  
**Browser Support**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+

## 🚀 Deployment

**Static Build**: `npm run build` → deploy `dist/` folder  
**Docker**: Multi-stage build with nginx serving  
**Production**: Update environment variables for API endpoints

📋 **Detailed Guide**: See [../USER_DOCUMENTATION.md](../USER_DOCUMENTATION.md) for usage instructions
