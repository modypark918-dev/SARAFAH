const mongoose = require("mongoose");

const westernReceiptSchema = new mongoose.Schema({
  title: { type: String, default: "تم الحجز بنجاح" },
  senderNameLabel: { type: String, default: "الاسم:" },
  reservationNumberLabel: { type: String, default: "رقم الحجز:" },
  dateLabel: { type: String, default: "التاريخ:" },
  methodLabel: { type: String, default: "طريقة الدفع:" },
  toCountryLabel: { type: String, default: "بلد الوجهة:" },
  amountLabel: { type: String, default: "المبلغ:" },
  phoneLabel: { type: String, default: "الهاتف:" },
  note1: { type: String, default: "🟢 ملاحظة: هذا إيصال مبدئي. الرجاء التواصل معنا لتأكيد التحويل واستلام الرقم المرجعي." },
  note2: { type: String, default: "🟢 الرجاء الالتزام بالحضور حسب رقم الحجز." }
});

module.exports = mongoose.model("WesternReceipt", westernReceiptSchema);