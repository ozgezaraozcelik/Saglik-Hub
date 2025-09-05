// controllers/calorieController.js
const CalorieCalculation = require("../models/calorieCalculation.model");
const ApiError = require("../errors/ApiError");

/* ───────────── Yardımcılar ───────────── */

function normalizeGender(g) {
  const s = String(g || "")
    .toLowerCase()
    .trim();
  if (["male", "m", "erkek", "e", "bay"].includes(s)) return "male";
  if (["female", "f", "kadın", "kadin", "bayan"].includes(s)) return "female";
  return "";
}

const ACTIVITY_MAP = {
  sedentary: { factor: 1.2, code: "1.2" },
  light: { factor: 1.375, code: "1.375" },
  moderate: { factor: 1.55, code: "1.55" },
  active: { factor: 1.725, code: "1.725" },
  very_active: { factor: 1.9, code: "1.9" },
};

function normalizeActivity(input) {
  if (input == null) return null;

  // 1) Sayı/faktör geldiyse (örn: 1.55)
  const f = Number(input);
  if (Number.isFinite(f)) {
    const entries = Object.entries(ACTIVITY_MAP);
    let best = entries[0];
    let bestDiff = Math.abs(f - entries[0][1].factor);
    for (const e of entries) {
      const diff = Math.abs(f - e[1].factor);
      if (diff < bestDiff) {
        best = e;
        bestDiff = diff;
      }
    }
    return { category: best[0], factor: best[1].factor, code: best[1].code };
  }

  // 2) Metin geldiyse (TR/EN varyasyonları)
  const s = String(input || "")
    .toLowerCase()
    .trim();
  const alias = {
    sedentary: "sedentary",
    hareketsiz: "sedentary",

    light: "light",
    lightly_active: "light",
    hafif: "light",

    moderate: "moderate",
    moderately_active: "moderate",
    orta: "moderate",

    active: "active",
    aktif: "active",

    very_active: "very_active",
    "very-active": "very_active",
    çok_aktif: "very_active",
    cok_aktif: "very_active",
    "cok-aktif": "very_active",
  };
  const cat = alias[s];
  if (!cat) return null;
  return {
    category: cat,
    factor: ACTIVITY_MAP[cat].factor,
    code: ACTIVITY_MAP[cat].code,
  };
}

function adviceByCategory(category) {
  switch (category) {
    case "sedentary":
      return "Sedanter yaşam tarzınız var. Günlük aktivitenizi artırın.";
    case "light":
      return "Hafif aktif yaşam tarzınız iyi. Haftada 3-4 gün egzersiz önerilir.";
    case "moderate":
      return "Orta düzeyde aktif yaşam tarzı mükemmel. Devam edin.";
    case "active":
      return "Çok aktif yaşam tarzı harika. Enerji alımınıza dikkat edin.";
    case "very_active":
      return "Ekstra aktif yaşam tarzınız için yeterli kalori alımı önemli.";
    default:
      return "";
  }
}

/* ───────────── Controller ───────────── */

exports.createCalorie = async (req, res, next) => {
  try {
    const body = req.body || {};
    const height = Number(body.height); // cm
    const weight = Number(body.weight); // kg
    const age = Number(body.age);
    const gender = normalizeGender(body.gender);

    // hem `activity` (1.55 gibi faktör) hem de `activityLevel` (moderate gibi) desteklenir
    const activityInput = body.activity ?? body.activityLevel;
    const activityNorm = normalizeActivity(activityInput);

    // ---- VALIDATION: alan bazlı hata listesi
    const fieldErrors = [];
    if (!gender) {
      fieldErrors.push({
        field: "gender",
        message:
          "male/female olmalı (erkek/kadın varyasyonları da desteklenir).",
      });
    }
    if (!(Number.isFinite(height) && height > 0)) {
      fieldErrors.push({
        field: "height",
        message: "Pozitif sayı (cm) olmalı.",
      });
    }
    if (!(Number.isFinite(weight) && weight > 0)) {
      fieldErrors.push({
        field: "weight",
        message: "Pozitif sayı (kg) olmalı.",
      });
    }
    if (!(Number.isFinite(age) && age > 0)) {
      fieldErrors.push({ field: "age", message: "Pozitif sayı olmalı." });
    }
    if (!activityNorm) {
      fieldErrors.push({
        field: "activityLevel",
        message:
          "Geçerli bir aktivite değeri olmalı (1.2|1.375|1.55|1.725|1.9 veya sedentary|light|moderate|active|very_active).",
      });
    }

    if (fieldErrors.length) {
      return next(ApiError.validation(fieldErrors));
    }

    // ---- HESAP (Harris–Benedict Rev.)
    let bmr;
    if (gender === "male") {
      bmr = 88.362 + 13.397 * weight + 4.799 * height - 5.677 * age;
    } else {
      bmr = 447.593 + 9.247 * weight + 3.098 * height - 4.33 * age;
    }
    const tdee = Math.round(bmr * activityNorm.factor);
    const roundedBmr = Math.round(bmr);

    // ---- DB kaydı (raporlama için tutuyoruz)
    const doc = new CalorieCalculation({
      height,
      weight,
      age,
      gender,
      activity: activityNorm.code, // "1.55" gibi normalize faktör kodu
      calories: tdee,
      advice: adviceByCategory(activityNorm.category),
    });
    await doc.save();

    // ---- Yanıt (Swagger şemalarıyla uyumlu)
    const ver = req.apiVersion || "v1";
    if (ver === "v2") {
      const goals = {
        cutting: Math.max(1200, tdee - 500),
        maintenance: tdee,
        bulking: tdee + 300,
      };
      const macros = {
        cutting: { proteinPct: 0.3, fatPct: 0.3, carbsPct: 0.4 },
        maintenance: { proteinPct: 0.25, fatPct: 0.3, carbsPct: 0.45 },
        bulking: { proteinPct: 0.22, fatPct: 0.28, carbsPct: 0.5 },
      };
      return res.json({
        bmr: roundedBmr,
        tdee,
        goals,
        macros,
      });
    }

    // v1: sadece { bmr, tdee }
    return res.json({ bmr: roundedBmr, tdee });
  } catch (error) {
    return next(error); // global handler tek tip format döndürür
  }
};
