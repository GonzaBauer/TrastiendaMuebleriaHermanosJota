const mongoose = require("mongoose");
const Pedido = require("../models/pedido.model");
const Producto = require("../models/producto.model");

const MAX_CANTIDAD = 100;

async function crearPedido(req, res, next) {
  try {
    const usuarioId = req.auth?.userId;
    const { items } = req.body || {};

    if (!usuarioId) {
      return res.status(401).json({ message: "Se requiere una sesión válida." });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "El carrito está vacío." });
    }

    // Suma cantidades por producto; el precio y el nombre salen de la base, nunca del cliente.
    const cantidades = new Map();
    for (const item of items) {
      const productoId = String(item?.productoId ?? "");
      const cantidad = Number(item?.cantidad);
      if (!mongoose.isValidObjectId(productoId)) {
        return res.status(400).json({ message: "El carrito tiene un producto inválido." });
      }
      if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > MAX_CANTIDAD) {
        return res.status(400).json({
          message: `La cantidad de cada producto debe ser un número entero entre 1 y ${MAX_CANTIDAD}.`,
        });
      }
      cantidades.set(productoId, (cantidades.get(productoId) || 0) + cantidad);
    }

    const productos = await Producto.find({ _id: { $in: [...cantidades.keys()] } });
    if (productos.length !== cantidades.size) {
      return res.status(400).json({
        message: "Algún producto del carrito ya no está disponible. Revisá el carrito e intentá de nuevo.",
      });
    }

    const pedidoItems = productos.map((producto) => ({
      productoId: producto._id.toString(),
      nombre: producto.nombre,
      precio: producto.precio,
      cantidad: cantidades.get(producto._id.toString()),
    }));
    const total = pedidoItems.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

    const pedido = await Pedido.create({ usuarioId, items: pedidoItems, total });

    return res.status(201).json({
      ok: true,
      id: pedido._id,
      pedido,
    });
  } catch (error) {
    return next(error);
  }
}

async function listarMisPedidos(req, res, next) {
  try {
    const pedidos = await Pedido.find({ usuarioId: req.auth.userId }).sort({ createdAt: -1 });
    return res.json(pedidos);
  } catch (error) {
    return next(error);
  }
}

module.exports = { crearPedido, listarMisPedidos };
