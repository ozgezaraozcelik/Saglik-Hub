// server.js — RAG-first (AnythingLLM "query"), down ise EĞİTİLMİŞ OLLAMA; asla 503 döndürmez
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const swaggerUi = require("swagger-ui-express");
const { randomUUID } = require("crypto");
const http = require("http");
const https = require("https");
const fs = require("fs");
const path = require("path");
const axios = require("axios");
const dns = require("dns");
dns.setDefaultResultOrder?.("ipv4first"); // localhost -> 127.0.0.1 öncelikli
require("./otel");

// ── Swagger specs
const swaggerMod = require("./swagger");
const swaggerSpecV1 = swaggerMod.swaggerSpecV1 || swaggerMod;
let swaggerSpecV2 = swaggerMod.swaggerSpecV2 || null;

// Güvenlik / log / hatalar
const hpp = require("hpp");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const { devLogger, fileLogger } = require("./middleware/logger");
const { notFound, errorHandler } = require("./middleware/errorHandler");
const { globalLimiter, authLimiter, contactLimiter } = require("./middleware/rateLimit");
const safeQuery = require("./middleware/safeQuery");

// Versiyon algılayıcı
const versionDetector = require("./middleware/version");
// Audit log
const { attachAudit } = require("./middleware/audit");

// Prometheus
const { metricsMiddleware, exposeMetrics } = require("./middleware/metrics");

// MemoryCache
const cache = require("./cache");

// User katmanları
const UserRepository = require("./repositories/UserRepository");
const UserService = require("./services/UserService");
const UserController = require("./controllers/UserController");

// Hata sınıfı
const ApiError = require("./errors/ApiError");

dotenv.config();

// ---- ZAMAN BÜTÇESİ (YENİ) ----
const TIME_BUDGET = {
  pingAnything: 2000,
  ragTotal: 180000,
  ragAttempt: 120000,
  ollamaGenerate: 120000,
  modelPull: 8000,
};

// ---- Promise timeout yardımcı (YENİ) ----
function withTimeout(promise, ms, label = "op") {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(`${label}_timeout`)), ms)),
  ]);
}

// Proxy bypass
process.env.NO_PROXY = process.env.NO_PROXY
  ? `${process.env.NO_PROXY},127.0.0.1,localhost`
  : "127.0.0.1,localhost";

const app = express();
const HOST = process.env.HOST || "0.0.0.0";
const ENV = (process.env.NODE_ENV || "").toLowerCase();
const isProd = ENV === "production";

// Yardımcılar
const clean = (s) => (s || "").replace(/^\uFEFF/, "").trim();

// ── LLM konfig (ENV)
const ANYTHINGLLM_BASE_URL = "http://127.0.0.1:3001";
const ANYTHINGLLM_API_KEY = process.env.ANYTHINGLLM_API_KEY || "anythingllm-api-key";
const ANYTHINGLLM_WORKSPACE_SLUG = process.env.ANYTHINGLLM_WORKSPACE_SLUG || "saglikhub";
const ANYTHINGLLM_CHAT_ENDPOINT = clean(process.env.ANYTHINGLLM_CHAT_ENDPOINT || "");
const ANYTHINGLLM_QUERY_ENDPOINT = clean(process.env.ANYTHINGLLM_QUERY_ENDPOINT || "");

const OLLAMA_BASE_URL = "http://127.0.0.1:11434";
const OLLAMA_MODEL = "llama3.1:8b-instruct-q4_K_M";

// Axios local ajanlar
const httpAgent = new http.Agent({ keepAlive: true });
const httpsAgent = new https.Agent({ keepAlive: true });
const AXIOS_LOCAL = { proxy: false, httpAgent, httpsAgent };

// HTTPS opsiyonel
const HTTPS_ENABLED = String(process.env.HTTPS || "").toLowerCase() === "true";
const HTTPS_PORT = Number(process.env.HTTPS_PORT) || 5443;
const HTTPS_KEY = process.env.HTTPS_KEY || path.join(__dirname, "certs/localhost-key.pem");
const HTTPS_CERT = process.env.HTTPS_CERT || path.join(__dirname, "certs/localhost-cert.pem");

// Swagger UI
const swaggerEnabled = (process.env.SWAGGER_ENABLED || "true").toLowerCase() === "true";

