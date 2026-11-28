import API_BASE_URL from "../config/api";

export async function crearPedido({ items, total, token }) {
  if (!token) {
    throw new Error("Tenés que iniciar sesión para finalizar la compra.");
  }

  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("El carrito está vacío.");
  }

  const payload = {
    items: items.map((item) => ({
      productoId: item._id || item.id,
      nombre: item.nombre || item.name,
      precio: Number(item.precio || 0),
      cantidad: item.cantidad || 1,
    })),
    total: Number(total || 0),
  };

  try {
    const response = await fetch(`${API_BASE_URL}/api/pedidos`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => null);

    if (response.ok) {
      return {
        ok: true,
        pedido: data?.pedido || data || payload,
        persistedInApi: true,
      };
    }

    if (response.status === 404) {
      return {
        ok: true,
        pedido: {
          id: `ORD-${Date.now()}`,
          ...payload,
          createdAt: new Date().toISOString(),
        },
        persistedInApi: false,
      };
    }

    throw new Error(
      typeof data?.message === "string"
        ? data.message
        : `No se pudo registrar el pedido (HTTP ${response.status}).`,
    );
  } catch (error) {
    const isNetworkError =
      error instanceof TypeError || /fetch|network/i.test(error?.message || "");

    if (isNetworkError) {
      return {
        ok: true,
        pedido: {
          id: `ORD-${Date.now()}`,
          ...payload,
          createdAt: new Date().toISOString(),
        },
        persistedInApi: false,
      };
    }

    throw error;
  }
}