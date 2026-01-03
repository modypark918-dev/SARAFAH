const mongoose = require("mongoose");

const reserveEditSchema = new mongoose.Schema({
  // Form labels and placeholders
  pageTitle: String,
  step1Title: String,
  step2Title: String,
  agreeLabel: String,
  termsIntro: String,
  termsList: [String],
  bannedCountries: [String],
  warningText: String,
  amountLabel: String,
  pilgrimLabel: String,
  travelTypeLabel: String,
  ticketUploadLabel: String,
  receiveLocationLabel: String,
  phoneLabel: String,
  travelDateLabel: String,
  travelDestinationLabel: String,
  paymentMethodLabel: String,
  paymentMethodOptions: [String],
  paymentImages: {
    master: String,
    fib: String,
    zain: String,
  },
  reasonLabel: String,
  reasonOptions: [String],
  passportUploadLabel: String,
  submitButtonText: String,
  // Style
  accentColor: String,
  textColor: String,
  backgroundColor: String,
  payment_method_image_اسيا_حوالة: String,
  payment_method_image_وكالة_تحويل: String,
  payment_method_image_دفع_مباشر: String,
  payment_method_image_اخرى: String,
  receive_location: [String]
});

module.exports = mongoose.model("ReserveEdit", reserveEditSchema);
