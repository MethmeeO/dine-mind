// backend/utils/dateTime.js

function formatDate(date = new Date()) {
  return new Date(date).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

// Simple helper if you want to gate ordering to opening hours later.
// openHour/closeHour are 24h integers, e.g. isWithinOpenHours(8, 23)
function isWithinOpenHours(openHour, closeHour, date = new Date()) {
  const hour = date.getHours();
  return hour >= openHour && hour < closeHour;
}

module.exports = { formatDate, isWithinOpenHours };