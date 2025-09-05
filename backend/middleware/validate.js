// middleware/validate.js
const { validationResult } = require("express-validator");
const ApiError = require("../errors/ApiError");

/**
 * express-validator sonuçlarını tek tip hata şemasına çevirir:
 * 400 { code:"validation_error", message:"...", traceId, details:{errorCount}, fieldErrors:[{field,message}] }
 */
module.exports = (req, _res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  // onlyFirstError: aynı alan için ilk hatayı yeterli gör
  const fieldErrors = result.array({ onlyFirstError: true }).map((e) => ({
    field: e.path || e.param, // v6/v7 uyumu
    message: e.msg,
  }));

  return next(ApiError.validation(fieldErrors));
};