// ───────────── CORS (www’li/www’siz + http→https varyantları) ─────────────
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://127.0.0.1:5173";
// Birden çok değer virgülle gelebilir
const ORIGINS = FRONTEND_ORIGIN.split(",").map((s) => s.trim()).filter(Boolean);
const expandOrigin = (o) => {
  if (!o) return [];
  const https = o.replace(/^http:/, "https:");
  const withW = https.replace("://", "://www.");
  const noW = https.replace("://www.", "://");
  return Array.from(new Set([o, https, withW, noW]));
};
const allowedOrigins = new Set(ORIGINS.flatMap(expandOrigin));
if (isProd) app.set("trust proxy", 1);
app.disable("x-powered-by");

// Prod'da HTTPS zorlama (IIS arkasında x-forwarded-proto geliyorsa)
const forceHttps = (req, res, next) => {
  if (!isProd) return next();
  const xfProto = (req.headers["x-forwarded-proto"] || "").split(",")[0]?.trim();
  if (!xfProto) return next(); // header yoksa dokunma
  if (req.method === "OPTIONS") return next();
  if (req.path === "/status" || req.path === "/metrics" || req.path === "/env-check") return next();
  if (xfProto === "https" || req.secure === true) return next();
  const host = req.headers.host || "";
  return res.redirect(301, `https://${host}${req.originalUrl}`);
};
if (isProd) app.use(forceHttps);

// CORS — dinamik kontrol
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true); // Postman/cURL/file://
      if (!isProd) return cb(null, true);
      if (allowedOrigins.has(origin)) return cb(null, true);
      return cb(new Error("CORS: Origin not allowed"), false);
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization", "x-api-key"],
    credentials: true,
  })
);

// Parsers
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: false, limit: "100kb" }));
app.use(cookieParser());

// Helmet
app.use(
  helmet({
    crossOriginEmbedderPolicy: false,
    referrerPolicy: { policy: "no-referrer" },
    contentSecurityPolicy: false,
  })
);
if (isProd && process.env.ENABLE_HSTS === "true") {
  app.use(helmet.hsts({ maxAge: 60 * 60 * 24 * 180, includeSubDomains: true, preload: false }));
}

// Parametre kirliliği
app.use(hpp());
app.use(safeQuery());

// NoSQL key sanitize
app.use((req, _res, next) => {
  const sanitizeKeys = (obj) => {
    if (!obj || typeof obj !== "object") return;
    for (const key of Object.keys(obj)) {
      const val = obj[key];
      const newKey = key.replace(/^\$+/g, "_").replace(/\./g, "_");
      if (newKey !== key) {
        delete obj[key];
        obj[newKey] = val;
      }
      if (val && typeof val === "object") sanitizeKeys(val);
    }
  };
  if (req.body && typeof req.body === "object") sanitizeKeys(req.body);
  if (req.params && typeof req.params === "object") sanitizeKeys(req.params);
  next();
});

// Trace ID
app.use((req, res, next) => {
  const incoming = req.headers["x-request-id"];
  const id = (typeof incoming === "string" && incoming.trim()) || req.id || randomUUID();
  req.id = req.id || id;
  req.traceId = id;
  res.setHeader("x-request-id", id);
  res.setHeader("x-trace-id", id);
  next();
});

// Logging / rate limit / audit / metrics
app.use(devLogger);
app.use(fileLogger);
app.use(globalLimiter);
app.use(attachAudit());
app.use(metricsMiddleware);

// ── ROUTES (diğer API’ler)
const diseaseRoutes = require("./routes/diseaseRoutes");
const bmiRoutes = require("./routes/bmiRoutes");
const calorieRoute = require("./routes/calorie.route");
const contactRoute = require("./routes/contact.route");
const adminRoutes = require("./routes/adminRoutes");
const authRoutes = require("./routes/authRoutes");

function mountRateLimits(prefix) {
  app.use(`${prefix}/contact`, contactLimiter);
}
function mountApi(prefix) {
  app.use(prefix, versionDetector);
  app.use(`${prefix}/auth`, require("./routes/authRoutes"));
  app.use(`${prefix}`, require("./routes/example"));
  app.use(`${prefix}/diseases`, diseaseRoutes);
  app.use(`${prefix}/bmi`, bmiRoutes);
  app.use(`${prefix}/calories`, calorieRoute);
  app.use(`${prefix}/contact`, contactRoute);
  app.use(`${prefix}/admin`, adminRoutes);
}

