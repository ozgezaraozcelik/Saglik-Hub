// backend/controllers/authController.js
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

// -------------------- helpers --------------------
const isProd = process.env.NODE_ENV === "production";

const cookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/",
};

const signToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET tanımlı değil");
  }
  return jwt.sign(
    {
      id: user._id?.toString?.() ?? user.id,
      email: user.email,
      role: user.role || "user",
      emailVerified: Boolean(user.emailVerified),
      subscription: user.subscription ?? null,
      isBlocked: Boolean(user.isBlocked),
      premiumLevel: (user.premiumLevel ?? "none").toString().toLowerCase(),
      policies: Array.isArray(user.policies) ? user.policies : [],
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
};

const buildUserPayload = (user) => ({
  id: user._id?.toString?.() ?? user.id,
  email: user.email,
  role: user.role || "user",
  emailVerified: Boolean(user.emailVerified),
  subscription: user.subscription ?? null,
  isBlocked: Boolean(user.isBlocked),
  premiumLevel: (user.premiumLevel ?? "none").toString().toLowerCase(),
  policies: Array.isArray(user.policies) ? user.policies : [],
  accessToVegan: Boolean(user.accessToVegan),
  accessToExercise: Boolean(user.accessToExercise),
});

const sendAuthResponse = (res, statusCode, userDoc, message) => {
  const token = signToken(userDoc);

  res.cookie("access_token", token, cookieOptions);
  res.setHeader("Authorization", `Bearer ${token}`);

  const body = { token, user: buildUserPayload(userDoc) };
  if (message) body.message = message;
  return res.status(statusCode).json(body);
};

// -------------------- controllers --------------------
exports.login = async (req, res) => {
  try {
    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();
    const password = String(req.body.password || "");

    const user = await User.findOne({ email });
    if (!user) {
      req.audit?.("LOGIN_FAILED", { reason: "email_not_found", email });
      return res.status(401).json({ message: "Email yanlış" });
    }
    if (user.isBlocked) {
      req.audit?.("LOGIN_BLOCKED", { email });
      return res.status(403).json({ message: "Hesap engellenmiş" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      req.audit?.("LOGIN_FAILED", { reason: "wrong_password", email });
      return res.status(401).json({ message: "Şifre yanlış" });
    }

    req.audit?.("LOGIN_SUCCESS", { userId: user.id, email: user.email });
    return sendAuthResponse(res, 200, user);
  } catch (error) {
    console.error("Login hatası:", error);
    req.audit?.("LOGIN_ERROR", { error: error.message });
    return res
      .status(500)
      .json({ message: "Sunucu hatası.", error: error.message });
  }
};

exports.register = async (req, res) => {
  try {
    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();
    const password = String(req.body.password || "");

    const existing = await User.findOne({ email });
    if (existing) {
      req.audit?.("REGISTER_FAILED", { reason: "email_exists", email });
      return res.status(400).json({ message: "Bu email zaten kayıtlı." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({ email, password: hashedPassword });

    req.audit?.("REGISTER_SUCCESS", {
      userId: newUser.id,
      email: newUser.email,
    });
    return sendAuthResponse(res, 201, newUser, "✅ Kayıt başarılı!");
  } catch (error) {
    console.error("Kayıt hatası:", error);
    req.audit?.("REGISTER_ERROR", { error: error.message });
    return res
      .status(500)
      .json({ message: "❌ Sunucu hatası.", error: error.message });
  }
};

exports.logout = (req, res) => {
  try {
    res.clearCookie("access_token", {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "none" : "lax",
      path: "/",
    });
    req.audit?.("LOGOUT", { userId: req.user?.id, email: req.user?.email });
    return res.json({ message: "Çıkış yapıldı." });
  } catch (error) {
    req.audit?.("LOGOUT_ERROR", { error: error.message });
    return res
      .status(500)
      .json({ message: "❌ Sunucu hatası.", error: error.message });
  }
};
