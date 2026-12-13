"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CATEGORIAS, MARCAS_GENERALES } from "@/lib/catalogData";
import { obtenerProductosAxios } from "@/lib/apiAxios";
import { useStore } from "@/context/StoreContext";
import { ProductVisual } from "@/components/ProductVisual";

function CatalogoContent() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("categoria") || "todos";
  const initialQuery = searchParams.get("q") || "";
  const initialOrden = searchParams.get("orden") || "novedades";

  const { addToCart, localProductos } = useStore();

  const [productos, setProductos] = useState([]);
  const [origenDatos, setOrigenDatos] = useState("");
  const [loading, setLoading] = useState(true);

  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState(initialCat);
  const [marcasSeleccionadas, setMarcasSeleccionadas] = useState([]);
  const [busqueda, setBusqueda] = useState(initialQuery);
  const [precioMax, setPrecioMax] = useState(null);
  const [orden, setOrden] = useState(initialOrden);

  useEffect(() => {
    let active = true;
    obtenerProductosAxios()
      .then(({ productos: data, origen }) => {
        if (!active) return;
        setProductos(data);
        setOrigenDatos(origen);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Filtro dinamico de marcas segun el tipo de producto elegido
  const configCategoriaActiva = useMemo(
    () => CATEGORIAS.find((c) => c.id === categoriaSeleccionada),
    [categoriaSeleccionada]
  );

  const opcionesMarcaDinamicas = useMemo(() => {
    if (configCategoriaActiva) {
      return configCategoriaActiva.marcas;
    }
    return MARCAS_GENERALES;
  }, [configCategoriaActiva]);

  const etiquetaFiltroDinamico = configCategoriaActiva
    ? configCategoriaActiva.etiquetaFiltro
    : "Marcas destacadas";

  const toggleMarca = (marca) => {
    setMarcasSeleccionadas((prev) =>
      prev.includes(marca) ? prev.filter((m) => m !== marca) : [...prev, marca]
    );
  };

  const handleSelectCategoria = (catId) => {
    setCategoriaSeleccionada(catId);
    setMarcasSeleccionadas([]);
  };

  const maxPrecioCatalogo = useMemo(() => {
    const todos = [...localProductos, ...productos];
    const maxFound = todos.reduce(
      (max, p) => Math.max(max, Number(p.precio) || 0),
      0
    );
    return Math.max(2500, Math.ceil(maxFound / 50) * 50);
  }, [localProductos, productos]);

  const precioTopeActual = precioMax ?? maxPrecioCatalogo;

  const productosFiltrados = useMemo(() => {
    const query = busqueda.trim().toLowerCase();
    const todosLosProductos = [...localProductos, ...productos];

    const filtered = todosLosProductos.filter((p) => {
      if (
        categoriaSeleccionada !== "todos" &&
        p.categoria !== categoriaSeleccionada
      ) {
        return false;
      }

      if (
        marcasSeleccionadas.length > 0 &&
        !marcasSeleccionadas.some(
          (m) => m.toLowerCase() === (p.marca || "").toLowerCase()
        )
      ) {
        return false;
      }

      if (Number(p.precio) > precioTopeActual) {
        return false;
      }

      if (query) {
        const text = `${p.nombre} ${p.descripcion || ""} ${p.marca || ""} ${
          p.categoria || ""
        }`.toLowerCase();
        if (!text.includes(query)) return false;
      }

      return true;
    });

    const sorted = [...filtered];
    if (orden === "precio-asc") {
      sorted.sort((a, b) => Number(a.precio) - Number(b.precio));
    } else if (orden === "precio-desc") {
      sorted.sort((a, b) => Number(b.precio) - Number(a.precio));
    } else {
      sorted.sort((a, b) => Number(Boolean(b.nuevo)) - Number(Boolean(a.nuevo)));
    }

    return sorted;
  }, [
    localProductos,
    productos,
    categoriaSeleccionada,
    marcasSeleccionadas,
    precioTopeActual,
    busqueda,
    orden,
  ]);

  const resetFiltros = () => {
    setCategoriaSeleccionada("todos");
    setMarcasSeleccionadas([]);
    setPrecioMax(null);
    setBusqueda("");
    setOrden("novedades");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Catálogo {configCategoriaActiva ? `· ${configCategoriaActiva.nombre}` : "Evolve"}
          </h1>
          <p className="text-xs text-zinc-400">
            {configCategoriaActiva
              ? configCategoriaActiva.descripcion
              : "Filtrá por categoría, rango de precios y marca específica."}
          </p>
        </div>
        {origenDatos && (
          <span className="rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-[11px] text-zinc-400">
            Fuente API (Axios): {origenDatos === "backend" ? "Spring Boot" : "Catálogo Evolve"}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Panel lateral de filtros (inspirado en maqueta 2) */}
        <aside className="lg:col-span-3">
          <div className="space-y-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
            {/* Etiquetas activas */}
            <div>
              <div className="mb-2.5 flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Filtros activos
                </h2>
                <button
                  type="button"
                  onClick={resetFiltros}
                  className="text-xs text-zinc-400 underline hover:text-white"
                >
                  Limpiar
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {categoriaSeleccionada !== "todos" && (
                  <button
                    type="button"
                    onClick={() => handleSelectCategoria("todos")}
                    className="inline-flex items-center gap-1 rounded-md border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-xs text-zinc-200 hover:bg-zinc-700"
                  >
                    <span>{configCategoriaActiva?.nombre || categoriaSeleccionada}</span>
                    <span>×</span>
                  </button>
                )}
                {marcasSeleccionadas.map((marca) => (
                  <button
                    key={marca}
                    type="button"
                    onClick={() => toggleMarca(marca)}
                    className="inline-flex items-center gap-1 rounded-md border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-xs text-zinc-200 hover:bg-zinc-700"
                  >
                    <span>{marca}</span>
                    <span>×</span>
                  </button>
                ))}
                {categoriaSeleccionada === "todos" &&
                  marcasSeleccionadas.length === 0 &&
                  !busqueda && (
                    <span className="text-xs text-zinc-500">Sin filtros activos</span>
                  )}
              </div>
            </div>

            {/* Tipo de producto */}
            <div className="border-t border-zinc-800 pt-4">
              <h3 className="mb-3 text-sm font-semibold text-white">
                Tipo de producto
              </h3>
              <div className="space-y-2">
                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-zinc-300 hover:text-white">
                  <input
                    type="radio"
                    name="categoria"
                    checked={categoriaSeleccionada === "todos"}
                    onChange={() => handleSelectCategoria("todos")}
                    className="accent-zinc-200"
                  />
                  <span>Todos los productos</span>
                </label>
                {CATEGORIAS.map((cat) => (
                  <label
                    key={cat.id}
                    className="flex cursor-pointer items-center gap-2.5 text-sm text-zinc-300 hover:text-white"
                  >
                    <input
                      type="radio"
                      name="categoria"
                      checked={categoriaSeleccionada === cat.id}
                      onChange={() => handleSelectCategoria(cat.id)}
                      className="accent-zinc-200"
                    />
                    <span>{cat.nombre}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Rango de precios */}
            <div className="border-t border-zinc-800 pt-4">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="font-semibold text-white">Precio máximo</span>
                <span className="font-mono text-xs text-zinc-300">
                  $0 – ${precioTopeActual.toLocaleString("es-AR")}
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={maxPrecioCatalogo}
                step={maxPrecioCatalogo > 50000 ? 1000 : 50}
                value={Math.min(precioTopeActual, maxPrecioCatalogo)}
                onChange={(e) => setPrecioMax(Number(e.target.value))}
                className="w-full cursor-pointer accent-zinc-200"
              />
            </div>

            {/* Filtro personalizado dinamico segun tipo de producto */}
            <div className="border-t border-zinc-800 pt-4">
              <h3 className="mb-1 text-sm font-semibold text-white">
                {etiquetaFiltroDinamico}
              </h3>
              <p className="mb-3 text-[11px] text-zinc-500">
                Filtro dinámico según la categoría elegida
              </p>
              <div className="space-y-2">
                {opcionesMarcaDinamicas.map((marca) => (
                  <label
                    key={marca}
                    className="flex cursor-pointer items-center gap-2.5 text-sm text-zinc-300 hover:text-white"
                  >
                    <input
                      type="checkbox"
                      checked={marcasSeleccionadas.includes(marca)}
                      onChange={() => toggleMarca(marca)}
                      className="h-4 w-4 rounded border-zinc-700 bg-zinc-950 accent-zinc-200"
                    />
                    <span>{marca}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Area principal: barra de busqueda, ordenamiento y grilla de productos */}
        <section className="lg:col-span-9">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Buscador local */}
            <div className="relative w-full sm:max-w-xs">
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar modelo o marca..."
                className="w-full rounded-full border border-zinc-700 bg-zinc-900 py-2 pl-4 pr-10 text-sm text-white placeholder-zinc-500 outline-none focus:border-zinc-500"
              />
              <span className="pointer-events-none absolute right-3.5 top-2.5 text-xs text-zinc-500">
                ⌕
              </span>
            </div>

            {/* Botones de ordenamiento (traduccion de maqueta 2) */}
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: "novedades", label: "Novedades" },
                { id: "precio-asc", label: "Precio: menor a mayor" },
                { id: "precio-desc", label: "Precio: mayor a menor" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setOrden(opt.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    orden === opt.id
                      ? "bg-zinc-100 text-zinc-950"
                      : "border border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-600 hover:text-white"
                  }`}
                >
                  {orden === opt.id ? `✓ ${opt.label}` : opt.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-80 animate-pulse rounded-2xl border border-zinc-800 bg-zinc-900"
                />
              ))}
            </div>
          ) : productosFiltrados.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900 p-12 text-center">
              <p className="text-base font-medium text-zinc-200">
                No encontramos productos con esos filtros.
              </p>
              <button
                type="button"
                onClick={resetFiltros}
                className="mt-4 rounded-lg bg-zinc-100 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-zinc-300"
              >
                Restablecer filtros
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {productosFiltrados.map((producto) => {
                const sinStock =
                  producto.estadoStock === "SIN_STOCK" || producto.stock <= 0;

                return (
                  <article
                    key={producto.id}
                    className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900 p-4 transition-colors hover:border-zinc-600"
                  >
                    <div>
                      {/* Espacio reservado para foto del producto */}
                      <div className="relative mb-4 flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-500">
                        {producto.imagen || producto.imagenUrl ? (
                          <img
                            src={producto.imagen || producto.imagenUrl}
                            alt={producto.nombre}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <ProductVisual
                            categoria={producto.categoria}
                            nombre={producto.nombre}
                            className="h-24 w-24"
                          />
                        )}
                        <span className="absolute left-2.5 top-2.5 rounded-md border border-zinc-800 bg-zinc-900/90 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-zinc-300">
                          {producto.marca}
                        </span>
                        <span
                          className={`absolute right-2.5 top-2.5 rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                            sinStock
                              ? "bg-red-950 text-red-300 border border-red-800/60"
                              : producto.estadoStock === "STOCK_BAJO"
                              ? "bg-amber-950 text-amber-300 border border-amber-800/60"
                              : "bg-zinc-800 text-zinc-300"
                          }`}
                        >
                          {sinStock
                            ? "Sin stock"
                            : producto.estadoStock === "STOCK_BAJO"
                            ? "Últimas unidades"
                            : "Disponible"}
                        </span>
                      </div>

                      <h3 className="text-sm font-semibold text-white">
                        {producto.nombre}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-zinc-400">
                        {producto.descripcion}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-zinc-800 pt-3">
                      <span className="text-lg font-bold text-white">
                        ${Number(producto.precio).toLocaleString("es-AR")}
                      </span>
                      <button
                        type="button"
                        disabled={sinStock}
                        onClick={() => addToCart(producto, 1)}
                        className="rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-300 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {sinStock ? "Agotado" : "Agregar al carrito"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function CatalogoWrapper() {
  const searchParams = useSearchParams();
  return <CatalogoContent key={searchParams.toString()} />;
}

export default function CatalogoPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-zinc-400">
          Cargando catálogo...
        </div>
      }
    >
      <CatalogoWrapper />
    </Suspense>
  );
}
