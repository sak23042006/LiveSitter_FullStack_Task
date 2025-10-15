# API Documentation - LiveSitter

This document provides detailed information about the LiveSitter REST API endpoints.

## Base Information

- **Base URL**: `http://localhost:5000/api`
- **Content Type**: `application/json`
- **Authentication**: None required (development)

## Health Check

### GET /health

Check API server status.

**Response**: `200 OK`
```json
{
  "status": "ok"
}
```

## Overlay Management

### Create Overlay

**POST** `/overlays`

Create a new overlay element.

#### Request Body

```json
{
  "content": "string (required)",
  "type": "text|logo (optional, default: text)",
  "name": "string (optional)",
  "position": {
    "x": "number (optional, default: 50)",
    "y": "number (optional, default: 50)"
  },
  "size": {
    "width": "number (optional, default: 150 for text, 100 for logo)",
    "height": "number (optional, default: 50 for text, 100 for logo)"
  },
  "zIndex": "number (optional, default: 1)",
  "styles": "object (optional, default: {})",
  "enabled": "boolean (optional, default: true)"
}
```

#### Example Request

```bash
curl -X POST http://localhost:5000/api/overlays \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Welcome to LiveSitter!",
    "type": "text",
    "position": {"x": 100, "y": 50},
    "size": {"width": 200, "height": 60}
  }'
```

#### Response: `201 Created`

```json
{
  "_id": "507f1f77bcf86cd799439011",
  "content": "Welcome to LiveSitter!",
  "type": "text",
  "name": null,
  "position": {"x": 100, "y": 50},
  "size": {"width": 200, "height": 60},
  "zIndex": 1,
  "styles": {},
  "enabled": true,
  "createdAt": "2024-01-01T12:00:00Z",
  "updatedAt": "2024-01-01T12:00:00Z"
}
```

### List All Overlays

**GET** `/overlays`

Retrieve all overlay configurations.

#### Example Request

```bash
curl http://localhost:5000/api/overlays
```

#### Response: `200 OK`

```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "content": "Welcome to LiveSitter!",
    "type": "text",
    "position": {"x": 100, "y": 50},
    "size": {"width": 200, "height": 60},
    "zIndex": 1,
    "enabled": true,
    "createdAt": "2024-01-01T12:00:00Z",
    "updatedAt": "2024-01-01T12:00:00Z"
  }
]
```

### Get Single Overlay

**GET** `/overlays/{id}`

Retrieve a specific overlay by its ID.

#### Parameters

- `id` (path): MongoDB ObjectId of the overlay

#### Example Request

```bash
curl http://localhost:5000/api/overlays/507f1f77bcf86cd799439011
```

#### Response: `200 OK`

Same format as Create Overlay response.

#### Error Responses

- `400 Bad Request`: Invalid ID format
- `404 Not Found`: Overlay not found

### Update Overlay

**PUT** `/overlays/{id}` or **PATCH** `/overlays/{id}`

Update an existing overlay. Supports partial updates.

#### Parameters

- `id` (path): MongoDB ObjectId of the overlay

#### Request Body

Any combination of overlay fields (same as Create Overlay).

#### Example Request

```bash
curl -X PUT http://localhost:5000/api/overlays/507f1f77bcf86cd799439011 \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Updated overlay text",
    "position": {"x": 150, "y": 75}
  }'
```

#### Response: `200 OK`

Updated overlay object with new `updatedAt` timestamp.

#### Error Responses

- `400 Bad Request`: Invalid ID or update data
- `404 Not Found`: Overlay not found

### Delete Overlay

**DELETE** `/overlays/{id}`

Remove an overlay permanently.

#### Parameters

- `id` (path): MongoDB ObjectId of the overlay

#### Example Request

```bash
curl -X DELETE http://localhost:5000/api/overlays/507f1f77bcf86cd799439011
```

#### Response: `200 OK`

```json
{
  "deleted": true
}
```

#### Error Responses

- `400 Bad Request`: Invalid ID format
- `404 Not Found`: Overlay not found

## Stream Management

### Get Stream Information

