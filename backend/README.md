# Backend API Documentation

Flask-based REST API for managing livestream overlays and stream information.

## Overview

The backend provides:
- CRUD operations for video overlays
- Stream information resolution (RTSP → HLS)
- On-demand stream conversion via FFmpeg
- MongoDB integration for persistent storage

## Quick Start

### Local Development

1. **Setup Python environment**:
   ```bash
   cd backend
   python -m venv .venv
   source .venv/bin/activate  # Windows: .venv\Scripts\activate
   pip install -r requirements.txt
   ```

2. **Configure environment**:
   ```bash
   # Create .env file
   echo "MONGO_URI=mongodb://localhost:27017/rtsp_app" > .env
   echo "HLS_BASE_URL=http://localhost:8080/live" >> .env
   echo "HLS_OUTPUT_DIR=/var/hls" >> .env
   ```

3. **Start the server**:
   ```bash
   cd app
   python main.py
   ```

4. **Verify installation**:
   ```bash
   curl http://localhost:5000/api/health
   # Expected: {"status": "ok"}
   ```

### Docker Deployment

```bash
# From project root
docker-compose up backend mongo
```

## API Reference

### Base Information
- **Base URL**: `http://localhost:5000/api`
- **Content-Type**: `application/json`
- **Response Format**: JSON

### Health Check

#### GET /api/health
Basic health endpoint for monitoring.

**Response**: `200 OK`
```json
{
  "status": "ok"
}
```

### Overlay Management

#### Create Overlay
**POST /api/overlays**

Create a new video overlay with custom positioning and styling.

**Request Body**:
```json
{
  "content": "Hello World",           // Required: text or URL
  "type": "text",                     // Optional: "text" or "logo"
  "position": {"x": 50, "y": 50},     // Optional: pixel coordinates
  "size": {"width": 150, "height": 50}, // Optional: pixel dimensions
  "zIndex": 1,                        // Optional: layer order
  "enabled": true,                    // Optional: visibility toggle
  "styles": {                         // Optional: custom CSS-like styles
    "backgroundColor": "rgba(0,0,0,0.5)",
    "color": "#ffffff",
    "fontSize": "14px"
  }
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
  "styles": {},
  "createdAt": "2024-01-01T12:00:00.000Z",
  "updatedAt": "2024-01-01T12:00:00.000Z"
}
```

**Error Responses**:
- `400 Bad Request`: Missing or invalid content field
```json
{
  "error": "Field 'content' (non-empty string) is required"
}
```

#### List All Overlays
**GET /api/overlays**

Retrieve all stored overlays.

**Response**: `200 OK`
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "content": "Hello World",
    "type": "text",
    "position": {"x": 50, "y": 50},
    "size": {"width": 150, "height": 50},
    "zIndex": 1,
    "enabled": true,
    "createdAt": "2024-01-01T12:00:00.000Z",
    "updatedAt": "2024-01-01T12:00:00.000Z"
  }
]
```

#### Get Single Overlay
**GET /api/overlays/{id}**

Retrieve a specific overlay by ID.

**Parameters**:
- `id` (path): MongoDB ObjectId

**Response**: `200 OK` (same structure as create)

**Error Responses**:
- `400 Bad Request`: Invalid ObjectId format
- `404 Not Found`: Overlay doesn't exist

#### Update Overlay
**PUT /api/overlays/{id}**

Update an existing overlay. Supports partial updates.

**Request Body** (all fields optional):
```json
{
  "content": "Updated Text",
  "position": {"x": 100, "y": 100},
  "size": {"width": 200, "height": 60},
  "enabled": false
}
```

**Response**: `200 OK` (updated overlay object)

**Error Responses**:
- `400 Bad Request`: Invalid ObjectId or update data
- `404 Not Found`: Overlay doesn't exist

#### Delete Overlay
**DELETE /api/overlays/{id}**

Remove an overlay from the database.

**Parameters**:
- `id` (path): MongoDB ObjectId

**Response**: `200 OK`
```json
{
  "deleted": true
}
```

**Error Responses**:
- `400 Bad Request`: Invalid ObjectId format
- `404 Not Found`: Overlay doesn't exist

### Stream Management

#### Get Stream Information
**GET /api/streams/{streamId}**

Convert a stream ID to an HLS URL for playback.

**Parameters**:
- `streamId` (path): Stream identifier (e.g., "cam1")

**Response**: `200 OK`
```json
{
  "hlsUrl": "http://localhost:8080/live/cam1/stream.m3u8"
}
```

**Usage Example**:
```bash
curl http://localhost:5000/api/streams/cam1
```

#### Create Stream Conversion
**POST /api/streams**

Start FFmpeg conversion from RTSP to HLS format.

**Request Body**:
```json
{
  "rtspUrl": "rtsp://example.com/live/stream",  // Required: source RTSP URL
  "streamId": "custom-stream"                   // Optional: custom ID
}
```

**Response**: `201 Created`
```json
{
  "hlsUrl": "http://localhost:8080/live/custom-stream/stream.m3u8",
  "streamId": "custom-stream"
}
```

**Error Responses**:
- `400 Bad Request`: Missing or invalid RTSP URL
- `500 Internal Server Error`: FFmpeg process failed to start

**Notes**:
- Requires FFmpeg to be available in system PATH
- Creates HLS output in `HLS_OUTPUT_DIR` environment variable location
- FFmpeg process runs in background (fire-and-forget)

## Configuration

### Environment Variables

Create a `.env` file in the backend directory:

```env
# Database
MONGO_URI=mongodb://localhost:27017/rtsp_app