// Ana sayfa / status / metrics
app.get("/", (_req, res) => res.json({ message: "Sağlık Takip API", version: "1.0.0", time: new Date().toISOString() }));
app.get("/status", (_req, res) => res.json({ message: "Backend çalışıyor", time: new Date().toISOString(), uptime: process.uptime() }));
app.get("/metrics", exposeMetrics);

// ── Yardımcılar (LLM)
async function pickModelName(preferred) {
  const r = await axios.get(`${OLLAMA_BASE_URL}/api/tags`, {
    timeout: 5000,
    validateStatus: (s) => s >= 200 && s < 500,
    ...AXIOS_LOCAL,
  });
  const names = Array.isArray(r.data?.models) ? r.data.models.map((m) => String(m.name)) : [];
  if (!names.length) return preferred;
  const want = clean(preferred).replace(/\s+/g, "");
  if (names.includes(preferred)) return preferred;
  const found = names.find((n) => n.replace(/\s+/g, "") === want);
  return found || preferred;
}

function buildAnythingLLMPaths(slug) {
  const s = encodeURIComponent(slug);
  const list = [];
  if (ANYTHINGLLM_CHAT_ENDPOINT) list.push(ANYTHINGLLM_CHAT_ENDPOINT);
  if (ANYTHINGLLM_QUERY_ENDPOINT) list.push(ANYTHINGLLM_QUERY_ENDPOINT);
  list.push(
    `/api/v1/workspace/${s}/chat`,
    `/api/workspace/${s}/chat`,
    `/v1/workspace/${s}/chat`,
    `/workspace/${s}/chat`,
    `/api/v1/workspace/${s}/query`,
    `/api/workspace/${s}/query`,
    `/v1/workspace/${s}/query`,
    `/workspace/${s}/query`,
  );
  return [...new Set(list)];
}

// ---- RAG (AnythingLLM) çağrısı
async function tryAnythingLLM(prompt) {
  if (!ANYTHINGLLM_WORKSPACE_SLUG) throw new Error("workspace_missing");
  const s = encodeURIComponent(ANYTHINGLLM_WORKSPACE_SLUG);

  const paths = [
    ANYTHINGLLM_QUERY_ENDPOINT || `/api/v1/workspace/${s}/query`,
    ANYTHINGLLM_CHAT_ENDPOINT || `/api/v1/workspace/${s}/chat`,
  ];

  const ragHints = {
    includeSources: true,
    returnSourceDocuments: true,
    onlyUseDocs: true,
    onlyUseRetrievedDocuments: true,
    search_type: "semantic",
    topN: 15,
    mode: "query",
    temperature: 0.1,
    contextWindow: 20,
  };

  const bodiesFor = (path) =>
    /\/query$/i.test(path)
      ? [{ query: prompt, ...ragHints }]
      : [{ message: prompt, mode: "query", model: OLLAMA_MODEL, temperature: 0.1, ...ragHints }];

  const headerVariants = ANYTHINGLLM_API_KEY
    ? [
        (h) => ({ ...h, Authorization: `Bearer ${ANYTHINGLLM_API_KEY}` }),
        (h) => ({ ...h, "x-api-key": ANYTHINGLLM_API_KEY }),
      ]
    : [(h) => ({ ...h })];

  let lastErr;
  return await withTimeout(
    (async () => {
      for (const p of paths) {
        for (const body of bodiesFor(p)) {
          for (const mutateHeaders of headerVariants) {
            try {
              const url = `${ANYTHINGLLM_BASE_URL}${p}`;
              const resp = await axios.post(url, body, {
                headers: mutateHeaders({ "Content-Type": "application/json" }),
                timeout: TIME_BUDGET.ragAttempt,
                validateStatus: (s) => s >= 200 && s < 500,
                ...AXIOS_LOCAL,
              });
              if (resp.status >= 200 && resp.status < 300) {
                const d = resp.data || {};
                const text = d.textResponse || d.response || d.answer || d.message || "";
                const sources = Array.isArray(d.sources)
                  ? d.sources
                  : Array.isArray(d.linkedDocuments)
                  ? d.linkedDocuments
                  : Array.isArray(d.documents)
                  ? d.documents
                  : [];
                if (String(text).trim()) {
                  return { text, sources, pathTried: p, requestBody: body, authHeader: Object.keys(mutateHeaders({}))[0] };
                }
              } else {
                lastErr = new Error(`HTTP ${resp.status} @ ${p}`);
              }
            } catch (e) {
              lastErr = e;
            }
          }
        }
      }
      const err = new Error("anythingllm_no_successful_path");
      err.cause = lastErr ? String(lastErr.message || lastErr) : undefined;
      throw err;
    })(),
    TIME_BUDGET.ragTotal,
    "rag"
  );
}

