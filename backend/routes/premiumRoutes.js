// backend/routes/premiumRoutes.js

const express = require("express");
const router = express.Router();
const authenticate = require("../middleware/authenticate"); // Kendi token doğrulama middleware'iniz

// accessPolicy fonksiyonunu import et
const accessPolicy = require("../middleware/accessPolicy");

// Vegan içerikler – 'vegan-access' policy gerekli
router.get("/vegan", authenticate, accessPolicy("vegan-access"), (req, res) => {
  res.json({
    title: "Vegan İçerikler",
    data: [
      "Vegan yüksek proteinli kahvaltı fikirleri",
      "Bitkisel B12 kaynakları",
      "Haftalık vegan menü örneği",
    ],
  });
});

// Egzersiz içerikleri – 'exercise-access' policy gerekli
router.get(
  "/exercise",
  authenticate,
  accessPolicy("exercise-access"),
  (req, res) => {
    res.json({
      title: "Egzersiz İçerikleri",
      data: [
        "Günlük 30dk ev egzersizi planı",
        "Ekipmansız HIIT programı",
        "Mobilite & esneme rehberi",
      ],
    });
  }
);

// Her ikisi de gerekli (AND)
router.get(
  "/vegan-pro-plus",
  authenticate,
  accessPolicy(["vegan-access", "exercise-access"], "and"),
  (req, res) => {
    res.json({
      title: "Vegan Pro+ İçerikler",
      data: [
        "Vegan sporcu makro planı",
        "Takviye rehberi",
        "Split programları",
      ],
    });
  }
);

module.exports = router;
