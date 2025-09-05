// backend/utils/serializeError.js
const ApiError = require("../errors/ApiError");

/**
 * Her türlü Error'u standart JSON yüküne çevirir.
 * @param {Error} err
 * @param {string} [traceId] Opsiyonel izleme kimliği
 */
module.exports = function serializeError(err, traceId) {
  if (err instanceof ApiError) {
    const payload = {
      code: err.code,
      message: err.message,
      traceId,
    };
    if (err.details) payload.details = err.details;
    if (err.fieldErrors) payload.fieldErrors = err.fieldErrors;
    return { status: err.status, body: payload };
  }
  // Bilinmeyen hata → iç hata formatı
  return {
    status: 500,
    body: {
      code: "internal_error",
      message: "Beklenmeyen bir hata oluştu.",
      traceId,
    },
  };
};
