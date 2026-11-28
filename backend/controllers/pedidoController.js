const Pedido = require("../models/pedido.model");

async function crearPedido(req, res, next) {
  try {
    const usuarioId = req.auth?.userId;
    const { items, total } = req.body || {};

    if (!usuarioId) {
      return res.status(401).json({ message: "Se requiere una sesión válida." });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "El carrito está vacío." });
    }

    const totalCalculado =
      typeof total === "number" && !Number.isNaN(total) && total >= 0
        ? total
        : items.reduce(
            (acc, item) => acc + Number(item.precio || 0) * Number(item.cantidad || 1),
            0
          );

    const pedido = await Pedido.create({
      usuarioId,
      items,
      total: totalCalculado,
    });

    return res.status(201).json({
      ok: true,
      id: pedido._id,
      pedido,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { crearPedido };