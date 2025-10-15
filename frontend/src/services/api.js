// APIService - central axios wrapper for frontend API calls.
// Uses VITE_API_BASE environment variable (set in .env or docker-compose).
import axios from "axios";

const BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000/api";

const client = axios.create({
  baseURL: BASE,
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
});

export async function getOverlays() {
  const res = await client.get("/overlays");
  return res.data;
}

export async function createOverlay(payload) {
  const res = await client.post("/overlays", payload);
  return res.data;
}

export async function updateOverlay(id, payload) {
  const res = await client.put(`/overlays/${id}`, payload);
  return res.data;
}

export async function deleteOverlay(id) {
  const res = await client.delete(`/overlays/${id}`);
  return res.data;
}

export async function getStreamInfo(streamId) {
  const res = await client.get(`/streams/${encodeURIComponent(streamId)}`);
  return res.data;
}

export async function createStream(rtspUrl, streamId = undefined) {
  const payload = { rtspUrl };
  if (streamId) payload.streamId = streamId;
  const res = await client.post(`/streams`, payload);
  return res.data;
}

export default client;
