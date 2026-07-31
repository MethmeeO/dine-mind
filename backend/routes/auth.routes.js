const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const requireAuth = require("../middleware/auth.middleware");

router.post("/register", authController.register); // creates a manager/staff account
router.post("/login", authController.login);        // manager login page
router.get("/me", requireAuth, authController.getAll); // "am I still logged in?" check

module.exports = router;