# 🏥 Health Project (Hastalık Projesi)

[English](#english) | [Türkçe](#türkçe)

---

## 🇹🇷 Türkçe

### 📋 Proje Açıklaması
Bu proje, kullanıcıların sağlık durumlarını takip etmelerine, BMI hesaplamaları yapmalarına, kalori ihtiyaçlarını hesaplamalarına ve sağlık ile ilgili bilgilere erişmelerine olanak sağlayan kapsamlı bir sağlık uygulamasıdır.

### ✨ Özellikler
- **🔐 Kullanıcı Yönetimi**: Kayıt, giriş ve şifre değiştirme
- **📊 BMI Hesaplayıcı**: Vücut kitle indeksi hesaplama ve takip
- **🔥 Kalori Hesaplayıcı**: Günlük kalori ihtiyacı hesaplama
- **💬 İletişim Formu**: Destek ekibi ile iletişim
- **🤖 ChatBot**: Sağlık soruları için yapay zeka destekli yardım
- **📰 Sağlık Haberleri**: Güncel sağlık bilgileri ve haberler
- **🚑 İlk Yardım Bilgileri**: Acil durumlar için faydalı bilgiler
- **📱 Modern Arayüz**: Responsive tasarım ve kullanıcı dostu arayüz

### 🛠️ Teknolojiler
**Backend:**
- Node.js & Express.js
- MongoDB & Mongoose
- JWT Authentication
- Swagger API Documentation
- bcryptjs (şifre hashleme)

**Frontend:**
- React 18 + TypeScript
- Vite (build tool)
- Tailwind CSS
- React Router DOM
- Axios (HTTP client)

### 📦 Kurulum

#### Gereksinimler
- Node.js (v16 veya üzeri)
- MongoDB
- npm veya yarn

#### Backend Kurulumu
```bash
cd backend
npm install
```

#### Frontend Kurulumu
```bash
cd frontend
npm install
```

### 🚀 Çalıştırma

#### Backend'i Başlatma
```bash
cd backend
npm start
```
Backend varsayılan olarak `http://localhost:5000` adresinde çalışacaktır.

#### Frontend'i Başlatma
```bash
cd frontend
npm run dev
```
Frontend varsayılan olarak `http://localhost:5173` adresinde çalışacaktır.

### 📁 Proje Yapısı
```
hastalik_projesi/
├── backend/                 # Backend API
│   ├── controllers/        # İş mantığı kontrolcüleri
│   ├── models/            # Veritabanı modelleri
│   ├── routes/            # API rotaları
│   ├── middleware/        # Kimlik doğrulama ara yazılımları
│   └── server.js         # Ana sunucu dosyası
├── frontend/              # React uygulaması
│   ├── src/
│   │   ├── components/    # UI bileşenleri
│   │   ├── pages/        # Sayfa bileşenleri
│   │   └── context/      # React context'leri
│   └── index.html        # Ana HTML dosyası
└── README.md             # Bu dosya
```

### 🔧 Yapılandırma
Backend için `.env` dosyası oluşturun:
```env
MONGODB_URI=mongodb://localhost:27017/hastalik_projesi
JWT_SECRET=your_jwt_secret_key
PORT=5000
```

### 📚 API Dokümantasyonu
Swagger UI ile API dokümantasyonuna `http://localhost:5000/api-docs` adresinden erişebilirsiniz.

---

## 🇺🇸 English

### 📋 Project Description
This project is a comprehensive health application that allows users to track their health status, perform BMI calculations, calculate calorie needs, and access health-related information.

### ✨ Features
- **🔐 User Management**: Registration, login, and password change
- **📊 BMI Calculator**: Body mass index calculation and tracking
- **🔥 Calorie Calculator**: Daily calorie requirement calculation
- **💬 Contact Form**: Communication with support team
- **🤖 ChatBot**: AI-powered assistance for health questions
- **📰 Health News**: Current health information and news
- **🚑 First Aid Information**: Useful information for emergencies
- **📱 Modern Interface**: Responsive design and user-friendly interface

### 🛠️ Technologies
**Backend:**
- Node.js & Express.js
- MongoDB & Mongoose
- JWT Authentication
- Swagger API Documentation
- bcryptjs (password hashing)

**Frontend:**
- React 18 + TypeScript
- Vite (build tool)
- Tailwind CSS
- React Router DOM
- Axios (HTTP client)

### 📦 Installation

#### Requirements
- Node.js (v16 or higher)
- MongoDB
- npm or yarn

#### Backend Installation
```bash
cd backend
npm install
```

#### Frontend Installation
```bash
cd frontend
npm install
```

### 🚀 Running the Application

#### Start Backend
```bash
cd backend
npm start
```
The backend will run on `http://localhost:5000` by default.

#### Start Frontend
```bash
cd frontend
npm run dev
```
The frontend will run on `http://localhost:5173` by default.

### 📁 Project Structure
```
hastalik_projesi/
├── backend/                 # Backend API
│   ├── controllers/        # Business logic controllers
│   ├── models/            # Database models
│   ├── routes/            # API routes
│   ├── middleware/        # Authentication middleware
│   └── server.js         # Main server file
├── frontend/              # React application
│   ├── src/
│   │   ├── components/    # UI components
│   │   ├── pages/        # Page components
│   │   └── context/      # React contexts
│   └── index.html        # Main HTML file
└── README.md             # This file
```

### 🔧 Configuration
Create a `.env` file for the backend:
```env
MONGODB_URI=mongodb://localhost:27017/hastalik_projesi
JWT_SECRET=your_jwt_secret_key
PORT=5000
```

### 📚 API Documentation
Access API documentation via Swagger UI at `http://localhost:5000/api-docs`.

---

## 🤝 Contributing
Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License
This project is licensed under the ISC License.

## 📞 Contact
For any questions or support, please use the contact form in the application.
