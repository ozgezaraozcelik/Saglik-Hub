// backend/swagger.js
const path = require("path");
const swaggerJsdoc = require("swagger-jsdoc");
require("dotenv").config();

const port = process.env.PORT || 5000;
const env = (process.env.NODE_ENV || "").toLowerCase();
const isProd = env === "production";

/* -------------------- Servers -------------------- */
const baseServers = [
  { url: `http://localhost:${port}`, description: "Local Development" },
];
if (isProd && process.env.PUBLIC_API_URL) {
  baseServers.push({
    url: process.env.PUBLIC_API_URL,
    description: "Production",
  });
}

/* -------------------- Base Options -------------------- */
const baseOptions = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "Hastalık API",
      version: "1.0.0",
      description:
        "Swagger UI – JWT/ApiKey şemaları, ortak yanıtlar ve reusable şemalar. Authorize ile JWT girip korumalı uçları test edebilirsiniz.",
    },
    servers: baseServers,
    tags: [
      { name: "System", description: "Sağlık kontrolü ve sistem uçları" },
      { name: "Auth", description: "Kimlik doğrulama" },
      { name: "Disease", description: "Hastalık uçları" },
      { name: "BMI", description: "Vücut kitle indeksi" },
      { name: "Calories", description: "Kalori/BMR/TDEE" },
      { name: "Contact", description: "İletişim" },
      { name: "Admin", description: "Yönetim" },
      { name: "AI", description: "LLM / AnythingLLM / Ollama" },
    ],
    components: {
      /* ---- Security ---- */
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
        ApiKeyAuth: { type: "apiKey", in: "header", name: "x-api-key" },
      },

      /* ---- Reusable headers/params ---- */
      headers: {
        RateLimitRemaining: {
          description: "Kalan istek kotası",
          schema: { type: "integer", example: 49 },
        },
      },
      parameters: {
        PageParam: {
          in: "query",
          name: "page",
          schema: { type: "integer", minimum: 1, default: 1 },
        },
        LimitParam: {
          in: "query",
          name: "limit",
          schema: { type: "integer", minimum: 1, maximum: 100, default: 10 },
        },
        SearchParam: {
          in: "query",
          name: "q",
          schema: { type: "string" },
          description: "Arama terimi",
        },
        OptionalAuthHeader: {
          in: "header",
          name: "Authorization",
          schema: { type: "string", example: "Bearer eyJhbGciOi..." },
          description: "Opsiyonel JWT (public uçları JWT ile test etmek için).",
        },
      },

      /* ---- Common responses (custom error format ile) ---- */
      responses: {
        ValidationError: {
          description: "Doğrulama hatası",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ValidationErrorResponse" },
              examples: {
                default: {
                  value: {
                    code: "validation_error",
                    message: "Bir veya daha fazla doğrulama hatası oluştu.",
                    traceId: "5d9f1e0e-5a3c-4fe0-8b71-8f7e0b9a9e9b",
                    details: { errorCount: 2 },
                    fieldErrors: [
                      { field: "email", message: "Geçersiz e-posta." },
                      { field: "password", message: "En az 8 karakter." },
                    ],
                  },
                },
              },
            },
          },
        },
        UnauthorizedError: {
          description: "Yetkisiz (JWT eksik/geçersiz)",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
              examples: {
                default: {
                  value: {
                    code: "unauthorized",
                    message: "Kimlik doğrulama gerekli.",
                    traceId: "c1f8b01c-2f2d-4e0e-9d6e-0b0d3f6e1f77",
                  },
                },
              },
            },
          },
        },
        ForbiddenError: {
          description: "Erişim yasak (rol/izin yetersiz)",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
              examples: {
                default: {
                  value: {
                    code: "forbidden",
                    message: "Yetkiniz yok.",
                    traceId: "c1f8b01c-2f2d-4e0e-9d6e-0b0d3f6e1f77",
                  },
                },
              },
            },
          },
        },
        NotFound: {
          description: "Bulunamadı",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
              examples: {
                default: {
                  value: {
                    code: "not_found",
                    message: "Kaynak bulunamadı.",
                    traceId: "0f9b2e80-2a66-4c8f-8a1d-1c3b0e9a7d21",
                  },
                },
              },
            },
          },
        },
        RateLimited: {
          description: "Hız limiti aşıldı",
          headers: {
            "Retry-After": { schema: { type: "integer" } },
            "X-RateLimit-Remaining": {
              $ref: "#/components/headers/RateLimitRemaining",
            },
          },
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
              examples: {
                default: {
                  value: {
                    code: "rate_limited",
                    message: "Çok fazla istek.",
                    traceId: "1a2b3c4d-5e6f-7a8b-9c0d-1234567890ab",
                  },
                },
              },
            },
          },
        },
        ServerError: {
          description: "Sunucu hatası",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
              examples: {
                default: {
                  value: {
                    code: "internal_error",
                    message: "Beklenmeyen bir hata oluştu.",
                    traceId: "c0ffee00-0000-4000-8000-deadbeef0001",
                  },
                },
              },
            },
          },
        },
      },

      /* ---- Schemas ---- */
      schemas: {
        /* Custom error format */
        FieldError: {
          type: "object",
          required: ["field", "message"],
          properties: {
            field: { type: "string", example: "email" },
            message: { type: "string", example: "Geçersiz e-posta." },
          },
        },
        ErrorResponse: {
          type: "object",
          required: ["code", "message"],
          properties: {
            code: { type: "string", example: "not_found" },
            message: { type: "string", example: "Kaynak bulunamadı." },
            traceId: {
              type: "string",
              example: "5d9f1e0e-5a3c-4fe0-8b71-8f7e0b9a9e9b",
              description: "İstek izleme kimliği",
            },
            details: {
              type: "object",
              additionalProperties: true,
              description: "İsteğe bağlı ek ayrıntılar",
            },
          },
        },
        ValidationErrorResponse: {
          allOf: [
            { $ref: "#/components/schemas/ErrorResponse" },
            {
              type: "object",
              properties: {
                fieldErrors: {
                  type: "array",
                  items: { $ref: "#/components/schemas/FieldError" },
                },
              },
            },
          ],
        },

        /* Geriye dönük uyumluluk: Eski '#/components/schemas/Error' kullanan yerler için alias */
        Error: {
          allOf: [{ $ref: "#/components/schemas/ErrorResponse" }],
          description:
            "DEPRECATED: Lütfen ErrorResponse veya ValidationErrorResponse kullanın.",
        },

        // Auth
        LoginRequest: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string" },
            password: { type: "string" },
          },
        },
        LoginResponse: {
          type: "object",
          properties: {
            token: { type: "string", example: "eyJhbGciOi..." },
            user: {
              type: "object",
              properties: { id: { type: "string" }, email: { type: "string" } },
            },
          },
        },

        // Disease
        Disease: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string" },
            description: { type: "string" },
            icdCode: { type: "string" },
          },
        },
        DiseaseListResponse: {
          type: "object",
          properties: {
            data: {
              type: "array",
              items: { $ref: "#/components/schemas/Disease" },
            },
            meta: {
              type: "object",
              properties: {
                page: { type: "integer" },
                limit: { type: "integer" },
                total: { type: "integer" },
              },
            },
          },
        },

        // BMI (➡️ 4 alan ZORUNLU)
        BMIRequest: {
          type: "object",
          required: ["height", "weight", "age", "gender"],
          properties: {
            height: { type: "number", description: "cm", example: 175 },
            weight: { type: "number", description: "kg", example: 70 },
            age: { type: "integer", minimum: 1, example: 28 },
            gender: {
              type: "string",
              enum: ["male", "female"],
              example: "male",
            },
          },
        },
        BMIResponse: {
          type: "object",
          properties: {
            bmi: { type: "number", example: 22.86 },
            category: { type: "string", example: "Normal" },
          },
        },

        // Calories (v1 request)
        CaloriesRequest: {
          type: "object",
          required: ["gender", "age", "height", "weight", "activityLevel"],
          properties: {
            gender: { type: "string", enum: ["male", "female"] },
            age: { type: "integer" },
            height: { type: "number" },
            weight: { type: "number" },
            activityLevel: {
              type: "string",
              enum: ["sedentary", "light", "moderate", "active", "very_active"],
              description:
                "Aktivite düzeyi (v1 şeması). v2'de numeric activity faktörü de kabul edilir.",
            },
          },
        },
        CaloriesResponse: {
          type: "object",
          properties: { bmr: { type: "number" }, tdee: { type: "number" } },
        },

        // Contact
        ContactRequest: {
          type: "object",
          required: ["name", "email", "message"],
          properties: {
            name: { type: "string" },
            email: { type: "string" },
            message: { type: "string" },
          },
        },

        // User
        UserProfileUpdate: {
          type: "object",
          properties: { name: { type: "string" }, email: { type: "string" } },
        },
        UserMeResponse: {
          type: "object",
          properties: { id: { type: "string" }, email: { type: "string" } },
        },
      },
    },
  },
  apis: [
    path.join(__dirname, "server.js"),
    path.join(__dirname, "routes/**/*.js"),
  ],
};

