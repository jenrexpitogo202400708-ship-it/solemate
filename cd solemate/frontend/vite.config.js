
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  envDir: "..",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: null,
      includeAssets: ["offline.html"],
      manifest: {
        name: "SoleMate Shoe Store",
        short_name: "SoleMate",
        description: "Find your perfect pair at SoleMate.",
        start_url: "/",
        scope: "/",
        display: "standalone",
        orientation: "portrait",
        theme_color: "#171717",
        background_color: "#f8f7f3",
        icons: [
          {
            src: "/icons/icon-192.png",
            sizes: "192x192",
            type: "image/png"
          },
          {
            src: "/icons/icon-512.png",
            sizes: "512x512",
            type: "image/png"
          },
          {
            src: "/icons/icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable"
          }
        ]
      },
      workbox: {
        navigateFallback: "/index.html",
        globPatterns: ["**/*.{js,css,html,ico,jpg,jpeg,png,svg,webp}"],
        runtimeCaching: [
          {
            urlPattern: ({ url }) =>
              url.pathname.startsWith("/api/products"),
            handler: "NetworkFirst",
            options: {
              cacheName: "solemate-products",
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 86400
              }
            }
          },
          {
            urlPattern: /\.(?:png|jpg|jpeg|webp|svg)$/i,
            handler: "CacheFirst",
            options: {
              cacheName: "solemate-images",
              expiration: {
                maxEntries: 60,
                maxAgeSeconds: 2592000
              }
            }
          }
        ]
      }
    })
  ],
  server: {
    proxy: {
      "/api": "http://localhost:3000"
    }
  }
});
