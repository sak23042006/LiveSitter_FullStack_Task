# Backend - Flask API

Flask-based REST API for overlay management and stream conversion.

**Features**: CRUD overlays, RTSP→HLS conversion, MongoDB storage

## 🚀 Quick Start

**Local Development**:
```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cd app && python main.py
```

**Docker**: `docker-compose up backend mongo` (from project root)

**Test**: `curl http://localhost:5000/api/health`

## 🔌 API Endpoints

**Base URL**: `http://localhost:5000/api`

**Overlays**:
- `GET /overlays` - List all
- `POST /overlays` - Create new
- `PUT /overlays/{id}` - Update  
- `DELETE /overlays/{id}` - Delete

**Streams**:
- `GET /streams/{id}` - Get HLS URL
- `POST /streams` - Convert RTSP→HLS

**Quick Examples**:
```bash
# Health check
curl http://localhost:5000/api/health

# Create overlay
curl -X POST http://localhost:5000/api/overlays \
  -H "Content-Type: application/json" \
  -d '{"content":"Test","position":{"x":10,"y":10}}'

# Get stream info
curl http://localhost:5000/api/streams/cam1
```

📋 **Complete API Reference**: [../API_DOCUMENTATION.md](../API_DOCUMENTATION.md)

## ⚙️ Configuration

**Environment Variables** (create `.env`):
```env
MONGO_URI=mongodb://localhost:27017/rtsp_app
HLS_BASE_URL=http://localhost:8080/live
HLS_OUTPUT_DIR=/var/hls
PORT=5000
```

**Database Schema**: MongoDB collection `overlays` with position, size, content fields

## 🧪 Testing

**Manual Testing**:
```bash
# Test endpoints
curl http://localhost:5000/api/health
curl -X POST http://localhost:5000/api/overlays -d '{"content":"Test"}' -H "Content-Type: application/json"
curl http://localhost:5000/api/overlays
```

**Dependencies**: Flask, pymongo, flask-cors, python-dotenv  
**Requirements**: Python 3.11+, MongoDB 4.4+, FFmpeg (optional)

## 🚀 Production

**WSGI Server**: `gunicorn -w 4 -b 0.0.0.0:5000 main:app`  
**Environment**: Set `FLASK_ENV=production` and secure MongoDB URI  
**Security**: Configure CORS origins for production domains
