#!/usr/bin/env node

/**
 * AnythingLLM Bağlantı Test Script'i
 * 
 * Kullanım:
 * node test-anythingllm.js
 */

const axios = require('axios');

// Test konfigürasyonu
const config = {
  backend: 'http://localhost:5000',
  anythingllm: 'http://localhost:3001',
  ollama: 'http://localhost:11434'
};

// Renkli console çıktıları
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function testBackend() {
  log('\n🔍 Backend Test Ediliyor...', 'blue');
  
  try {
    const response = await axios.get(`${config.backend}/status`, { timeout: 5000 });
    log('✅ Backend çalışıyor', 'green');
    return true;
  } catch (error) {
    log('❌ Backend hatası:', 'red');
    log(`   ${error.message}`, 'red');
    return false;
  }
}

async function testEnvironment() {
  log('\n🔍 Environment Değişkenleri Test Ediliyor...', 'blue');
  
  try {
    const response = await axios.get(`${config.backend}/env-check`, { timeout: 5000 });
    const { anythingllm } = response.data;
    
    log('✅ Environment endpoint çalışıyor', 'green');
    log(`   AnythingLLM Base URL: ${anythingllm.base_url}`, 'blue');
    log(`   API Key: ${anythingllm.api_key}`, 'blue');
    log(`   Workspace Slug: ${anythingllm.workspace_slug}`, 'blue');
    log(`   Configured: ${anythingllm.configured}`, 'blue');
    
    if (!anythingllm.configured) {
      log('⚠️  AnythingLLM yapılandırılmamış!', 'yellow');
      log('   .env dosyasında ANYTHINGLLM_WORKSPACE_SLUG ayarlayın', 'yellow');
      return false;
    }
    
    return true;
  } catch (error) {
    log('❌ Environment test hatası:', 'red');
    log(`   ${error.message}`, 'red');
    return false;
  }
}

async function testAnythingLLM() {
  log('\n🔍 AnythingLLM Test Ediliyor...', 'blue');
  
  try {
    const response = await axios.get(`${config.anythingllm}/api/v1/system/ping`, { timeout: 5000 });
    log('✅ AnythingLLM çalışıyor', 'green');
    return true;
  } catch (error) {
    log('❌ AnythingLLM hatası:', 'red');
    log(`   ${error.message}`, 'red');
    log('   AnythingLLM servisini başlatın (genellikle port 3001)', 'yellow');
    return false;
  }
}

async function testOllama() {
  log('\n🔍 Ollama Test Ediliyor...', 'blue');
  
  try {
    const response = await axios.get(`${config.ollama}/api/tags`, { timeout: 5000 });
    log('✅ Ollama çalışıyor', 'green');
    
    // Yüklü modelleri kontrol et
    if (response.data && response.data.models) {
      const models = response.data.models.map(m => m.name);
      log(`   Yüklü modeller: ${models.join(', ')}`, 'blue');
      
      if (!models.some(m => m.includes('llama3.1:8b'))) {
        log('⚠️  Llama 3.1:8b modeli yüklü değil', 'yellow');
        log('   ollama pull llama3.1:8b komutunu çalıştırın', 'yellow');
      }
    }
    
    return true;
  } catch (error) {
    log('❌ Ollama hatası:', 'red');
    log(`   ${error.message}`, 'red');
    log('   Ollama servisini başlatın (genellikle port 11434)', 'yellow');
    return false;
  }
}

async function testLLMStatus() {
  log('\n🔍 LLM Servisleri Durumu Test Ediliyor...', 'blue');
  
  try {
    const response = await axios.get(`${config.backend}/llm/status`, { timeout: 5000 });
    const { anythingllm, ollama, workspace } = response.data;
    
    log('✅ LLM status endpoint çalışıyor', 'green');
    log(`   AnythingLLM: ${anythingllm}`, anythingllm === 'ok' ? 'green' : 'red');
    log(`   Ollama: ${ollama}`, ollama === 'ok' ? 'green' : 'red');
    log(`   Workspace: ${workspace || 'NOT_SET'}`, workspace ? 'green' : 'yellow');
    
    return anythingllm === 'ok' || ollama === 'ok';
  } catch (error) {
    log('❌ LLM status test hatası:', 'red');
    log(`   ${error.message}`, 'red');
    return false;
  }
}

async function testChat() {
  log('\n🔍 Chat Endpoint Test Ediliyor...', 'blue');
  
  try {
    const response = await axios.post(`${config.backend}/ask`, {
      prompt: 'Merhaba, bu bir test mesajıdır. Eğitilmiş verilerinizle çalışıyor musunuz?'
    }, {
      timeout: 30000,
      headers: { 'Content-Type': 'application/json' }
    });
    
    log('✅ Chat endpoint çalışıyor', 'green');
    log(`   Provider: ${response.data.provider}`, 'blue');
    log(`   Model: ${response.data.model || 'N/A'}`, 'blue');
    log(`   Cevap uzunluğu: ${response.data.answer?.length || 0} karakter`, 'blue');
    
    if (response.data.provider === 'anythingllm') {
      log('🎉 Eğitilmiş AI modeli başarıyla çalışıyor!', 'green');
    } else if (response.data.provider === 'ollama') {
      log('🦙 Genel AI modeli kullanıldı', 'yellow');
    }
    
    return true;
  } catch (error) {
    log('❌ Chat test hatası:', 'red');
    if (error.response) {
      log(`   Status: ${error.response.status}`, 'red');
      log(`   Error: ${error.response.data?.error || 'Bilinmeyen hata'}`, 'red');
      if (error.response.data?.suggestion) {
        log(`   Öneri: ${error.response.data.suggestion}`, 'yellow');
      }
    } else {
      log(`   ${error.message}`, 'red');
    }
    return false;
  }
}

async function runAllTests() {
  log('🚀 AnythingLLM Entegrasyon Test Başlatılıyor...', 'blue');
  log('=' * 50, 'blue');
  
  const results = {
    backend: await testBackend(),
    environment: await testEnvironment(),
    anythingllm: await testAnythingLLM(),
    ollama: await testOllama(),
    llmStatus: await testLLMStatus(),
    chat: false
  };
  
  // Chat test'i sadece diğer testler başarılıysa çalıştır
  if (results.backend && results.environment) {
    results.chat = await testChat();
  }
  
  // Sonuç özeti
  log('\n📊 Test Sonuçları:', 'blue');
  log('=' * 30, 'blue');
  
  Object.entries(results).forEach(([test, result]) => {
    const status = result ? '✅' : '❌';
    const color = result ? 'green' : 'red';
    log(`${status} ${test}: ${result ? 'BAŞARILI' : 'BAŞARISIZ'}`, color);
  });
  
  // Öneriler
  log('\n💡 Öneriler:', 'yellow');
  
  if (!results.environment) {
    log('   - .env dosyası oluşturun ve ANYTHINGLLM_WORKSPACE_SLUG ayarlayın', 'yellow');
  }
  
  if (!results.anythingllm) {
    log('   - AnythingLLM servisini başlatın', 'yellow');
  }
  
  if (!results.ollama) {
    log('   - Ollama servisini başlatın', 'yellow');
  }
  
  if (!results.chat && results.backend) {
    log('   - Environment değişkenlerini kontrol edin', 'yellow');
    log('   - /env-check endpoint\'ini test edin', 'yellow');
  }
  
  if (results.chat) {
    log('\n🎉 Tebrikler! ChatBot başarıyla çalışıyor!', 'green');
  }
}

// Script'i çalıştır
if (require.main === module) {
  runAllTests().catch(console.error);
}

module.exports = { runAllTests };
