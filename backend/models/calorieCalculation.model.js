const mongoose = require("mongoose");

const CalorieCalculationSchema = new mongoose.Schema({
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
  activity: {
    type: String,
    required: true,
  },
  calories: {
    type: Number,
    required: true,
  },
  advice: {
    type: String,
  },
  calculatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("CalorieCalculation", CalorieCalculationSchema);
