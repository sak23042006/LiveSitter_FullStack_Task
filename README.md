# LiveStream Player with Overlays

A full-stack application for playing RTSP/HLS livestreams with customizable overlays. Built with React frontend, Flask backend, and MongoDB database.

## Features

- 🎥 **RTSP/HLS Stream Playback**: Play livestreams from RTSP URLs or HLS playlists
- 🎛️ **Video Controls**: Play, pause, volume adjustment with timeline persistence
- 🏷️ **Custom Overlays**: Add text or logo overlays on top of the video
- 📐 **Interactive Positioning**: Drag and resize overlays in real-time
- 💾 **Persistent Storage**: Save overlay configurations to MongoDB
- 🔄 **CRUD Operations**: Full create, read, update, delete for overlays
- 💽 **Session Persistence**: Remember video URL and timeline position

## Tech Stack

- **Frontend**: React 19, Vite, TailwindCSS, HLS.js
- **Backend**: Flask (Python), MongoDB
- **Streaming**: FFmpeg, Nginx (HLS serving)
- **Deployment**: Docker Compose

## Quick Start

### Using Docker Compose (Recommended)

1. **Clone and start the application**:
   ```bash
   git clone <repository-url>
   cd LiveSitter_FullStack_Task
   docker-compose up --build
   ```

2. **Access the application**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - HLS Stream: http://localhost:8080/live/cam1/stream.m3u8

3. **Test streaming**:
   - Paste `cam1` or `http://localhost:8080/live/cam1/stream.m3u8` in the input
   - Click "Play" to start the demo stream

### Manual Setup

#### Prerequisites
- Node.js 18+
- Python 3.11+
- MongoDB
- FFmpeg (for RTSP conversion)

#### Backend Setup
```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cd app
python main.py
```

#### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## Usage Guide

### Playing Streams

1. **Enter Stream URL**: In the input field, enter one of:
   - RTSP URL: `rtsp://example.com/stream`
   - HLS URL: `http://example.com/playlist.m3u8`
   - Stream ID: `cam1` (for demo stream)

2. **Video Controls**: Use the built-in video controls for play/pause and volume
3. **Timeline Persistence**: The video will resume from where you left off after page refresh

### Managing Overlays

1. **Add Text Overlay**:
   - Select "📝 Text Overlay" from dropdown
   - Enter your text
   - Click "Add Overlay"

2. **Add Logo Overlay**:
   - Select "🖼️ Logo URL" from dropdown
   - Enter image URL
   - Click "Add Overlay"

3. **Position & Resize**:
   - Hover over overlay to see drag handle
   - Drag to reposition
   - Use resize handle (bottom-right corner) to resize

4. **Edit Overlays**:
   - Click "Edit" button on any overlay
   - Modify content or type
   - Click "Save" to update

5. **Delete Overlays**:
   - Click "Del" button to remove overlay

## API Documentation

### Base URL
- Local: `http://localhost:5000/api`
- Docker: `http://localhost:5000/api`

### Overlay Endpoints

#### Create Overlay
```http
POST /api/overlays
Content-Type: application/json

{
  "content": "Hello World",
  "type": "text",
  "position": {"x": 50, "y": 50},
  "size": {"width": 150, "height": 50},
  "zIndex": 1,
  "enabled": true
}
```

**Response**: `201 Created`
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "content": "Hello World",
  "type": "text",
  "position": {"x": 50, "y": 50},
  "size": {"width": 150, "height": 50},
  "zIndex": 1,
  "enabled": true,
  "createdAt": "2024-01-01T12:00:00Z",
  "updatedAt": "2024-01-01T12:00:00Z"
}
```

#### List All Overlays
```http
GET /api/overlays
```

**Response**: `200 OK`
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "content": "Hello World",
    "type": "text",
    "position": {"x": 50, "y": 50},
    "size": {"width": 150, "height": 50}
  }
]
```

#### Get Single Overlay
```http
GET /api/overlays/{id}
```

**Response**: `200 OK` (same as create response)

#### Update Overlay
```http
PUT /api/overlays/{id}
Content-Type: application/json

{
  "content": "Updated Text",
  "position": {"x": 100, "y": 100}
}
```

**Response**: `200 OK` (updated overlay object)

#### Delete Overlay
```http
DELETE /api/overlays/{id}
```

**Response**: `200 OK`
```json
{"deleted": true}
```

### Stream Endpoints

#### Get Stream Info
```http
GET /api/streams/{streamId}
```

**Response**: `200 OK`
```json
{
  "hlsUrl": "http://localhost:8080/live/cam1/stream.m3u8"
}
```

#### Create Stream (RTSP → HLS)
```http
POST /api/streams
Content-Type: application/json

{
  "rtspUrl": "rtsp://example.com/stream",
  "streamId": "custom-id" // optional
}
```

**Response**: `201 Created`
```json
{
  "hlsUrl": "http://localhost:8080/live/custom-id/stream.m3u8",
  "streamId": "custom-id"
}
```

### Error Responses

All endpoints return appropriate HTTP status codes:
- `400 Bad Request`: Invalid input data
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server error

Example error response:
```json
{
  "error": "Field 'content' (non-empty string) is required"
}
```

## Testing Stream URLs

### Demo Streams
- **Built-in Demo**: Use stream ID `cam1`
- **Public HLS**: `https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8`
- **Public RTSP**: `rtsp://wowzaec2demo.streamlock.net/vod/mp4:BigBuckBunny_115k.mov`

### RTSP Test Services
- **RTSP.me**: Create temporary RTSP streams from video files
- **Wowza Test Streams**: Various public RTSP endpoints

## Troubleshooting

### Stream Won't Play
- Check if URL is accessible
- Verify HLS playlist is generating: `curl http://localhost:8080/live/cam1/stream.m3u8`
- Check browser console for HLS.js errors

### Overlays Not Saving
- Ensure MongoDB is running
- Check backend logs: `docker-compose logs backend`
- Verify API connectivity: `curl http://localhost:5000/api/health`

### FFmpeg Issues
- Check ffmpeg logs: `docker-compose logs ffmpeg`
- Ensure RTSP source is reachable
- Verify volume mounts for HLS output

## Development

### Project Structure
```
├── frontend/          # React application
│   ├── src/
│   │   ├── components/
│   │   └── services/
├── backend/           # Flask API
│   └── app/
├── nginx/            # HLS serving configuration
├── ffmpeg/           # Stream conversion scripts
└── docker-compose.yml
```

### Environment Variables

#### Backend (.env)
```env
MONGO_URI=mongodb://localhost:27017/rtsp_app
HLS_BASE_URL=http://localhost:8080/live
HLS_OUTPUT_DIR=/var/hls
PORT=5000
```

#### Frontend (.env)
```env
VITE_API_BASE=http://localhost:5000/api
VITE_HLS_BASE=http://localhost:8080/live
```

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit a Pull Request

## License

This project is licensed under the MIT License.