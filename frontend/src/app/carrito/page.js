"use client";

import { useState } from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { registrarVentaAxios } from "@/lib/apiAxios";
import { ProductVisual } from "@/components/ProductVisual";

export default function CarritoPage() {
  const {
    cart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    cartSubtotal,
    addLocalVenta,
    showToast,
  } = useStore();

  const [medioPago, setMedioPago] = useState("TARJETA");
  const [procesando, setProcesando] = useState(false);
  const [compraConfirmada, setCompraConfirmada] = useState(null);
  const [error, setError] = useState("");

  // Regla de negocio: 10% de descuento en items con 10 o mas unidades
  const descuentoTotal = cart.reduce((acc, item) => {
    if (item.cantidad >= 10) {
      return acc + item.precio * item.cantidad * 0.1;
    }
    return acc;
  }, 0);

  const totalFinal = Math.max(0, cartSubtotal - descuentoTotal);

  const excedeEfectivo =
    medioPago === "EFECTIVO" && cart.some((item) => item.cantidad > 20);

  const handleCheckout = async () => {
    setError("");
    if (cart.length === 0) return;

    if (excedeEfectivo) {
      setError(
        "Para pagos en EFECTIVO la cantidad máxima permitida por producto es de 20 unidades."
      );
      return;
    }

    setProcesando(true);
    try {
      const ventasGeneradas = [];
      for (const item of cart) {
        const subtotalItem = item.precio * item.cantidad;
        const totalItem =
          item.cantidad >= 10 ? subtotalItem * 0.9 : subtotalItem;

        const { venta, origen } = await registrarVentaAxios({
          clienteId: 1,
          productoId: item.id,
          productoNombre: item.nombre,
          cantidad: item.cantidad,
          medioPago,
          total: totalItem,
        });

        if (origen === "local") {
          addLocalVenta(venta);
        }
        ventasGeneradas.push(venta);
      }

      setCompraConfirmada({
        cantidadItems: cart.reduce((a, b) => a + b.cantidad, 0),
        total: totalFinal,
        medioPago,
        ventas: ventasGeneradas,
      });
      clearCart();
      showToast("Compra registrada con éxito", "success");
    } catch (err) {
      setError(err.message || "No se pudo completar la compra.");
    } finally {
      setProcesando(false);
    }
  };

  if (compraConfirmada) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-emerald-700/60 bg-emerald-950/60 text-2xl text-emerald-400">
            ✓
          </div>
          <h1 className="text-2xl font-bold text-white">
            ¡Gracias por tu compra en Evolve!
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            Se registró tu pedido por {compraConfirmada.cantidadItems} unidad(es)
            mediante <strong>{compraConfirmada.medioPago}</strong>.
          </p>
          <p className="mt-4 text-xl font-bold text-white">
            Total abonado: ${compraConfirmada.total.toLocaleString("es-AR")}
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/catalogo"
              className="rounded-lg bg-zinc-100 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-300"
            >
              Seguir comprando
            </Link>
            <Link
              href="/"
              className="rounded-lg border border-zinc-700 bg-zinc-950 px-5 py-2.5 text-sm font-medium text-zinc-200 hover:bg-zinc-800"
            >
              Volver al inicio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Tu Carrito</h1>
          <p className="text-xs text-zinc-400">
            Revisá tus productos antes de confirmar la compra.
          </p>
        </div>
        {cart.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs text-zinc-400 underline hover:text-white"
          >
            Vaciar carrito
          </button>
        )}
      </div>

      {cart.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-12 text-center">
          <p className="text-base font-medium text-zinc-200">
            Tu carrito está vacío.
          </p>
          <p className="mt-1 text-xs text-zinc-400">
            Explorá nuestro catálogo para agregar netbooks, celulares, consolas y más.
          </p>
          <Link
            href="/catalogo"
            className="mt-6 inline-block rounded-lg bg-zinc-100 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-300"
          >
            Ir al catálogo
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Listado de productos */}
          <div className="space-y-4 lg:col-span-8">
            {cart.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-400">
                    {item.imagen || item.imagenUrl ? (
                      <img
                        src={item.imagen || item.imagenUrl}
                        alt={item.nombre}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ProductVisual
                        categoria={item.categoria}
                        className="h-10 w-10"
                      />
                    )}
                  </div>
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-zinc-500">
                      {item.marca}
                    </span>
                    <h3 className="text-sm font-semibold text-white">
                      {item.nombre}
                    </h3>
                    <p className="mt-0.5 text-xs text-zinc-400">
                      Precio unitario: ${item.precio.toLocaleString("es-AR")}
                    </p>
                    {item.cantidad >= 10 && (
                      <span className="mt-1 inline-block rounded bg-emerald-950 px-2 py-0.5 text-[10px] font-medium text-emerald-300 border border-emerald-800/60">
                        10% desc. por volumen aplicado
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="flex items-center rounded-lg border border-zinc-700 bg-zinc-950">
                    <button
                      type="button"
                      onClick={() =>
                        updateCartQuantity(item.id, item.cantidad - 1)
                      }
                      aria-label="Disminuir cantidad"
                      className="px-3 py-1.5 text-sm text-zinc-300 hover:text-white"
                    >
                      −
                    </button>
                    <span className="min-w-[2rem] text-center text-sm font-medium text-white">
                      {item.cantidad}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateCartQuantity(item.id, item.cantidad + 1)
                      }
                      aria-label="Aumentar cantidad"
                      className="px-3 py-1.5 text-sm text-zinc-300 hover:text-white"
                    >
                      +
                    </button>
                  </div>

                  <div className="min-w-[80px] text-right">
                    <p className="text-sm font-bold text-white">
                      ${(item.precio * item.cantidad).toLocaleString("es-AR")}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    aria-label="Eliminar producto"
                    className="rounded-lg p-1.5 text-xs text-zinc-500 hover:bg-zinc-800 hover:text-red-400"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Resumen de compra */}
          <aside className="lg:col-span-4">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
              <h2 className="mb-4 border-b border-zinc-800 pb-3 text-base font-semibold text-white">
                Resumen de compra
              </h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-zinc-400">
                  <span>Subtotal</span>
                  <span>${cartSubtotal.toLocaleString("es-AR")}</span>
                </div>
                {descuentoTotal > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Descuento por volumen (10%)</span>
                    <span>-${descuentoTotal.toLocaleString("es-AR")}</span>
                  </div>
                )}
                <div className="flex justify-between text-zinc-400">
                  <span>Envío</span>
                  <span>Gratis</span>
                </div>
                <div className="flex justify-between border-t border-zinc-800 pt-3 text-base font-bold text-white">
                  <span>Total</span>
                  <span>${totalFinal.toLocaleString("es-AR")}</span>
                </div>
              </div>

              <div className="mt-5">
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Medio de pago
                </label>
                <select
                  value={medioPago}
                  onChange={(e) => setMedioPago(e.target.value)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-zinc-500"
                >
                  <option value="TARJETA">Tarjeta de Crédito / Débito</option>
                  <option value="TRANSFERENCIA">Transferencia Bancaria</option>
                  <option value="EFECTIVO">Efectivo (máx. 20 u. por ítem)</option>
                </select>
              </div>

              {error && (
                <div className="mt-4 rounded-lg border border-red-800/70 bg-red-950/50 px-3 py-2 text-xs text-red-300">
                  {error}
                </div>
              )}

              <button
                type="button"
                disabled={procesando}
                onClick={handleCheckout}
                className="mt-6 w-full rounded-lg bg-zinc-100 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-300 disabled:opacity-50"
              >
                {procesando ? "Procesando compra..." : "Finalizar compra"}
              </button>

              <Link
                href="/catalogo"
                className="mt-3 block text-center text-xs text-zinc-400 hover:text-white"
              >
                ← Seguir viendo productos
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
