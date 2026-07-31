const express = require("express");
const router = express.Router();
const paymentController = require("../controllers/payment.controller");
const requireAuth = require("../middleware/auth.middleware");

router.get("/", requireAuth, paymentController.getAll); // manager's invoice ledger
router.post("/", paymentController.create);              // customer checkout — "pay now"

module.exports = router;