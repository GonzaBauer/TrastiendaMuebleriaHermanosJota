import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";
import { getCurrentUser } from "../service/authService.js";

const rolLabels = { admin: "Administrador", cliente: "Cliente" };

function PerfilView() {
  const { token, isCliente } = useAuth();
  const [usuario, setUsuario] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    getCurrentUser(token, controller.signal)
      .then(setUsuario)
      .catch((fetchError) => {
        if (!controller.signal.aborted) {
          setError(fetchError.message || "No se pudieron cargar tus datos.");
        }
      });

    return () => controller.abort();
  }, [token]);

  return (
    <main className="min-w-0 flex-1 bg-alabastro px-5 py-10 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-8 border-b border-siena/25 pb-6 font-brand-serif text-3xl uppercase tracking-[0.1em] text-siena">
          Mi perfil
        </h1>

        {error ? (
          <p className="border border-red-300 bg-red-50 px-4 py-3 font-brand-sans text-sm text-red-800" role="alert">
            {error}
          </p>
        ) : !usuario ? (
          <p className="py-10 text-center font-brand-sans text-siena" role="status">
            Cargando tus datos...
          </p>
        ) : (
          <>
            <dl className="divide-y divide-siena/15 border-y border-siena/20 font-brand-sans text-sm">
              {[
                ["Nombre", usuario.nombre],
                ["Correo electrónico", usuario.email],
                ["Tipo de cuenta", rolLabels[usuario.role] || usuario.role],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-4">
                  <dt className="text-text/70">{label}</dt>
                  <dd className="font-medium text-text">{value}</dd>
                </div>
              ))}
            </dl>
            {isCliente && (
              <Link
                to="/mis-pedidos"
                className="mt-8 inline-flex min-h-12 items-center justify-center bg-siena px-6 py-3 font-brand-sans text-sm font-semibold uppercase tracking-wider text-white no-underline transition hover:bg-siena/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-siena"
              >
                Ver mis pedidos
              </Link>
            )}
          </>
        )}
      </div>
    </main>
  );
}

export default PerfilView;
