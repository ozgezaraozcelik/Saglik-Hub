// otel.js
const { NodeSDK } = require("@opentelemetry/sdk-node");
const {
  getNodeAutoInstrumentations,
} = require("@opentelemetry/auto-instrumentations-node");
const { PrometheusExporter } = require("@opentelemetry/exporter-prometheus");

// Prometheus Exporter
const prometheusExporter = new PrometheusExporter(
  { port: 9464, startServer: true },
  () => {
    console.log(
      "✅ Prometheus metrics sunuluyor: http://localhost:9464/metrics"
    );
  }
);

// SDK başlat
const sdk = new NodeSDK({
  traceExporter: undefined, // şimdilik trace yok
  metricReader: prometheusExporter, // ✅ exporter yerine reader
  instrumentations: [getNodeAutoInstrumentations()],
});

sdk.start();
console.log("✅ OpenTelemetry başlatıldı");
