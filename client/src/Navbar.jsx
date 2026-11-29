import { Link, useNavigate } from "react-router-dom";
import { useState } from 'react'
import { LogIn, Menu, ShoppingBag, X } from 'lucide-react'
import { useAuth } from "./context/useAuth.js";
import { useCart } from "./context/useCart.js";

const navigationLinks = [
  { label: 'Inicio', href: '/' },
  { label: 'Productos', href: '/productos' },
  { label: 'Contacto', href: '/contacto' },
]

function Navbar({ cartCount: propCartCount = 0 }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { isAdmin, isCliente, isAuthenticated, loading, logout } = useAuth();
  const { cartCount: contextCartCount } = useCart();
  const cartCount = contextCartCount ?? propCartCount;

  function closeMenu() {
    setMenuOpen(false);
  }

  if (loading) return null;

  if (isAdmin) {
    return (
      <header className="sticky top-0 z-50 flex w-full min-w-0 items-center justify-between border-b border-[rgba(160,82,45,0.2)] bg-alabastro px-4 py-1.5 md:px-6 md:py-2">
        <Link
          className="h-10 w-10 shrink-0 no-underline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-siena md:h-12 md:w-12"
          to="/admin"
        >
          <img className="h-full w-full object-contain" src="/images/logo.svg" alt="Hermanos Jota" />
        </Link>
        <Link
          className="ml-auto mr-4 inline-flex min-h-[44px] items-center px-2 font-brand-sans text-xs font-medium uppercase tracking-wider text-text no-underline hover:text-siena focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-siena md:px-0"
          to="/perfil"
        >
          Mi perfil
        </Link>
        <button
          className="inline-flex min-h-[44px] items-center gap-1 px-2 font-brand-sans text-xs font-medium uppercase tracking-wider text-text hover:text-siena focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-siena md:ml-0 md:px-0"
          type="button"
          onClick={() => {
            logout();
            navigate("/");
          }}
        >
          Cerrar sesión
        </button>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 flex w-full min-w-0 items-center justify-between border-b border-[rgba(160,82,45,0.2)] bg-alabastro px-4 py-1.5 md:px-6 md:py-2">
      <Link
        className="h-10 w-10 shrink-0 no-underline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-siena md:h-12 md:w-12"
        to="/"
        onClick={closeMenu}
      >
        <img className="h-full w-full object-contain" src="/images/logo.svg" alt="Hermanos Jota" />
      </Link>

      <nav
        className={`md:flex md:items-center md:gap-3 lg:gap-6${menuOpen ? " absolute inset-x-0 top-full flex max-w-full flex-col gap-1 border-b border-[rgba(160,82,45,0.2)] bg-alabastro px-4 pt-2 pb-4 shadow-[0_4px_6px_rgba(0,0,0,0.08)] md:static md:flex-row md:gap-3 md:border-0 md:bg-transparent md:p-0 md:shadow-none" : " hidden"}`}
        id="navbar-links"
        aria-label="Navegación principal"
      >
        {navigationLinks.map(({ label, href }) => (
          <Link
            key={href}
            to={href}
            onClick={closeMenu}
            className="group relative flex min-h-[44px] transform items-center p-1 font-brand-sans text-xs font-medium uppercase tracking-wider text-text no-underline transition-all cursor-pointer"
          >
            <span className="relative inline-block">
              {label}
              <span
                aria-hidden="true"
                className="absolute -bottom-1 left-0 h-[2px] w-full origin-center scale-x-0 bg-vara transition-transform duration-300 group-hover:scale-x-100"
              />
            </span>
          </Link>
        ))}
        {isAdmin && (
          <Link
            to="/admin"
            onClick={closeMenu}
            className="group relative flex min-h-[44px] transform items-center p-1 font-brand-sans text-xs font-medium uppercase tracking-wider text-text no-underline transition-all cursor-pointer"
          >
            <span className="relative inline-block">Administración</span>
          </Link>
        )}
        {isCliente &&
          [
            { label: "Mis pedidos", href: "/mis-pedidos" },
            { label: "Mi perfil", href: "/perfil" },
          ].map(({ label, href }) => (
            <Link
              key={href}
              to={href}
              onClick={closeMenu}
              className="group relative flex min-h-[44px] transform items-center p-1 font-brand-sans text-xs font-medium uppercase tracking-wider text-text no-underline transition-all cursor-pointer"
            >
              <span className="relative inline-block">{label}</span>
            </Link>
          ))}
      </nav>

      {isCliente && (
        <Link
          className="relative ml-auto mr-3 flex h-[44px] shrink-0 items-center gap-2 font-brand-sans text-xs font-medium uppercase tracking-wider text-text no-underline hover:text-siena focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-siena md:ml-auto md:mr-0"
          to="/carrito"
          aria-label={`Carrito, ${cartCount} productos`}
        >
          <ShoppingBag aria-hidden="true" className="h-5 w-5" />
          <span className="min-w-[1.25rem] rounded-full bg-siena px-1.5 py-0.5 text-center text-[10px] font-bold text-alabastro">
            {cartCount}
          </span>
        </Link>
      )}

      {isCliente && isAuthenticated && (
        <span aria-hidden="true" className="mx-2 text-siena">
          |
        </span>
      )}

      {isAuthenticated ? (
        <button
          className="ml-auto inline-flex min-h-[44px] items-center gap-1 px-2 font-brand-sans text-xs font-medium uppercase tracking-wider text-text hover:text-siena focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-siena md:ml-0 md:px-0"
          type="button"
          onClick={() => {
            logout();
            navigate("/");
          }}
        >
          Cerrar sesión
        </button>
      ) : (
        <Link
          className="ml-auto inline-flex min-h-[44px] items-center gap-2 px-2 font-brand-sans text-xs font-medium uppercase tracking-wider text-text no-underline hover:text-siena focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-siena md:ml-6"
          to="/login"
        >
          Ingresar
          <LogIn aria-hidden="true" className="h-4 w-4" />
        </Link>
      )}

      <button
        className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-sm border border-siena/35 bg-transparent p-0 text-siena focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-siena md:hidden"
        type="button"
        aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
        aria-expanded={menuOpen}
        aria-controls="navbar-links"
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? (
          <X aria-hidden="true" className="h-5 w-5" />
        ) : (
          <Menu aria-hidden="true" className="h-5 w-5" />
        )}
      </button>
    </header>
  );
}

export default Navbar;
