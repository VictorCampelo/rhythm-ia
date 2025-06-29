import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, Music, Play, FileAudio, Sparkles, Zap } from "lucide-react";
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

  return (
    <div className="space-y-4 sm:space-y-6">
      <Card className="relative p-4 sm:p-6 bg-gradient-to-br from-gray-900/95 to-gray-800/95 backdrop-blur-xl border border-gray-700/50 rounded-2xl shadow-2xl overflow-hidden">
        {/* Background glow effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-600/10 via-pink-600/5 to-orange-600/10 animate-pulse"></div>
        
        {/* Header */}
        <div className="relative z-10 flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center animate-pulse">
              <FileAudio className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-white text-lg">Upload</h3>
              <p className="text-xs text-gray-400">Sua Música</p>
            </div>
          </div>
          <Sparkles className="w-5 h-5 text-yellow-400" />
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="audio/mp3,audio/mpeg,audio/wav,audio/ogg,audio/flac"
          onChange={onFileUpload}
          className="hidden"
          disabled={isProcessing}
        />

        {/* Upload Button */}
        <Button
          onClick={() => fileInputRef.current?.click()}
          disabled={isProcessing}
          className="relative w-full group bg-gradient-to-r from-purple-600 via-pink-600 to-purple-700 hover:from-purple-700 hover:via-pink-700 hover:to-purple-800 border-0 rounded-xl text-white font-semibold py-3 sm:py-4 transition-all duration-300 hover:scale-105 transform-gpu shadow-lg hover:shadow-2xl hover:shadow-purple-500/25 disabled:opacity-50 disabled:hover:scale-100"
        >
          <span className="absolute inset-0 bg-gradient-to-r from-pink-600 via-purple-600 to-orange-500 opacity-0 transition-opacity duration-300 group-hover:opacity-100 rounded-xl"></span>
          <div className="relative z-10 flex items-center justify-center gap-2">
            <Upload className={`w-4 h-4 ${isProcessing ? 'animate-bounce' : 'group-hover:scale-110'} transition-transform duration-300`} />
            <span className="text-sm sm:text-base">
              {isProcessing ? "Processando..." : "Fazer Upload"}
            </span>
          </div>
        </Button>

        {/* File Info */}
        {audioFile && (
          <div className="relative z-10 mt-6 p-4 bg-gradient-to-r from-gray-800/80 to-gray-700/80 rounded-xl border border-gray-600/50 backdrop-blur-sm">
            <div className="flex items-start gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center flex-shrink-0 animate-pulse">
                <Music className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate mb-1">
                  {truncateFileName(audioFile.name)}
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400">
                    {formatFileSize(audioFile.size)}
                  </span>
                  <div className="w-1 h-1 bg-gray-500 rounded-full"></div>
                  <span className="text-xs text-green-400 font-medium">Pronto</span>
                </div>
              </div>
            </div>

            {/* Analyze Button */}
            <Button
              onClick={onStartUploadedGame}
              disabled={isProcessing}
              className="w-full group bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 border-0 rounded-xl text-white font-semibold py-3 transition-all duration-300 hover:scale-105 transform-gpu shadow-lg hover:shadow-2xl hover:shadow-green-500/25 disabled:opacity-50 disabled:hover:scale-100"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-emerald-600 to-green-600 opacity-0 transition-opacity duration-300 group-hover:opacity-100 rounded-xl"></span>
              <div className="relative z-10 flex items-center justify-center gap-2">
                {isProcessing ? (
                  <>
                    <Zap className="w-4 h-4 animate-spin" />
                    <span className="text-sm sm:text-base">Analisando...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
                    <span className="text-sm sm:text-base">Analisar e Jogar</span>
                  </>
                )}
              </div>
            </Button>
          </div>
        )}
        
        {/* Supported formats */}
        <div className="relative z-10 mt-4 text-center">
          <p className="text-xs text-gray-500">
            Suporte: MP3, WAV, OGG, FLAC
          </p>
        </div>
        
        {/* Bottom glow */}
        <div className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-purple-500/50 to-transparent"></div>
      </Card>
    </div>
  );
}
