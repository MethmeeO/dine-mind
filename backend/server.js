@'
require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.use("/api/auth", require("./backend/routes/auth.routes"));
app.use("/api/tables", require("./backend/routes/table.routes"));
app.use("/api/orders", require("./backend/routes/order.routes"));
app.use("/api/menu", require("./backend/routes/menu.routes"));
app.use("/api/eldercare", require("./backend/routes/eldercare.routes"));
app.use("/api/game", require("./backend/routes/game.routes"));
app.use("/api/payments", require("./backend/routes/payment.routes"));

app.get("/", (req, res) => {
  res.json({ message: "Dine Mind API is running." });
});

app.listen(PORT, () => {
  console.log(`Dine Mind API listening on http://localhost:${PORT}`);
});
'@ | Set-Content -Path "server.js" -Encoding utf8