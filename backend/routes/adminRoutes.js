// routes/adminRoutes.js
const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const User = require("../models/User");

// 🔐 Middleware
const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");

/* ------------------------- Güvenlik yardımcıları ------------------------- */
// Yalnızca JSON kabul et (form/text vs. reddedilir)
const requireJson = (req, res, next) => {
  if (req.is("application/json")) return next();
  return res
    .status(415)
    .json({
      message: "Unsupported Media Type",
      details: "Use application/json",
    });
};
// Yanıtları cache’leme
const noStore = (_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
};
// Pozitif tam sayı parse (string → int), yoksa null; hatalıysa NaN
const parsePositiveInt = (val) => {
  if (val === undefined || val === null) return null;
  const s = String(val).trim();
  if (!/^\d+$/.test(s)) return NaN;
  const n = parseInt(s, 10);
  return n > 0 ? n : NaN;
};
/* ------------------------------------------------------------------------ */

/**
 * @openapi
 * /api/admin/users:
 *   get:
 *     summary: Tüm kullanıcıları listele (admin)
 *     description: |
 *       Kullanıcıları sayfalı olarak listeler. **Şifre alanı asla dönülmez.**
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1, maximum: 100, default: 20 }
 *       - in: query
 *         name: q
 *         schema: { type: string, maxLength: 100 }
 *         description: E-posta veya isim araması (case-insensitive)
 *     responses:
 *       200:
 *         description: Liste döndü
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id: { type: string }
 *                       email: { type: string }
 *                       name: { type: string }
 *                       role: { type: string }
 *                       subscription: { type: string, example: "free" }
 *                 meta:
 *                   type: object
 *                   properties:
 *                     page: { type: integer }
 *                     limit: { type: integer }
 *                     total: { type: integer }
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 */
router.get(
  "/users",
  authenticate,
  authorize("admin"),
  noStore,
  async (req, res) => {
    try {
      // sayfalama
      let page = 1;
      const _page = parsePositiveInt(req.query.page);
      if (Number.isNaN(_page)) {
        return res
          .status(400)
          .json({
            message: "Validation failed",
            details: "page must be a positive integer",
          });
      }
      if (_page) page = _page;

      let limit = 20;
      const _limit = parsePositiveInt(req.query.limit);
      if (Number.isNaN(_limit)) {
        return res
          .status(400)
          .json({
            message: "Validation failed",
            details: "limit must be a positive integer",
          });
      }
      if (_limit) {
        if (_limit > 100) {
          return res
            .status(400)
            .json({
              message: "Validation failed",
              details: "limit must be <= 100",
            });
        }
        limit = _limit;
      }

      // arama
      let q = (req.query.q || "").toString().trim();
      if (q.length > 100) q = q.slice(0, 100);

      const filter = {};
      if (q) {
        // basit, güvenli arama: case-insensitive regex
        filter.$or = [
          {
            email: {
              $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
              $options: "i",
            },
          },
          {
            name: {
              $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
              $options: "i",
            },
          },
        ];
      }

      const total = await User.countDocuments(filter);
      const data = await User.find(filter, "-password")
        .sort({ createdAt: -1 }) // varsa createdAt alanına göre
        .skip((page - 1) * limit)
        .limit(limit)
        .lean();

      return res.json({ data, meta: { page, limit, total } });
    } catch (err) {
      return res
        .status(500)
        .json({ message: "Kullanıcılar alınamadı", error: err.message });
    }
  }
);

/**
 * @openapi
 * /api/admin/users/{id}/premium:
 *   put:
 *     summary: Kullanıcının premium durumunu güncelle (admin)
 *     description: |
 *       `premium: true` → `subscription = "premium"`, aksi `subscription = "free"`.
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [premium]
 *             properties:
 *               premium: { type: boolean, example: true }
 *     responses:
 *       200:
 *         description: Premium durumu güncellendi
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
 */
router.put(
  "/users/:id/premium",
  authenticate,
  authorize("admin"),
  noStore,
  requireJson,
  async (req, res) => {
    const { id } = req.params;
    const { premium } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: "Kullanıcı bulunamadı" });
    }
    if (typeof premium !== "boolean") {
      return res
        .status(400)
        .json({
          message: "Validation failed",
          details: "premium must be boolean",
        });
    }

    try {
      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({ message: "Kullanıcı bulunamadı" });
      }

      user.subscription = premium ? "premium" : "free";
      await user.save();

      // şifreyi asla döndürme
      const safeUser = await User.findById(id).select("-password").lean();
      return res.json({
        message: "Premium durumu güncellendi",
        user: safeUser,
      });
    } catch (err) {
      return res
        .status(500)
        .json({ message: "Sunucu hatası", error: err.message });
    }
  }
);

/**
 * @openapi
 * /api/admin/users/{id}:
 *   delete:
 *     summary: Kullanıcıyı sil (admin)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Silindi
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.delete(
  "/users/:id",
  authenticate,
  authorize("admin"),
  noStore,
  async (req, res) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: "Kullanıcı bulunamadı" });
    }

    try {
      const deletedUser = await User.findByIdAndDelete(id);
      if (!deletedUser) {
        return res.status(404).json({ message: "Kullanıcı bulunamadı" });
      }
      return res.json({ message: "Kullanıcı başarıyla silindi" });
    } catch (err) {
      return res
        .status(500)
        .json({ message: "Silme hatası", error: err.message });
    }
  }
);

module.exports = router;
