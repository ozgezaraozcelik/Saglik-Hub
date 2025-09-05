// backend/middleware/logger.js
const fs = require("fs");
const path = require("path");
const pino = require("pino");
const pinoHttp = require("pino-http");

const isProd = (process.env.NODE_ENV || "").toLowerCase() === "production";
const serviceName = process.env.SERVICE_NAME || "hastalik-api";
const logLevel = process.env.LOG_LEVEL || (isProd ? "info" : "debug");

// ── logs klasörü
const logsDir = path.join(__dirname, "..", "logs");
if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });

// ── Uygulama içi logger (app.log)  → errorHandler / controller içi loglar
const appStreams = [];
if (!isProd) appStreams.push({ stream: process.stdout }); // dev: konsol
appStreams.push({
  stream: pino.destination({
    dest: path.join(logsDir, "app.log"),
    append: true,
  }),
});

// Redaction: header ve body gizli alanları.
const COMMON_REDACT = {
  paths: [
    // Request headers (Node tarafında lower-case)
    'req.headers["authorization"]',
    "req.headers.cookie",
    'req.headers["x-api-key"]',
    'request.headers["authorization"]',
    "request.headers.cookie",
    'request.headers["x-api-key"]',

    // Body alanları
    "password",
    "*.password",
    "req.body.password",
    "body.password",
    "req.body.token",
    "body.token",

    // Query
    "req.query.token",
    "query.token",
  ],
  censor: "[REDACTED]",
};

const appLogger = pino(
  {
    level: logLevel,
    base: { service: serviceName, env: process.env.NODE_ENV || "dev" },
    timestamp: pino.stdTimeFunctions.isoTime,
    redact: COMMON_REDACT,
  },
  pino.multistream(appStreams)
);

// ── Access (HTTP) log dosyası → access.log
const accessFileLogger = pino(
  {
    level: logLevel,
    base: {
      service: `${serviceName}-access`,
      env: process.env.NODE_ENV || "dev",
    },
    timestamp: pino.stdTimeFunctions.isoTime,
    redact: COMMON_REDACT,
  },
  pino.destination({
    dest: path.join(logsDir, "access.log"),
    append: true,
  })
);

// dev ortamında konsola ayrı bir access logger (okunabilir)
const accessDevLogger = !isProd
  ? pino({
      level: logLevel,
      base: { service: `${serviceName}-access`, env: "dev" },
      timestamp: pino.stdTimeFunctions.isoTime,
      redact: COMMON_REDACT,
    })
  : null;

// Basit ve uyumlu request id üretici
function genReqId(req) {
  // requestId middleware’in set ettiği req.id varsa onu kullan
  if (req && req.id) return req.id;
  // istemciden gelmiş x-request-id varsa onu kullan
  const hdr = req?.headers?.["x-request-id"];
  if (hdr && typeof hdr === "string") return hdr;
  // fallback: rastgele
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

// /metrics ve /api-docs gibi gürültü yapan yolları loglama
const shouldSkip = (req) => {
  const p = (req.url || "").toLowerCase();
  return p === "/metrics" || p.startsWith("/api-docs") || p === "/favicon.ico";
};

// ── Dosyaya yazan HTTP logger (prod + dev)
const fileLogger = pinoHttp({
  logger: accessFileLogger,
  genReqId,
  // otomatik access log (bazı path'leri atla)
  autoLogging: { ignore: shouldSkip },
  customLogLevel: (res, err) => {
    if (err || res.statusCode >= 500) return "error";
    if (res.statusCode >= 400) return "warn";
    return "info";
  },
  serializers: {
    req(req) {
      // Query’yi loga katmadan, sadece path’i yaz (token sızıntısını önler)
      const original = (req.originalUrl || req.url || "").split("?")[0];
      const traceId = req.traceId || req.id; // 👈 ek: traceId
      return {
        id: req.id,
        traceId, // 👈 ek
        method: req.method,
        url: original,
        remoteAddress: req.ip || req.socket?.remoteAddress,
        userAgent: req.headers["user-agent"],
        user: req.user
          ? {
              id: req.user.id,
              email: req.user.email,
              role: req.user.role,
              premiumLevel: req.user.premiumLevel,
            }
          : undefined,
      };
    },
    res(res) {
      return { statusCode: res.statusCode };
    },
  },
  customProps(req, res) {
    // Pino v9+, res.responseTime otomatik set edilir
    const routePath =
      (req.baseUrl || "") +
      ((req.route && req.route.path) ||
        (req.originalUrl || req.url || "").split("?")[0]);
    const traceId = req.traceId || req.id; // 👈 ek
    return {
      route: routePath,
      responseTime: res.responseTime,
      version: req.apiVersion || "none",
      rid: req.id, // mevcut alan (geri uyum)
      traceId, // 👈 ek (response/README ile aynı isim)
    };
  },
});

// ── Geliştirme konsol logger’ı (ayrı pino instance)
const devLogger = !isProd
  ? pinoHttp({
      logger: accessDevLogger,
      genReqId,
      autoLogging: { ignore: shouldSkip },
      customLogLevel: (res, err) => {
        if (err || res.statusCode >= 500) return "error";
        if (res.statusCode >= 400) return "warn";
        return "info";
      },
      serializers: {
        req(req) {
          const original = (req.originalUrl || req.url || "").split("?")[0];
          const traceId = req.traceId || req.id; // 👈 ek
          return {
            id: req.id,
            traceId, // 👈 ek
            method: req.method,
            url: original,
            user: req.user
              ? { email: req.user.email, role: req.user.role }
              : undefined,
          };
        },
        res(res) {
          return { statusCode: res.statusCode };
        },
      },
      customProps(req, res) {
        const routePath =
          (req.baseUrl || "") +
          ((req.route && req.route.path) ||
            (req.originalUrl || req.url || "").split("?")[0]);
        const traceId = req.traceId || req.id; // 👈 ek
        return {
          route: routePath,
          responseTime: res.responseTime,
          version: req.apiVersion || "none",
          rid: req.id,
          traceId, // 👈 ek
        };
      },
    })
  : (req, _res, next) => next(); // prod’da dev logger kapalı

module.exports = {
  devLogger, // server.js’de konsol için
  fileLogger, // server.js’de dosya için
  appLogger, // app içi loglar (errorHandler, controller vs.)
};
