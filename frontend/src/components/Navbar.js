"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useStore } from "@/context/StoreContext";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    isAdmin,
    logout,
    cartCount,
    setContactOpen,
    setAuthModalMode,
  } = useStore();
  const [searchTerm, setSearchTerm] = useState("");

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    if (q) {
      router.push(`/catalogo?q=${encodeURIComponent(q)}`);
    } else {
      router.push("/catalogo");
    }
  };

  const navLinkClass = (active) =>
    `rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
      active
        ? "bg-zinc-800 text-white"
        : "text-zinc-300 hover:bg-zinc-800/70 hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800 bg-zinc-950/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Marca Evolve (sin icono placeholder) + Buscador */}
        <div className="flex flex-1 items-center gap-4 sm:gap-6">
          <Link
            href="/"
            className="text-xl font-bold tracking-wider text-white transition-opacity hover:opacity-85"
          >
            Evolve
          </Link>

          <form
            onSubmit={handleSearch}
            className="relative flex w-full max-w-xs items-center"
          >
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar en Evolve..."
              aria-label="Buscar productos"
              className="w-full rounded-full border border-zinc-700 bg-zinc-900 py-1.5 pl-4 pr-10 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition-colors focus:border-zinc-500 focus:bg-zinc-800"
            />
            <button
              type="submit"
              aria-label="Buscar"
              className="absolute right-2.5 text-zinc-400 hover:text-zinc-200"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"
                />
              </svg>
            </button>
          </form>
        </div>

        {/* Navegacion en español */}
        <nav className="flex flex-wrap items-center gap-2 sm:gap-3">
          {isAdmin && (
            <Link
              href="/admin"
              className={navLinkClass(pathname === "/admin")}
            >
              Admin
            </Link>
          )}

          <Link
            href="/catalogo"
            className={navLinkClass(pathname === "/catalogo")}
          >
            Productos
          </Link>

          <button
            type="button"
            onClick={() => setContactOpen(true)}
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-800/70 hover:text-white"
          >
            Contacto
          </button>

          <Link
            href="/carrito"
            className={`relative flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
              pathname === "/carrito"
                ? "border-zinc-500 bg-zinc-800 text-white"
                : "border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-zinc-500 hover:bg-zinc-800"
            }`}
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            <span>Carrito</span>
            {cartCount > 0 && (
              <span className="ml-0.5 rounded-full bg-zinc-100 px-1.5 py-0.5 text-[11px] font-bold leading-none text-zinc-950">
                {cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-2 border-l border-zinc-800 pl-2">
              <span className="hidden text-xs text-zinc-400 sm:inline">
                {isAdmin ? "Admin: " : ""}
                <strong className="text-zinc-200">{user.username}</strong>
              </span>
              <button
                type="button"
                onClick={logout}
                className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm font-medium text-zinc-300 transition-colors hover:border-zinc-500 hover:text-white"
              >
                Cerrar sesión
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAuthModalMode("login")}
                className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-500 hover:bg-zinc-800"
              >
                Iniciar sesión
              </button>
              <button
                type="button"
                onClick={() => setAuthModalMode("register")}
                className="rounded-lg bg-zinc-100 px-3 py-1.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-300"
              >
                Registrarse
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
