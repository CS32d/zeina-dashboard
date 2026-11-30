import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";

export default defineConfig(({ mode }) => ({
  devtools: false,

  plugins: [react(), tailwindcss()],

  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },

  server: {
    proxy:
      mode === "mock"
        ? undefined
        : {
            "/api": {
              target:
                "https://event-decoration-rental-production.up.railway.app",
              changeOrigin: true,
              secure: true,
            },
          },
  },
}));
