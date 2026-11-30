import { useCallback, useEffect, useMemo, useState } from "react";
import CartContext from "./cartContext.js";
import getMaxCantidad from "../utils/getMaxCantidad.js";

const STORAGE_KEY = "hermanos_jota_cart";

function getItemId(item) {
  return item?._id || item?.id;
}

function loadInitialCart() {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(loadInitialCart);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignorar errores de almacenamiento si el navegador bloquea storage
    }
  }, [cart]);

  const addToCart = useCallback((product) => {
    const productId = getItemId(product);
    if (!productId || getMaxCantidad(product) === 0) return;

    setCart((previousCart) => {
      const existingProduct = previousCart.find(
        (item) => getItemId(item) === productId,
      );

      if (existingProduct) {
        return previousCart.map((item) =>
          getItemId(item) === productId
            ? {
                ...item,
                stock: product.stock,
                cantidad: Math.min((item.cantidad || 1) + 1, getMaxCantidad(product)),
              }
            : item,
        );
      }

      return [...previousCart, { ...product, cantidad: 1 }];
    });
  }, []);

  const changeQuantity = useCallback((id, delta) => {
    setCart((previousCart) =>
      previousCart
        .map((item) =>
          getItemId(item) === id
            ? {
                ...item,
                cantidad: Math.min((item.cantidad || 1) + delta, getMaxCantidad(item)),
              }
            : item,
        )
        .filter((item) => item.cantidad > 0),
    );
  }, []);

  const removeFromCart = useCallback((id) => {
    setCart((previousCart) =>
      previousCart.filter((item) => getItemId(item) !== id),
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((total, item) => total + (item.cantidad || 1), 0),
    [cart],
  );

  const cartTotal = useMemo(
    () =>
      cart.reduce(
        (total, item) => total + Number(item.precio || 0) * (item.cantidad || 1),
        0,
      ),
    [cart],
  );

  const value = useMemo(
    () => ({
      cart,
      cartCount,
      cartTotal,
      addToCart,
      changeQuantity,
      removeFromCart,
      clearCart,
    }),
    [
      cart,
      cartCount,
      cartTotal,
      addToCart,
      changeQuantity,
      removeFromCart,
      clearCart,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}