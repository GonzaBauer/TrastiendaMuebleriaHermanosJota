/* import { useEffect, useState } from "react";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/useAuth.js";
import ProductAdminActions from "./ProductAdminActions.jsx";
import { getProductoById } from "../../service/productoService.js";
import formatPrice from "../../utils/formatPrice.js";
import getProductImage from "../../utils/getProductImage.js";
import goBack from "../../utils/goBack.js";

function ProductDetail({ onAddToCart, onProductDeleted }) {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { isAdmin, isCliente } = useAuth();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProduct() {
      setLoading(true);
      setError(null);

      try {
        const detail = await getProductoById(id, controller.signal);
        if (!detail || typeof detail !== "object" || Array.isArray(detail)) {
          throw new Error("La respuesta del producto no es válida.");
        }

        if (!controller.signal.aborted) {
          setProduct(detail);
        }
      } catch (fetchError) {
        if (!controller.signal.aborted) {
          setError(
            fetchError.message || "Ocurrió un error al cargar el producto.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadProduct();
    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <main className="min-w-0 flex-1 bg-alabastro px-5 py-8 text-center font-brand-sans text-text">
        Cargando...
      </main>
    );
  }

const productId = product?._id || product?.id;

if (error || String(productId) !== id) {
  return (
    <main className="min-w-0 flex-1 bg-alabastro px-5 py-8 text-center font-brand-sans text-text" role="alert">
      {error || "No se pudo encontrar el producto."}
    </main>
  );
}

  const productToDisplay = product;
  const name = productToDisplay.name || productToDisplay.nombre;
  const image = getProductImage(productToDisplay);
  const specifications = [
    {
      key: "categoria",
      label: "Categoría",
      value: productToDisplay.categoria ?? productToDisplay.category,
    },
    { key: "medidas", label: "Medidas", value: productToDisplay.medidas },
    {
      key: "materiales",
      label: "Materiales",
      value: productToDisplay.materiales,
    },
  ].filter((specification) => specification.value != null && specification.value !== "");

  return (
    <main className="min-w-0 flex-1 bg-alabastro px-5 py-8 sm:px-8 lg:px-10">
        <nav aria-label="Ubicación actual" className="mx-auto mb-6 flex max-w-6xl flex-wrap gap-4">
          <button
            type="button"
            onClick={() => goBack(navigate, "/productos")}
            className="inline-flex min-h-11 items-center gap-2 font-brand-sans text-xs font-medium uppercase tracking-[0.08em] text-siena hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-siena"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" /> Volver
          </button>
        </nav>
        <div className="mx-auto max-w-6xl border-t border-siena/25 pt-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-12">
            <div className="flex aspect-square items-center justify-center bg-white/60 p-6 sm:p-10">
              <img
                src={image}
                alt={name}
                width="1024"
                height="1024"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="flex min-w-0 flex-col gap-4 py-2">
              <h1 className="font-brand-serif text-3xl uppercase leading-tight tracking-[0.08em] text-siena sm:text-4xl">
                {name}
              </h1>
              <p className="font-brand-sans text-base leading-relaxed text-text">
                {productToDisplay.descripcionLarga ||
                  productToDisplay.description ||
                  productToDisplay.descripcion}
              </p>
              <p className="font-brand-sans text-sm text-text">
                <span className="font-semibold">Stock:</span>{" "}
                <span className="font-bold">
                  {productToDisplay.stock ?? "No disponible"}
                </span>
              </p>
              {specifications.length > 0 && (
                <dl className="mt-2 border-t border-siena/20">
                  {specifications.map(({ key, label, value }) => (
                    <div
                      key={key}
                      className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-b border-siena/15 py-3 font-brand-sans text-sm last:border-b-0"
                    >
                      <dt className="text-text/70">{label}</dt>
                      <dd className="text-right font-medium text-text">
                        {String(value)}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              {productToDisplay.etiquetas?.length > 0 && (
                <div className="mt-1 flex flex-wrap gap-2">
                  {productToDisplay.etiquetas.map((etiqueta) => (
                    <span
                      key={etiqueta}
                      className="border border-vara/50 bg-vara/10 px-3 py-1.5 font-brand-sans text-xs font-semibold uppercase tracking-[0.08em] text-siena"
                    >
                      {etiqueta}
                    </span>
                  ))}
                </div>
              )}
              <div className="flex w-full flex-wrap items-end justify-between gap-5 pt-2">
                <div className="flex min-w-fit flex-col">
                  <span className="font-brand-sans text-xs font-medium uppercase tracking-[0.08em] text-text/70">
                    Precio
                  </span>
                  <span className="font-brand-serif text-3xl tabular-nums text-siena">
                    ${" "}
                    {formatPrice(productToDisplay.precio)}
                  </span>
                </div>
                {!isAdmin && (
                  <button
                    onClick={() =>
                      isCliente
                        ? onAddToCart(productToDisplay)
                        : navigate("/login", {
                            state: {
                              from: `${location.pathname}${location.search}${location.hash}`,
                            },
                          })
                    }
                    className="inline-flex min-h-12 items-center justify-center gap-3 rounded-sm bg-siena px-6 py-3 font-brand-sans text-sm font-medium uppercase tracking-[0.08em] text-alabastro transition-colors hover:bg-siena/90 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-vara"
                    type="button"
                  >
                    <ShoppingBag aria-hidden="true" className="h-4 w-4" />
                    {isCliente ? "Añadir al carrito" : "Ingresá para agregar"}
                  </button>
                )}
              </div>
              {isAdmin && (
                <ProductAdminActions
                  id={productToDisplay.id}
                  name={name}
                  onDeleted={onProductDeleted}
                />
              )}
            </div>
          </div>
        </div>
    </main>
  );
}

export default ProductDetail;
*/

