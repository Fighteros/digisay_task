import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite configuration focused on clarity over cleverness.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
  preview: {
    port: 4173,
  },
});

