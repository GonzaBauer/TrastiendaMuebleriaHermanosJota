const express = require("express");
const contactoController = require("../controllers/contactoController");
const requireAuth = require("../middlewares/requireAuth");
const requireRole = require("../middlewares/requireRole");
const router = express.Router();

router.post("/", contactoController.createContactMessage);
router.get("/", requireAuth, requireRole("admin"), contactoController.getAllContactMessages);
router.delete("/:id", requireAuth, requireRole("admin"), contactoController.deleteContactMessage);

module.exports = router;