// ---- OLLAMA: model check / fallback
async function ensureModelPresent(modelName) {
  try {
    const tags = await axios.get(`${OLLAMA_BASE_URL}/api/tags`, { timeout: 3000, ...AXIOS_LOCAL });
    const names = Array.isArray(tags.data?.models) ? tags.data.models.map((m) => String(m.name)) : [];
    if (names.includes(modelName)) return true;
    const want = modelName.replace(/\s+/g, "");
    if (names.find((n) => n.replace(/\s+/g, "") === want)) return true;
  } catch {}
  try {
    await withTimeout(
      axios.post(`${OLLAMA_BASE_URL}/api/pull`, { name: modelName, stream: false }, { timeout: TIME_BUDGET.modelPull, ...AXIOS_LOCAL }),
      TIME_BUDGET.modelPull + 500,
      "pull"
    );
    return true;
  } catch {
    return false;
  }
}

async function askOllama(prompt) {
  try {
    await axios.get(`${OLLAMA_BASE_URL}/api/tags`, {
      timeout: 2000,
      validateStatus: (s) => s >= 200 && s < 500,
      ...AXIOS_LOCAL,
    });
    console.log(`✅ Ollama servisi erişilebilir`);
  } catch (e) {
    console.log(`⚠️ Ollama erişilemez (${e.message}), mock yanıt döndürülüyor`);
    return {
      text: `Bu bir geçici yanıttır. Eğitilmiş sağlık modeliniz için Ollama kurulumu gerekli.\n\nSorunuz: "${prompt}"\n\n📋 Ollama kurulumu: https://ollama.ai/download\n🔧 Kurulum sonrası: ollama serve && ollama pull llama3.1:8b-instruct-q4_K_M`,
      model: "mock-fallback",
      trainedUsed: false,
    };
  }

  const modelWanted = OLLAMA_MODEL;
  const hasModel = await ensureModelPresent(modelWanted);
  let modelToUse = modelWanted;

  if (!hasModel) {
    try {
      const tags = await axios.get(`${OLLAMA_BASE_URL}/api/tags`, { timeout: 3000, ...AXIOS_LOCAL });
      const names = Array.isArray(tags.data?.models) ? tags.data.models.map((m) => String(m.name)) : [];
      modelToUse = names.find((n) => /^llama3(\.1)?:8b/i.test(n)) || names[0] || "llama3.1:8b";
    } catch {
      modelToUse = "llama3.1:8b";
    }
  }

  const healthPrompt = modelToUse === modelWanted ? `Sağlık uzmanı olarak kısa ve net yanıt ver: ${prompt}` : `Kısa yanıt: ${prompt}`;

  const reqBody = {
    model: modelToUse,
    prompt: healthPrompt,
    stream: false,
    options: {
      temperature: 0.2,
      top_p: 0.9,
      top_k: 40,
      repeat_penalty: 1.1,
      num_ctx: 2048,
      num_predict: 256,
      num_thread: 4,
    },
  };

  let data;
  try {
    const response = await withTimeout(
      axios.post(`${OLLAMA_BASE_URL}/api/generate`, reqBody, {
        timeout: TIME_BUDGET.ollamaGenerate,
        validateStatus: (s) => s >= 200 && s < 500,
        ...AXIOS_LOCAL,
      }),
      TIME_BUDGET.ollamaGenerate + 1000,
      "ollama_generate"
    );
    data = response.data;
  } catch (e) {
    if (e.message.includes("timeout")) {
      throw new Error(`ollama_timeout: Model ${modelToUse} yanıt vermedi (${TIME_BUDGET.ollamaGenerate / 1000}s)`);
    }
    throw new Error(`ollama_generate_failed: ${e.message}`);
  }

  const text = (data && data.response && String(data.response).trim()) || "";
  if (!text) throw new Error("ollama_empty_response");

  return { text, model: modelToUse, trainedUsed: modelToUse === modelWanted };
}

