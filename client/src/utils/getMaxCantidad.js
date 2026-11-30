// Tope de unidades en el carrito según el stock conocido del producto. El backend vuelve a validarlo.
// Un producto sin stock cargado no tiene tope.
export default function getMaxCantidad(item) {
  return typeof item?.stock === "number" ? Math.max(item.stock, 0) : Infinity;
}
