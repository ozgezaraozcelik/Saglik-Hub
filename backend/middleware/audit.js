// backend/middleware/audit.js
const path = require("path");
const pino = require("pino");

// AUDIT logları ayrı dosyaya gider: logs/audit.log
const auditLogger = pino(
  {
    level: process.env.AUDIT_LOG_LEVEL || "info",
    base: {
      channel: "audit",
      service: process.env.SERVICE_NAME || "hastalik-api",
    },
    timestamp: pino.stdTimeFunctions.isoTime,
  },
  pino.destination({
    dest: path.join(__dirname, "..", "logs", "audit.log"),
    append: true,
    mkdir: true,
  })
);

/**
 * Middleware: req.audit(action, details) ekler.
 * Örnek: req.audit("LOGIN_SUCCESS", { userId, email })
 */
function attachAudit() {
  return (req, _res, next) => {
    req.audit = (action, details = {}) => {
      try {
        auditLogger.info({
          action,
          // kim yaptı?
          by: req.user?.id || null,
          email: req.user?.email,
          role: req.user?.role,
          // bağlam
          ip: req.ip || req.socket?.remoteAddress,
          method: req.method,
          path: req.originalUrl,
          reqId: req.id,
          // ek detay
          ...details,
        });
      } catch (_) {
        // audit log yazılamasa bile isteği bozmayalım
      }
    };
    next();
  };
}

/** İstersen middleware olmadan da doğrudan kullan */
function logAudit(action, details = {}) {
  auditLogger.info({ action, ...details });
}

module.exports = { attachAudit, logAudit };
