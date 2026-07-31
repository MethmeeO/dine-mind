// backend/utils/gstCalculator.js
//
// Set GST_RATE in your .env as a decimal, e.g. GST_RATE=0.10 for 10%.
// Defaults to 10% if not set.

function calculateGST(subtotal) {
  const rate = parseFloat(process.env.GST_RATE) || 0.10;
  const gst = Math.round(subtotal * rate * 100) / 100;
  const total = Math.round((subtotal + gst) * 100) / 100;
  return { rate, gst, total };
}

module.exports = { calculateGST };