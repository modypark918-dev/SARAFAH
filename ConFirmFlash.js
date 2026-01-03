const mongoose = require("mongoose");

const ConfirmationReceiptSchema = new mongoose.Schema({
  header_title: {
    type: String,
    required: true,
    default: "تم الحجز بنجاح",
  },
  header_sub: {
    type: String,
    required: true,
    default: "توثيق شراء الدولارات لأغراض السفر",
  },
  turn_num: {
    type: String,
    required: true,
    default: "رقم الدور",
  },
  order_num: {
    type: String,
    required: true,
    default: "رقم الطلب",
  },
  price: {
    type: String,
    required: true,
    default: "المبلغ",
  },
  order_num: {
    type: String,
    required: true,
    default: "رقم الطلب",
  },
  status: {
    type: String,
    required: true,
    default: "حالة الطلب",
  },
  order_num: {
    type: String,
    required: true,
    default: "الرجاء الالتزام بالحضور وفقًا لرقم الحجز",
  },
  note: {
    type: String,
    required: true,
    default: "الرجاء الالتزام بالحضور وفقًا لرقم الحجز",
  },
  warning: {
    type: String,
    required: true,
    default:
      "سيتم إلغاء الحجز خلال 2 ساعة في حال لم تكمّل إيداع المبلغ للحسابات التالية",
  },
  num: {
    type: String,
    required: true,
    default: "لطلب مساعدة الدفع تواصل عبر واتس اب 07833561975",
  },
  note2: {
    type: String,
    required: true,
    default: "الرجاء الالتزام بالحضور وفقًا لرقم الحجز",
  },
  warning2: {
    type: String,
    required: true,
    default:
      "سيتم الغاء الحجز خلال 2 ساعة في حال لم تكتمل ايداع المبلغ للحسابات التالية",
  },
  upload_image: {
    type: String,
    required: true,
    default: "ارفق صورة اثبات تحويل المبلغ",
  },
  confirm: {
    type: String,
    required: true,
    default: "تأكيد الحجز",
  },
  num2: {
    type: String,
    required: true,
    default:
      "لطلب مساعدة بشأن الدفع الرجاء تواصل معنا عبر واتس اب على الرقم التالي 07833561975",
  },
  payment: {
    type: String,
    required: true,
    default: "الرجاء ايداع المبلغ عبر الحسابات التالية :",
  },
  payment_info: {
    type: String,
    required: true,
    default: ` 1- معلومات حساب في الرافدين
يرجى طلبها عبر واتساب 07833561975
رقم حساب زين كاش : يرجى الطلب عبر واتساب 07833561975
دفع عبر باركود زين كاش: يرجى الطلب عبر واتساب 07833561975`,
  },
  color: {
    type: String,
    required: true,
    default: "#0c7c59",
  },
  color2: {
    type: String,
    required: true,
    default: "#333333",
  },
  color3: {
    type: String,
    required: true,
    default: "#d32f2f",
  },
});

module.exports = mongoose.model(
  "ConfirmationReceipt",
  ConfirmationReceiptSchema
);
