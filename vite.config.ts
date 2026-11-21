import { defineConfig } from "vite";
import { applySocialMeta, resolveSocialOrigin } from "./scripts/social-meta.ts";

export default defineConfig({
  server: { host: true, port: 5173 },
  preview: { host: true, port: 4173 },
  build: { target: "es2022" },
  plugins: [
    {
      name: "social-meta",
      transformIndexHtml(html) {
        return applySocialMeta(html, resolveSocialOrigin());
      },
    },
  ],
});

