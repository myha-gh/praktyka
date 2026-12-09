import { fileURLToPath, URL } from "node:url"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { VitePWA } from "vite-plugin-pwa"

export default defineConfig({
  server: { proxy: { "/api": { target: "http://127.0.0.1:3000", changeOrigin: true, rewrite: path => path.replace(/^\/api/, "") } } },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: "auto",
      pwaAssets: { config: true },
      manifest: {
        name: "Практика",
        short_name: "Практика",
        description: "Проекти, розклад, нотатки та завдання студента",
        lang: "uk",
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: "#141416",
        theme_color: "#0b0b0c",
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,ico,woff2}"],
        navigateFallback: "/index.html",
      },
    }),
  ],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
})
