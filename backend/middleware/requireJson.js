// backend/middleware/requireJson.js
const ApiError = require("../errors/ApiError");

module.exports = function requireJson(req, _res, next) {
  if (req.is("application/json")) return next();
  return next(
    new ApiError({
      status: 415,
      code: "unsupported_media_type",
      message: "Unsupported Media Type. Use application/json",
      details: { expected: "application/json" },
    })
  );
};
