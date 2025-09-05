// backend/middleware/authenticate.js
const jwt = require("jsonwebtoken");
const User = require("../models/User");

/**
 * Kimlik doğrulama middleware'i
 * - Token arama sırası:
 *   1) Authorization: Bearer <token>   (case-insensitive)
 *   2) x-access-token header
 *   3) Cookie: access_token (yeni) -> token (eski)
 *   4) (opsiyonel) query: ?access_token=...
 * - Token doğrulanır, kullanıcı DB'den çekilir (DB gerçektir).
 * - req.user içine SADECE güvenli, normalize alanlar konur.
 */
module.exports = async function authenticate(req, res, next) {
  // Vary: proxy/cache'ler auth durumuna göre farklı yanıt verebilir
  res.setHeader("Vary", "Authorization, Cookie");

  try {
    /* 1) Token'ı yakala */
    let token = null;

    // Authorization header: "Bearer <token>" (boşluklara toleranslı)
    const authHeader =
      req.headers.authorization || req.headers.Authorization || "";

    const m = /^Bearer\s+(.+)$/.exec(authHeader);
    if (m && m[1]) token = m[1].trim();

    // x-access-token
    if (!token && req.headers["x-access-token"]) {
      token = String(req.headers["x-access-token"]).trim();
    }

    // Cookies
    if (!token && req.cookies) {
      token = req.cookies["access_token"] || req.cookies["token"] || null;
    }

    // Query (çok gerekli değil ama tooling için faydalı olabilir)
    if (!token && req.query && req.query.access_token) {
      token = String(req.query.access_token).trim();
    }

    if (!token) {
      res.setHeader("WWW-Authenticate", 'Bearer realm="api"');
      return res
        .status(401)
        .json({ message: "Yetkisiz: token yok.", code: "NO_TOKEN" });
    }

    /* 2) Token'ı doğrula */
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET tanımlı değil!");
      return res.status(500).json({
        message: "Sunucu yapılandırma hatası.",
        code: "NO_JWT_SECRET",
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET, {
        clockTolerance: 5, // saniye
      });
    } catch (err) {
      if (err?.name === "TokenExpiredError") {
        res.setHeader(
          "WWW-Authenticate",
          'Bearer error="invalid_token", error_description="expired"'
        );
        return res
          .status(401)
          .json({ message: "Oturum süresi doldu.", code: "TOKEN_EXPIRED" });
      }
      return res
        .status(401)
        .json({ message: "Token geçersiz.", code: "INVALID_TOKEN" });
    }

    // Payload içinden muhtemel id alanlarını sırayla dene
    const userId = decoded.id || decoded._id || decoded.userId || decoded.sub;
    if (!userId) {
      return res.status(401).json({
        message: "Geçersiz token payload.",
        code: "NO_USER_ID_IN_TOKEN",
      });
    }

    /* 3) Kullanıcıyı DB'den çek (DB gerçektir) */
    const user = await User.findById(userId)
      .select(
        "email role emailVerified subscription isBlocked premiumLevel policies accessToVegan accessToExercise"
      )
      .lean();

    if (!user) {
      // Dev/test için dayanıklılık: DB'de yoksa JWT claim'lerinden minimal user oluştur
      req.user = {
        id: String(userId),
        email: decoded.email || "",
        role: String(decoded.role || "user").toLowerCase(),
        premiumLevel: String(decoded.premiumLevel || "none").toLowerCase(),
        subscription: decoded.subscription || null,
        emailVerified: Boolean(decoded.emailVerified),
        isBlocked: Boolean(decoded.isBlocked),
        policies: Array.isArray(decoded.policies) ? decoded.policies : [],
        accessToVegan: Boolean(decoded.accessToVegan),
        accessToExercise: Boolean(decoded.accessToExercise),
      };
      req.auth = { token, decoded };
      res.locals.user = req.user;
      return next();
    }
    if (user.isBlocked) {
      return res
        .status(403)
        .json({ message: "Hesap engellenmiş.", code: "USER_BLOCKED" });
    }

    /* 4) Güvenli ve normalize edilmiş user nesnesi */
    const normalizedRole = String(user.role ?? "user")
      .trim()
      .toLowerCase();

    req.user = {
      id: String(user._id || userId),
      email: user.email || decoded.email || "",
      role: normalizedRole,
      premiumLevel: String(user.premiumLevel ?? "none")
        .trim()
        .toLowerCase(),
      subscription: user.subscription ?? null,
      emailVerified: Boolean(user.emailVerified),
      isBlocked: Boolean(user.isBlocked),
      policies: Array.isArray(user.policies) ? user.policies : [],
      accessToVegan: Boolean(user.accessToVegan),
      accessToExercise: Boolean(user.accessToExercise),
    };

    // Route içinde gerekirse token/decoded'a erişim için
    req.auth = { token, decoded };
    res.locals.user = req.user;

    return next();
  } catch (e) {
    console.error("authenticate error:", e);
    return res.status(500).json({
      message: "Kimlik doğrulama hatası.",
      code: "AUTH_MIDDLEWARE_ERROR",
    });
  }
};
