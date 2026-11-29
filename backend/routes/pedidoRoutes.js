const express = require("express");
const requireAuth = require("../middlewares/requireAuth");
const { crearPedido } = require("../controllers/pedidoController");

const router = express.Router();

router.post("/", requireAuth, crearPedido);

module.exports = router;