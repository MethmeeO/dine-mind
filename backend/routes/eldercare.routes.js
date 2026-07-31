const express = require("express");
const router = express.Router();
const eldercareController = require("../controllers/eldercare.controller");
const requireAuth = require("../middleware/auth.middleware");

// Customer-facing (new): the Eldercare quiz/browse page
router.get("/menu", eldercareController.getEldercareMenu);
router.post("/quiz", eldercareController.submitQuiz);

// Manager-facing (existing): the Eldercare Settings dashboard page
router.get("/", eldercareController.getAll);
router.get("/:dishId", eldercareController.getAll);
router.post("/", requireAuth, eldercareController.create);

module.exports = router;