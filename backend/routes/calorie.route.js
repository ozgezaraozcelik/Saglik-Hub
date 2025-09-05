// routes/calorie.route.js
const express = require("express");
const router = express.Router();
const { createCalorie } = require("../controllers/calorieController");
const requireJson = require("../middleware/requireJson");

// Yanıtların cache'lenmesini engelle
const noStore = (_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
};

/**
 * @openapi
 * /api/calories/calorie:
 *   post:
 *     tags: [Calories]
 *     summary: Kalori / BMR / TDEE hesapla
 *     description: >-
 *       Girdi değerleri ile BMR/TDEE hesaplar. Birimler: boy=cm, kilo=kg.
 *       activityLevel: sedentary | light | moderate | active | very_active
 *     operationId: postCalories
 *     security: []   # public
 *     parameters:
 *       - $ref: '#/components/parameters/OptionalAuthHeader'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CaloriesRequest' }
 *     responses:
 *       200:
 *         description: Hesaplandı
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/CaloriesResponse' }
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
router.post("/calorie", noStore, requireJson, createCalorie);

module.exports = router;
