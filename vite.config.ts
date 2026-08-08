import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  resolve: {
    alias: {
      "#site-content": fileURLToPath(
        new URL(
          mode === "public" ? "./.generated/content.public.ts" : "./src/content.review.ts",
          import.meta.url,
        ),
      ),
    },
  },
}));
