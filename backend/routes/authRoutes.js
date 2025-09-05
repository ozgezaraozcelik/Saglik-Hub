// backend/routes/authRoutes.js
const express = require("express");
const AuthService = require("../services/AuthService");
const AuthRepository = require("../repositories/AuthRepository");

const {
  registerValidator,
  loginValidator,
} = require("../validators/auth.validators");

const validate = require("../middleware/validate");
const { rejectHtmlOnBody } = require("../middleware/xss");
const requireJson = require("../middleware/requireJson");

// Cache önleme
const noStore = (_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
};

// Service instance
const authRepository = new AuthRepository();
const authService = new AuthService(authRepository);

const router = express.Router();
const isProd = process.env.NODE_ENV === "production";

const cookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/",
};

const sendAuthResponse = (res, statusCode, user, token, message) => {
  res.cookie("access_token", token, cookieOptions);
  res.setHeader("Authorization", `Bearer ${token}`);
  const body = { token, user };
  if (message) body.message = message;
  return res.status(statusCode).json(body);
};

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Kullanıcı kimlik doğrulama uçları
 */

// ✅ Register
/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Kullanıcı kaydı
 *     description: Yeni kullanıcı oluşturur ve JWT döner.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             allOf:
 *               - $ref: '#/components/schemas/LoginRequest'
 *             description: İsteğe bağlı olarak `name` alanı gönderilebilir.
 *           examples:
 *             default:
 *               value:
 *                 email: user@example.com
 *                 password: "P@ssw0rd!"
 *                 name: Test User
 *     responses:
 *       201:
 *         description: Kayıt başarılı
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LoginResponse'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.post(
  "/register",
  noStore,
  requireJson,
  rejectHtmlOnBody(["name"]),
  registerValidator,
  validate,
  async (req, res) => {
    try {
      const { email, password, name } = req.body;
      if (!email || !password) {
        return res.status(400).json({ message: "Email ve şifre gerekli" });
      }
      const { user, token } = await authService.register(email, password, name);
      return sendAuthResponse(res, 201, user, token, "✅ Kayıt başarılı!");
    } catch (err) {
      console.error("Register error:", err); // 📌 sadece bu satır eklendi
      return res.status(400).json({ message: err.message });
    }
  }
);

// ✅ Login
/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Giriş yap
 *     description: Kullanıcı girişini doğrular ve JWT döner.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *           examples:
 *             default:
 *               value:
 *                 email: user@example.com
 *                 password: "P@ssw0rd!"
 *     responses:
 *       200:
 *         description: Giriş başarılı
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LoginResponse'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 */
router.post(
  "/login",
  noStore,
  requireJson,
  loginValidator,
  validate,
  async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ message: "Email ve şifre gerekli" });
      }
      const { user, token } = await authService.login(email, password);
      return sendAuthResponse(res, 200, user, token);
    } catch (err) {
      return res.status(401).json({ message: err.message });
    }
  }
);

// ✅ Logout
/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Çıkış yap
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Çıkış yapıldı
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Çıkış yapıldı.
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post("/logout", noStore, (req, res) => {
  try {
    res.clearCookie("access_token", {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "none" : "lax",
      path: "/",
    });
    return res.json({ message: "Çıkış yapıldı." });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// ✅ Refresh Token
/**
 * @swagger
 * /api/auth/refresh-token:
 *   post:
 *     tags: [Auth]
 *     summary: JWT yenile
 *     description: Refresh token ile yeni erişim token'ı üretir.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken:
 *                 type: string
 *                 example: eyJhbGciOi...
 *     responses:
 *       200:
 *         description: Token yenilendi
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LoginResponse'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post("/refresh-token", noStore, requireJson, async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ message: "Refresh token gerekli" });
    }
    const { user, token } = await authService.refreshToken(refreshToken);
    return sendAuthResponse(res, 200, user, token, "🔄 Token yenilendi");
  } catch (err) {
    return res.status(401).json({ message: err.message });
  }
});

module.exports = router;
