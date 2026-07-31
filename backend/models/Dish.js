// backend/models/Dish.js
const mongoose = require("mongoose");

const ingredientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    amount: { type: String, required: true }, // e.g. "200 g" — kept as text since units vary
  },
  { _id: false }
);

const dishSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ["Starters", "Mains", "Drinks", "Desserts", "Eldercare Friendly"],
    },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, required: true }, // filename only, e.g. "menu-tom-yum.jpg"
    shortDesc: { type: String, required: true },
    tags: [{ type: String, lowercase: true, trim: true }], // e.g. "low-sodium", "spicy", "seafood"
    portionWeight: { type: String }, // e.g. "620g" or "350ml"
    ingredients: [ingredientSchema],
    available: { type: Boolean, default: true }, // manager can 86 an item without deleting it
  },
  { timestamps: true }
);

module.exports = mongoose.model("Dish", dishSchema);