// src/lib/api.ts
import axios from "axios";

// .env -> VITE_API_BASE_URL (tercih) ya da VITE_API_URL
const raw =
  (import.meta as any)?.env?.VITE_API_BASE_URL ||
  (import.meta as any)?.env?.VITE_API_URL ||
  "";

function sanitizeBase(u: string): string {
  let s = String(u || "").trim();

  if (!s) return s;
  s = s.replace(/\s+/g, "");

  if (/^https?:\/\/?$/.test(s)) return "";

  // Protokol düzeltmeleri
  s = s.replace(/^https\/\//i, "https://");
  s = s.replace(/^http\/\//i, "http://");
  s = s.replace(/^http:\/\/https:\/\//i, "https://");
  s = s.replace(/^https:\/\/http:\/\//i, "http://");
  s = s.replace(/^http:\/\/https\/\//i, "https://");
  s = s.replace(/^https:\/\/http\/\//i, "http://");

  // Fazla / temizle
  s = s.replace(/\/+$/, "");

  if (s.includes("://") && !s.match(/^https?:\/\/[^\/]+/)) {
    console.warn("Geçersiz URL tespit edildi, fallback kullanılacak:", s);
    return "";
  }

  return s;
}

// ✅ fallback — dev/prod ayrımı
const fallback = () => {
  if (typeof window === "undefined") return "http://127.0.0.1:5000";
  const host = window.location.hostname || "";
  const onProd = /(^|\.)saglikhub\.com\.tr$/i.test(host) && host !== "localhost";
  return onProd ? "https://api.saglikhub.com.tr" : "http://127.0.0.1:5000";
};

// ✅ base URL
export const API_BASE = sanitizeBase(raw) || fallback();

// Debug için log bırak (isteğe bağlı)
if (typeof window !== "undefined") {
  console.log("[api] API_BASE seçildi:", API_BASE);
}

export const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  timeout: 240000,
  headers: { Accept: "application/json" },
});

// URL başında çift slash olmasın
api.interceptors.request.use((config) => {
  if (config.url) config.url = config.url.replace(/^\/+/, "");
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err?.code === "ERR_NETWORK" && typeof window !== "undefined") {
      console.warn("[api] Network error – API_BASE:", API_BASE);
    }
    return Promise.reject(err);
  }
);

export default api;
