import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  // Get environment variables
  const apiBase = mode === 'development' ? 'http://localhost:5000' : 'http://backend:5000';
  
  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      host: '0.0.0.0',
      proxy: {
        "/api": apiBase,
        "/stream": apiBase
      }
    }
  };
});
