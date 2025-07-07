import { NextRequest, NextResponse } from "next/server";

const R2_DOMAIN = "pub-910b3da1cdd44fafb3542c1f1d652333.r2.dev";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const fileUrl = searchParams.get("url");

  if (!fileUrl) {
    return NextResponse.json(
      { error: "URL do arquivo é obrigatória" },
      { status: 400 }
    );
  }

  try {
    const url = new URL(fileUrl);
    if (url.hostname !== R2_DOMAIN) {
      return NextResponse.json(
        { error: "URL inválida. Apenas domínios R2 permitidos." },
        { status: 400 }
      );
    }

    const response = await fetch(fileUrl, {
      headers: {
        "User-Agent": "Rhyffy-Proxy/1.0",
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Falha ao buscar o arquivo do R2: ${response.statusText}` },
        { status: response.status }
      );
    }

    const data = await response.json();

    return NextResponse.json(data, {
      headers: {
        "Content-Type": "application/json",
      },
    });

  } catch (error) {
    console.error("Erro no proxy R2:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor no proxy" },
      { status: 500 }
    );
  }
}
