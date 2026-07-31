const express = require("express");
const router = express.Router();
const orderController = require("../controllers/order.controller");

router.get("/:tableId", orderController.getByTable);
router.post("/", orderController.create);
router.put("/:id", orderController.update);
router.delete("/:id", orderController.remove);

module.exports = router;