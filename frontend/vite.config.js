import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/fetch-repo": "http://127.0.0.1:5000",
      "/classify": "http://127.0.0.1:5000",
      "/issues": "http://127.0.0.1:5000",
      "/recommend": "http://127.0.0.1:5000",
      "/stats": "http://127.0.0.1:5000"
    }
  }
});
