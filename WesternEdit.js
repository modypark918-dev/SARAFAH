const mongoose = require("mongoose");

const westernEditSchema = new mongoose.Schema({
  // Form Labels
  senderNameLabel: String,
  receiverNameLabel: String,
  senderCountryLabel: String,
  receiverCountryLabel: String,
  phoneLabel: String,
  amountLabel: String,
  feeAgreementText: String,
  paymentMethodLabel: String,
  paymentOptions: [String],
  paymentImages: {
    master: String,
    fib: String,
    zain: String,
  },
  idProofLabel: String,
  idProofLabel2: String,
  receiptLabel: String,
  submitButtonText: String,

  // Instructions
  instructionsTitle: String,
  instructionsPoints: [String],
  contactInfo: String,

  // Style
  accentColor: String,
  textColor: String,
  backgroundColor: String,
  PHONE: {
    type: String,
    default: "1234567890"
  },
    WHATS: {
    type: String,
    default: "1234567890"
  }
});

module.exports = mongoose.model("WesternEdit", westernEditSchema);