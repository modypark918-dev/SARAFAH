const mongoose = require("mongoose");
const { Schema, model } = mongoose;

const reserveSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  amount: {
    type: String,
    required: true,
  },
  taher: {
    type: Boolean,
    required: true,
  },
  reservation_number: { type: Number, required: true },
  state: {
    type: String,
    default: "بانتظار الدفع",
  },
  travel_type: {
    type: String,
    required: true,
  },
  travel_ticket_image: {
    type: String,
  },
  receive_location: {
    type: String,
    required: true,
  },
  phoneNumber: {
    type: String,
    required: true,
  },
  travelDate: {
    type: String,
    required: true,
  },
  travel_destination: {
    type: String,
    required: true,
  },
  payment_method: {
    type: String,
    required: true,
  },
  reason: {
    type: String,
    required: true,
  },
  passport_image: {
    type: String,
    required: true,
  },
  createdAt: { type: Date, default: Date.now },

  // 👇 this is the key field that controls expiration

  confirmed: {
    type: Boolean,
    default: false,
  },
  order_id: { type: Number, unique: true },
  confirm_identity_image: {
    type: String
  },
  turn_id: { type: Number, unique:true },
});
const generateRandomOrderId = () => {
  return Math.floor(10000 + Math.random() * 90000); // 5-digit number
};
const generateRandomTurnId = () => {
  return Math.floor(10 + Math.random() * 90); // 2-digit number
};
reserveSchema.pre("save", async function (next) {
  // Avoid regenerating if already set (important for updates)
  if (!this.isNew) return next();

  // Generate unique order_id
  if (!this.order_id) {
    let uniqueOrderId = false;
    while (!uniqueOrderId) {
      const randomOrderId = generateRandomOrderId();
      const exists = await mongoose.models.Reserve.findOne({ order_id: randomOrderId });
      if (!exists) {
        this.order_id = randomOrderId;
        uniqueOrderId = true;
      }
    }
  }

  // Generate unique turn_id
  if (!this.turn_id) {
    let uniqueTurnId = false;
    while (!uniqueTurnId) {
      const randomTurnId = generateRandomTurnId();
      const exists = await mongoose.models.Reserve.findOne({ turn_id: randomTurnId });
      if (!exists) {
        this.turn_id = randomTurnId;
        uniqueTurnId = true;
      }
    }
  }

  next();
});

module.exports = model("Reserve", reserveSchema);
