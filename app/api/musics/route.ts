import { NextResponse } from "next/server";
import { MusicService } from "@/lib/services/music-service";

export async function GET() {
  try {
    const musics = await MusicService.getAllMusic();
    return NextResponse.json(musics);
  } catch (error) {
    console.error("Erro ao buscar músicas:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
