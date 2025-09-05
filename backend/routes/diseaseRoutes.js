// routes/diseaseRoutes.js
const express = require("express");
const router = express.Router();

const DISEASES = [
  {
    _id: "d1",
    name: "Grip",
    description: "Mevsimsel influenza benzeri üst solunum yolu enfeksiyonu.",
    icdCode: "J10",
  },
  {
    _id: "d2",
    name: "Covid-19",
    description: "SARS-CoV-2 kaynaklı solunum yolu enfeksiyonu.",
    icdCode: "U07.1",
  },
  {
    _id: "d3",
    name: "Astım",
    description:
      "Hava yolu inflamasyonu ve hiperreaktivitesi ile seyreden hastalık.",
    icdCode: "J45",
  },
];

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

const isSafeId = (s) => /^[A-Za-z0-9_-]{1,64}$/.test(s || "");
const parsePositiveInt = (val) => {
  if (val === undefined || val === null) return null;
  const str = String(val).trim();
  if (!/^\d+$/.test(str)) return NaN;
  const n = parseInt(str, 10);
  return n > 0 ? n : NaN;
};

/**
 * @openapi
 * /api/diseases:
 *   get:
 *     summary: Hastalıkları listele
 *     description: >-
 *       Sayfalama ve arama desteğiyle hastalık listesini döner. Query: page, limit, q.
 *     operationId: listDiseases
 *     tags: [Disease]
 *     security: []
 *     parameters:
 *       - $ref: '#/components/parameters/OptionalAuthHeader'
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *       - $ref: '#/components/parameters/SearchParam'
 *     responses:
 *       200:
 *         description: Liste döndü
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/DiseaseListResponse' }
 *             example:
 *               data:
 *                 - { _id: "d1", name: "Grip", description: "Mevsimsel influenza...", icdCode: "J10" }
 *                 - { _id: "d2", name: "Covid-19", description: "SARS-CoV-2...", icdCode: "U07.1" }
 *               meta: { page: 1, limit: 2, total: 3 }
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       429:
 *         $ref: '#/components/responses/RateLimited'
 */
router.get("/", (req, res) => {
  const qs = req.safeQuery || req.query || {};

  let page = 1;
  const _page = parsePositiveInt(qs.page);
  if (_page !== null && Number.isNaN(_page)) {
    res.set("Cache-Control", "no-store");
    return res.status(400).json({
      message: "Validation failed",
      details: "page must be a positive integer",
    });
  }
  if (typeof _page === "number" && !Number.isNaN(_page)) page = _page;

  let limit = DEFAULT_LIMIT;
  const _limit = parsePositiveInt(qs.limit);
  if (_limit !== null && Number.isNaN(_limit)) {
    res.set("Cache-Control", "no-store");
    return res.status(400).json({
      message: "Validation failed",
      details: "limit must be a positive integer",
    });
  }
  if (typeof _limit === "number" && !Number.isNaN(_limit)) {
    if (_limit > MAX_LIMIT) {
      res.set("Cache-Control", "no-store");
      return res.status(400).json({
        message: "Validation failed",
        details: `limit must be <= ${MAX_LIMIT}`,
      });
    }
    limit = _limit;
  }

  let q = (qs.q || "").toString().trim().toLowerCase();
  if (q.length > 100) q = q.slice(0, 100);

  let filtered = DISEASES;
  if (q)
    filtered = DISEASES.filter(
      (d) =>
        d.name.toLowerCase().includes(q) || d.icdCode.toLowerCase().includes(q)
    );

  const total = filtered.length;
  const start = (page - 1) * limit;
  const data = filtered.slice(start, start + limit);

  res.set("Cache-Control", "no-store");
  return res.status(200).json({ data, meta: { page, limit, total } });
});

/**
 * @openapi
 * /api/diseases/{id}:
 *   get:
 *     summary: Hastalık detayı
 *     operationId: getDiseaseById
 *     tags: [Disease]
 *     security: []
 *     parameters:
 *       - $ref: '#/components/parameters/OptionalAuthHeader'
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Bulundu
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Disease' }
 *             example: { _id: "d1", name: "Grip", description: "Mevsimsel influenza...", icdCode: "J10" }
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       429:
 *         $ref: '#/components/responses/RateLimited'
 */
router.get("/:id", (req, res) => {
  const id = (req.params.id || "").trim();
  if (!isSafeId(id)) {
    res.set("Cache-Control", "no-store");
    return res.status(404).json({ message: "Not Found" });
  }
  const item = DISEASES.find((d) => d._id === id);
  if (!item) {
    res.set("Cache-Control", "no-store");
    return res.status(404).json({ message: "Not Found" });
  }
  res.set("Cache-Control", "no-store");
  return res.status(200).json(item);
});

module.exports = router;
