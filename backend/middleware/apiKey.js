// backend/middleware/apiKey.js
module.exports = function apiKey(req, res, next) {
  const provided = req.header("x-api-key");
  if (!provided || provided !== process.env.API_KEY) {
    return res.status(401).json({
      success: false,
      error: {
        code: "API_KEY_INVALID",
        message: "Geçersiz veya eksik API key.",
      },
    });
  }
  next();
};
