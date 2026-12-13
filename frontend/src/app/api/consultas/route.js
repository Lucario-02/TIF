import { NextResponse } from "next/server";

let consultasStore = [
  {
    id: "CON-101",
    nombre: "Valentina Ruiz",
    email: "valentina.ruiz@mail.com",
    asunto: "Garantía oficial Samsung Galaxy S25 Ultra",
    categoria: "Celulares",
    mensaje: "Hola, quisiera confirmar si el S25 Ultra viene sellado con garantía oficial de 12 meses.",
    estado: "CONCRETADA",
    fecha: "2026-12-12T15:10:00.000Z",
  },
  {
    id: "CON-102",
    nombre: "Martín Pereyra",
    email: "martin.p@mail.com",
    asunto: "Envío de Razer Blade 14 a Córdoba",
    categoria: "Netbooks",
    mensaje: "¿Realizan envíos asegurados al interior? Necesito factura A.",
    estado: "PENDIENTE",
    fecha: "2026-12-12T18:45:00.000Z",
  },
  {
    id: "CON-103",
    nombre: "Camila Torres",
    email: "camilat@mail.com",
    asunto: "Stock de PlayStation 5 Pro",
    categoria: "Consolas",
    mensaje: "¿Tienen entrega inmediata en sucursal o solo envío a domicilio?",
    estado: "PENDIENTE",
    fecha: "2026-12-13T01:15:00.000Z",
  },
  {
    id: "CON-104",
    nombre: "Diego Álvarez",
    email: "diego.alvarez@mail.com",
    asunto: "Cancelación de reserva",
    categoria: "Periféricos",
    mensaje: "Necesito cancelar la consulta por el lote de teclados Razer.",
    estado: "CANCELADA",
    fecha: "2026-12-11T10:30:00.000Z",
  },
];

let nextIdNumber = 105;

export async function GET() {
  return NextResponse.json(consultasStore);
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { nombre, email, asunto, categoria = "General", mensaje } = body;

    if (!nombre?.trim() || !email?.trim() || !mensaje?.trim()) {
      return NextResponse.json(
        { error: "Nombre, email y mensaje son obligatorios." },
        { status: 400 }
      );
    }

    const nuevaConsulta = {
      id: `CON-${nextIdNumber++}`,
      nombre: nombre.trim(),
      email: email.trim(),
      asunto: asunto?.trim() || "Consulta desde tienda Evolve",
      categoria: categoria.trim(),
      mensaje: mensaje.trim(),
      estado: "PENDIENTE",
      fecha: new Date().toISOString(),
    };

    consultasStore = [nuevaConsulta, ...consultasStore];
    return NextResponse.json(nuevaConsulta, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "No se pudo procesar la consulta." },
      { status: 400 }
    );
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    const { id, estado } = body;
    const validStates = ["CONCRETADA", "PENDIENTE", "CANCELADA"];

    if (!id || !validStates.includes(estado)) {
      return NextResponse.json(
        { error: "ID o estado inválido." },
        { status: 400 }
      );
    }

    const index = consultasStore.findIndex((c) => c.id === id);
    if (index === -1) {
      return NextResponse.json(
        { error: "Consulta no encontrada." },
        { status: 404 }
      );
    }

    consultasStore[index] = { ...consultasStore[index], estado };
    return NextResponse.json(consultasStore[index]);
  } catch {
    return NextResponse.json(
      { error: "Solicitud inválida." },
      { status: 400 }
    );
  }
}
