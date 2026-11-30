import { Link, useNavigate } from "react-router-dom";
import { startTransition, useEffect, useRef, useState } from 'react'
import { ChevronDown, CircleUser, LogIn, LogOut, Menu, Package, ShoppingBag, User, X } from 'lucide-react'
import { useAuth } from "./context/useAuth.js";
import { useCart } from "./context/useCart.js";

const navigationLinks = [
  { label: 'Inicio', href: '/' },
  { label: 'Productos', href: '/productos' },
  { label: 'Contacto', href: '/contacto' },
]

const accountItemClassName =
  "flex min-h-[44px] w-full items-center gap-3 px-4 py-2 text-left font-brand-sans text-xs font-medium uppercase tracking-wider text-text no-underline hover:bg-siena/10 hover:text-siena focus-visible:bg-siena/10 focus-visible:outline-none";

function AccountMenu({ className = "" }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const buttonRef = useRef(null);
  const navigate = useNavigate();
  const { isCliente, logout } = useAuth();
  const { clearCart } = useCart();

  useEffect(() => {
    if (!open) return undefined;

    function handlePointerDown(event) {
      if (!containerRef.current?.contains(event.target)) setOpen(false);
    }
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="account-menu"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex min-h-[44px] items-center gap-1.5 px-2 font-brand-sans text-xs font-medium uppercase tracking-wider text-text hover:text-siena focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-siena"
      >
        <CircleUser aria-hidden="true" className="h-5 w-5" />
        <span className="sr-only sm:not-sr-only">Mi cuenta</span>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          id="account-menu"
          className="absolute right-0 top-full z-50 mt-2 w-56 border border-siena/20 bg-alabastro py-1 shadow-[0_8px_20px_rgba(0,0,0,0.12)]"
        >
          <Link to="/perfil" onClick={() => setOpen(false)} className={accountItemClassName}>
            <User aria-hidden="true" className="h-4 w-4" /> Mi perfil
          </Link>
          {isCliente && (
            <Link to="/mis-pedidos" onClick={() => setOpen(false)} className={accountItemClassName}>
              <Package aria-hidden="true" className="h-4 w-4" /> Mis pedidos
            </Link>
          )}
          <div className="my-1 border-t border-siena/15" />
          <button
            type="button"
            className={accountItemClassName}
            onClick={() => {
              setOpen(false);
              navigate("/");
              // React Router navega dentro de una transición: si el logout no va en la misma,
              // la ruta protegida actual redirige al login antes de llegar al inicio.
              // El carrito se vacía para que no lo vea quien inicie sesión después en esta pestaña.
              startTransition(() => {
                logout();
                clearCart();
              });
            }}
          >
            <LogOut aria-hidden="true" className="h-4 w-4" /> Cerrar sesión
          </button>
        </div>
      )}
    </div>
  );
}

function Navbar({ cartCount: propCartCount = 0 }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAdmin, isCliente, isAuthenticated, loading } = useAuth();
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
        <AccountMenu className="ml-auto" />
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

      {isAuthenticated ? (
        <AccountMenu className={isCliente ? "mr-2 md:mr-0 md:ml-4" : "ml-auto"} />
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
