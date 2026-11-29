import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";
import { getMisPedidos } from "../service/pedidoService.js";
import formatPrice from "../utils/formatPrice.js";

const formatDate = (value) =>
  new Intl.DateTimeFormat("es-AR", { dateStyle: "long", timeStyle: "short" }).format(
    new Date(value),
  );

function MisPedidosView() {
  const { token } = useAuth();
  const [pedidos, setPedidos] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    getMisPedidos(token, controller.signal)
      .then(setPedidos)
      .catch((fetchError) => {
        if (!controller.signal.aborted) {
          setError(fetchError.message || "No se pudieron cargar tus pedidos.");
        }
      });

    return () => controller.abort();
  }, [token]);

  return (
    <main className="min-w-0 flex-1 bg-alabastro px-5 py-10 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-8 border-b border-siena/25 pb-6 font-brand-serif text-3xl uppercase tracking-[0.1em] text-siena">
          Mis pedidos
        </h1>

        {error ? (
          <p className="border border-red-300 bg-red-50 px-4 py-3 font-brand-sans text-sm text-red-800" role="alert">
            {error}
          </p>
        ) : !pedidos ? (
          <p className="py-10 text-center font-brand-sans text-siena" role="status">
            Cargando tus pedidos...
          </p>
        ) : pedidos.length === 0 ? (
          <div className="py-12 text-center font-brand-sans text-text">
            <p className="mb-6">Todavía no hiciste ningún pedido.</p>
            <Link
              to="/productos"
              className="inline-flex min-h-12 items-center rounded-sm bg-siena px-6 py-3 font-medium text-alabastro no-underline hover:bg-siena/90 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-vara"
            >
              Explorar el catálogo
            </Link>
          </div>
        ) : (
          <ul className="flex flex-col gap-6">
            {pedidos.map((pedido) => (
              <li key={pedido.id} className="border border-siena/20 bg-white/60 p-5 font-brand-sans text-sm text-text">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-siena/15 pb-3">
                  <p>
                    <span className="font-semibold text-siena">Pedido {pedido.id}</span>
                    <span className="ml-2 text-text/70">{formatDate(pedido.createdAt)}</span>
                  </p>
                  <span className="border border-vara/50 bg-vara/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-siena">
                    {pedido.estado}
                  </span>
                </div>
                <ul className="divide-y divide-siena/10">
                  {pedido.items.map((item) => (
                    <li key={item.productoId} className="flex flex-wrap justify-between gap-2 py-2">
                      <span>
                        {item.nombre} × {item.cantidad}
                      </span>
                      <span className="tabular-nums">$ {formatPrice(item.precio * item.cantidad)}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-right font-brand-serif text-lg text-siena">
                  Total: $ {formatPrice(pedido.total)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}

export default MisPedidosView;
