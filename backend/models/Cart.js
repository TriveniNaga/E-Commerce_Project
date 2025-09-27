const mongoose = require('mongoose');

const CartSchema = new mongoose.Schema({
  email: { type: String, required: true },
  cartItems: { type: Object, required: true }
});

module.exports = mongoose.model('Cart', CartSchema);
