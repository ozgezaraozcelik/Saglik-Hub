// backend/errors/ApiError.js

/**
 * Uygulamadaki hataları tutarlı bir JSON formatına dönüştürmek için temel sınıf.
 * NOT: Global handler bu sınıfı kullanarak yanıt döndürecek.
 */
class ApiError extends Error {
  /**
   * @param {object} p
   * @param {number} p.status   HTTP durum kodu (örn. 400, 404, 500)
   * @param {string} p.code     Uygulama hata kodu (örn. 'validation_error')
   * @param {string} p.message  İnsan okunur mesaj
   * @param {object|null} [p.details] Ek bilgiler (örn. {errorCount:2})
   * @param {Array<{field:string,message:string}>|null} [p.fieldErrors] Alan bazlı hatalar
   */
  constructor({ status, code, message, details = null, fieldErrors = null }) {
    super(message);
    this.name = "ApiError";
    this.status = status ?? 500;
    this.code = code ?? "internal_error";
    this.message = message ?? "Beklenmeyen bir hata oluştu.";
    this.details = details ?? undefined;
    this.fieldErrors = fieldErrors ?? undefined;
    Error.captureStackTrace?.(this, this.constructor);
  }

  // Yaygın türler için fabrika metodları
  static badRequest(message = "Geçersiz istek.", details) {
    return new ApiError({ status: 400, code: "bad_request", message, details });
  }

  static validation(
    fieldErrors = [],
    message = "Bir veya daha fazla doğrulama hatası oluştu."
  ) {
    return new ApiError({
      status: 400,
      code: "validation_error",
      message,
      details: { errorCount: fieldErrors.length },
      fieldErrors,
    });
  }

  static unauthorized(message = "Kimlik doğrulama gerekli.") {
    return new ApiError({ status: 401, code: "unauthorized", message });
  }

  static forbidden(message = "Yetkiniz yok.") {
    return new ApiError({ status: 403, code: "forbidden", message });
  }

  static notFound(message = "Kaynak bulunamadı.") {
    return new ApiError({ status: 404, code: "not_found", message });
  }

  static conflict(message = "Çakışma.") {
    return new ApiError({ status: 409, code: "conflict", message });
  }

  static unsupportedMediaType(
    message = "Unsupported Media Type. Use application/json",
    details
  ) {
    return new ApiError({
      status: 415,
      code: "unsupported_media_type",
      message,
      details,
    });
  }

  static rateLimited(message = "Too Many Requests.", details) {
    return new ApiError({
      status: 429,
      code: "rate_limited",
      message,
      details,
    });
  }

  static internal(message = "Beklenmeyen bir hata oluştu.") {
    return new ApiError({ status: 500, code: "internal_error", message });
  }
}

module.exports = ApiError;
