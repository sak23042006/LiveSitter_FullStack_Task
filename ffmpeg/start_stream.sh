#!/bin/sh
set -e

# EDIT THIS RTSP/HLS URL for testing (default: reliable public HLS)
# You can override by setting RTSP_URL env when running the container.
RTSP_URL="${RTSP_URL:-https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8}"
OUTDIR="/var/hls/cam1"
mkdir -p "$OUTDIR"

# remove old files
rm -f $OUTDIR/*

echo "Starting FFmpeg to convert input -> HLS for $RTSP_URL"
ffmpeg -i "$RTSP_URL" \
  -c:v copy -c:a aac -ar 44100 -f hls \
  -hls_time 2 -hls_list_size 6 -hls_flags delete_segments \
  "$OUTDIR/stream.m3u8"