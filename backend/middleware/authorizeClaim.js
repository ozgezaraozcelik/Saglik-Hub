// backend/middleware/authorizeClaim.js

const authorizeClaim = (claim, value) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Yetkisiz erişim" });
    }

    // Kullanıcının claim değerini kontrol et
    if (req.user[claim] !== value) {
      return res.status(403).json({ message: "Erişim reddedildi" });
    }

    next(); // Claim kontrolü geçildi, işlemi devam ettir
  };
};

module.exports = authorizeClaim;