import { useEffect, useState } from "react";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/useAuth.js";
import { useCart } from "../../context/useCart.js";
import ProductAdminActions from "./ProductAdminActions.jsx";
import { getProductoById } from "../../service/productoService.js";
import formatPrice from "../../utils/formatPrice.js";
import getProductImage from "../../utils/getProductImage.js";
import goBack from "../../utils/goBack.js";

function ProductDetail({ onAddToCart, onProductDeleted }) {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { isAdmin, isCliente } = useAuth();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProduct() {
      setLoading(true);
      setError(null);

      try {
        const detail = await getProductoById(id, controller.signal);
        if (!detail || typeof detail !== "object" || Array.isArray(detail)) {
          throw new Error("La respuesta del producto no es válida.");
        }

        if (!controller.signal.aborted) {
          setProduct(detail);
        }
      } catch (fetchError) {
        if (!controller.signal.aborted) {
          setError(
            fetchError.message || "Ocurrió un error al cargar el producto.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadProduct();
    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <main className="min-w-0 flex-1 bg-alabastro px-5 py-8 text-center font-brand-sans text-text">
        Cargando...
      </main>
    );
  }

  const productId = product?._id || product?.id;

  if (error || String(productId) !== id) {
    return (
      <main
        className="min-w-0 flex-1 bg-alabastro px-5 py-8 text-center font-brand-sans text-text"
        role="alert"
      >
        {error || "No se pudo encontrar el producto."}
      </main>
    );
  }

  const productToDisplay = product;
  const name = productToDisplay.name || productToDisplay.nombre;
  const image = getProductImage(productToDisplay);
  const specifications = [
    {
      key: "categoria",
      label: "Categoría",
      value: productToDisplay.categoria ?? productToDisplay.category,
    },
    { key: "medidas", label: "Medidas", value: productToDisplay.medidas },
    {
      key: "materiales",
      label: "Materiales",
      value: productToDisplay.materiales,
    },
  ].filter(
    (specification) => specification.value != null && specification.value !== "",
  );

  function handleAddToCart() {
    if (typeof addToCart === "function") {
      addToCart(productToDisplay);
    }
    if (typeof onAddToCart === "function") {
      onAddToCart(productToDisplay);
    }
  }

  return (
    <main className="min-w-0 flex-1 bg-alabastro px-5 py-8 sm:px-8 lg:px-10">
      <nav
        aria-label="Ubicación actual"
        className="mx-auto mb-6 flex max-w-6xl flex-wrap gap-4"
      >
        <button
          type="button"
          onClick={() => goBack(navigate, "/productos")}
          className="inline-flex min-h-11 items-center gap-2 font-brand-sans text-xs font-medium uppercase tracking-[0.08em] text-siena hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-siena"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" /> Volver
        </button>
      </nav>
      <div className="mx-auto max-w-6xl border-t border-siena/25 pt-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-12">
          <div className="flex aspect-square items-center justify-center bg-white/60 p-6 sm:p-10">
            <img
              src={image}
              alt={name}
              width="1024"
              height="1024"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="flex min-w-0 flex-col gap-4 py-2">
            <h1 className="font-brand-serif text-3xl uppercase leading-tight tracking-[0.08em] text-siena sm:text-4xl">
              {name}
            </h1>
            <p className="font-brand-sans text-base leading-relaxed text-text">
              {productToDisplay.descripcionLarga ||
                productToDisplay.description ||
                productToDisplay.descripcion}
            </p>
            <p className="font-brand-sans text-sm text-text">
              <span className="font-semibold">Stock:</span>{" "}
              <span className="font-bold">
                {productToDisplay.stock ?? "No disponible"}
              </span>
            </p>
            {specifications.length > 0 && (
              <dl className="mt-2 border-t border-siena/20">
                {specifications.map(({ key, label, value }) => (
                  <div
                    key={key}
                    className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-b border-siena/15 py-3 font-brand-sans text-sm last:border-b-0"
                  >
                    <dt className="text-text/70">{label}</dt>
                    <dd className="text-right font-medium text-text">
                      {String(value)}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            {productToDisplay.etiquetas?.length > 0 && (
              <div className="mt-1 flex flex-wrap gap-2">
                {productToDisplay.etiquetas.map((etiqueta) => (
                  <span
                    key={etiqueta}
                    className="border border-vara/50 bg-vara/10 px-3 py-1.5 font-brand-sans text-xs font-semibold uppercase tracking-[0.08em] text-siena"
                  >
                    {etiqueta}
                  </span>
                ))}
              </div>
            )}
            <div className="flex w-full flex-wrap items-end justify-between gap-5 pt-2">
              <div className="flex min-w-fit flex-col">
                <span className="font-brand-sans text-xs font-medium uppercase tracking-[0.08em] text-text/70">
                  Precio
                </span>
                <span className="font-brand-serif text-3xl tabular-nums text-siena">
                  $ {formatPrice(productToDisplay.precio)}
                </span>
              </div>
              {!isAdmin && (
                <button
                  onClick={() =>
                    isCliente
                      ? handleAddToCart()
                      : navigate("/login", {
                          state: {
                            from: `${location.pathname}${location.search}${location.hash}`,
                          },
                        })
                  }
                  className="inline-flex min-h-12 items-center justify-center gap-3 rounded-sm bg-siena px-6 py-3 font-brand-sans text-sm font-medium uppercase tracking-[0.08em] text-alabastro transition-colors hover:bg-siena/90 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-vara"
                  type="button"
                >
                  <ShoppingBag aria-hidden="true" className="h-4 w-4" />
                  {isCliente ? "Añadir al carrito" : "Ingresá para agregar"}
                </button>
              )}
            </div>
            {isAdmin && (
              <ProductAdminActions
                id={productToDisplay.id}
                name={name}
                onDeleted={onProductDeleted}
              />
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default ProductDetail;