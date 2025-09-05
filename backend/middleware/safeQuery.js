// backend/middleware/safeQuery.js

// Derin kopya + key sanitize (NoSQL operatörleri ve prototypal pollution önlemi)
function deepCloneSanitize(obj) {
  if (obj === null || typeof obj !== "object") return obj;

  // __proto__, constructor, prototype anahtarlarını reddet
  const badKeys = new Set(["__proto__", "constructor", "prototype"]);

  const out = Array.isArray(obj) ? [] : {};
  for (const [k, v] of Object.entries(obj)) {
    if (badKeys.has(k)) continue;

    // Key sanitize: baştaki $'ları kaldır, '.' yerine '_' kullan
    const safeK = k.replace(/^\$+/g, "_").replace(/\./g, "_");

    // Değerleri de temizle (derin)
    out[safeK] = deepCloneSanitize(v);
  }
  return out;
}

module.exports = function safeQuery() {
  return (req, res, next) => {
    try {
      // Express 5'te req.query immutable olabilir — dokunma, kopyala
      const original = req.query || {};
      const cloned = JSON.parse(JSON.stringify(original)); // güvenli shallow→deep kopya
      const sanitized = deepCloneSanitize(cloned);

      // İsteğe bağlı: string değerlerde trim uygula
      const trimStrings = (x) => {
        if (x == null) return x;
        if (typeof x === "string") return x.trim();
        if (Array.isArray(x)) return x.map(trimStrings);
        if (typeof x === "object") {
          for (const k of Object.keys(x)) x[k] = trimStrings(x[k]);
        }
        return x;
      };
      trimStrings(sanitized);

      // Artık rotalarda kullanacağımız güvenli kopya:
      req.safeQuery = sanitized;

      // Dışarıdan değiştirilmesin
      Object.freeze(req.safeQuery);

      return next();
    } catch (e) {
      // Bir sorun olursa query'yi yok say, request'i bozma
      req.safeQuery = {};
      return next();
    }
  };
};
