// controllers/bmiController.js
const ApiError = require("../errors/ApiError");
const BMICalculation = require("../models/bmiCalculation.model");
/* Yardımcılar */
function normalizeGender(g) {
  const s = String(g || "")
    .toLowerCase()
    .trim();
  if (["male", "m", "erkek", "e", "bay"].includes(s)) return "male";
  if (["female", "f", "kadın", "kadin", "bayan"].includes(s)) return "female";
  return "";
}
function bmiCategory(bmi) {
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Normal";
  if (bmi < 30) return "Overweight";
  return "Obese";
}
function adviceByCategory(cat) {
  switch (cat) {
    case "Underweight":
      return "Kilo alımı için beslenme ve direnç egzersizleri önerilir.";
    case "Normal":
      return "Mevcut rutini koruyun; düzenli hareket ve dengeli beslenme.";
    case "Overweight":
      return "Kalori açığı ve düzenli egzersizle kilo kontrolü önerilir.";
    case "Obese":
      return "Uzman desteğiyle beslenme ve aktivite planı oluşturun.";
    default:
      return "";
  }
}

exports.calculateBMI = async (req, res, next) => {
  try {
    const { height, weight, age, gender } = req.body || {};
    const h = Number(height);
    const w = Number(weight);
    const a = Number(age);
    const g = normalizeGender(gender);

    // Alan bazlı doğrulama
    const fieldErrors = [];
    if (!Number.isFinite(h) || h <= 0)
      fieldErrors.push({
        field: "height",
        message: "Pozitif sayı (cm) olmalı.",
      });
    if (!Number.isFinite(w) || w <= 0)
      fieldErrors.push({
        field: "weight",
        message: "Pozitif sayı (kg) olmalı.",
      });
    if (!Number.isFinite(a) || a <= 0)
      fieldErrors.push({ field: "age", message: "Pozitif sayı olmalı." });
    if (!g)
      fieldErrors.push({
        field: "gender",
        message: "male|female olmalı (erkek/kadın eşleştirilir).",
      });

    if (fieldErrors.length) {
      return next(ApiError.validation(fieldErrors));
    }

    // Hesap
    const bmi = w / Math.pow(h / 100, 2);
    const bmiRounded = Math.round(bmi * 100) / 100;
    const category = bmiCategory(bmiRounded);

    // ---- DB kaydı (raporlama için tutuyoruz)
    const doc = new BMICalculation({
      height: h,
      weight: w,
      age: a,
      gender: g,
      bmi: bmiRounded,
      category,
    });
    await doc.save();

    // v2 için ideal kilo aralığı ve öneri
    if (req.apiVersion === "v2") {
      const min = Math.round(18.5 * Math.pow(h / 100, 2) * 10) / 10;
      const max = Math.round(24.9 * Math.pow(h / 100, 2) * 10) / 10;
      return res.status(201).json({
        _id: doc._id,
        bmi: bmiRounded,
        category,
        range: { min, max },
        advice: adviceByCategory(category),
        calculatedAt: doc.calculatedAt,
      });
    }

    // v1 (Swagger BMIResponse ile uyumlu)
    return res.status(201).json({
      _id: doc._id,
      bmi: bmiRounded,
      category,
      calculatedAt: doc.calculatedAt,
    });
  } catch (err) {
    console.error("BMI save error:", err);
    return next(err);
  }
};
