/**
 * Cliente HTTP basado en la funcion nativa fetch() de JavaScript/Next.js
 * para autenticacion y gestion de consultas de clientes.
 */

export async function iniciarSesionFetch({ username, password }) {
  const res = await fetch("/api/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "login", username, password }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "No se pudo iniciar sesión.");
  }
  return data;
}

export async function registrarUsuarioFetch({
  username,
  password,
  nombre,
  email,
  createAdminKey,
}) {
  const res = await fetch("/api/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "register",
      username,
      password,
      nombre,
      email,
      createAdminKey,
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "No se pudo completar el registro.");
  }
  return data;
}

export async function obtenerConsultasFetch() {
  const res = await fetch("/api/consultas", {
    method: "GET",
    cache: "no-store",
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Error al cargar las consultas.");
  }
  return data;
}

export async function crearConsultaFetch({ nombre, email, asunto, categoria, mensaje }) {
  const res = await fetch("/api/consultas", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nombre, email, asunto, categoria, mensaje }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "No se pudo enviar la consulta.");
  }
  return data;
}

export async function actualizarEstadoConsultaFetch({ id, estado }) {
  const res = await fetch("/api/consultas", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, estado }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "No se pudo actualizar el estado.");
  }
  return data;
}
