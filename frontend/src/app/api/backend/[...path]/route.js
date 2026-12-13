import { NextResponse } from "next/server";

const SPRING_API_BASE = process.env.BACKEND_API_URL || "http://localhost:8080/api";

async function proxyRequest(request, context) {
  const { path } = await context.params;
  const targetPath = Array.isArray(path) ? path.join("/") : path;
  const url = `${SPRING_API_BASE}/${targetPath}`;

  try {
    const headers = { "Content-Type": "application/json" };
    const init = {
      method: request.method,
      headers,
      cache: "no-store",
    };

    if (request.method !== "GET" && request.method !== "HEAD") {
      const text = await request.text();
      if (text) init.body = text;
    }

    const response = await fetch(url, init);
    if (response.status === 204) {
      return new NextResponse(null, { status: 204 });
    }

    const data = await response.json().catch(() => null);
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json(
      { error: "Backend Spring Boot no disponible en " + SPRING_API_BASE },
      { status: 503 }
    );
  }
}

export async function GET(request, context) {
  return proxyRequest(request, context);
}

export async function POST(request, context) {
  return proxyRequest(request, context);
}

export async function PUT(request, context) {
  return proxyRequest(request, context);
}

export async function DELETE(request, context) {
  return proxyRequest(request, context);
}
