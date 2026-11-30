const mongoose = require("mongoose");
const Pedido = require("../models/pedido.model");
const Producto = require("../models/producto.model");

const MAX_CANTIDAD = 100;

function mensajeSinStock(producto) {
  const disponibles = Math.max(producto.stock ?? 0, 0);
  return disponibles === 0
    ? `${producto.nombre} no tiene stock disponible. Quitalo del carrito para continuar.`
    : `No hay stock suficiente de ${producto.nombre}: ${disponibles === 1 ? "queda 1 unidad" : `quedan ${disponibles} unidades`}.`;
}

function devolverStock(descontados) {
  return Promise.all(
    descontados.map(({ _id, cantidad }) =>
      Producto.updateOne({ _id }, { $inc: { stock: cantidad } }),
    ),
  );
}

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

    const sinStock = productos.find(
      (producto) =>
        typeof producto.stock === "number" &&
        producto.stock < cantidades.get(producto._id.toString()),
    );
    if (sinStock) {
      return res.status(409).json({ message: mensajeSinStock(sinStock) });
    }

    const pedidoItems = productos.map((producto) => ({
      productoId: producto._id.toString(),
      nombre: producto.nombre,
      precio: producto.precio,
      cantidad: cantidades.get(producto._id.toString()),
    }));
    const total = pedidoItems.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

    // Descuenta stock con una condición atómica por producto, para que dos compras simultáneas
    // no vendan la misma unidad. Si algo falla, devuelve lo ya descontado. No es una transacción:
    // si el servidor se cae a mitad de camino puede quedar stock descontado sin pedido.
    // Para atomicidad estricta, usar una transacción de MongoDB (session.withTransaction).
    const descontados = [];
    for (const producto of productos) {
      // Un producto sin stock cargado se vende sin límite.
      if (typeof producto.stock !== "number") continue;

      const cantidad = cantidades.get(producto._id.toString());
      const resultado = await Producto.updateOne(
        { _id: producto._id, stock: { $gte: cantidad } },
        { $inc: { stock: -cantidad } },
      );
      if (resultado.modifiedCount === 0) {
        await devolverStock(descontados);
        const actual = await Producto.findById(producto._id);
        return res.status(409).json({ message: mensajeSinStock(actual || producto) });
      }
      descontados.push({ _id: producto._id, cantidad });
    }

    let pedido;
    try {
      pedido = await Pedido.create({ usuarioId, items: pedidoItems, total });
    } catch (error) {
      await devolverStock(descontados);
      throw error;
    }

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