// LLM health
app.get("/llm/status", async (_req, res) => {
  const result = {
    anythingllm: "down",
    workspace: ANYTHINGLLM_WORKSPACE_SLUG || null,
    ollama: "down",
    config: {
      anythingllm_url: ANYTHINGLLM_BASE_URL,
      chat_override: ANYTHINGLLM_CHAT_ENDPOINT || null,
      query_override: ANYTHINGLLM_QUERY_ENDPOINT || null,
      ollama_url: OLLAMA_BASE_URL,
      ollama_model: OLLAMA_MODEL,
    },
  };
  try {
    const r1 = await axios.get(`${ANYTHINGLLM_BASE_URL}/api/v1/system/ping`, {
      timeout: 3000,
      headers: ANYTHINGLLM_API_KEY ? { Authorization: `Bearer ${ANYTHINGLLM_API_KEY}` } : {},
      validateStatus: (s) => s >= 200 && s < 500,
      ...AXIOS_LOCAL,
    });
    result.anythingllm = r1.status >= 200 && r1.status < 300 ? "ok" : "down";
  } catch {}
  try {
    const r3 = await axios.get(`${OLLAMA_BASE_URL}/api/tags`, {
      timeout: 3000,
      validateStatus: (s) => s >= 200 && s < 500,
      ...AXIOS_LOCAL,
    });
    result.ollama = r3.status >= 200 && r3.status < 300 ? "ok" : "down";
  } catch {}
  res.json(result);
});

// Env check
app.get("/env-check", (_req, res) => {
  res.json({
    anythingllm: {
      base_url: ANYTHINGLLM_BASE_URL,
      api_key: ANYTHINGLLM_API_KEY ? "***SET***" : "NOT_SET",
      workspace_slug: ANYTHINGLLM_WORKSPACE_SLUG || "NOT_SET",
      chat_ep: ANYTHINGLLM_CHAT_ENDPOINT || "(auto)",
      query_ep: ANYTHINGLLM_QUERY_ENDPOINT || "(auto)",
    },
    ollama: { base_url: OLLAMA_BASE_URL, model: OLLAMA_MODEL },
  });
});

// Test AnythingLLM (RAG)
app.get("/test-anythingllm", async (_req, res) => {
  try {
    const url =
      ANYTHINGLLM_CHAT_ENDPOINT ||
      `/api/v1/workspace/${encodeURIComponent(ANYTHINGLLM_WORKSPACE_SLUG)}/chat`;
    const { data, status } = await axios.post(
      `${ANYTHINGLLM_BASE_URL}${url}`,
      { message: "Merhaba, bu bir test mesajıdır. RAG ile yanıt ver.", mode: "query", model: OLLAMA_MODEL, temperature: 0.2 },
      { headers: { "Content-Type": "application/json", ...(ANYTHINGLLM_API_KEY ? { Authorization: `Bearer ${ANYTHINGLLM_API_KEY}` } : {}) }, timeout: 20000, validateStatus: (s) => s >= 200 && s < 500, ...AXIOS_LOCAL }
    );
    if (status < 200 || status >= 300) return res.status(status).json({ ok: false, status, data, url });
    return res.json({
      ok: true,
      url: `${ANYTHINGLLM_BASE_URL}${url}`,
      response: data.textResponse || data.response || data.answer || "",
      sourcesCount: Array.isArray(data.sources) ? data.sources.length : 0,
    });
  } catch (err) {
    return res.json({ ok: false, error: String(err.message || err), cause: err?.response?.data });
  }
});

// Test Ollama
app.get("/test-ollama", async (_req, res) => {
  try {
    const { text, model, trainedUsed } = await askOllama("selam!");
    return res.json({ ok: true, model, trainedUsed, response: text });
  } catch (err) {
    return res.json({ ok: false, error: String(err.message || err) });
  }
});

