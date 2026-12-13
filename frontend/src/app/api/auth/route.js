import { NextResponse } from "next/server";

// Credenciales por defecto del administrador (modificables via variables de entorno)
const DEFAULT_ADMIN_USER = process.env.ADMIN_USERNAME || "admin";
const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "root";

// Almacenamiento en memoria para usuarios registrados durante la sesion del servidor
const registeredUsers = new Map([
  [
    DEFAULT_ADMIN_USER.toLowerCase(),
    {
      username: DEFAULT_ADMIN_USER,
      password: DEFAULT_ADMIN_PASSWORD,
      role: "ADMIN",
      nombre: "Administrador Evolve",
    },
  ],
]);

export async function POST(request) {
  try {
    const body = await request.json();
    const { action = "login", username, password, nombre, email, createAdminKey } = body;

    if (!username || !password) {
      return NextResponse.json(
        { error: "Debe ingresar usuario y contraseña." },
        { status: 400 }
      );
    }

    const key = String(username).trim().toLowerCase();

    if (action === "register") {
      if (registeredUsers.has(key)) {
        return NextResponse.json(
          { error: "El nombre de usuario ya se encuentra registrado." },
          { status: 409 }
        );
      }

      // Para crear un nuevo administrador se valida una clave de creacion o se registra como cliente
      const adminCreationSecret = process.env.ADMIN_CREATION_KEY || "EVOLVE-ADMIN-2026";
      const role = createAdminKey && createAdminKey === adminCreationSecret ? "ADMIN" : "USER";

      const newUser = {
        username: String(username).trim(),
        password: String(password),
        role,
        nombre: nombre?.trim() || String(username).trim(),
        email: email?.trim() || "",
      };

      registeredUsers.set(key, newUser);

      return NextResponse.json(
        {
          authenticated: true,
          user: {
            username: newUser.username,
            role: newUser.role,
            nombre: newUser.nombre,
            email: newUser.email,
          },
        },
        { status: 201 }
      );
    }

    // Login
    const found = registeredUsers.get(key);
    if (!found || found.password !== String(password)) {
      return NextResponse.json(
        { error: "Credenciales inválidas. Verifique usuario y contraseña." },
        { status: 401 }
      );
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        username: found.username,
        role: found.role,
        nombre: found.nombre,
        email: found.email || "",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Solicitud inválida." },
      { status: 400 }
    );
  }
}
