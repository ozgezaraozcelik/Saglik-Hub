const mongoose = require("mongoose");
const bcrypt = require("bcryptjs"); // 🔥 bcrypt yerine bcryptjs kullanıldı

// Premium seviye sırası (policy kontrolleri için)
const PREMIUM_ORDER = { none: 0, half: 1, full: 2 };

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true }, // ✅ EKLENDİ

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: { type: String, required: true },

    role: { type: String, enum: ["user", "admin"], default: "user" },

    // ✅ Claim alanları:
    emailVerified: { type: Boolean, default: false },
    subscription: { type: String, default: "free" },
    isBlocked: { type: Boolean, default: false },

    // Yeni özellikler:
    accessToVegan: { type: Boolean, default: false }, // Vegan içerik erişimi
    accessToExercise: { type: Boolean, default: false }, // Egzersiz içerik erişimi

    // Premium seviyesi alanı (yarı / tam)
    premiumLevel: {
      type: String,
      enum: ["none", "half", "full"],
      default: "none",
    },

    // ✅ Policy-based yetkilendirme için:
    policies: { type: [String], default: [] },
  },
  { timestamps: true }
);

//
// ---- Middleware & Yardımcılar ----
//

// 🔐 Parolayı kaydetmeden önce hashle
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Parola doğrulama (login için)
userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

// Premium kontrolü (admin her zaman geçer)
userSchema.methods.meetsPremium = function (min = "none") {
  const role = this.role || "user";
  if (role === "admin") return true;
  const current = PREMIUM_ORDER[this.premiumLevel || "none"] ?? 0;
  const required = PREMIUM_ORDER[min] ?? 0;
  return current >= required;
};

// Policy kontrolü (admin her zaman geçer)
userSchema.methods.hasPolicy = function (policyName) {
  const role = this.role || "user";
  if (role === "admin") return true;
  return Array.isArray(this.policies) && this.policies.includes(policyName);
};

// Controller/response için güvenli nesne
userSchema.methods.toSafeObject = function () {
  return {
    id: this._id,
    name: this.name, // ✅ modele eklendi, buraya da ekledik
    email: this.email,
    role: this.role,
    emailVerified: this.emailVerified,
    subscription: this.subscription,
    isBlocked: this.isBlocked,
    accessToVegan: this.accessToVegan,
    accessToExercise: this.accessToExercise,
    premiumLevel: this.premiumLevel,
    policies: this.policies,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

// JSON çıktısında parolayı gizle
userSchema.set("toJSON", {
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    delete ret.password;
    return ret;
  },
});

// Statikler
userSchema.statics.PREMIUM_ORDER = PREMIUM_ORDER;

module.exports = mongoose.model("User", userSchema);