**GET** `/streams/{streamId}`

Get HLS URL and information for a stream ID.

#### Parameters

- `streamId` (path): Alphanumeric stream identifier

#### Example Request

```bash
curl http://localhost:5000/api/streams/cam1
```

#### Response: `200 OK`

```json
{
  "hlsUrl": "http://localhost:8080/live/cam1/stream.m3u8",
  "streamId": "cam1",
  "isLive": true,
  "status": "ready"
}
```

#### Error Responses

- `400 Bad Request`: Invalid stream ID format
- `404 Not Found`: Stream not found or not ready

### Create Stream

**POST** `/streams`

Create a new HLS stream from RTSP source.

#### Request Body

```json
{
  "rtspUrl": "string (required)",
  "streamId": "string (optional)"
}
```

#### Example Request

```bash
curl -X POST http://localhost:5000/api/streams \
  -H "Content-Type: application/json" \
  -d '{
    "rtspUrl": "rtsp://rtsp.stream/pattern",
    "streamId": "my-stream"
  }'
```

#### Response: `201 Created`

```json
{
  "hlsUrl": "http://localhost:8080/live/my-stream/stream.m3u8",
  "streamId": "my-stream",
  "status": "starting",
  "message": "Stream conversion started. Use /streams/{streamId}/status to check progress."
}
```

#### Error Responses

- `400 Bad Request`: Invalid RTSP URL format
- `500 Internal Server Error`: FFmpeg not available or conversion failed

### Check Stream Status

**GET** `/streams/{streamId}/status`

Check the conversion status of a stream.

#### Parameters

- `streamId` (path): Stream identifier

#### Example Request

```bash
curl http://localhost:5000/api/streams/my-stream/status
```

#### Response: `200 OK`

```json
{
  "status": "ready",
  "message": "Stream is ready for playback",
  "hlsUrl": "http://localhost:8080/live/my-stream/stream.m3u8",
  "streamId": "my-stream"
}
```

#### Status Values

- `starting`: Conversion in progress
- `ready`: Stream available for playback  
- `error`: Conversion failed

#### Error Responses

- `400 Bad Request`: Invalid stream ID format
- `404 Not Found`: Stream not found

## Error Handling

All API endpoints return consistent error responses:

```json
{
  "error": "Description of the error"
}
```

### Common HTTP Status Codes

- `200 OK`: Request successful
- `201 Created`: Resource created successfully
- `400 Bad Request`: Invalid request data
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server error

### Validation Errors

The API validates all input data and returns descriptive error messages:

```json
{
  "error": "Field 'content' (non-empty string) is required"
}
```

## Rate Limiting

Currently no rate limiting is implemented. In production, consider implementing rate limiting to prevent abuse.

## CORS Configuration

The API supports cross-origin requests from configured origins. Default development origins:
- `http://localhost:3000`
- `http://localhost:5173`

## Examples

### Complete Overlay Workflow

1. **Create a text overlay**:
```bash
curl -X POST http://localhost:5000/api/overlays \
  -H "Content-Type: application/json" \
  -d '{"content": "Live Stream", "type": "text"}'
```

2. **List all overlays**:
```bash
curl http://localhost:5000/api/overlays
```

3. **Update position**:
```bash
curl -X PUT http://localhost:5000/api/overlays/OVERLAY_ID \
  -H "Content-Type: application/json" \
  -d '{"position": {"x": 200, "y": 100}}'
```

4. **Delete overlay**:
```bash
curl -X DELETE http://localhost:5000/api/overlays/OVERLAY_ID
```

### Stream Setup Workflow

1. **Check demo stream**:
```bash
curl http://localhost:5000/api/streams/cam1
```

2. **Create RTSP stream**:
```bash
curl -X POST http://localhost:5000/api/streams \
  -H "Content-Type: application/json" \
  -d '{"rtspUrl": "rtsp://example.com/stream"}'
```

3. **Check conversion status**:
```bash
curl http://localhost:5000/api/streams/STREAM_ID/status
```

This completes the API documentation for the LiveSitter application.