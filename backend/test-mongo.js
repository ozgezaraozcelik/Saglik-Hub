const mongoose = require("mongoose");

const uri = "mongodb+srv://projectUser:IWQHOTZ5UGMbE9uPgr@cluster0.6ijtuj7.mongodb.net/healthdb?retryWrites=true&w=majority&appName=Cluster0";

async function run() {
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
    console.log("✅ MongoDB bağlantısı başarılı!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Bağlantı hatası:", err.message);
    process.exit(1);
  }
}

run();
