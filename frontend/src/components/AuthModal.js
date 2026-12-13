"use client";

import { useState } from "react";
import { useStore } from "@/context/StoreContext";
import { iniciarSesionFetch, registrarUsuarioFetch } from "@/lib/apiFetch";

export default function AuthModal() {
  const { authModalMode, setAuthModalMode, setUser, showToast } = useStore();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!authModalMode) return null;

  const isRegister = authModalMode === "register";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = isRegister
        ? await registrarUsuarioFetch({ username, password, nombre, email })
        : await iniciarSesionFetch({ username, password });

      setUser(data.user);
      showToast(
        data.user.role === "ADMIN"
          ? "Sesión de administrador iniciada"
          : `Bienvenido, ${data.user.nombre || data.user.username}`,
        "success"
      );
      setUsername("");
      setPassword("");
      setNombre("");
      setEmail("");
      setAuthModalMode(null);
    } catch (err) {
      setError(err.message || "Error de autenticación.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between border-b border-zinc-800 pb-4">
          <h2 className="text-lg font-semibold text-white">
            {isRegister ? "Crear cuenta en Evolve" : "Iniciar sesión"}
          </h2>
          <button
            type="button"
            onClick={() => setAuthModalMode(null)}
            aria-label="Cerrar"
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-red-800/70 bg-red-950/50 px-3 py-2 text-xs text-red-300">
              {error}
            </div>
          )}

          {isRegister && (
            <>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-300">
                  Nombre completo
                </label>
                <input
                  type="text"
                  required
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Tu nombre"
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-zinc-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-300">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="correo@ejemplo.com"
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-zinc-500"
                />
              </div>
            </>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-300">
              Usuario
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Ej: admin"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-zinc-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-300">
              Contraseña
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-zinc-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-zinc-100 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-300 disabled:opacity-50"
          >
            {loading
              ? "Procesando..."
              : isRegister
              ? "Registrarse"
              : "Ingresar"}
          </button>
        </form>

        <div className="mt-4 flex items-center justify-between border-t border-zinc-800 pt-4 text-xs text-zinc-400">
          <span>
            {isRegister ? "¿Ya tenés cuenta?" : "¿No tenés cuenta?"}
          </span>
          <button
            type="button"
            onClick={() => {
              setError("");
              setAuthModalMode(isRegister ? "login" : "register");
            }}
            className="font-medium text-zinc-200 underline hover:text-white"
          >
            {isRegister ? "Iniciar sesión" : "Registrarse"}
          </button>
        </div>
      </div>
    </div>
  );
}
