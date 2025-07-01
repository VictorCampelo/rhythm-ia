"use client";
import SongSelection from "../components/SongSelection";
import { useState, useRef, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal } from "lucide-react";

function SongsPageContent() {
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const fileInput = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const err = searchParams.get('error');
    if (err) {
      setError(err);
      router.replace('/songs', { scroll: false });
    }
  }, [searchParams, router]);

  const onFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f && f.type.startsWith("audio/")) {
      setAudioFile(f);
    } else {
      setAudioFile(null);
    }
  };

  const startPreloaded = async (name: string) => {
    router.push(`/game?songName=${encodeURIComponent(name)}`);
  };

  const startUploaded = async () => {
    if (audioFile) {
      const objectUrl = URL.createObjectURL(audioFile);
      router.push(`/game?uploadedUrl=${encodeURIComponent(objectUrl)}&fileName=${encodeURIComponent(audioFile.name)}`);
    }
  }

  return (
    <div className="h-full flex flex-col">
      <header className="text-center py-8 px-4 shrink-0">
        <h1 className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-4xl lg:text-5xl font-bold text-transparent">
          Escolha uma Música
        </h1>
        <p className="text-lg text-gray-300 mt-2">
          Selecione uma das músicas abaixo ou envie a sua.
        </p>
      </header>
      <div className="flex-1 min-h-0 overflow-y-auto pb-8">
        <div className="container mx-auto px-4">
          {error && (
            <Alert variant="destructive" className="mb-6 bg-red-900/20 border-red-500/50 text-red-300">
              <Terminal className="h-4 w-4" />
              <AlertTitle>Erro no Processamento</AlertTitle>
              <AlertDescription>
                <p>Não foi possível processar o áudio. Tente outro arquivo.</p>
                <p className="text-xs mt-2 text-red-400/80">Detalhes: {error}</p>
              </AlertDescription>
            </Alert>
          )}
          <SongSelection
            onStartPreloaded={startPreloaded}
            onFileUpload={onFileUpload}
            onStartUploadedGame={startUploaded}
            fileInputRef={fileInput}
            audioFile={audioFile}
            isMobile={false}
          />
        </div>
      </div>
    </div>
  );
}

export default function SongsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SongsPageContent />
    </Suspense>
  );
}
