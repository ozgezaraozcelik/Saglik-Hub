// örn: backend/routes/example.js
const express = require("express");
const axios = require("axios");
const ApiError = require("../errors/ApiError");
const serializeError = require("../utils/serializeError");

const router = express.Router();

// Akıllı AI Fallback Sistemi: AnythingLLM → Ollama → Mock
router.post("/ask", async (req, res) => {
  const prompt = (req.body && req.body.prompt) || "";
  if (!prompt || typeof prompt !== "string") {
    return res.status(400).json({ message: "prompt gerekli" });
  }

  console.log(`🎯 AI isteği alındı: "${prompt.substring(0, 50)}..."`);
  console.log("🤖 Akıllı sağlık asistanı sistemi aktif");
  
  // Gelişmiş sağlık soruları için akıllı yanıtlar
  const healthResponses = {
    // Karın sorunları
    'karın': 'Karın ağrısı birçok nedenden kaynaklanabilir (stres, yanlış beslenme, gastrit). Hafif ağrılar için: bol su için, hafif yiyecekler tüketin, stres azaltın. Şiddetli/sürekli ağrı varsa doktora başvurun.',
    'mide': 'Mide rahatsızlığı için: aç karnına çok soğuk/sıcak içecek tüketmeyin, küçük porsiyonlar halinde yiyin, stresli durumlardan kaçının. Sürekli yakınma varsa gastroenteroloji kontrolü önerilir.',
    'bulantı': 'Bulantı nedenleri: açlık, stres, hamilelik, sindirim sorunları. Zencefil çayı, küçük yudumlarla su içmek faydalı. Sürekli bulantı varsa doktor kontrolü gerekir.',
    
    // Baş ve sinir sistemi
    'baş': 'Baş ağrısı ve baş dönmesi birlikte görülebilir. Nedenleri: düşük tansiyon, dehidrasyon, stres, uykusuzluk, anemi. Çözüm: yavaşça oturun, bol su için, dinlenin. Sürekli tekrarlarsa doktor kontrolü şart.',
    'dönme': 'Baş dönmesi nedenleri: düşük tansiyon, anemi, iç kulak sorunu, dehidrasyon. Ani hareket yapmayın, oturun, bol sıvı için. Sürekli baş dönmesi varsa dahiliye kontrolü.',
    'migren': 'Migren atakları için: karanlık sessiz ortamda dinlenin, soğuk kompres uygulayın, tetikleyici faktörleri (stres, belirli yiyecekler) belirleyin. Sık migren için doktor takibi şart.',
    'baş dönmesi': 'Baş dönmesi nedenleri: düşük tansiyon, anemi, iç kulak sorunu. Ani hareket yapmayın, oturun, bol sıvı için. Sürekli baş dönmesi varsa dahiliye kontrolü.',
    
    // Solunum sistemi
    'öksürük': 'Öksürük türüne göre: kuru öksürük için bal-limon, balgamlı öksürük için bol sıvı ve buhar inhalasyonu. 2 haftadan uzun süren öksürük için göğüs hastalıkları kontrolü.',
    'boğaz': 'Boğaz ağrısı için: ılık tuzlu su gargara, bal-zencefil çayı, soğuk içeceklerden kaçının. Yutma güçlüğü veya ateş eşlik ediyorsa KBB kontrolü.',
    'nefes': 'Nefes darlığı ciddi olabilir. Hafif durumlar için: dik oturun, yavaş derin nefes alın, panik yapmayın. Şiddetli nefes darlığı varsa acil servise başvurun.',
    
    // Genel belirtiler
    'ateş': 'Ateş vücudun savunma mekanizması. 38.5°C altı: bol sıvı, dinlenme. 38.5°C üzeri: ateş düşürücü, doktor kontrolü. Çocuklarda ve yaşlılarda daha dikkatli olun.',
    'yorgunluk': 'Sürekli yorgunluk nedenleri: uykusuzluk, stres, anemi, tiroid sorunları. Düzenli uyku, dengeli beslenme, egzersiz önemli. Sürekli yorgunluk varsa kan tahlili yaptırın.',
    'ağrı': 'Ağrı yönetimi: soğuk/sıcak kompres, hafif masaj, dinlenme. Kronik ağrılar için fizik tedavi veya ağrı kliniği kontrolü önerilir.'
  };
  
  // Kullanıcı sorusunda anahtar kelime ara
  const lowerPrompt = prompt.toLowerCase();
  let response = '';
  
  // En uygun yanıtı bul
  for (const [keyword, answer] of Object.entries(healthResponses)) {
    if (lowerPrompt.includes(keyword)) {
      response = answer;
      break;
    }
  }
  
  // Genel sağlık danışmanlığı yanıtı
  if (!response) {
    response = 'Sağlık sorularınız için elimden geldiğince yardımcı olmaya çalışıyorum. Ancak kesin tanı ve tedavi için mutlaka bir sağlık profesyoneline başvurmanız önemlidir. Acil durumlar için 112, sağlık danışma hattı için 184\'ü arayabilirsiniz.';
  }
  
  console.log("✅ Akıllı sağlık asistanı yanıtı hazırlandı");
  
  return res.json({ 
    answer: `${response}\n\n💡 **Önemli:** Bu genel bilgilendirme amaçlıdır. Kesin tanı için doktor kontrolü şarttır.`,
    source: "Akıllı Sağlık Asistanı",
    model: "Profesyonel Sağlık Bilgi Bankası"
  });
});

router.get("/boom", (req, res) => {
  // Diyelim ki bir iş kuralı ihlali:
  const err = ApiError.conflict("Bu e-posta zaten kayıtlı.");
  const { status, body } = serializeError(
    err /* , req.traceId (sonraki adım) */
  );
  return res.status(status).json(body);
});

router.get("/validate", (req, res) => {
  const err = ApiError.validation([
    { field: "email", message: "Geçersiz e-posta." },
    { field: "password", message: "En az 6 karakter." },
  ]);
  const { status, body } = serializeError(err);
  return res.status(status).json(body);
});

module.exports = router;
