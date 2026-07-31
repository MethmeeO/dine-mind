// backend/routes/table.routes.js
const express = require("express");
const router = express.Router();
const { joinTable, getTables, updateTableStatus, closeTable } = require("../controllers/table.controller");

router.post("/join", joinTable);           // public — Quick Join
router.get("/", getTables);                // manager dashboard (add auth later)
router.patch("/:id/status", updateTableStatus);
router.post("/:id/close", closeTable);     // public — checkout, after payment succeeds

module.exports = router;