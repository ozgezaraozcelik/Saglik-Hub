// backend/middleware/errorHandler.js
const { appLogger } = require("./logger");
const ApiError = require("../errors/ApiError");

// Status → code eşlemesi (code yoksa bundan üretiriz)
function codeByStatus(s) {
  if (s === 400) return "bad_request";
  if (s === 401) return "unauthorized";
  if (s === 403) return "forbidden";
  if (s === 404) return "not_found";
  if (s === 409) return "conflict";
  if (s === 413) return "payload_too_large";
  if (s === 415) return "unsupported_media_type";
  if (s === 429) return "rate_limited";
  return "internal_error";
}

/**
 * 404 - Not Found
 * Tek tip JSON: { code, message, traceId }
 */
function notFound(req, res, _next) {
  const traceId = req.traceId || req.id;
  appLogger.warn(
    {
      msg: "Not Found",
      method: req.method,
      path: req.originalUrl,
      traceId,
    },
    "404 Not Found"
  );

  res.set("Cache-Control", "no-store");
  if (traceId) {
    res.set("X-Trace-Id", traceId);
    res.set("X-Request-Id", traceId);
  }

  return res.status(404).json({
    code: "not_found",
    message: "Kaynak bulunamadı.",
    traceId,
  });
}

/**
 * Global Error Handler
 * - Logları JSON (structured) olarak yazar (pino).
 * - Prod'da 5xx hatalarda detayları saklar (genel mesaj verir).
 * - Tek tip payload döner: { code, message, traceId, details?, fieldErrors? }
 */
function errorHandler(err, req, res, _next) {
  // JSON parse (bozuk JSON) → 400'e çevir
  const isJsonParseError =
    err?.type === "entity.parse.failed" ||
    (err instanceof SyntaxError && "body" in err);

  if (isJsonParseError) {
    err = new ApiError({
      status: 400,
      code: "bad_request",
      message: "Geçersiz JSON gövdesi.",
      details: { parseError: String(err.message || err) },
    });
  } else if (err?.type === "entity.too.large") {
    // Body limit aşıldı (ör. express.json limit)
    err = new ApiError({
      status: 413,
      code: "payload_too_large",
      message: "Gövde boyutu çok büyük.",
      details: { limit: "request body exceeded configured limit" },
    });
  } else if (err?.name === "ValidationError") {
    // Mongoose ValidationError → fieldErrors
    const fieldErrors = Object.keys(err.errors || {}).map((k) => ({
      field: k,
      message: err.errors[k]?.message || "Geçersiz değer.",
    }));
    err = ApiError.validation(fieldErrors);
  } else if (err?.name === "CastError") {
    err = new ApiError({
      status: 400,
      code: "bad_request",
      message: "Geçersiz kimlik/parametre.",
    });
  } else if (err?.code === 11000) {
    // Mongo duplicate key
    err = new ApiError({
      status: 409,
      code: "conflict",
      message: "Kayıt zaten mevcut.",
      details: { duplicateFields: Object.keys(err.keyValue || {}) },
    });
  } else if (err?.name === "JsonWebTokenError") {
    err = ApiError.unauthorized("Geçersiz token.");
  } else if (err?.name === "TokenExpiredError") {
    err = ApiError.unauthorized("Token süresi dolmuş.");
  } else if (err?.status === 429 || err?.statusCode === 429) {
    // Express-rate-limit / benzeri
    err = new ApiError({
      status: 429,
      code: "rate_limited",
      message:
        err.message || "Çok fazla istek. Lütfen daha sonra tekrar deneyin.",
    });
  } else if (!(err instanceof ApiError)) {
    // Bilinmeyen her şey → ApiError'a sar
    const statusGuess =
      err?.statusCode ||
      err?.status ||
      (typeof err?.code === "number" ? err.code : 500);
    err = new ApiError({
      status: statusGuess >= 400 && statusGuess < 600 ? statusGuess : 500,
      code: codeByStatus(statusGuess),
      message:
        err?.message ||
        (statusGuess >= 500 ? "Internal Server Error" : "Bad Request"),
    });
  }

  const status = err.status || 500;
  const isProd = (process.env.NODE_ENV || "").toLowerCase() === "production";
  const traceId = req.traceId || req.id;

  // Logla
  appLogger.error(
    {
      msg: err.message || "Unhandled error",
      method: req.method,
      path: req.originalUrl,
      traceId,
      userId: req.user?.id,
      userEmail: req.user?.email,
      status,
      stack: isProd ? undefined : err.stack,
      code: err.code || codeByStatus(status),
      details: err.details,
      fieldErrors: err.fieldErrors,
    },
    "Request error"
  );

  // Header & no-store
  res.set("Cache-Control", "no-store");
  if (traceId) {
    res.set("X-Trace-Id", traceId);
    res.set("X-Request-Id", traceId);
  }

  // Payload (tek tip)
  const payload = {
    code: err.code || codeByStatus(status),
    message:
      status >= 500 && isProd
        ? "Internal Server Error"
        : err.message || "Bad Request",
    traceId,
  };

  if (err.details) payload.details = err.details;

  if (Array.isArray(err.fieldErrors) && err.fieldErrors.length) {
    payload.fieldErrors = err.fieldErrors;
    // details.errorCount yoksa ekle
    payload.details = payload.details || {};
    if (typeof payload.details.errorCount !== "number") {
      payload.details.errorCount = err.fieldErrors.length;
    }
  }

  // (Opsiyonel) Geliştirmede stack eklemek istersen:
  if (!isProd && process.env.INCLUDE_ERROR_STACK === "true") {
    payload.stack = err.stack;
  }

  return res.status(status).json(payload);
}

module.exports = { notFound, errorHandler };
