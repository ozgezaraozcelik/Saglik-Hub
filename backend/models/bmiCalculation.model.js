// backend/models/BMICalculation.js
const mongoose = require("mongoose");

const BMICalculationSchema = new mongoose.Schema({
  height: {
    type: Number,
    required: true,
    min: 30,
    max: 300,
  },
  weight: {
    type: Number,
    required: true,
    min: 1,
    max: 500,
  },
  age: {
    type: Number,
    required: true,
    min: 1,
    max: 120,
  },
  gender: {
    type: String,
    enum: ["male", "female"],
    required: true,
  },
  bmi: {
    type: Number,
    required: true,
  },
  category: {
    type: String,
    required: true,
  },
  calculatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("BMICalculation", BMICalculationSchema);
