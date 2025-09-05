#!/usr/bin/env node

/**
 * Hızlı Test Script'i
 * 
 * Kullanım:
 * node quick-test.js
 */

const axios = require('axios');

async function quickTest() {
  console.log('🚀 Hızlı Test Başlatılıyor...\n');
  
  try {
    // 1. Backend durumu
    console.log('1️⃣ Backend durumu kontrol ediliyor...');
    const status = await axios.get('http://localhost:5000/status');
    console.log('✅ Backend çalışıyor\n');
    
    // 2. Environment kontrolü
    console.log('2️⃣ Environment kontrol ediliyor...');
    const env = await axios.get('http://localhost:5000/env-check');
    console.log('📋 Environment:', env.data);
    console.log('');
    
    // 3. LLM durumu
    console.log('3️⃣ LLM servisleri kontrol ediliyor...');
    const llm = await axios.get('http://localhost:5000/llm/status');
    console.log('🧠 LLM durumu:', llm.data);
    console.log('');
    
    // 4. AnythingLLM test
    console.log('4️⃣ AnythingLLM test ediliyor...');
    try {
      const test = await axios.get('http://localhost:5000/test-anythingllm');
      console.log('✅ AnythingLLM test başarılı:', test.data);
    } catch (err) {
      console.log('❌ AnythingLLM test hatası:', err.response?.data || err.message);
    }
    console.log('');
    
    // 5. Chat test
    console.log('5️⃣ Chat test ediliyor...');
    try {
      const chat = await axios.post('http://localhost:5000/ask', {
        prompt: 'Merhaba, eğitilmiş verilerinizle çalışıyor musunuz?'
      }, {
        timeout: 30000,
        headers: { 'Content-Type': 'application/json' }
      });
      console.log('✅ Chat test başarılı:', {
        provider: chat.data.provider,
        model: chat.data.model,
        answerLength: chat.data.answer?.length || 0
      });
    } catch (err) {
      console.log('❌ Chat test hatası:', err.response?.data || err.message);
    }
    
  } catch (error) {
    console.error('❌ Test hatası:', error.message);
  }
}

quickTest();
