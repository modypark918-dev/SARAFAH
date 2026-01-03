const mongoose = require("mongoose")
const {Schema, model} = mongoose

const applySchema = new Schema({
  name: { type: String, required: true },
  phoneNumber: { type: String, required: true },
  jobTitle: { type: String, required: true },
  email: { type: String, required: true },
  image: { type: String, required: true }
});


module.exports = model("Apply", applySchema)