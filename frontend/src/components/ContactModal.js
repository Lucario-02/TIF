"use client";

import { useState } from "react";
import { useStore } from "@/context/StoreContext";
import { crearConsultaFetch } from "@/lib/apiFetch";

export default function ContactModal() {
  const { contactOpen, setContactOpen, showToast } = useStore();
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [categoria, setCategoria] = useState("General");
  const [asunto, setAsunto] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!contactOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const creada = await crearConsultaFetch({
        nombre,
        email,
        categoria,
        asunto,
        mensaje,
      });
      showToast(`Consulta ${creada.id} enviada con éxito`, "success");
      setNombre("");
      setEmail("");
      setCategoria("General");
      setAsunto("");
      setMensaje("");
      setContactOpen(false);
    } catch (err) {
      setError(err.message || "Error al enviar la consulta.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between border-b border-zinc-800 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Enviar una consulta
            </h2>
            <p className="text-xs text-zinc-400">
              Tu mensaje llegará directamente al panel de atención de Evolve.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setContactOpen(false)}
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-300">
                Nombre completo
              </label>
              <input
                type="text"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej: Lucas Pérez"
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
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-300">
                Categoría
              </label>
              <select
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-zinc-500"
              >
                <option value="General">General</option>
                <option value="Netbooks">Netbooks</option>
                <option value="Celulares">Celulares</option>
                <option value="Consolas">Consolas</option>
                <option value="Periféricos">Periféricos</option>
                <option value="Electrónicos">Electrónicos</option>
                <option value="Videojuegos físicos">Videojuegos físicos</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-300">
                Asunto
              </label>
              <input
                type="text"
                required
                value={asunto}
                onChange={(e) => setAsunto(e.target.value)}
                placeholder="Ej: Stock o envíos"
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-zinc-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-300">
              Mensaje
            </label>
            <textarea
              required
              rows={4}
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              placeholder="Contanos en qué podemos ayudarte..."
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-zinc-500"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setContactOpen(false)}
              className="rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-zinc-700"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-zinc-100 px-5 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-300 disabled:opacity-50"
            >
              {loading ? "Enviando..." : "Enviar consulta"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