// Debug workspace
app.get("/debug-workspace", async (_req, res) => {
  if (!ANYTHINGLLM_WORKSPACE_SLUG || !ANYTHINGLLM_API_KEY) {
    return res.json({ ok: false, error: "AnythingLLM yapılandırılmamış", api_key_set: !!ANYTHINGLLM_API_KEY });
  }
  try {
    const ws = await axios.get(`${ANYTHINGLLM_BASE_URL}/api/v1/workspace/${encodeURIComponent(ANYTHINGLLM_WORKSPACE_SLUG)}`, {
      headers: { Authorization: `Bearer ${ANYTHINGLLM_API_KEY}` },
      timeout: 10000,
      ...AXIOS_LOCAL,
    });
    const docs = await axios.get(`${ANYTHINGLLM_BASE_URL}/api/v1/workspace/${encodeURIComponent(ANYTHINGLLM_WORKSPACE_SLUG)}/documents`, {
      headers: { Authorization: `Bearer ${ANYTHINGLLM_API_KEY}` },
      timeout: 10000,
      ...AXIOS_LOCAL,
    });
    const workspace = ws.data?.workspace || {};
    const documents = docs.data?.documents || [];
    res.json({
      ok: true,
      workspace: { name: workspace.name, slug: workspace.slug, lastUpdatedAt: workspace.lastUpdatedAt },
      documents: { count: documents.length, list: documents.map((d) => ({ id: d.id, name: d.name })) },
    });
  } catch (err) {
    res.json({ ok: false, error: String(err.message || err), data: err?.response?.data });
  }
});

// 🔹 Chat endpoint (RAG-first → AnythingLLM down ise EĞİTİLMİŞ OLLAMA; en kötü 200 döner)
app.post("/ask", async (req, res) => {
  const prompt = (req.body && (req.body.prompt || req.body.message)) || "";
  if (!prompt || typeof prompt !== "string") {
    return res.status(400).json({ error: "prompt gerekli" });
  }

  // 0) AnythingLLM ping (kısa)
  let anythingUp = false;
  try {
    const ping = await axios.get(`${ANYTHINGLLM_BASE_URL}/api/v1/system/ping`, {
      timeout: TIME_BUDGET.pingAnything,
      headers: ANYTHINGLLM_API_KEY ? { Authorization: `Bearer ${ANYTHINGLLM_API_KEY}` } : {},
      validateStatus: (s) => s >= 200 && s < 500,
      ...AXIOS_LOCAL,
    });
    anythingUp = ping.status >= 200 && ping.status < 300;
  } catch {}

  // 1) AnythingLLM DOWN → eğitimli Ollama
  if (!anythingUp) {
    try {
      const { text, model, trainedUsed } = await askOllama(prompt);
      return res.json({
        answer: text,
        sources: [],
        provider: "ollama",
        model,
        trained_data_used: trainedUsed,
        note: trainedUsed
          ? "AnythingLLM kapalı; eğitimli Ollama modeli kullanıldı."
          : "AnythingLLM kapalı; eğitimli model bulunamadı, yedek modelle yanıtlandı.",
      });
    } catch {
      return res.json({
        answer: "Şu an yanıt motoruna erişemiyorum. Lütfen kısa süre sonra tekrar dener misiniz?",
        provider: "unavailable",
        trained_data_used: false,
        note: "AnythingLLM kapalı, Ollama isteği başarısız; yumuşak geri dönüş.",
      });
    }
  }

  // 2) AnythingLLM UP → önce RAG/Query, olmazsa eğitimli Ollama
  try {
    const { text, sources, pathTried, requestBody } = await tryAnythingLLM(prompt);
    return res.json({
      answer: text,
      sources,
      provider: "anythingllm",
      workspace: ANYTHINGLLM_WORKSPACE_SLUG,
      trained_data_used: true,
      details: { endpoint: pathTried, mode: requestBody?.mode || (/\/query$/i.test(pathTried) ? "query" : "chat") },
    });
  } catch {
    try {
      const { text, model, trainedUsed } = await askOllama(prompt);
      return res.json({
        answer: text,
        sources: [],
        provider: "ollama",
        model,
        trained_data_used: trainedUsed,
        note: trainedUsed ? "RAG başarısız; eğitimli Ollama modeli kullanıldı." : "RAG başarısız; eğitimli model bulunamadı, yedek modelle yanıtlandı.",
      });
    } catch {
      return res.json({
        answer: "Şu an yanıt motoruna erişemiyorum. Lütfen kısa süre sonra tekrar deneyin.",
        provider: "unavailable",
        trained_data_used: false,
        note: "RAG ve Ollama başarısız; yumuşak geri dönüş.",
      });
    }
  }
});

