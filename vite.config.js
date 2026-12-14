import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    target: "es2020",
    cssCodeSplit: true,
    // Spline runtime (lazy, yalnızca 3D sahne için) tek başına ~2 MB; uyarıyı ona göre ayarla.
    chunkSizeWarningLimit: 2100,
    rolldownOptions: {
      output: {
        // Uzun süre önbelleklenebilen, nadiren değişen vendor chunk'ları.
        // Spline yalnızca dinamik import ile yüklendiği için burada ele alınmaz;
        // kendi lazy chunk'ında kalır ve ilk yüklemeye dahil olmaz.
        codeSplitting: {
          groups: [
            {
              name: "react-vendor",
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 20,
            },
            {
              name: "i18n",
              test: /node_modules[\\/](i18next|react-i18next|i18next-browser-languagedetector|html-parse-stringify|void-elements)[\\/]/,
              priority: 10,
            },
          ],
        },
      },
    },
  },
});
