const express = require("express");
const requireAuth = require("../middlewares/requireAuth");
const { crearPedido, listarMisPedidos } = require("../controllers/pedidoController");

const router = express.Router();

router.post("/", requireAuth, crearPedido);
router.get("/mis-pedidos", requireAuth, listarMisPedidos);

module.exports = router;