// Swagger JSON ve UI
app.get("/api-docs/v1.json", (_req, res) => {
  res.set("Cache-Control", "no-store");
  return res.json(swaggerSpecV1);
});
if (swaggerSpecV2) {
  app.get("/api-docs/v2.json", (_req, res) => {
    res.set("Cache-Control", "no-store");
    return res.json(swaggerSpecV2);
  });
}
if (swaggerEnabled) {
  app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(null, {
      explorer: true,
      swaggerOptions: {
        persistAuthorization: true,
        urls: swaggerSpecV2
          ? [
              { url: "/api-docs/v1.json", name: "API v1" },
              { url: "/api-docs/v2.json", name: "API v2" },
            ]
          : [{ url: "/api-docs/v1.json", name: "API v1" }],
      },
      customSiteTitle: "Hastalık API Docs",
    })
  );
} else {
  app.get("/api-docs", (_req, res) => res.sendStatus(404));
}

// Users
const userRepository = new UserRepository();
const userService = new UserService(userRepository);
app.use("/api/users", UserController(userService));

// API mount
["/api", "/api/v1", "/api/v2"].forEach((p) => {
  app.use(`${p}/contact`, contactLimiter);
  mountApi(p);
});

// MongoDB
(async () => {
  let mongoUrl = process.env.MONGO_URL;
  try {
    if (!mongoUrl) {
      console.warn("⚠️ MONGO_URL yok. In-memory MongoDB ile başlatılıyor (dev/test).");
      const { MongoMemoryServer } = require("mongodb-memory-server");
      const mem = await MongoMemoryServer.create();
      mongoUrl = mem.getUri();
    }
    await mongoose.connect(mongoUrl, { serverSelectionTimeoutMS: 8000, maxPoolSize: 10 });
    console.log("✅ MongoDB bağlantısı başarılı");
  } catch (err) {
    console.error("❌ MongoDB bağlantı hatası:", err?.message || err);
    console.error("ℹ️ DB olmadan devam (veri gerektiren uçlar hata verir).");
  }
})();

// Dev JWT
if (!process.env.JWT_SECRET) process.env.JWT_SECRET = "dev-secret-change-me";

// Unhandled
process.on("unhandledRejection", (r) => console.error("⚠️ Unhandled Rejection:", r));
process.on("uncaughtException", (e) => console.error("⚠️ Uncaught Exception:", e));

// Global error handlers
app.use(notFound);
app.use(errorHandler);

// ───────────────────────── LISTEN (IIS PIPE vs LOCAL PORT) ─────────────────────────
const httpServer = http.createServer(app);
const portEnv = process.env.PORT;
const isPipePort = portEnv && !/^\d+$/.test(String(portEnv));
const isIIS = !!(process.env.IISNODE_VERSION || isPipePort);

if (isIIS) {
  // iisnode: named pipe üzerinde, host parametresi YOK
  httpServer.listen(portEnv, () => {
    console.log("✅ HTTP (iisnode) listening on pipe:", portEnv);
    console.log("🌍 CORS allowed origins:", [...allowedOrigins].join(", "));
  });
} else {
  const LISTEN_DEV_PORT = Number(portEnv) || 5000;
  httpServer.listen(LISTEN_DEV_PORT, HOST, () => {
    const base = `http://${HOST}:${LISTEN_DEV_PORT}`;
    console.log(`✅ HTTP açık: ${base}`);
    console.log(`📄 Swagger UI: ${swaggerEnabled ? `${base}/api-docs` : "kapalı"}`);
    console.log(`🏠 Ana sayfa: ${base}/`);
    console.log(`❤️ Sağlık kontrolü: ${base}/status`);
    console.log(`📊 Metrikler: ${base}/metrics`);
    console.log(`🧠 LLM sağlık: ${base}/llm/status`);
    console.log("🌍 CORS allowed origins:", [...allowedOrigins].join(", "));
  });

  if (HTTPS_ENABLED) {
    let httpsOpts = null;
    try {
      httpsOpts = { key: fs.readFileSync(HTTPS_KEY), cert: fs.readFileSync(HTTPS_CERT) };
    } catch (e) {
      console.error("⚠️ HTTPS=true ama sertifikalar okunamadı:", e.message);
    }
    if (httpsOpts) {
      https.createServer(httpsOpts, app).listen(HTTPS_PORT, HOST, () => {
        console.log(`🔐 HTTPS açık: https://${HOST}:${HTTPS_PORT}`);
      });
    }
  }
}
