// backend/middleware/rateLimit.js

// ✅ Düzeltilmiş import satırı:
const rateLimit = require("express-rate-limit");
const { ipKeyGenerator } = rateLimit;

// Tek tip 429 cevabı (JSON)
const defaultHandler = (req, res) => {
  return res.status(429).json({
    success: false,
    error: {
      code: "RATE_LIMIT",
      message:
        "Çok fazla istek gönderdiniz. Lütfen biraz sonra tekrar deneyin.",
    },
  });
};

// Ortak fabrika (v7 uyumlu)
const createLimiter = ({ windowMs = 15 * 60 * 1000, max = 100, skip } = {}) =>
  rateLimit({
    windowMs,
    max, // ✅ IPv6 kaçaklarını engellemek için paket içindeki güvenli yardımcıyı kullanıyoruz
    keyGenerator: ipKeyGenerator,
    standardHeaders: true,
    legacyHeaders: false,
    handler: defaultHandler,
    skip: skip || (() => false),
  });

// Global limiter (preflight, health ve docs muaf)
const globalLimiter = createLimiter({
  windowMs: 15 * 60 * 1000, // 15 dk
  max: 10,
  skip: (req) =>
    req.method === "OPTIONS" ||
    req.path === "/status" ||
    req.path.startsWith("/api-docs"),
});

// Login/Register için sıkı limit
const authLimiter = createLimiter({
  windowMs: 15 * 60 * 1000, // 15 dk
  max: 10,
});

// İletişim formu için limit
const contactLimiter = createLimiter({
  windowMs: 60 * 60 * 1000, // 1 saat
  max: 30,
});

// (Opsiyonel) Auth sonrası kullanıcı-bazlı limit (IP'ye ek)
const perUserLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 dk
  max: 600, // kullanıcı başına dakikada 60 istek
  keyGenerator: (req, res) =>
    req.user?.id ? `u:${req.user.id}` : ipKeyGenerator(req, res),
  standardHeaders: true,
  legacyHeaders: false,
  handler: defaultHandler,
});

module.exports = { globalLimiter, authLimiter, contactLimiter, perUserLimiter };
