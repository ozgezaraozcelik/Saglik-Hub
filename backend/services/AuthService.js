// backend/services/AuthService.js
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

class AuthService {
  constructor(authRepository) {
    this.authRepository = authRepository;
  }

  // JWT token üret
  signToken(user) {
    const claims = {
      id: (user._id || user.id).toString(),
      email: user.email,
      role: user.role || "user",
      // Premium/claim alanlarını da JWT'ye ekle (frontend gating için)
      subscription: user.subscription || "free",
      premiumLevel: user.premiumLevel || "none",
      accessToVegan: Boolean(user.accessToVegan),
      accessToExercise: Boolean(user.accessToExercise),
      emailVerified: Boolean(user.emailVerified),
      isBlocked: Boolean(user.isBlocked),
    };
    return jwt.sign(claims, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    });
  }

  // Kullanıcı giriş
  async login(email, password) {
    console.log("********************");
    const user = await this.authRepository.findByEmail(email);
    console.log(user);
    if (!user) throw new Error("Email yanlış");
    if (user.isBlocked) throw new Error("Hesap engellenmiş");

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) throw new Error("Şifre yanlış");

    const token = this.signToken(user);

    return {
      user: user.toSafeObject(), // şifre vs. gizli
      token,
    };
  }

  // Yeni kullanıcı kaydı
  async register(email, password, name = null) {
    if (!email) throw new Error("Email gerekli");
    if (!password) throw new Error("Şifre gerekli");

    const existing = await this.authRepository.findByEmail(email);
    if (existing) throw new Error("Bu email zaten kayıtlı.");
    // Parola hashing'i model pre-save hook'unda yapılır (bkz. models/User.js)
    // name gönderilmişse kullan, yoksa email'den türet
    const userName =
      name || (email.includes("@") ? email.split("@")[0] : email);

    const newUser = await this.authRepository.createUser({
      name: userName,
      email,
      password,
      role: "user",
      emailVerified: false,
      subscription: "free",
      premiumLevel: "none",
    });

    const token = this.signToken(newUser);

    return {
      user: newUser.toSafeObject(),
      token,
    };
  }
}

module.exports = AuthService;
