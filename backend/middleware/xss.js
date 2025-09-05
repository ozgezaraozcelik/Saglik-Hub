// backend/middleware/xss.js

const sanitizeHtml = require("sanitize-html");

/**
 * Gerçek HTML tag'larını yakalar (örn. <b>, </script>, <br/>).
 * '@' veya '!' gibi karakterler HTML değildir; false positive üretmesin diye
 * yalnızca tag tabanlı bir kontrol yapıyoruz.
 */
function looksLikeHtml(str) {
  if (typeof str !== "string") return false;
  const s = str.length > 8000 ? str.slice(0, 8000) : str; // performans için kısalt
  return /<\/?[a-z][\s\S]*?>/i.test(s);
}

/**
 * Body'de HTML'e izin verilmeyen alanları reddeder.
 * - fields null/boş ise: body'deki tüm string alanlara bakar.
 * - fields dizi ise: sadece bu alanları kontrol eder.
 *
 * Kullanım:
 *   router.post("/login",
 *     rejectHtmlOnBody(),         // tüm string alanlarda HTML yasak
 *     ...
 *   )
 *
 *   router.post("/contact",
 *     rejectHtmlOnBody(["name","email"]), // sadece name/email'de HTML yasak
 *     sanitizeHtmlFields({ message: { allowedTags: [], allowedAttributes: {} } }),
 *     ...
 *   )
 */
function rejectHtmlOnBody(fields = null) {
  return (req, res, next) => {
    const b = req.body;
    if (!b || typeof b !== "object") return next();

    const keys =
      Array.isArray(fields) && fields.length ? fields : Object.keys(b);

    const offenders = [];
    for (const k of keys) {
      const v = b[k];
      if (typeof v === "string" && looksLikeHtml(v)) {
        offenders.push(k);
      }
    }

    if (offenders.length) {
      return res.status(400).json({
        success: false,
        message: "HTML içeren alanlar reddedildi.",
        fields: offenders,
      });
    }
    next();
  };
}

/**
 * Serbest metin alanlarını sanitize eder (HTML tag’larını whitelist’e göre temizler).
 * Varsayılan olarak tüm tag ve attribute’ları strip eder.
 *
 * Kullanım:
 *   sanitizeHtmlFields({
 *     message: { allowedTags: [], allowedAttributes: {} }, // tüm HTML'i sök
 *     subject: { allowedTags: [], allowedAttributes: {} }
 *   })
 */
function sanitizeHtmlFields(config = {}) {
  return (req, _res, next) => {
    if (!req.body || typeof req.body !== "object") return next();

    for (const [field, rules] of Object.entries(config)) {
      const val = req.body[field];
      if (val == null) continue;

      const cleanOne = (s) =>
        sanitizeHtml(String(s), {
          // Varsayılanı tamamen strip; alan bazında rules ile override edilebilir
          allowedTags: [],
          allowedAttributes: {},
          allowedSchemes: ["http", "https", "mailto", "tel"],
          disallowedTagsMode: "discard",
          parser: { lowerCaseAttributeNames: true },
          textFilter: (text) => text.replace(/\u200B/g, "").trim(),
          ...rules,
        });

      if (Array.isArray(val)) {
        req.body[field] = val.map((item) =>
          typeof item === "string" ? cleanOne(item) : item
        );
      } else if (typeof val === "string") {
        req.body[field] = cleanOne(val);
      }
      // Obje ise dokunmuyoruz; gerekiyorsa alt alanları config'e ekleyin.
    }
    next();
  };
}

module.exports = { rejectHtmlOnBody, sanitizeHtmlFields, looksLikeHtml };
