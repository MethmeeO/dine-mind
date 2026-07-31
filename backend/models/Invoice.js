// backend/models/Invoice.js
const mongoose = require("mongoose");

const invoiceSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
    table: { type: mongoose.Schema.Types.ObjectId, ref: "Table", required: true },
    subtotal: { type: Number, required: true },
    gst: { type: Number, required: true },
    total: { type: Number, required: true },
    splitCount: { type: Number, default: 1 }, // how many guests split this bill
    amountPerGuest: { type: Number, required: true },
    paymentMethod: { type: String, enum: ["card", "cash", "mobile-wallet"], default: "card" },
    paidAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Invoice", invoiceSchema);