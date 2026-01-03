const mongoose = require("mongoose");

const currencySchema = new mongoose.Schema({
  code: String,      // e.g. "USD"
  name: String,      // e.g. "دولار أمريكي"
  flag: String,      // e.g. "🇺🇸"
  buy: Number,
  sell: Number,
});

const minibarSchema = new mongoose.Schema({
  currencies: [currencySchema],
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("MiniBar", minibarSchema);