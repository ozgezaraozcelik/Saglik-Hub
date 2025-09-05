// routes/user.js
const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../models/User");

const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");
const authorizeClaim = require("../middleware/authorizeClaim");
const accessPolicy = require("../middleware/accessPolicy");
const ApiError = require("../errors/ApiError"); // ⬅ tek tip hata formatı
const requireJson = require("../middleware/requireJson");

// Yanıtların cache'lenmesini engelle
const noStore = (_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
};

/**
 * @openapi
 * /api/user:
 *   get:
 *     summary: Kullanıcı ana sayfası (self)
 *     description: Oturum açmış kullanıcının temel bilgilerini döner.
 *     operationId: getUserHome
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Bilgiler
 *         content:
 *           application/json:
 *             example:
 *               message: "Hoş geldiniz test@example.com, kullanıcı sayfanızdasınız."
 *               user: { id: "66bc0c9e9a2b3f0012abcd34", email: "test@example.com", role: "user" }
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get("/", authenticate, noStore, (req, res) => {
  res.status(200).json({
    message: `👋 Hoş geldiniz ${req.user.email}, kullanıcı sayfanızdasınız.`,
    user: { id: req.user.id, email: req.user.email, role: req.user.role },
  });
});

/**
 * @openapi
 * /api/user/change-password:
 *   post:
 *     summary: Şifre değiştir
 *     description: Mevcut şifre doğrulanır, yeni şifre hash’lenerek kaydedilir.
 *     operationId: postChangePassword
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [currentPassword, newPassword]
 *             properties:
 *               currentPassword: { type: string, example: "Mevcut$ifre123" }
 *               newPassword: { type: string, example: "Y3ni$ifre!234" }
 *     responses:
 *       200:
 *         description: Şifre güncellendi
 *         content:
 *           application/json:
 *             example: { message: "Şifre başarıyla güncellendi" }
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       415:
 *         description: Unsupported Media Type (yalnızca application/json)
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.post(
  "/change-password",
  authenticate,
  authorize(["user", "admin"]),
  noStore,
  requireJson,
  async (req, res, next) => {
    try {
      const { currentPassword, newPassword } = req.body || {};
      const fieldErrors = [];

      if (typeof currentPassword !== "string" || !currentPassword?.trim()) {
        fieldErrors.push({
          field: "currentPassword",
          message: "currentPassword gerekli ve string olmalı.",
        });
      }
      if (typeof newPassword !== "string" || !newPassword?.trim()) {
        fieldErrors.push({
          field: "newPassword",
          message: "newPassword gerekli ve string olmalı.",
        });
      } else if (newPassword.length < 8) {
        fieldErrors.push({
          field: "newPassword",
          message: "newPassword en az 8 karakter olmalı.",
        });
      }

      if (fieldErrors.length) {
        return next(ApiError.validation(fieldErrors));
      }

      const user = await User.findById(req.user.id);
      if (!user) return next(ApiError.notFound("Kullanıcı bulunamadı."));

      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        return next(
          ApiError.validation([
            { field: "currentPassword", message: "Mevcut şifre hatalı." },
          ])
        );
      }

      const hashed = await bcrypt.hash(newPassword, 10);
      user.password = hashed;
      await user.save();

      return res.json({ message: "Şifre başarıyla güncellendi" });
    } catch (err) {
      return next(err);
    }
  }
);

/**
 * @openapi
 * /api/user/admin-panel:
 *   get:
 *     summary: Admin paneli
 *     operationId: getAdminPanel
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Admin içeriği
 *         content:
 *           application/json:
 *             example: { message: "Bu alan sadece yöneticilere özeldir." }
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get(
  "/admin-panel",
  authenticate,
  authorize("admin"),
  noStore,
  (req, res) => {
    res.json({
      message: `👑 Hoş geldiniz ${req.user.email}, bu alan sadece yöneticilere özeldir.`,
    });
  }
);

/**
 * @openapi
 * /api/user/premium-content:
 *   get:
 *     summary: Premium içeriği (claim-based)
 *     operationId: getPremiumContent
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Premium içerik
 *         content:
 *           application/json:
 *             example: { message: "Premium içeriğe erişim izni verildi." }
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get(
  "/premium-content",
  authenticate,
  authorizeClaim("subscription", "premium"),
  noStore,
  (req, res) => {
    res.json({
      message: `🎉 Premium içeriğe erişim izni verildi, ${req.user.email}`,
    });
  }
);

/**
 * @openapi
 * /api/user/premium-full-access:
 *   get:
 *     summary: Premium (full-access) içerik (policy-based)
 *     operationId: getPremiumFull
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Premium full-access içerik
 *         content:
 *           application/json:
 *             example: { message: "Tam erişimli premium içerik." }
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get(
  "/premium-full-access",
  authenticate,
  accessPolicy("full-access"),
  noStore,
  (req, res) => {
    res.json({
      message: `🎉 Tam erişimli premium içeriğe erişim izni verildi, ${req.user.email}`,
    });
  }
);

/**
 * @openapi
 * /api/user/premium-half-access:
 *   get:
 *     summary: Premium (half-access) içerik (policy-based)
 *     operationId: getPremiumHalf
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Premium half-access içerik
 *         content:
 *           application/json:
 *             example: { message: "Yarı erişimli premium içerik." }
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get(
  "/premium-half-access",
  authenticate,
  accessPolicy("half-access"),
  noStore,
  (req, res) => {
    res.json({
      message: `🎉 Yarı erişimli premium içeriğe erişim izni verildi, ${req.user.email}`,
    });
  }
);

/**
 * @openapi
 * /api/user/update-premium-level:
 *   patch:
 *     summary: Kullanıcı premium seviyesini güncelle (admin)
 *     operationId: patchPremiumLevel
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userId, premiumLevel]
 *             properties:
 *               userId: { type: string, example: "66bc0c9e9a2b3f0012abcd34" }
 *               premiumLevel: { type: string, enum: [none, half, full], example: full }
 *     responses:
 *       200:
 *         description: Güncellendi
 *         content:
 *           application/json:
 *             example:
 *               message: "Premium seviyesi başarıyla güncellendi: full"
 *               user:
 *                 id: "66bc0c9e9a2b3f0012abcd34"
 *                 email: "test@example.com"
 *                 premiumLevel: "full"
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       415:
 *         description: Unsupported Media Type (yalnızca application/json)
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.patch(
  "/update-premium-level",
  authenticate,
  authorize(["admin"]),
  noStore,
  requireJson,
  async (req, res, next) => {
    try {
      const { userId, premiumLevel } = req.body || {};
      const allowed = ["none", "half", "full"];
      const fieldErrors = [];

      if (!userId || typeof userId !== "string") {
        fieldErrors.push({ field: "userId", message: "userId zorunludur." });
      } else if (!mongoose.Types.ObjectId.isValid(userId)) {
        fieldErrors.push({
          field: "userId",
          message: "Geçerli bir ObjectId olmalı.",
        });
      }

      if (!premiumLevel || typeof premiumLevel !== "string") {
        fieldErrors.push({
          field: "premiumLevel",
          message: "premiumLevel zorunludur.",
        });
      } else if (!allowed.includes(premiumLevel)) {
        fieldErrors.push({
          field: "premiumLevel",
          message: "Geçersiz değer (none | half | full).",
        });
      }

      if (fieldErrors.length) {
        return next(ApiError.validation(fieldErrors));
      }

      const user = await User.findById(userId);
      if (!user) return next(ApiError.notFound("Kullanıcı bulunamadı."));

      user.premiumLevel = premiumLevel;
      await user.save();
      const updatedUser = await User.findById(userId).select("-password");

      return res.json({
        message: `Premium seviyesi başarıyla güncellendi: ${premiumLevel}`,
        user: updatedUser,
      });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = router;
