// middlewares/adminMiddleware.js
const jwt = require("jsonwebtoken");

const adminMiddleware = (req, res, next) => {
  // Header adı bazı ortamlarda 'Authorization' / 'authorization' olabilir
  const authHeader = req.headers.authorization || req.headers.Authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Yetkisiz", code: "NO_TOKEN" });
  }

  const token = authHeader.slice(7).trim();

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Rolü güvenli şekilde küçük harfe çek
    const role = String(decoded.role || "").toLowerCase();
    if (role !== "admin") {
      return res
        .status(403)
        .json({
          message: "Bu işlemi yapmak için yetkiniz yok",
          code: "INSUFFICIENT_ROLE",
        });
    }

    // İleride lazım olursa
    req.user = decoded;
    next();
  } catch (err) {
    return res
      .status(401)
      .json({ message: "Token geçersiz", code: "INVALID_TOKEN" });
  }
};

module.exports = adminMiddleware;
