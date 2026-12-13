"use client";

import { createContext, useContext, useEffect, useState } from "react";

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [localVentas, setLocalVentas] = useState([]);
  const [localProductos, setLocalProductos] = useState([]);
  const [contactOpen, setContactOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState(null); // null | "login" | "register"
  const [toast, setToast] = useState(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const savedUser = localStorage.getItem("evolve_user");
        const savedCart = localStorage.getItem("evolve_cart");
        const savedVentas = localStorage.getItem("evolve_local_ventas");
        const savedProductos = localStorage.getItem("evolve_local_productos");
        if (savedUser) setUser(JSON.parse(savedUser));
        if (savedCart) setCart(JSON.parse(savedCart));
        if (savedVentas) setLocalVentas(JSON.parse(savedVentas));
        if (savedProductos) setLocalProductos(JSON.parse(savedProductos));
      } catch {
        // Ignorar errores de parseo en localStorage
      }
      setHydrated(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (user) {
        localStorage.setItem("evolve_user", JSON.stringify(user));
      } else {
        localStorage.removeItem("evolve_user");
      }
    } catch {
      // Ignorar errores de almacenamiento
    }
  }, [user, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("evolve_cart", JSON.stringify(cart));
    } catch {
      // Ignorar errores de almacenamiento
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("evolve_local_ventas", JSON.stringify(localVentas));
    } catch {
      // Ignorar errores de almacenamiento
    }
  }, [localVentas, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        "evolve_local_productos",
        JSON.stringify(localProductos)
      );
    } catch {
      // Ignorar errores de almacenamiento
    }
  }, [localProductos, hydrated]);

  const showToast = (mensaje, tipo = "info") => {
    setToast({ mensaje, tipo, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 2900 ? null : prev));
    }, 3000);
  };

  const addToCart = (producto, cantidad = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === producto.id);
      if (existing) {
        return prev.map((item) =>
          item.id === producto.id
            ? { ...item, cantidad: item.cantidad + cantidad }
            : item
        );
      }
      return [
        ...prev,
        {
          id: producto.id,
          nombre: producto.nombre,
          categoria: producto.categoria,
          marca: producto.marca,
          precio: Number(producto.precio),
          imagen: producto.imagen || producto.imagenUrl || "",
          cantidad,
        },
      ];
    });
    showToast(`${producto.nombre} agregado al carrito`, "success");
  };

  const updateCartQuantity = (id, cantidad) => {
    if (cantidad <= 0) {
      removeFromCart(id);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.id === id ? { ...item, cantidad } : item))
    );
  };

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    setCart([]);
  };

  const addLocalVenta = (venta) => {
    setLocalVentas((prev) => [venta, ...prev]);
  };

  const addLocalProducto = (producto) => {
    setLocalProductos((prev) => [producto, ...prev]);
  };

  const updateLocalProducto = (producto) => {
    setLocalProductos((prev) =>
      prev.map((p) => (p.id === producto.id ? producto : p))
    );
  };

  const removeLocalProducto = (id) => {
    setLocalProductos((prev) => prev.filter((p) => p.id !== id));
  };

  const logout = () => {
    setUser(null);
    showToast("Sesión cerrada", "info");
  };

  const cartCount = cart.reduce((acc, item) => acc + item.cantidad, 0);
  const cartSubtotal = cart.reduce(
    (acc, item) => acc + Number(item.precio) * item.cantidad,
    0
  );

  const isAdmin = user?.role === "ADMIN";

  return (
    <StoreContext.Provider
      value={{
        user,
        setUser,
        isAdmin,
        logout,
        cart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartSubtotal,
        localVentas,
        addLocalVenta,
        localProductos,
        addLocalProducto,
        updateLocalProducto,
        removeLocalProducto,
        contactOpen,
        setContactOpen,
        authModalMode,
        setAuthModalMode,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm text-zinc-100 shadow-2xl">
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                toast.tipo === "success"
                  ? "bg-emerald-400"
                  : toast.tipo === "error"
                  ? "bg-red-400"
                  : "bg-zinc-400"
              }`}
            />
            <span>{toast.mensaje}</span>
          </div>
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore debe utilizarse dentro de StoreProvider");
  }
  return ctx;
}
