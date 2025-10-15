# LiveSitter - Livestream Player with Overlays

Professional livestream player with customizable text and logo overlays. Built with React, Flask, and MongoDB.

## ✨ Features

🎥 **Stream Support** - RTSP/HLS livestreams with automatic conversion  
🏷️ **Custom Overlays** - Interactive text and logo positioning  
🎛️ **Video Controls** - Play, pause, volume with timeline persistence  
� **CRUD API** - Full overlay management with persistent storage  

**Tech Stack**: React 19 + Flask + MongoDB + HLS.js + Docker

## 🚀 Quick Start

**Option 1: Docker (Recommended)**
```bash
git clone <repository-url>
cd LiveSitter_FullStack_Task
docker-compose up --build
```

**Option 2: Local Development**
```bash
# Prerequisites: Node.js 18+, Python 3.11+, MongoDB

# Backend
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cd app && python main.py

# Frontend (new terminal)
cd frontend
npm install && npm run dev
```

**Access Points:**
- 🖥️ **App**: http://localhost:3000
- 🔧 **API**: http://localhost:5000/api/health
- 📺 **Stream**: http://localhost:8080/live/cam1/stream.m3u8

## 📖 Quick Usage

**Stream Input**: Enter RTSP URL, HLS URL, or stream ID (`cam1` for demo)  
**Add Overlays**: Choose text/logo type, enter content, click "Add Overlay"  
**Position**: Drag overlays to reposition, resize with bottom-right handle  
**Manage**: Edit content or delete overlays using the control panel

**Test Streams**:
- Demo: `cam1`
- Public HLS: `https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8`
- RTSP: `rtsp://wowzaec2demo.streamlock.net/vod/mp4:BigBuckBunny_115k.mov`

## 🔧 API Overview

**Base URL**: `http://localhost:5000/api`

**Overlay CRUD**:
- `GET /overlays` - List all overlays
- `POST /overlays` - Create overlay
- `PUT /overlays/{id}` - Update overlay  
- `DELETE /overlays/{id}` - Delete overlay

**Stream Management**:
- `GET /streams/{id}` - Get HLS URL for stream ID
- `POST /streams` - Convert RTSP to HLS

**Quick Test**:
```bash
# Health check
curl http://localhost:5000/api/health

# Create overlay
curl -X POST http://localhost:5000/api/overlays \
  -H "Content-Type: application/json" \
  -d '{"content":"Test","position":{"x":10,"y":10}}'
```

📋 **Full API Documentation**: See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)

## 🏗️ Project Structure

```
LiveSitter_FullStack_Task/
├── frontend/              # React app (port 3000)
├── backend/              # Flask API (port 5000) 
├── nginx/               # HLS server (port 8080)
├── ffmpeg/              # Stream conversion
├── docker-compose.yml   # Full stack setup
├── API_DOCUMENTATION.md # Complete API reference
└── USER_DOCUMENTATION.md # User guide & troubleshooting
```

## 📚 Documentation

- **[API Documentation](./API_DOCUMENTATION.md)** - Complete REST API reference
- **[User Guide](./USER_DOCUMENTATION.md)** - Usage instructions & troubleshooting
- **[Frontend README](./frontend/README.md)** - React development details
- **[Backend README](./backend/README.md)** - Flask API details

## 🛠️ Development

**Environment Setup**: Copy `.env.example` and configure variables  
**Docker Logs**: `docker-compose logs [service]` to debug issues  
**Local Development**: See individual frontend/backend READMEs

## 🤝 Contributing

1. Fork repository
2. Create feature branch: `git checkout -b feature/name`  
3. Commit & push changes
4. Submit Pull Request

**License**: MIT