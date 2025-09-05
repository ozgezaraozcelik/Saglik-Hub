// routes/contact.route.js
const express = require("express");
const router = express.Router();
const { createContactMessage } = require("../controllers/contactController");

const authenticate = require("../middleware/authenticate");
const { requirePremium } = require("../middleware/authorize");
const { body } = require("express-validator");
const validate = require("../middleware/validate");
const { sanitizeHtmlFields } = require("../middleware/xss");
const requireJson = require("../middleware/requireJson");

/* ───────────── Ortak yardımcılar ───────────── */
const noStore = (_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
};

// Alan doğrulamaları (ModelState → validate.js ile tek tip hata formatı)
const contactValidators = [
  body("name")
    .exists({ checkFalsy: true })
    .withMessage("İsim gerekli")
    .bail()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("İsim 2-50 karakter olmalı"),
  body("email")
    .exists({ checkFalsy: true })
    .withMessage("E-posta gerekli")
    .bail()
    .isEmail()
    .withMessage("Geçerli bir e-posta gir")
    .normalizeEmail(),
  body("message")
    .exists({ checkFalsy: true })
    .withMessage("Mesaj gerekli")
    .bail()
    .trim()
    .isLength({ min: 5, max: 1000 })
    .withMessage("Mesaj 5-1000 karakter olmalı"),
  body("subject")
    .optional()
    .trim()
    .isLength({ max: 120 })
    .withMessage("Konu en fazla 120 karakter olabilir"),
];

/* ───────────── Routes ───────────── */

/**
 * @openapi
 * /api/contact:
 *   post:
 *     summary: İletişim formu gönder
 *     description: >-
 *       HTML etiketleri strip edilir (yalnızca düz metin saklanır). Bu uç herkese açıktır ve rate-limit altındadır.
 *     operationId: postContact
 *     tags: [Contact]
 *     security: []
 *     parameters:
 *       - $ref: '#/components/parameters/OptionalAuthHeader'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/ContactRequest' }
 *     responses:
 *       200:
 *         description: Mesaj alındı
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       415:
 *         description: Unsupported Media Type (yalnızca application/json)
 *       429:
 *         $ref: '#/components/responses/RateLimited'
 */
router.post(
  "/",
  noStore,
  requireJson,
  sanitizeHtmlFields({
    name: { allowedTags: [], allowedAttributes: {} },
    subject: { allowedTags: [], allowedAttributes: {} },
    message: { allowedTags: [], allowedAttributes: {} },
  }),
  contactValidators,
  validate,
  createContactMessage
);

/**
 * @openapi
 * /api/contact/priority:
 *   post:
 *     summary: Premium öncelikli iletişim kanalı
 *     description: >-
 *       Yalnızca premium kullanıcılar erişir. Mesaj öncelikli işlenir. HTML etiketleri strip edilir.
 *     operationId: postContactPriority
 *     tags: [Contact]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/ContactRequest' }
 *     responses:
 *       200:
 *         description: Mesaj alındı (öncelikli)
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       415:
 *         description: Unsupported Media Type (yalnızca application/json)
 *       429:
 *         $ref: '#/components/responses/RateLimited'
 */
router.post(
  "/priority",
  noStore,
  requireJson,
  authenticate,
  requirePremium("half"),
  sanitizeHtmlFields({
    name: { allowedTags: [], allowedAttributes: {} },
    subject: { allowedTags: [], allowedAttributes: {} },
    message: { allowedTags: [], allowedAttributes: {} },
  }),
  (req, _res, next) => {
    req.body._priority = true;
    next();
  },
  contactValidators,
  validate,
  createContactMessage
);

module.exports = router;
