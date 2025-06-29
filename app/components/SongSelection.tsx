"use client";

import { Card } from "@/components/ui/card";
import { PRELOADED_SONGS } from "../constants/songs";
import GameSidebar from "./game-sidebar";
import type React from "react";
import { Play, Star, Music, Zap, Headphones, Clock } from "lucide-react";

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
    <div className="w-full max-w-7xl mx-auto animate-fade-in-up px-4 sm:px-6">
      {/* Enhanced Header */}
      <div className="text-center mb-12">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center animate-pulse">
            <Music className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black bg-gradient-to-r from-white via-purple-200 to-pink-300 bg-clip-text text-transparent">
            Escolha sua Música
          </h1>
          <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-orange-500 rounded-2xl flex items-center justify-center animate-pulse animation-delay-500">
            <Headphones className="w-6 h-6 text-white" />
          </div>
        </div>
        <p className="text-lg sm:text-xl text-gray-300 max-w-2xl mx-auto leading-relaxed">
          Selecione uma faixa pré-carregada ou faça o upload da sua música favorita.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        {/* Songs Grid */}
        <div className="xl:col-span-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {PRELOADED_SONGS.map((song, index) => (
              <Card
                key={song.name}
                onClick={() => onStartPreloaded(song.name)}
                className="group relative p-6 bg-gradient-to-br from-gray-900/90 to-gray-800/90 border border-gray-700/50 hover:border-purple-500/50 cursor-pointer transition-all duration-500 transform hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/25 backdrop-blur-sm rounded-2xl overflow-hidden"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Background glow effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-purple-600/10 via-pink-600/5 to-orange-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                {/* Content */}
                <div className="relative z-10">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg sm:text-xl font-bold text-white group-hover:text-purple-300 transition-colors duration-300 mb-1">
                        {song.title}
                      </h3>
                      <p className="text-gray-400 text-sm group-hover:text-gray-300 transition-colors">{song.artist}</p>
                      <div className="flex items-center gap-1 mt-3">
                        {[...Array(song.difficulty || 3)].map((_, i) => (
                          <Star
                            key={i}
                            className="w-3 h-3 text-yellow-400"
                            fill="currentColor"
                          />
                        ))}
                        {[...Array(5 - (song.difficulty || 3))].map((_, i) => (
                          <Star
                            key={i+5}
                            className="w-3 h-3 text-yellow-400/30"
                            fill="currentColor"
                          />
                        ))}
                        <span className="text-xs text-gray-500 ml-2">Dificuldade</span>
                      </div>
                    </div>
                    
                    {/* Play button */}
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center group-hover:scale-110 group-hover:rotate-12 transition-all duration-300 shadow-lg">
                        <Play className="w-4 h-4 text-white ml-0.5" />
                      </div>
                    </div>
                  </div>
                  
                  {/* Bottom section with duration/info */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-700/50 group-hover:border-purple-500/30 transition-colors">
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <Clock className="w-3 h-3" />
                      <span>3:45</span> {/* You can add duration to PRELOADED_SONGS if needed */}
                    </div>
                    <div className="flex items-center gap-1">
                      <Zap className="w-3 h-3 text-orange-400" />
                      <span className="text-xs text-gray-500">Energia</span>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Sidebar */}
        <div className="xl:col-span-1">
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