/* -------------------- Build base spec -------------------- */
const baseSpec = swaggerJsdoc(baseOptions);

/* -------------------- Versioned copies -------------------- */
function buildVersionedSpec(base, versionLabel) {
  const cloned = JSON.parse(JSON.stringify(base));
  cloned.info = {
    ...cloned.info,
    version: versionLabel === "v1" ? "1.0.0" : "2.0.0",
    title: `Hastalık API (${versionLabel.toUpperCase()})`,
  };
  const newPaths = {};
  for (const [p, val] of Object.entries(cloned.paths || {})) {
    if (p.startsWith("/api/")) {
      newPaths[p.replace(/^\/api/, `/api/${versionLabel}`)] = val;
    }
    // /, /status, /ask gibi versiyon dışı path'leri eklemiyoruz.
  }
  cloned.paths = newPaths;
  return cloned;
}

/* -------------------- v2 overrides (ek alanlar) -------------------- */
function applyV2Overrides(spec) {
  // v2 BMI yanıtı
  spec.components.schemas.BMIResponseV2 = {
    type: "object",
    properties: {
      bmi: { type: "number", example: 22.86 },
      category: { type: "string", example: "Normal" },
      range: {
        type: "object",
        properties: {
          min: { type: "number", example: 60.5, description: "kg" },
          max: { type: "number", example: 77.4, description: "kg" },
        },
      },
      advice: {
        type: "string",
        example: "Rutini koruyun; düzenli hareket ve dengeli beslenme.",
      },
    },
  };

  // v2 Calories yanıtı
  spec.components.schemas.CaloriesResponseV2 = {
    type: "object",
    properties: {
      bmr: { type: "number", example: 1643 },
      tdee: { type: "number", example: 2547 },
      goals: {
        type: "object",
        properties: {
          cutting: { type: "number", example: 2047 },
          maintenance: { type: "number", example: 2547 },
          bulking: { type: "number", example: 2847 },
        },
      },
      macros: {
        type: "object",
        properties: {
          cutting: {
            type: "object",
            properties: {
              proteinPct: { type: "number", example: 0.3 },
              fatPct: { type: "number", example: 0.3 },
              carbsPct: { type: "number", example: 0.4 },
            },
          },
          maintenance: {
            type: "object",
            properties: {
              proteinPct: { type: "number", example: 0.25 },
              fatPct: { type: "number", example: 0.3 },
              carbsPct: { type: "number", example: 0.45 },
            },
          },
          bulking: {
            type: "object",
            properties: {
              proteinPct: { type: "number", example: 0.22 },
              fatPct: { type: "number", example: 0.28 },
              carbsPct: { type: "number", example: 0.5 },
            },
          },
        },
      },
    },
  };

  // Bu path'ler mount yapısına göre böyle:
  // BMI:      POST /api/v2/bmi
  // Calories: POST /api/v2/calories
  const bmiPath = "/api/v2/bmi";
  const calPath = "/api/v2/calories";

  if (spec.paths[bmiPath]?.post?.responses?.["200"]) {
    spec.paths[bmiPath].post.summary = "BMI hesapla (v2)";
    spec.paths[bmiPath].post.description =
      "v2: BMI + ideal kilo aralığı (kg) ve öneri metni döner.";
    spec.paths[bmiPath].post.responses["200"].content[
      "application/json"
    ].schema = {
      $ref: "#/components/schemas/BMIResponseV2",
    };
  }
  if (spec.paths[bmiPath]?.post?.responses?.["201"]) {
    spec.paths[bmiPath].post.responses["201"].content[
      "application/json"
    ].schema = {
      $ref: "#/components/schemas/BMIResponseV2",
    };
  }

  if (spec.paths[calPath]?.post?.responses?.["200"]) {
    spec.paths[calPath].post.summary = "Kalori / BMR / TDEE (v2)";
    spec.paths[calPath].post.description =
      "v2: Hedeflere göre önerilen kalori (cutting/maintenance/bulking) ve makro yüzdeleri döner.";
    spec.paths[calPath].post.responses["200"].content[
      "application/json"
    ].schema = {
      $ref: "#/components/schemas/CaloriesResponseV2",
    };
  }

  return spec;
}

/* -------------------- Export specs -------------------- */
const swaggerSpecV1 = buildVersionedSpec(baseSpec, "v1");
let swaggerSpecV2 = buildVersionedSpec(baseSpec, "v2");
swaggerSpecV2 = applyV2Overrides(swaggerSpecV2);

module.exports = { swaggerSpecV1, swaggerSpecV2 };
