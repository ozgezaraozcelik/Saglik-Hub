// backend/metrics.js
const client = require("prom-client");

// Tek bir registry kullan
const register = new client.Registry();

// Node.js default metrikleri (CPU, bellek, event loop, GC vs.)
client.collectDefaultMetrics({ register });

// HTTP latency histogram
const httpRequestDurationSeconds = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "HTTP request latency in seconds",
  labelNames: ["method", "route", "status_code", "version"],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2, 5],
  registers: [register],
});

// Toplam istek sayacı
const httpRequestsTotal = new client.Counter({
  name: "http_requests_total",
  help: "Total number of HTTP requests",
  labelNames: ["method", "route", "status_code", "version"],
  registers: [register],
});

// Anlık aktif istek sayacı
const httpActiveRequests = new client.Gauge({
  name: "http_active_requests",
  help: "In-flight HTTP requests",
  labelNames: ["method", "route", "version"],
  registers: [register],
});

// Route etiketini normalize et (id/num'ları maskele)
function buildRouteLabel(req) {
  const base = req.baseUrl || "";
  // req.route middleware girişinde undefined olabilir, bu yüzden path/originalUrl fallback
  let p =
    (req.route && req.route.path) || req.path || req.originalUrl || "/unknown";
  let route = `${base}${p}`.replace(/\/{2,}/g, "/");

  // 24 haneli hex ObjectId → :oid
  route = route.replace(/[0-9a-fA-F]{24}/g, ":oid");
  // Düz sayıları :num yap
  route = route.replace(/\b\d+\b/g, ":num");

  return route;
}

// Prometheus ölçüm middleware'i
function metricsMiddleware(req, res, next) {
  // /metrics isteğini ölçmeyelim (kendi kendini şişirmesin)
  if (req.path === "/metrics") return next();

  const version = req.apiVersion || "na"; // version middleware'inden geliyor
  const method = req.method;
  const route = buildRouteLabel(req);

  httpActiveRequests.inc({ method, route, version });

  // Histogram timer başlat
  const endTimer = httpRequestDurationSeconds.startTimer({
    method,
    route,
    version,
  });

  res.on("finish", () => {
    const status_code = String(res.statusCode);
    endTimer({ status_code }); // süreyi işaretle
    httpRequestsTotal.inc({ method, route, status_code, version });
    httpActiveRequests.dec({ method, route, version });
  });

  next();
}

// /metrics çıktısı
async function exposeMetrics(_req, res) {
  try {
    res.set("Content-Type", register.contentType);
    res.end(await register.metrics());
  } catch (err) {
    res.status(500).send("Metrics error");
  }
}

module.exports = { metricsMiddleware, exposeMetrics };
