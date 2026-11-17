import { defineConfig } from "astro/config";
import vercel from "@astrojs/vercel";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  output: "server",
  adapter: vercel(),
  security: {
    // Handled with proxy-aware Origin + Sec-Fetch-Site validation in src/middleware.ts
    checkOrigin: false,
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
