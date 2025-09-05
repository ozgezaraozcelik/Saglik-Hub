// backend/models/Content.js
const mongoose = require("mongoose");

const contentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    category: { type: String, default: "general" },
    body: { type: String, default: "" }, // tam içerik
    mediaUrl: { type: String, default: "" }, // opsiyonel görsel/video
  },
  { timestamps: true }
);

module.exports = mongoose.model("Content", contentSchema);
