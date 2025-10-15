from flask import Blueprint, request, jsonify, current_app
from models import overlays_collection, serialize
from bson.objectid import ObjectId
from datetime import datetime
import os
import uuid
import subprocess

api = Blueprint('api', __name__)

def validate_overlay_payload(data):
    """
    Validate overlay input payload. Returns (is_valid, message).
    Expected minimal shape:
      {
        "content": "text or url",
        "position": {"x": 10, "y": 10},
        "size": {"width": 100, "height": 50},
        ...
      }
    """
    if not isinstance(data, dict):
        return False, "JSON body required"
    if 'content' not in data or not isinstance(data['content'], str) or not data['content'].strip():
        return False, "Field 'content' (non-empty string) is required"
    # optional position and size checks
    pos = data.get('position', {})
    if pos and (not isinstance(pos, dict) or 'x' not in pos or 'y' not in pos):
        return False, "Field 'position' must be object with 'x' and 'y'"
    size = data.get('size', {})
    if size and (not isinstance(size, dict) or 'width' not in size or 'height' not in size):
        return False, "Field 'size' must be object with 'width' and 'height'"
    return True, ""

@api.route('/health', methods=['GET'])
def health():
    """Simple health endpoint for checks."""
    return jsonify({"status": "ok"}), 200

@api.route('/overlays', methods=['POST'])
def create_overlay():
    """
    Create a new overlay.
    Body JSON:
      {
        content, name?, type?, position?, size?, zIndex?, styles?, enabled?
      }
    Returns created record with _id.
    """
    data = request.get_json()
    valid, msg = validate_overlay_payload(data)
    if not valid:
        return jsonify({"error": msg}), 400

    now = datetime.utcnow()
    rec = {
        "name": data.get('name'),
        "type": data.get('type', 'text'),
        "content": data.get('content'),
        "position": data.get('position', {"x": 50, "y": 50}),
        "size": data.get('size', {"width": 150, "height": 50}),
        "zIndex": data.get('zIndex', 1),
        "styles": data.get('styles', {}),
        "enabled": data.get('enabled', True),
        "createdAt": now,
        "updatedAt": now
    }
    try:
        res = overlays_collection().insert_one(rec)
        rec['_id'] = str(res.inserted_id)
        return jsonify(rec), 201
    except Exception as e:
        current_app.logger.exception("Failed to create overlay")
        return jsonify({"error": "internal server error"}), 500

@api.route('/overlays', methods=['GET'])
def list_overlays():
    """Return all overlays stored in DB."""
    try:
        docs = list(overlays_collection().find({}))
        for d in docs:
            d['_id'] = str(d['_id'])
        return jsonify(docs), 200
    except Exception:
        current_app.logger.exception("Failed to list overlays")
        return jsonify({"error": "internal server error"}), 500

@api.route('/overlays/<id>', methods=['GET'])
def get_overlay(id):
    """Fetch a single overlay by its ID."""
    try:
        doc = overlays_collection().find_one({"_id": ObjectId(id)})
    except Exception:
        return jsonify({"error": "invalid id"}), 400
    if not doc:
        return jsonify({"error": "Not found"}), 404
    doc['_id'] = str(doc['_id'])
    return jsonify(doc), 200

@api.route('/overlays/<id>', methods=['PUT', 'PATCH'])
def update_overlay(id):
    """Update overlay by ID. Partial updates supported."""
    data = request.get_json()
    if not isinstance(data, dict):
        return jsonify({"error": "JSON body required"}), 400
    # attach updatedAt
    data['updatedAt'] = datetime.utcnow()
    try:
        result = overlays_collection().update_one({"_id": ObjectId(id)}, {"$set": data})
    except Exception:
        return jsonify({"error": "invalid id or update failed"}), 400
    if result.matched_count == 0:
        return jsonify({"error": "Not found"}), 404
    doc = overlays_collection().find_one({"_id": ObjectId(id)})
    doc['_id'] = str(doc['_id'])
    return jsonify(doc), 200

@api.route('/overlays/<id>', methods=['DELETE'])
def delete_overlay(id):
    """Delete overlay by ID."""
    try:
        res = overlays_collection().delete_one({"_id": ObjectId(id)})
    except Exception:
        return jsonify({"error": "invalid id"}), 400
    if res.deleted_count == 0:
        return jsonify({"error": "Not found"}), 404
    return jsonify({"deleted": True}), 200

@api.route('/streams/<stream_id>', methods=['GET'])
def stream_info(stream_id):
    """
    Return a stable HLS URL for a given stream_id.
    The HLS base (eg: nginx host) can be set via env HLS_BASE_URL.
    Default: http://localhost:8080/live
    Example response:
      { "hlsUrl": "http://localhost:8080/live/cam1/stream.m3u8" }
    """
    hls_base = os.environ.get('HLS_BASE_URL', 'http://localhost:8080/live').rstrip('/')
    # sanitize stream_id (very basic)
    safe_id = stream_id.replace('..', '').strip('/')
    hls_url = f"{hls_base}/{safe_id}/stream.m3u8"
    return jsonify({"hlsUrl": hls_url}), 200

@api.route('/streams', methods=['POST'])
def create_stream():
    """
    Create/start a stream conversion for a provided RTSP URL.
    Body JSON:
      { "rtspUrl": "rtsp://...", "streamId": "optional-id" }
    Response: 201 Created
      { "hlsUrl": "http://.../live/<streamId>/stream.m3u8", "streamId": "<streamId>" }
    Notes:
      - This endpoint will attempt to spawn an `ffmpeg` process.
      - The HLS output directory is determined from HLS_OUTPUT_DIR env (default: /var/hls)
      - The public HLS base used in generated URL is HLS_BASE_URL env (default: http://localhost:8080/live)
    """
    data = request.get_json() or {}
    rtsp = data.get('rtspUrl')
    if not rtsp or not isinstance(rtsp, str):
        return jsonify({"error": "Field 'rtspUrl' (string) is required"}), 400

    # pick stream id (optional override)
    stream_id = (data.get("streamId") or str(uuid.uuid4())[:8]).strip()
    if not stream_id:
        stream_id = str(uuid.uuid4())[:8]

    hls_base = os.environ.get('HLS_BASE_URL', 'http://localhost:8080/live').rstrip('/')
    hls_output_dir = os.environ.get('HLS_OUTPUT_DIR', '/var/hls').rstrip('/')

    out_dir = os.path.join(hls_output_dir, stream_id)
    try:
        os.makedirs(out_dir, exist_ok=True)
    except Exception:
        current_app.logger.exception("Failed to create output dir")
        return jsonify({"error": "failed to create output directory"}), 500

    out_path = os.path.join(out_dir, "stream.m3u8")

    # spawn ffmpeg to convert RTSP -> HLS (background)
    try:
        # note: ffmpeg must be available in PATH for this to work.
        subprocess.Popen([
            "ffmpeg",
            "-rtsp_transport", "tcp",
            "-i", rtsp,
            "-c:v", "copy",
            "-c:a", "aac",
            "-ar", "44100",
            "-f", "hls",
            "-hls_time", "2",
            "-hls_list_size", "6",
            "-hls_flags", "delete_segments",
            out_path
        ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    except Exception:
        current_app.logger.exception("Failed to spawn ffmpeg")
        return jsonify({"error": "failed to start ffmpeg"}), 500

    hls_url = f"{hls_base}/{stream_id}/stream.m3u8"
    return jsonify({"hlsUrl": hls_url, "streamId": stream_id}), 201