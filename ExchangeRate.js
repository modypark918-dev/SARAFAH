const mongoose = require("mongoose");

const rateSchema = new mongoose.Schema({
  code: String,
  name: String,
  flag: String,
  buy: Number,
  sell: Number,
});

const exchangeRateSchema = new mongoose.Schema({
  updatedAt: { type: Date, default: Date.now },
  rates: [rateSchema],
});

module.exports = mongoose.model("ExchangeRate", exchangeRateSchema);
