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
      { "hlsUrl": "http://localhost:8080/live/cam1/stream.m3u8", "isLive": true }
    """
    # Validate stream_id
    if not stream_id or len(stream_id.strip()) == 0:
        return jsonify({"error": "Stream ID is required"}), 400
    
    # Sanitize stream_id more thoroughly
    import re
    safe_id = re.sub(r'[^a-zA-Z0-9_-]', '', stream_id.strip())
    if not safe_id:
        return jsonify({"error": "Invalid stream ID format"}), 400
    
    # Check if the stream directory exists
    hls_output_dir = os.environ.get('HLS_OUTPUT_DIR', '/var/hls').rstrip('/')
    stream_dir = os.path.join(hls_output_dir, safe_id)
    
    if not os.path.exists(stream_dir):
        return jsonify({"error": f"Stream '{safe_id}' not found"}), 404
    
    # Check if the stream file exists
    stream_file = os.path.join(stream_dir, "stream.m3u8")
    if not os.path.exists(stream_file):
        return jsonify({"error": f"Stream '{safe_id}' is not ready yet"}), 404
    
    hls_base = os.environ.get('HLS_BASE_URL', 'http://localhost:8080/live').rstrip('/')
    hls_url = f"{hls_base}/{safe_id}/stream.m3u8"
    
    return jsonify({
        "hlsUrl": hls_url, 
        "streamId": safe_id,
        "isLive": True,
        "status": "ready"
    }), 200

@api.route('/streams/<stream_id>/status', methods=['GET'])
def stream_status(stream_id):
    """
    Check the status of a stream conversion.
    Returns: { "status": "starting|ready|error", "message": "...", "hlsUrl": "..." }
    """
    import re
    safe_id = re.sub(r'[^a-zA-Z0-9_-]', '', stream_id.strip())
    if not safe_id:
        return jsonify({"error": "Invalid stream ID format"}), 400
    
    hls_output_dir = os.environ.get('HLS_OUTPUT_DIR', '/var/hls').rstrip('/')
    hls_base = os.environ.get('HLS_BASE_URL', 'http://localhost:8080/live').rstrip('/')
    
    stream_dir = os.path.join(hls_output_dir, safe_id)
    stream_file = os.path.join(stream_dir, "stream.m3u8")
    
    if not os.path.exists(stream_dir):
        return jsonify({"status": "error", "message": "Stream not found"}), 404
    
    # Check for FFmpeg error log first
    error_log = os.path.join(stream_dir, "ffmpeg.log")
    if os.path.exists(error_log):
        try:
            with open(error_log, 'r') as f:
                log_content = f.read()
            
            # Check for common error patterns
            if "Failed to resolve hostname" in log_content:
                return jsonify({
                    "status": "error",
                    "message": "DNS resolution failed - cannot reach the RTSP server hostname"
                }), 400
            elif "Connection timed out" in log_content or "Connection refused" in log_content:
                return jsonify({
                    "status": "error", 
                    "message": "Cannot connect to RTSP server - check URL and server availability"
                }), 400
            elif "Error opening input" in log_content:
                return jsonify({
                    "status": "error",
                    "message": "Invalid RTSP stream - check URL format and credentials"
                }), 400
        except Exception:
            pass
    
    if os.path.exists(stream_file):
        # Check if file has content (ffmpeg has started writing)
        try:
            with open(stream_file, 'r') as f:
                content = f.read().strip()
            if content and "#EXTM3U" in content:
                hls_url = f"{hls_base}/{safe_id}/stream.m3u8"
                return jsonify({
                    "status": "ready",
                    "message": "Stream is ready for playback",
                    "hlsUrl": hls_url,
                    "streamId": safe_id
                }), 200
        except Exception:
            pass
    
    return jsonify({
        "status": "starting", 
        "message": "Stream conversion in progress"
    }), 200

@api.route('/streams', methods=['POST'])
def create_stream():
    """
    Create/start a stream conversion for a provided RTSP URL.
    Body JSON:
      { "rtspUrl": "rtsp://...", "streamId": "optional-id" }
    Response: 201 Created
      { "hlsUrl": "http://.../live/<streamId>/stream.m3u8", "streamId": "<streamId>", "status": "starting" }
    Notes:
      - This endpoint will attempt to spawn an `ffmpeg` process.
      - The HLS output directory is determined from HLS_OUTPUT_DIR env (default: /var/hls)
      - The public HLS base used in generated URL is HLS_BASE_URL env (default: http://localhost:8080/live)
    """
    data = request.get_json() or {}
    rtsp = data.get('rtspUrl')
    if not rtsp or not isinstance(rtsp, str):
        return jsonify({"error": "Field 'rtspUrl' (string) is required"}), 400

    # Validate RTSP URL format
    if not rtsp.startswith('rtsp://'):
        return jsonify({"error": "Invalid RTSP URL format. Must start with 'rtsp://'"}), 400

    # pick stream id (optional override)
    stream_id = (data.get("streamId") or str(uuid.uuid4())[:8]).strip()
    if not stream_id:
        stream_id = str(uuid.uuid4())[:8]
    
    # Sanitize stream_id
    import re
    safe_stream_id = re.sub(r'[^a-zA-Z0-9_-]', '', stream_id)
    if not safe_stream_id:
        safe_stream_id = str(uuid.uuid4())[:8]

    hls_base = os.environ.get('HLS_BASE_URL', 'http://localhost:8080/live').rstrip('/')
    hls_output_dir = os.environ.get('HLS_OUTPUT_DIR', '/var/hls').rstrip('/')

    out_dir = os.path.join(hls_output_dir, safe_stream_id)
    try:
        os.makedirs(out_dir, exist_ok=True)
        # Set proper permissions for the directory
        os.chmod(out_dir, 0o755)
    except Exception as e:
        current_app.logger.exception(f"Failed to create output dir: {e}")
        return jsonify({"error": f"Failed to create output directory: {str(e)}"}), 500

    out_path = os.path.join(out_dir, "stream.m3u8")
    
    # Create error log file for debugging
    error_log = os.path.join(out_dir, "ffmpeg.log")

    # Check if ffmpeg is available with more detailed checking
    try:
        result = subprocess.run(
            ["ffmpeg", "-version"], 
            capture_output=True, 
            check=True, 
            timeout=10,
            text=True
        )
        current_app.logger.info(f"FFmpeg available: {result.stdout.split()[0:3]}")
    except subprocess.CalledProcessError as e:
        current_app.logger.error(f"FFmpeg failed: {e.stderr}")
        return jsonify({"error": f"FFmpeg is not working properly: {e.stderr}"}), 500
    except FileNotFoundError:
        current_app.logger.error("FFmpeg not found in PATH")
        return jsonify({"error": "FFmpeg is not installed on the server"}), 500
    except subprocess.TimeoutExpired:
        current_app.logger.error("FFmpeg version check timed out")
        return jsonify({"error": "FFmpeg is not responding"}), 500

    # Test network connectivity to the RTSP source
    import urllib.parse
    parsed_url = urllib.parse.urlparse(rtsp)
    hostname = parsed_url.hostname
    port = parsed_url.port or 554  # Default RTSP port
    
    if hostname:
        try:
            import socket
            current_app.logger.info(f"Testing connectivity to {hostname}:{port}")
            sock = socket.create_connection((hostname, port), timeout=10)
            sock.close()
            current_app.logger.info(f"Network connectivity to {hostname}:{port} successful")
        except socket.gaierror as e:
            current_app.logger.error(f"DNS resolution failed for {hostname}: {e}")
            return jsonify({"error": f"Cannot resolve hostname '{hostname}'. Please check the RTSP URL or try again later."}), 400
        except socket.timeout:
            current_app.logger.error(f"Connection timeout to {hostname}:{port}")
            return jsonify({"error": f"Connection timeout to '{hostname}:{port}'. The RTSP server may be down or unreachable."}), 400
        except Exception as e:
            current_app.logger.error(f"Network connectivity test failed: {e}")
            return jsonify({"error": f"Cannot connect to '{hostname}:{port}': {str(e)}"}), 400

    # Clean up any existing files
    try:
        for file in os.listdir(out_dir):
            if file.endswith(('.m3u8', '.ts')):
                os.remove(os.path.join(out_dir, file))
    except Exception as e:
        current_app.logger.warning(f"Failed to clean existing files: {e}")

    # spawn ffmpeg to convert RTSP -> HLS (background)
    try:
        # Use more robust ffmpeg parameters with timeout and error recovery
        cmd = [
            "ffmpeg",
            "-y",  # Overwrite output files
            "-rtsp_transport", "tcp",
            "-rtsp_flags", "prefer_tcp",
            "-timeout", "30000000",  # 30 second timeout for connection (microseconds)
            "-re",  # Read input at its native frame rate
            "-i", rtsp,
            "-c:v", "copy",  # Try copy first for better performance
            "-c:a", "aac",
            "-ar", "44100",
            "-ac", "2",
            "-f", "hls",
            "-hls_time", "4",  # Slightly longer segments for stability
            "-hls_list_size", "10",  # More segments in playlist for buffering
            "-hls_flags", "delete_segments+round_durations+split_by_time",
            "-hls_allow_cache", "0",
            "-hls_segment_filename", os.path.join(out_dir, "segment%03d.ts"),
            "-hls_playlist_type", "event",  # Better for live streams
            out_path
        ]
        
        current_app.logger.info(f"Starting FFmpeg with command: {' '.join(cmd[:10])}...")  # Log partial command for security
        
        # Start process with error logging
        with open(error_log, 'w') as log_file:
            process = subprocess.Popen(
                cmd, 
                stdout=log_file, 
                stderr=subprocess.STDOUT,
                preexec_fn=None if os.name == 'nt' else os.setsid,
                cwd=out_dir
            )
            
        current_app.logger.info(f"Started FFmpeg process {process.pid} for stream {safe_stream_id}")
            
    except Exception as e:
        current_app.logger.exception(f"Failed to spawn ffmpeg: {e}")
        return jsonify({"error": f"Failed to start stream conversion: {str(e)}"}), 500

    hls_url = f"{hls_base}/{safe_stream_id}/stream.m3u8"
    return jsonify({
        "hlsUrl": hls_url, 
        "streamId": safe_stream_id,
        "status": "starting",
        "message": "Stream conversion started. Use /streams/{streamId}/status to check progress."
    }), 201