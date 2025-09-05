// vite.config.ts
/// <reference types="node" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Ortam değişkeni ile kontrol (HTTPS=true ise https açılır)
const useHttps = String(process.env.HTTPS).toLowerCase() === "true";

// ESM'de __dirname yok → üretelim
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Sertifika yolları
const keyFile = path.resolve(__dirname, "certs/localhost-key.pem");
const certFile = path.resolve(__dirname, "certs/localhost-cert.pem");

// Sertifikalar varsa https objesi, yoksa undefined (HTTP'ye düşer)
const httpsOptions =
  useHttps && fs.existsSync(keyFile) && fs.existsSync(certFile)
    ? { key: fs.readFileSync(keyFile), cert: fs.readFileSync(certFile) }
    : undefined;

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ["lucide-react"],
  },
  server: {
    host: "localhost",
    port: 5173,
    strictPort: true,
    hmr: { protocol: httpsOptions ? "wss" : "ws" }, // HTTPS seçilirse WSS
    https: httpsOptions, // undefined => HTTP, obje => HTTPS

    // 🔑 Proxy ayarı eklendi
    proxy: {
      "/api": {
        target: "https://api.saglikhub.com.tr",
        changeOrigin: true,
      },
    },
  },
});
