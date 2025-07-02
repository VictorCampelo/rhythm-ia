import { Card } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Upload, Music, Play, FileAudio, Sparkles, Zap, Lock, Crown } from "lucide-react";
import type React from "react";

interface Props {
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onStartUploadedGame: () => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  audioFile: File | null;
  isMobile: boolean;
  isProcessing?: boolean;
  isLoggedIn?: boolean;
}

export default function GameSidebar({
  onFileUpload,
  onStartUploadedGame,
  fileInputRef,
  audioFile,
  isMobile,
  isProcessing = false,
  isLoggedIn = true,
}: Props) {
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const truncateFileName = (name: string, maxLength: number = 20): string => {
    if (name.length <= maxLength) return name;
    const extension = name.split(".").pop();
    const nameWithoutExt = name.substring(0, name.lastIndexOf("."));
    const truncated = nameWithoutExt.substring(
      0,
      maxLength - extension!.length - 4
    );
    return `${truncated}...${extension}`;
  };

  if (!isLoggedIn) {
    return (
      <Card className="p-6 bg-gradient-to-br from-yellow-900/80 to-orange-900/80 border-yellow-700/50 rounded-2xl shadow-lg">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-yellow-600 rounded-xl flex items-center justify-center">
            <Lock className="w-5 h-5 text-white" suppressHydrationWarning />
          </div>
          <div>
            <h3 className="font-bold text-yellow-300 text-lg">Upload Bloqueado</h3>
            <p className="text-xs text-gray-400">Faça login para desbloquear</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="p-4 bg-yellow-500/20 rounded-xl border border-yellow-500/30">
            <h4 className="font-semibold text-yellow-300 mb-2">Benefícios do Login:</h4>
            <ul className="text-xs text-gray-300 space-y-1">
              <li>• Upload de músicas personalizadas</li>
              <li>• Análise automática de batidas</li>
              <li>• Salvar histórico de jogos</li>
              <li>• Participar de rankings</li>
              <li>• Acesso a todas as músicas</li>
            </ul>
          </div>

          <Button
            onClick={() => window.location.href = '/auth/signin'}
            className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 border-0 rounded-lg text-white font-semibold py-3 transition-all duration-300"
          >
            <div className="flex items-center justify-center gap-2">
              <Crown className="w-4 h-4" suppressHydrationWarning />
              <span>Fazer Login</span>
            </div>
          </Button>
        </div>

        <div className="mt-4 text-center">
          <p className="text-xs text-gray-500">
            Modo visitante: apenas 3 músicas gratuitas
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 bg-gray-900/80 border border-gray-700/50 rounded-2xl shadow-lg">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center">
          <FileAudio className="w-5 h-5 text-white" suppressHydrationWarning />
        </div>
        <div>
          <h3 className="font-bold text-white text-lg">Sua Música</h3>
          <p className="text-xs text-gray-400">Faça o upload de um arquivo</p>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="audio/mp3,audio/mpeg,audio/wav,audio/ogg,audio/flac"
        onChange={onFileUpload}
        className="hidden"
        disabled={isProcessing}
      />

      <Button
        onClick={() => fileInputRef.current?.click()}
        disabled={isProcessing}
        className="w-full bg-purple-600 hover:bg-purple-700 border-0 rounded-lg text-white font-semibold py-3 transition-all duration-300 disabled:opacity-50"
      >
        <div className="flex items-center justify-center gap-2">
          <Upload className="w-4 h-4" suppressHydrationWarning />
          <span>
            {isProcessing ? "Processando..." : "Escolher Arquivo"}
          </span>
        </div>
      </Button>

      {audioFile && (
        <div className="mt-6 p-4 bg-gray-800/80 rounded-xl border border-gray-600/50">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-green-600 rounded-xl flex items-center justify-center flex-shrink-0">
              <Music className="w-6 h-6 text-white" suppressHydrationWarning />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                {truncateFileName(audioFile.name)}
              </p>
              <span className="text-xs text-green-400 font-medium">Pronto para análise</span>
            </div>
          </div>

          <Button
            onClick={onStartUploadedGame}
            disabled={isProcessing}
            className="w-full bg-green-600 hover:bg-green-700 border-0 rounded-lg text-white font-semibold py-3 transition-all duration-300 disabled:opacity-50"
          >
            <div className="flex items-center justify-center gap-2">
              {isProcessing ? (
                <Zap className="w-4 h-4 animate-spin" suppressHydrationWarning />
              ) : (
                <Play className="w-4 h-4" suppressHydrationWarning />
              )}
              <span>Analisar e Jogar</span>
            </div>
          </Button>
        </div>
      )}

      <div className="mt-4 text-center">
        <p className="text-xs text-gray-500">
          Suporte: MP3, WAV, OGG, FLAC
        </p>
      </div>
    </Card>
  );
}
