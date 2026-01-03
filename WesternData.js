const mongoose = require("mongoose");
const { Schema, model } = mongoose;

const westernSchema = new Schema({
  sender_name: { type: String, required: true },
  reciever_name: { type: String, required: true },
  sender_country: { type: String, required: true },
  reciever_country: { type: String, required: true },
  phoneNumber: { type: String, required: true },
  amount: { type: Number, required: true, min: 1000 },
  reservation_number: { type: Number, required: true },
  agree: { type: Boolean, required: true },
  paying_method: {
    type: String,
    required: true,
  },
  state: {
    type: String,
    enum: ["بانتظار الدفع", "تم الدفع", "تم الرفض"],
    default: "بانتظار الدفع",
  },
  createdDateArabic: {
    type: String,
    default: () =>
      new Date().toLocaleDateString("ar-EG", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
  },
  images: {
    verify_identity_image: { type: String, required: true },
    // send_reciept: { type: String, required: true },
    resever_identity_image: { type: String, required: true },
  },
  order_id: { type: Number, unique: true },

});
const generateRandomOrderId = () => {
  return Math.floor(10000 + Math.random() * 90000); // 9-digit number
};

westernSchema.pre('save', async function (next) {
  if (!this.isNew || this.order_id) return next();

  let unique = false;
  while (!unique) {
    const randomId = generateRandomOrderId();
    const exists = await mongoose.models.Western.findOne({ order_id: randomId });
    if (!exists) {
      this.order_id = randomId;
      unique = true;
    }
  }

  next();
});
module.exports = model("Western", westernSchema);
