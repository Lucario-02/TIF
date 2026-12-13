"use client";

import { useEffect, useMemo, useState } from "react";
import { useStore } from "@/context/StoreContext";
import { CATEGORIAS } from "@/lib/catalogData";
import {
  actualizarProductoAxios,
  crearProductoAxios,
  eliminarProductoAxios,
  obtenerProductosAxios,
  obtenerVentasAxios,
} from "@/lib/apiAxios";
import {
  actualizarEstadoConsultaFetch,
  obtenerConsultasFetch,
} from "@/lib/apiFetch";
import { ProductVisual } from "@/components/ProductVisual";

function StatusBadge({ estado }) {
  if (estado === "CONCRETADA") {
    return (
      <span
        title="Concretada"
        className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-600 text-xs font-bold text-white"
      >
        ✓
      </span>
    );
  }
  if (estado === "CANCELADA") {
    return (
      <span
        title="Cancelada"
        className="flex h-6 w-6 items-center justify-center rounded-md bg-red-600 text-xs font-bold text-white"
      >
        ✓
      </span>
    );
  }
  return (
    <span
      title="Pendiente"
      className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-500 text-xs font-bold text-zinc-950"
    >
      ✓
    </span>
  );
}

const EMPTY_PRODUCTO = {
  nombre: "",
  categoria: "netbooks",
  marca: "Acer",
  precio: "",
  stock: "10",
  descripcion: "",
  imagen: "",
};

