// routes/bmiRoutes.js
const express = require("express");
const router = express.Router();
const { calculateBMI } = require("../controllers/bmiController");
const requireJson = require("../middleware/requireJson");

// Yanıtların cache'lenmesini engelle
const noStore = (_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
};

/**
 * @openapi
 * /api/bmi/bmi:
 *   post:
 *     summary: BMI hesapla
 *     description: Boy (cm) ve kilo (kg) ile BMI hesaplar.
 *     tags: [BMI]
 *     security: []   # public
 *     parameters:
 *       - $ref: '#/components/parameters/OptionalAuthHeader'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/BMIRequest' }
 *     responses:
 *       200:
 *         description: Hesaplandı
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/BMIResponse' }
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       415:
 *         description: Unsupported Media Type (yalnızca application/json)
 *       429:
 *         $ref: '#/components/responses/RateLimited'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.post(["/", "/bmi"], noStore, requireJson, calculateBMI);

module.exports = router;
