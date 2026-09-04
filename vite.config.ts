import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";
import tailwindcss from '@tailwindcss/vite'
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
  base: process.env.BASE_URL || '/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": resolve(__dirname, "./src"),
      "@forepaas": path.resolve(__dirname, "forepaas"),
    },
    // Force Vite to resolve these packages from this project's node_modules,
    // even when imported from files outside the project root (../../modules/)
    dedupe: [
      "react",
      "react-dom",
      "react-router-dom",
      "react-i18next",
      "react-day-picker",
      "i18next",
      "i18next-browser-languagedetector",
      "zustand",
      "zxcvbn",
      "axios",
      "date-fns",
      "lodash",
      "lucide-react",
      "recharts",
      "sonner",
      "@tanstack/react-query",
      "@tanstack/react-table",
    ],
  },
  server: {
    port: 3333,
    fs: {
      allow: [
        // Allow serving files from the modules directory
        resolve(__dirname, "../../"),
      ],
    },
  },
});