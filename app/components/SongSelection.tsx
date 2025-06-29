"use client";

import { Card } from "@/components/ui/card";
import { PRELOADED_SONGS } from "../constants/songs";
import GameSidebar from "./game-sidebar";
import type React from "react";
import { Play, Star } from "lucide-react";

interface SongSelectionProps {
  onStartPreloaded: (name: string) => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onStartUploadedGame: () => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  audioFile: File | null;
  isMobile: boolean;
}

export default function SongSelection({
  onStartPreloaded,
  onFileUpload,
  onStartUploadedGame,
  fileInputRef,
  audioFile,
  isMobile,
}: SongSelectionProps) {
  return (
    <div className="w-full max-w-7xl mx-auto animate-fade-in-up">
      <div className="text-center mb-10">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
          Escolha sua Música
        </h1>
        <p className="text-lg text-gray-400">
          Selecione uma faixa pré-carregada ou faça o upload da sua.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PRELOADED_SONGS.map((song) => (
              <Card
                key={song.name}
                onClick={() => onStartPreloaded(song.name)}
                className="p-4 bg-white/5 border-white/10 hover:border-purple-500/50 cursor-pointer transition-all duration-300 transform hover:-translate-y-1 hover:shadow-2xl hover:shadow-purple-500/20 group"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-white group-hover:text-purple-300 transition-colors">
                      {song.title}
                    </h3>
                    <p className="text-gray-400">{song.artist}</p>
                    <div className="flex items-center gap-1 mt-2">
                      {[...Array(song.difficulty || 3)].map((_, i) => (
                        <Star
                          key={i}
                          className="w-4 h-4 text-yellow-500"
                          fill="currentColor"
                        />
                      ))}
                      {[...Array(5 - (song.difficulty || 3))].map((_, i) => (
                         <Star
                          key={i+5}
                          className="w-4 h-4 text-yellow-500/30"
                          fill="currentColor"
                        />
                      ))}
                    </div>
                  </div>
                  <div className="p-3 rounded-full bg-purple-600/80 group-hover:bg-purple-500 transition-colors transform group-hover:scale-110">
                    <Play className="w-5 h-5 text-white" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-24">
             <GameSidebar
              onFileUpload={onFileUpload}
              onStartUploadedGame={onStartUploadedGame}
              fileInputRef={fileInputRef}
              audioFile={audioFile}
              isMobile={isMobile}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