export default function AdminPage() {
  const {
    isAdmin,
    setAuthModalMode,
    localVentas,
    localProductos,
    addLocalProducto,
    updateLocalProducto,
    removeLocalProducto,
    showToast,
  } = useStore();

  const [seccionActiva, setSeccionActiva] = useState("consultas"); // "consultas" | "productos"
  const [ventas, setVentas] = useState([]);
  const [consultas, setConsultas] = useState([]);
  const [productosApi, setProductosApi] = useState([]);
  const [consultaActiva, setConsultaActiva] = useState(null);
  const [loading, setLoading] = useState(true);

  // Estado para crear o editar producto
  const [mostrarFormNuevo, setMostrarFormNuevo] = useState(false);
  const [nuevoProd, setNuevoProd] = useState(EMPTY_PRODUCTO);
  const [editandoProd, setEditandoProd] = useState(null); // null | producto editado
  const [guardandoProd, setGuardandoProd] = useState(false);
  const [errorProd, setErrorProd] = useState("");
  const [busquedaProd, setBusquedaProd] = useState("");
  const [categoriaFiltro, setCategoriaFiltro] = useState("todos");

  useEffect(() => {
    if (!isAdmin) return;

    let active = true;

    Promise.all([
      obtenerVentasAxios(),
      obtenerConsultasFetch(),
      obtenerProductosAxios(),
    ])
      .then(([ventasRes, consultasRes, productosRes]) => {
        if (!active) return;
        setVentas([...localVentas, ...(ventasRes.ventas || [])]);
        setConsultas(consultasRes || []);
        setProductosApi(productosRes.productos || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isAdmin, localVentas]);

  const todosLosProductos = useMemo(() => {
    const map = new Map();
    for (const p of [...localProductos, ...productosApi]) {
      if (!map.has(p.id)) map.set(p.id, p);
    }
    return Array.from(map.values());
  }, [localProductos, productosApi]);

  const productosFiltradosAdmin = useMemo(() => {
    const q = busquedaProd.trim().toLowerCase();
    return todosLosProductos.filter((p) => {
      if (categoriaFiltro !== "todos" && p.categoria !== categoriaFiltro) {
        return false;
      }
      if (q) {
        const text = `${p.nombre} ${p.marca || ""} ${p.categoria || ""} ${
          p.descripcion || ""
        }`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [todosLosProductos, busquedaProd, categoriaFiltro]);

  const handleCambiarEstadoConsulta = async (id, nuevoEstado) => {
    try {
      const updated = await actualizarEstadoConsultaFetch({
        id,
        estado: nuevoEstado,
      });
      setConsultas((prev) => prev.map((c) => (c.id === id ? updated : c)));
      if (consultaActiva?.id === id) setConsultaActiva(updated);
      showToast(`Consulta ${id} marcada como ${nuevoEstado}`, "success");
    } catch (err) {
      showToast(err.message || "Error al actualizar estado", "error");
    }
  };

  const handleImagenArchivo = (e, targetSetter) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        targetSetter((p) => ({ ...p, imagen: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCrearProducto = async (e) => {
    e.preventDefault();
    setErrorProd("");
    setGuardandoProd(true);
    try {
      const { producto, origen } = await crearProductoAxios(nuevoProd);
      if (origen === "local") {
        addLocalProducto(producto);
      } else {
        setProductosApi((prev) => [producto, ...prev]);
      }
      showToast(`Producto "${producto.nombre}" creado con éxito`, "success");
      setNuevoProd(EMPTY_PRODUCTO);
      setMostrarFormNuevo(false);
    } catch (err) {
      setErrorProd(err.message || "No se pudo crear el producto.");
    } finally {
      setGuardandoProd(false);
    }
  };

  const handleGuardarEdicion = async (e) => {
    e.preventDefault();
    if (!editandoProd) return;
    setErrorProd("");
    setGuardandoProd(true);
    try {
      const { producto, origen } = await actualizarProductoAxios(
        editandoProd.id,
        editandoProd
      );
      if (origen === "local") {
        updateLocalProducto(producto);
      }
      setProductosApi((prev) =>
        prev.map((p) => (p.id === producto.id ? producto : p))
      );
      showToast(`Producto "${producto.nombre}" actualizado`, "success");
      setEditandoProd(null);
    } catch (err) {
      setErrorProd(err.message || "No se pudo actualizar el producto.");
    } finally {
      setGuardandoProd(false);
    }
  };

  const handleEliminarProducto = async (producto) => {
    try {
      const { origen } = await eliminarProductoAxios(producto.id);
      if (origen === "local") {
        removeLocalProducto(producto.id);
      }
      setProductosApi((prev) => prev.filter((p) => p.id !== producto.id));
      removeLocalProducto(producto.id);
      if (editandoProd?.id === producto.id) setEditandoProd(null);
      showToast(`Producto "${producto.nombre}" eliminado`, "info");
    } catch (err) {
      showToast(err.message || "No se pudo eliminar el producto", "error");
    }
  };

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-8">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-zinc-700 bg-zinc-950 text-lg text-zinc-300">
            🔒
          </div>
          <h1 className="text-xl font-bold text-white">
            Sección restringida a Administradores
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            Para acceder al panel de administración debés iniciar sesión con una
            cuenta de administrador.
          </p>
          <button
            type="button"
            onClick={() => setAuthModalMode("login")}
            className="mt-6 rounded-lg bg-zinc-100 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-300"
          >
            Iniciar sesión
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Encabezado y selector de las 2 secciones */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Panel de Administración · Evolve
          </h1>
          <p className="text-xs text-zinc-400">
            Gestioná consultas, registro de ventas y moderación del catálogo de productos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSeccionActiva("consultas")}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
              seccionActiva === "consultas"
                ? "bg-zinc-100 text-zinc-950"
                : "border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white"
            }`}
          >
            Ventas y Consultas
          </button>
          <button
            type="button"
            onClick={() => setSeccionActiva("productos")}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
              seccionActiva === "productos"
                ? "bg-zinc-100 text-zinc-950"
                : "border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white"
            }`}
          >
            Administración de Productos ({todosLosProductos.length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-96 animate-pulse rounded-2xl border border-zinc-800 bg-zinc-900" />
          <div className="h-96 animate-pulse rounded-2xl border border-zinc-800 bg-zinc-900" />
        </div>
      ) : seccionActiva === "consultas" ? (
        /* SECCION 1: VENTAS Y CONSULTAS */
        <div>
          <div className="mb-4 flex justify-end">
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs text-zinc-300">
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-emerald-600" />
                Concretada
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-amber-500" />
                Pendiente
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-red-600" />
                Cancelada
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* Registro de Ventas */}
            <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
              <div className="mb-4 flex items-center justify-between border-b border-zinc-800 pb-3">
                <h2 className="text-base font-semibold text-white">
                  Registro de Ventas
                </h2>
                <span className="text-xs text-zinc-400">
                  {ventas.length} operaciones
                </span>
              </div>

              <div className="space-y-2.5">
                {ventas.map((venta) => (
                  <div
                    key={venta.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950/80 px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-xs font-bold text-zinc-200">
                        V
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">
                          #{venta.id} · {venta.productoNombre}
                        </p>
                        <p className="text-xs text-zinc-400">
                          {venta.clienteNombreCompleto} · {venta.cantidad} u. ·{" "}
                          {venta.medioPago} · $
                          {Number(venta.total).toLocaleString("es-AR")}
                        </p>
                      </div>
                    </div>

                    <StatusBadge estado={venta.estado} />
                  </div>
                ))}
              </div>
            </section>

            {/* Consultas de Clientes */}
            <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
              <div className="mb-4 flex items-center justify-between border-b border-zinc-800 pb-3">
                <h2 className="text-base font-semibold text-white">
                  Consultas de Clientes
                </h2>
                <span className="text-xs text-zinc-400">
                  {consultas.length} consultas
                </span>
              </div>

              <div className="space-y-2.5">
                {consultas.map((consulta) => {
                  const isSelected = consultaActiva?.id === consulta.id;
                  return (
                    <div
                      key={consulta.id}
                      className="rounded-xl border border-zinc-800 bg-zinc-950/80 transition-colors hover:border-zinc-700"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setConsultaActiva(isSelected ? null : consulta)
                        }
                        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-xs font-bold text-zinc-200">
                            {consulta.nombre?.charAt(0)?.toUpperCase() || "C"}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-white">
                              {consulta.id} · {consulta.asunto}
                            </p>
                            <p className="text-xs text-zinc-400">
                              {consulta.nombre} ({consulta.email}) ·{" "}
                              {consulta.categoria}
                            </p>
                          </div>
                        </div>

                        <StatusBadge estado={consulta.estado} />
                      </button>

                      {isSelected && (
                        <div className="border-t border-zinc-800 px-4 py-3 text-xs text-zinc-300">
                          <p className="mb-3 leading-relaxed text-zinc-200">
                            {consulta.mensaje}
                          </p>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-zinc-500">
                              Cambiar estado:
                            </span>
                            {["CONCRETADA", "PENDIENTE", "CANCELADA"].map(
                              (st) => (
                                <button
                                  key={st}
                                  type="button"
                                  onClick={() =>
                                    handleCambiarEstadoConsulta(consulta.id, st)
                                  }
                                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                                    consulta.estado === st
                                      ? "bg-zinc-100 text-zinc-950"
                                      : "border border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
                                  }`}
                                >
                                  {st}
                                </button>
                              )
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      ) : (
        /* SECCION 2: ADMINISTRACION Y MODERACION DE PRODUCTOS */
        <div className="space-y-6">
          {/* Barra de acciones y filtros */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
            <div className="flex flex-1 flex-wrap items-center gap-3">
              <input
                type="text"
                value={busquedaProd}
                onChange={(e) => setBusquedaProd(e.target.value)}
                placeholder="Buscar producto por nombre o marca..."
                className="w-full max-w-xs rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-zinc-500"
              />
              <select
                value={categoriaFiltro}
                onChange={(e) => setCategoriaFiltro(e.target.value)}
                className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-zinc-500"
              >
                <option value="todos">Todas las categorías</option>
                {CATEGORIAS.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nombre}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                setErrorProd("");
                setEditandoProd(null);
                setMostrarFormNuevo((prev) => !prev);
              }}
              className="rounded-xl bg-zinc-100 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-300"
            >
              {mostrarFormNuevo ? "Cerrar formulario" : "+ Nuevo Producto"}
            </button>
          </div>

          {/* Formulario Crear o Editar Producto */}
          {(mostrarFormNuevo || editandoProd) && (
            <section className="rounded-2xl border border-zinc-700 bg-zinc-900 p-6">
              <div className="mb-4 flex items-center justify-between border-b border-zinc-800 pb-3">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    {editandoProd
                      ? `Editando producto #${editandoProd.id} · ${editandoProd.nombre}`
                      : "Crear nuevo producto"}
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Los cambios impactan en el backend Spring Boot y en el catálogo público.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMostrarFormNuevo(false);
                    setEditandoProd(null);
                    setErrorProd("");
                  }}
                  className="text-xs text-zinc-400 hover:text-white"
                >
                  ✕ Cerrar
                </button>
              </div>

              {(() => {
                const formState = editandoProd || nuevoProd;
                const setFormState = editandoProd
                  ? setEditandoProd
                  : setNuevoProd;

                return (
                  <form
                    onSubmit={
                      editandoProd ? handleGuardarEdicion : handleCrearProducto
                    }
                    className="space-y-4"
                  >
                    {errorProd && (
                      <div className="rounded-lg border border-red-800/70 bg-red-950/50 px-3 py-2 text-xs text-red-300">
                        {errorProd}
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                      <div className="lg:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-zinc-300">
                          Nombre del producto
                        </label>
                        <input
                          type="text"
                          required
                          value={formState.nombre}
                          onChange={(e) =>
                            setFormState((p) => ({
                              ...p,
                              nombre: e.target.value,
                            }))
                          }
                          placeholder="Ej: Acer Nitro V15"
                          className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-zinc-500"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-medium text-zinc-300">
                          Categoría
                        </label>
                        <select
                          value={formState.categoria}
                          onChange={(e) => {
                            const catId = e.target.value;
                            const cat = CATEGORIAS.find((c) => c.id === catId);
                            setFormState((p) => ({
                              ...p,
                              categoria: catId,
                              marca: cat?.marcas?.[0] || p.marca || "Evolve",
                            }));
                          }}
                          className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-zinc-500"
                        >
                          {CATEGORIAS.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.nombre}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-medium text-zinc-300">
                          Marca / Plataforma
                        </label>
                        <select
                          value={formState.marca || ""}
                          onChange={(e) =>
                            setFormState((p) => ({
                              ...p,
                              marca: e.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-zinc-500"
                        >
                          {(
                            CATEGORIAS.find((c) => c.id === formState.categoria)
                              ?.marcas || ["Evolve"]
                          ).map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="mb-1 block text-xs font-medium text-zinc-300">
                            Precio ($)
                          </label>
                          <input
                            type="number"
                            required
                            min="0.01"
                            step="0.01"
                            value={formState.precio}
                            onChange={(e) =>
                              setFormState((p) => ({
                                ...p,
                                precio: e.target.value,
                              }))
                            }
                            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-zinc-500"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-medium text-zinc-300">
                            Stock
                          </label>
                          <input
                            type="number"
                            required
                            min="0"
                            value={formState.stock}
                            onChange={(e) =>
                              setFormState((p) => ({
                                ...p,
                                stock: e.target.value,
                              }))
                            }
                            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-zinc-500"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-zinc-300">
                        Descripción
                      </label>
                      <input
                        type="text"
                        value={formState.descripcion || ""}
                        onChange={(e) =>
                          setFormState((p) => ({
                            ...p,
                            descripcion: e.target.value,
                          }))
                        }
                        placeholder="Especificaciones del producto..."
                        className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-zinc-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-zinc-300">
                          URL de imagen (opcional)
                        </label>
                        <input
                          type="text"
                          value={formState.imagen || ""}
                          onChange={(e) =>
                            setFormState((p) => ({
                              ...p,
                              imagen: e.target.value,
                            }))
                          }
                          placeholder="https://... o /productos/foto.jpg"
                          className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-zinc-500"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-medium text-zinc-300">
                          O subir imagen desde tu PC
                        </label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImagenArchivo(e, setFormState)}
                          className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-300 file:mr-3 file:rounded-md file:border-0 file:bg-zinc-800 file:px-3 file:py-1 file:text-xs file:font-medium file:text-zinc-200 hover:file:bg-zinc-700"
                        />
                      </div>
                    </div>

                    {formState.imagen && (
                      <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                        <img
                          src={formState.imagen}
                          alt="Vista previa"
                          className="h-14 w-14 rounded-lg border border-zinc-800 object-cover"
                        />
                        <span className="flex-1 text-xs text-zinc-400">
                          Vista previa de la imagen
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setFormState((p) => ({ ...p, imagen: "" }))
                          }
                          className="text-xs text-red-400 hover:underline"
                        >
                          Quitar imagen
                        </button>
                      </div>
                    )}

                    <div className="flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setMostrarFormNuevo(false);
                          setEditandoProd(null);
                        }}
                        className="rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-700"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={guardandoProd}
                        className="rounded-lg bg-zinc-100 px-5 py-2 text-xs font-semibold text-zinc-950 hover:bg-zinc-300 disabled:opacity-50"
                      >
                        {guardandoProd
                          ? "Guardando..."
                          : editandoProd
                          ? "Guardar cambios"
                          : "Crear producto"}
                      </button>
                    </div>
                  </form>
                );
              })()}
            </section>
          )}

          {/* Lista/Catálogo moderable de productos */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {productosFiltradosAdmin.map((prod) => (
              <article
                key={prod.id}
                className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900 p-4"
              >
                <div className="flex gap-4">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-500">
                    {prod.imagen || prod.imagenUrl ? (
                      <img
                        src={prod.imagen || prod.imagenUrl}
                        alt={prod.nombre}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ProductVisual
                        categoria={prod.categoria}
                        className="h-10 w-10"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                        #{prod.id} · {prod.categoria} · {prod.marca}
                      </span>
                    </div>
                    <h3 className="truncate text-sm font-semibold text-white">
                      {prod.nombre}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-zinc-400">
                      {prod.descripcion || "Sin descripción"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-zinc-800 pt-3">
                  <div>
                    <p className="text-base font-bold text-white">
                      ${Number(prod.precio).toLocaleString("es-AR")}
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      Stock: <strong className="text-zinc-200">{prod.stock}</strong>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMostrarFormNuevo(false);
                        setErrorProd("");
                        setEditandoProd({
                          ...prod,
                          imagen: prod.imagen || prod.imagenUrl || "",
                        });
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEliminarProducto(prod)}
                      className="rounded-lg border border-red-900/70 bg-red-950/50 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-900/60"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
