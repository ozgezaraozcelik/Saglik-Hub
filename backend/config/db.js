require("dotenv").config();
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

let mongoServer;

const connectDB = async () => {
  try {
    if (process.env.NODE_ENV === "test") {
      // ✅ Test ortamında in-memory MongoDB kullan
      mongoServer = await MongoMemoryServer.create();
      const uri = mongoServer.getUri();
      await mongoose.connect(uri);
      console.log("✅ In-Memory MongoDB bağlantısı başarılı.");
    } else {
      // ✅ Normal ortamda gerçek DB kullan
      await mongoose.connect(process.env.MONGO_URL);
      console.log("✅ MongoDB bağlantısı başarılı:", process.env.MONGO_URL);
    }
  } catch (err) {
    console.error("❌ MongoDB bağlantı hatası:", err.message);
    process.exit(1);
  }
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
};

module.exports = { connectDB, disconnectDB };