# HLS Configuration
HLS_BASE_URL=http://localhost:8080/live
HLS_OUTPUT_DIR=/var/hls

# Server
PORT=5000
FLASK_ENV=development
```

### MongoDB Schema

#### Overlays Collection

```javascript
{
  _id: ObjectId("..."),
  name: String,                    // Optional display name
  type: String,                    // "text" | "logo"
  content: String,                 // Text content or image URL
  position: {
    x: Number,                     // X coordinate in pixels
    y: Number                      // Y coordinate in pixels
  },
  size: {
    width: Number,                 // Width in pixels
    height: Number                 // Height in pixels
  },
  zIndex: Number,                  // Layer order (higher = on top)
  styles: Object,                  // Custom styling properties
  enabled: Boolean,                // Visibility flag
  createdAt: Date,
  updatedAt: Date
}
```

## Testing

### Manual API Testing

```bash
# Health check
curl http://localhost:5000/api/health

# Create overlay
curl -X POST http://localhost:5000/api/overlays \
  -H "Content-Type: application/json" \
  -d '{"content":"Test Overlay","position":{"x":10,"y":10},"size":{"width":100,"height":50}}'

# List overlays
curl http://localhost:5000/api/overlays

# Update overlay (replace {id} with actual ID)
curl -X PUT http://localhost:5000/api/overlays/{id} \
  -H "Content-Type: application/json" \
  -d '{"content":"Updated Overlay"}'

# Delete overlay
curl -X DELETE http://localhost:5000/api/overlays/{id}

# Stream info
curl http://localhost:5000/api/streams/cam1

# Create stream
curl -X POST http://localhost:5000/api/streams \
  -H "Content-Type: application/json" \
  -d '{"rtspUrl":"rtsp://wowzaec2demo.streamlock.net/vod/mp4:BigBuckBunny_115k.mov"}'
```

### Using Python Requests

```python
import requests

base_url = "http://localhost:5000/api"

# Create overlay
overlay_data = {
    "content": "Python Test",
    "type": "text",
    "position": {"x": 50, "y": 50},
    "size": {"width": 150, "height": 50}
}

response = requests.post(f"{base_url}/overlays", json=overlay_data)
overlay = response.json()
print(f"Created overlay: {overlay['_id']}")

# Update overlay
update_data = {"content": "Updated from Python"}
response = requests.put(f"{base_url}/overlays/{overlay['_id']}", json=update_data)
print(f"Updated overlay: {response.json()}")

# Delete overlay
response = requests.delete(f"{base_url}/overlays/{overlay['_id']}")
print(f"Deleted: {response.json()}")
```

## Error Handling

### Common Error Codes

- **400 Bad Request**: Invalid request data or parameters
- **404 Not Found**: Resource doesn't exist
- **500 Internal Server Error**: Database or server error

### Error Response Format

```json
{
  "error": "Descriptive error message"
}
```

## Dependencies

### Core Dependencies
- **Flask**: Web framework
- **pymongo**: MongoDB driver
- **flask-cors**: Cross-origin resource sharing
- **python-dotenv**: Environment variable loading

### System Requirements
- Python 3.11+
- MongoDB 4.4+
- FFmpeg (for stream conversion)

## Security Considerations

### Input Validation
- All overlay content is validated for type and presence
- ObjectId parameters are validated before database queries
- RTSP URLs are basic-sanitized before FFmpeg execution

### CORS Configuration
- Currently configured for development (allows all origins)
- Update `flask-cors` configuration for production deployment

### Database Security
- Use MongoDB authentication in production
- Configure appropriate network security groups
- Regular backup procedures recommended

## Performance Notes

### Database Queries
- Overlays collection uses default MongoDB indexing
- Consider adding indexes on frequently queried fields for large datasets

### Stream Conversion
- FFmpeg processes run in background without resource limits
- Monitor system resources when handling multiple concurrent streams
- Consider implementing stream cleanup/timeout mechanisms

## Deployment

### Production Configuration

1. **Environment Setup**:
   ```env
   FLASK_ENV=production
   MONGO_URI=mongodb://user:pass@prod-mongo:27017/rtsp_app
   HLS_BASE_URL=https://your-domain.com/live
   ```

2. **WSGI Server** (recommended):
   ```bash
   pip install gunicorn
   gunicorn -w 4 -b 0.0.0.0:5000 main:app
   ```

3. **Docker Production**:
   ```dockerfile
   FROM python:3.11-slim
   # ... copy files
   CMD ["gunicorn", "-w", "4", "-b", "0.0.0.0:5000", "main:app"]
   ```

### Monitoring

- Use Flask's built-in logging for request monitoring
- Monitor MongoDB connection health
- Track FFmpeg process success/failure rates
- Implement health checks for load balancer integration
