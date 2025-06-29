import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, Music, Play } from "lucide-react";
import type React from "react";

interface Props {
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onStartUploadedGame: () => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  audioFile: File | null;
  isMobile: boolean;
  isProcessing?: boolean;
}

export default function GameSidebar({
  onFileUpload,
  onStartUploadedGame,
  fileInputRef,
  audioFile,
  isMobile,
  isProcessing = false,
}: Props) {
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const truncateFileName = (name: string, maxLength: number = 25): string => {
    if (name.length <= maxLength) return name;
    const extension = name.split(".").pop();
    const nameWithoutExt = name.substring(0, name.lastIndexOf("."));
    const truncated = nameWithoutExt.substring(
      0,
      maxLength - extension!.length - 4
    );
    return `${truncated}...${extension}`;
  };

  return (
    <div className="space-y-6">
      <Card className="p-4 sm:p-6 bg-gradient-to-br from-black/90 to-purple-950/90 backdrop-blur-xl border border-purple-600/40 rounded-2xl shadow-lg shadow-purple-500/30">
        <div className="flex items-center gap-2 mb-4">
          <Music className="w-5 h-5 text-purple-400" />
          <h3 className="font-bold text-lg text-purple-100">Sua Música</h3>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="audio/mp3,audio/mpeg,audio/wav,audio/ogg"
          onChange={onFileUpload}
          className="hidden"
          disabled={isProcessing}
        />

        <Button
          onClick={() => fileInputRef.current?.click()}
          variant="ghost"
          disabled={isProcessing}
          className="w-full border border-purple-600/50 hover:bg-purple-900/80 hover:border-purple-500/70 text-purple-100 rounded-lg text-sm sm:text-base py-3 sm:py-2 transition-all duration-200"
        >
          <Upload className="w-4 h-4 mr-2" />
          {isProcessing ? "Processando..." : "Fazer Upload"}
        </Button>

        {audioFile && (
          <div className="mt-4 p-3 bg-black/60 rounded-lg border border-purple-600/30">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-purple-700/60 rounded-lg flex items-center justify-center flex-shrink-0">
                <Music className="w-4 h-4 text-purple-300" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-purple-100 truncate">
                  {truncateFileName(audioFile.name)}
                </p>
                <p className="text-xs text-purple-400 mt-1">
                  {formatFileSize(audioFile.size)}
                </p>
              </div>
            </div>

            <Button
              onClick={onStartUploadedGame}
              disabled={isProcessing}
              size={isMobile ? "default" : "sm"}
              className="w-full mt-3 bg-gradient-to-r from-pink-700 to-purple-700 hover:from-pink-800 hover:to-purple-800 shadow-md shadow-pink-600/50 rounded-lg transition-all duration-200 disabled:opacity-50"
            >
              <Play className="w-4 h-4 mr-2" />
              {isProcessing ? "Analisando..." : "Analisar e Jogar"}
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
