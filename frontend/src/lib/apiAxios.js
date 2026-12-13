import axios from "axios";
import {
  PRODUCTOS_SEED,
  VENTAS_SEED,
  inferirMarca,
  normalizarCategoria,
} from "./catalogData";

const apiClient = axios.create({
  baseURL: "/api/backend",
  timeout: 4000,
  headers: {
    "Content-Type": "application/json",
  },
});

function adaptProducto(p) {
  const categoria = normalizarCategoria(p.categoria);
  return {
    ...p,
    categoria,
    marca: p.marca || inferirMarca(p.nombre, categoria),
    imagen: p.imagen || p.imagenUrl || "",
    precio: Number(p.precio || 0),
    rating: p.rating || 4.7,
    nuevo: typeof p.nuevo === "boolean" ? p.nuevo : Number(p.id) % 2 === 0,
  };
}

/**
 * Obtiene el listado de productos usando Axios.
 * Si el backend Spring Boot esta disponible, consume /api/productos;
 * de lo contrario retorna el catalogo base de Evolve.
 */
export async function obtenerProductosAxios() {
  try {
    const response = await apiClient.get("/productos");
    if (Array.isArray(response.data) && response.data.length > 0) {
      return {
        productos: response.data.map(adaptProducto),
        origen: "backend",
      };
    }
    return { productos: PRODUCTOS_SEED, origen: "catalogo-local" };
  } catch {
    return { productos: PRODUCTOS_SEED, origen: "catalogo-local" };
  }
}

/**
 * Obtiene el historial de ventas usando Axios.
 */
export async function obtenerVentasAxios() {
  try {
    const response = await apiClient.get("/ventas");
    if (Array.isArray(response.data)) {
      return {
        ventas: response.data.map((v) => ({
          ...v,
          estado: v.estado || "CONCRETADA",
        })),
        origen: "backend",
      };
    }
    return { ventas: VENTAS_SEED, origen: "local" };
  } catch {
    return { ventas: VENTAS_SEED, origen: "local" };
  }
}

/**
 * Registra una venta usando Axios (POST /api/ventas) o genera registro local si el backend esta apagado.
 */
export async function registrarVentaAxios({ clienteId = 1, productoId, productoNombre, cantidad, medioPago, total }) {
  try {
    const response = await apiClient.post("/ventas", {
      clienteId,
      productoId,
      cantidad,
      medioPago,
    });
    return { venta: response.data, origen: "backend" };
  } catch (error) {
    // Si el backend respondio con regla de negocio (400), propagar el mensaje real
    if (error.response && error.response.status === 400) {
      throw new Error(error.response.data?.message || "Error de validación en la venta.");
    }
    // Fallback local cuando Spring Boot no esta levantado
    return {
      venta: {
        id: Math.floor(1005 + Math.random() * 900),
        clienteNombreCompleto: "Cliente Web Evolve",
        productoNombre,
        cantidad,
        medioPago,
        total,
        fecha: new Date().toISOString(),
        estado: "PENDIENTE",
      },
      origen: "local",
    };
  }
}

/**
 * Actualiza un producto existente usando Axios (PUT /api/productos/{id}).
 */
export async function actualizarProductoAxios(
  id,
  { nombre, descripcion, categoria, marca, precio, stock, imagen = "" }
) {
  try {
    const response = await apiClient.put(`/productos/${id}`, {
      nombre,
      descripcion,
      categoria,
      marca,
      imagen: imagen || null,
      precio: Number(precio),
      stock: Number(stock),
    });
    return {
      producto: adaptProducto(response.data),
      origen: "backend",
    };
  } catch (error) {
    if (error.response && error.response.status === 400) {
      throw new Error(
        error.response.data?.message ||
          "Error de validación al actualizar producto."
      );
    }
    if (error.response && error.response.status === 404) {
      return {
        producto: {
          id,
          nombre,
          descripcion,
          categoria,
          marca: marca || inferirMarca(nombre, categoria),
          imagen,
          precio: Number(precio),
          stock: Number(stock),
          estadoStock:
            Number(stock) <= 0
              ? "SIN_STOCK"
              : Number(stock) <= 5
              ? "STOCK_BAJO"
              : "DISPONIBLE",
        },
        origen: "local",
      };
    }

    const stockNum = Number(stock);
    return {
      producto: {
        id,
        nombre,
        descripcion,
        categoria,
        marca: marca || inferirMarca(nombre, categoria),
        imagen,
        precio: Number(precio),
        stock: stockNum,
        estadoStock:
          stockNum <= 0
            ? "SIN_STOCK"
            : stockNum <= 5
            ? "STOCK_BAJO"
            : "DISPONIBLE",
      },
      origen: "local",
    };
  }
}

/**
 * Elimina un producto usando Axios (DELETE /api/productos/{id}).
 */
export async function eliminarProductoAxios(id) {
  try {
    await apiClient.delete(`/productos/${id}`);
    return { origen: "backend" };
  } catch (error) {
    if (error.response && error.response.status === 400) {
      throw new Error(
        error.response.data?.message ||
          "No se puede eliminar este producto porque tiene ventas asociadas."
      );
    }
    return { origen: "local" };
  }
}

/**
 * Crea un producto usando Axios (POST /api/productos) o lo guarda en el catalogo local si Spring Boot esta apagado.
 */
export async function crearProductoAxios({
  nombre,
  descripcion,
  categoria,
  marca,
  precio,
  stock,
  imagen = "",
}) {
  try {
    const response = await apiClient.post("/productos", {
      nombre,
      descripcion,
      categoria,
      marca,
      imagen: imagen || null,
      precio: Number(precio),
      stock: Number(stock),
    });
    return {
      producto: adaptProducto(response.data),
      origen: "backend",
    };
  } catch (error) {
    if (error.response && error.response.status === 400) {
      throw new Error(
        error.response.data?.message || "Error de validación al crear producto."
      );
    }

    const stockNum = Number(stock);
    const estadoStock =
      stockNum <= 0
        ? "SIN_STOCK"
        : stockNum <= 5
        ? "STOCK_BAJO"
        : "DISPONIBLE";

    return {
      producto: {
        id: Date.now(),
        nombre,
        descripcion,
        categoria,
        marca: marca || inferirMarca(nombre, categoria),
        precio: Number(precio),
        stock: stockNum,
        estadoStock,
        imagen,
        rating: 5.0,
        nuevo: true,
      },
      origen: "local",
    };
  }
}

/**
 * Obtiene clientes usando Axios.
 */
export async function obtenerClientesAxios() {
  try {
    const response = await apiClient.get("/clientes");
    return Array.isArray(response.data) ? response.data : [];
  } catch {
    return [];
  }
}
