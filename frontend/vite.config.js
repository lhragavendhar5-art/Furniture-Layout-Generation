import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/** FastAPI backend (use 8001 if 8000 is already in use). */
const API_TARGET = "http://127.0.0.1:8001";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": API_TARGET,
      "/generate-layout": API_TARGET,
      "/health": API_TARGET,
    },
  },
  preview: {
    port: 5173,
    proxy: {
      "/api": API_TARGET,
      "/generate-layout": API_TARGET,
      "/health": API_TARGET,
    },
  },
});
