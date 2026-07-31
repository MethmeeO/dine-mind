// backend/models/Order.js
const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
  {
    dish: { type: mongoose.Schema.Types.ObjectId, ref: "Dish", required: true },
    name: { type: String, required: true }, // snapshot at order time, in case the dish changes later
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    addedBy: { type: String, default: "Guest" }, // supports Quick Join — who on the table added it
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    table: { type: mongoose.Schema.Types.ObjectId, ref: "Table", required: true },
    items: [orderItemSchema],
    status: {
      type: String,
      enum: ["open", "sent-to-kitchen", "preparing", "served", "paid", "cancelled"],
      default: "open",
    },
    subtotal: { type: Number, default: 0 },
    gst: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);