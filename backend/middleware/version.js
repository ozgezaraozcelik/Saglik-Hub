// backend/middleware/version.js
/**
 * Versiyon algılayıcı middleware
 *
 * - /api/v2/... -> req.apiVersion = "v2"
 * - /api/...    -> req.apiVersion = "v1"  (geri uyumluluk)
 * - İsteğe bağlı override: Header 'x-api-version: v2'
 * - Yanıta 'X-API-Version' header'ı ekler
 * - Yardımcılar:
 *    req.apiBasePath   -> "/api/v2"
 *    req.versionNumber -> 2
 *    req.isV(x)        -> req.isV('v2') / req.isV(2)
 */
module.exports = function versionDetector(req, res, next) {
  try {
    const url = (req.originalUrl || req.url || "").toLowerCase();

    // URL'den yakala: /api/v1/... , /api/v2/...
    const m = url.match(/^\/api\/(v\d+)\b/);
    let v = m ? m[1] : "v1";

    // İsteğe bağlı: header ile override (örn. testler için)
    const hdr = (req.headers["x-api-version"] || "").toString().toLowerCase();
    if (/^v\d+$/.test(hdr)) v = hdr;

    req.apiVersion = v;
    req.apiBasePath = `/api/${v}`;
    req.versionNumber = Number(v.replace(/^v/, ""));
    req.isV = (x) =>
      v === (typeof x === "number" ? `v${x}` : String(x).toLowerCase());

    // Yanıta da bilgi olarak koy
    res.setHeader("X-API-Version", v);
  } catch (_) {
    // Bir şey olursa güvenli varsayılan
    req.apiVersion = "v1";
    req.apiBasePath = "/api/v1";
    req.versionNumber = 1;
    req.isV = (x) => String(x).toLowerCase() === "v1" || Number(x) === 1;
    res.setHeader("X-API-Version", "v1");
  }
  next();
};
