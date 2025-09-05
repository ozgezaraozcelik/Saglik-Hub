// backend/middleware/authorize.js

// Premium seviye sırası
const PREMIUM_ORDER = { none: 0, half: 1, full: 2 };

/**
 * Role-based authorization (örn: 'admin')
 */
function authorize(roles = []) {
  if (typeof roles === "string") roles = [roles];

  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(401).json({ message: "Kimlik doğrulama gerekli" });
    }
    if (!roles.length) return next();

    if (!roles.includes(req.user.role)) {
      return res
        .status(403)
        .json({
          message: "Bu işlemi yapmak için yetkiniz yok",
          code: "INSUFFICIENT_ROLE",
        });
    }
    next();
  };
}

/**
 * Premium seviye kontrolü
 * minLevel: 'half' | 'full'
 */
function requirePremium(minLevel = "half") {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Kimlik doğrulama gerekli" });
    }

    // Admin her şeyi geçer
    if ((req.user.role || "user") === "admin") return next();

    const current = PREMIUM_ORDER[req.user.premiumLevel || "none"] ?? 0;
    const required = PREMIUM_ORDER[minLevel] ?? PREMIUM_ORDER.half;

    if (current >= required) return next();

    const trLabel = minLevel === "full" ? "tam premium" : "yarı premium";
    return res.status(403).json({
      message: `Bu özellik ${trLabel} ve üzeri için.`,
      code: "INSUFFICIENT_PREMIUM",
      required: minLevel,
      current: req.user.premiumLevel || "none",
    });
  };
}

/**
 * Policy tabanlı yetkilendirme
 * policyName: string (örn: 'full-access', 'vegan_access')
 */
function requirePolicy(policyName) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Kimlik doğrulama gerekli" });
    }

    // Admin her şeyi geçer
    if ((req.user.role || "user") === "admin") return next();

    const policies = Array.isArray(req.user.policies) ? req.user.policies : [];
    if (policies.includes(policyName)) return next();

    return res.status(403).json({
      message: "Bu içeriğe erişim için gerekli politika izni yok",
      policy: policyName,
      code: "POLICY_DENIED",
    });
  };
}

/* ---------- Alias'lar (mevcut kodu bozmamak için) ---------- */
/** accessPolicy -> requirePolicy alias */
function accessPolicy(policyName) {
  return requirePolicy(policyName);
}
/** accessPremium -> requirePremium alias */
function accessPremium(minLevel = "half") {
  return requirePremium(minLevel);
}

/* ---------- Exports ---------- */
module.exports = authorize; // default export (role checker)
module.exports.requireRole = authorize;
module.exports.requirePremium = requirePremium;
module.exports.requirePolicy = requirePolicy;
module.exports.accessPolicy = accessPolicy; // <-- eklendi
module.exports.accessPremium = accessPremium; // <-- eklendi
module.exports.PREMIUM_ORDER = PREMIUM_ORDER;
