import API_BASE_URL from "../config/api";

async function readResponse(response, fallbackMessage) {
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      typeof data?.message === "string"
        ? data.message
        : `${fallbackMessage} (HTTP ${response.status}).`,
    );
  }
  return data;
}

// Solo manda qué productos y cuántos: el backend calcula precios y total.
export async function crearPedido({ items, token }) {
  if (!token) {
    throw new Error("Tenés que iniciar sesión para finalizar la compra.");
  }

  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("El carrito está vacío.");
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/pedidos`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        items: items.map((item) => ({
          productoId: item._id || item.id,
          cantidad: item.cantidad || 1,
        })),
      }),
    });
  } catch {
    throw new Error("No se pudo conectar con el servidor. Tu carrito no se modificó.");
  }

  const data = await readResponse(response, "No se pudo registrar el pedido");
  return data.pedido;
}

export async function getMisPedidos(token, signal) {
  const response = await fetch(`${API_BASE_URL}/api/pedidos/mis-pedidos`, {
    headers: { Authorization: `Bearer ${token}` },
    signal,
  });
  return readResponse(response, "No se pudieron cargar tus pedidos");
}
