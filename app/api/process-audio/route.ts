import { type NextRequest, NextResponse } from "next/server";
import { AudioContext } from "node-web-audio-api";
import { detectOnsets } from "@/app/lib/audio/onset-detector-new";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();

    const audioContext = new AudioContext();
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

    const onsets = detectOnsets(
      audioBuffer.getChannelData(0),
      audioBuffer.sampleRate
    );

    return NextResponse.json(onsets);
  } catch (error) {
    console.error("Error processing audio:", error);
    let errorMessage = "An unknown error occurred.";
    if (error instanceof Error) {
      errorMessage = error.message;
    }
    return NextResponse.json(
      { error: "Error processing audio", details: errorMessage },
      { status: 500 }
    );
  }
}
