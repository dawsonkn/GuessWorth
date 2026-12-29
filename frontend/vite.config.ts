import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // In dev the browser calls /api on the Vite server, which forwards to FastAPI.
    // Same-origin requests: no CORS issues, no backend URL baked into the bundle.
    proxy: { "/api": "http://127.0.0.1:8000" },
  },
  build: { sourcemap: false },
});
