const express = require("express");
const router = express.Router();
const menuController = require("../controllers/menu.controller");
const requireAuth = require("../middleware/auth.middleware");

router.get("/", menuController.getAll);                    // public — Menu page + exploded showcase
router.get("/categories", menuController.getCategories);   // public — category tabs
router.get("/items/:id", menuController.getOne);           // public — item detail modal (id = slug)
router.post("/", requireAuth, menuController.create);       // manager — Menu Editor add
router.put("/items/:id", requireAuth, menuController.update);   // manager — Menu Editor edit
router.delete("/items/:id", requireAuth, menuController.remove); // manager — Menu Editor delete

module.exports = router;