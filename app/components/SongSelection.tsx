"use client";

import { Card } from "@/components/ui/card";
import { PRELOADED_SONGS } from "../constants/songs";
import GameSidebar from "./game-sidebar";
import type React from "react";
import { Play, Star, Music, Zap, Headphones, Clock, BarChart3, Lock, Crown, Flame } from "lucide-react";
import Link from "next/link";

interface SongSelectionProps {
  onStartPreloaded: (name: string) => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onStartUploadedGame: () => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  audioFile: File | null;
  isMobile: boolean;
  isLoggedIn?: boolean;
}

const FREE_SONGS = 3;

export default function SongSelection({
  onStartPreloaded,
  onFileUpload,
  onStartUploadedGame,
  fileInputRef,
  audioFile,
  isMobile,
  isLoggedIn = false,
}: SongSelectionProps) {
  const availableSongs = isLoggedIn ? PRELOADED_SONGS : PRELOADED_SONGS.slice(0, FREE_SONGS);

  return (
    <div className="w-full max-w-7xl mx-auto animate-fade-in-up px-4 sm:px-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {!isLoggedIn && (
            <Card className="mb-6 p-4 bg-gradient-to-r from-blue-900/20 to-purple-900/20 border-blue-500/50">
              <div className="flex items-center gap-3">
                <Crown className="w-6 h-6 text-blue-400" suppressHydrationWarning />
                <div className="flex-1">
                  <h3 className="font-bold text-blue-300">Modo Visitante</h3>
                  <p className="text-sm text-gray-400">
                    Você pode jogar {FREE_SONGS} músicas gratuitas. Faça login para acessar toda a biblioteca!
                  </p>
                </div>
              </div>
            </Card>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            {availableSongs.map((song, index) => (
              <Card
                key={song.name}
                onClick={() => onStartPreloaded(song.name)}
                className={`group relative p-6 border cursor-pointer transition-all duration-500 transform hover:scale-105 hover:shadow-2xl backdrop-blur-sm rounded-2xl overflow-hidden ${
                  index < FREE_SONGS
                    ? 'bg-gradient-to-br from-gray-900/90 to-gray-800/90 border-gray-700/50 hover:border-purple-500/50 hover:shadow-purple-500/25'
                    : 'bg-gradient-to-br from-purple-900/90 to-pink-900/90 border-purple-700/50 hover:border-pink-500/50 hover:shadow-pink-500/25'
                }`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {index >= FREE_SONGS && !isLoggedIn && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-20 rounded-2xl">
                    <div className="text-center">
                      <Lock className="w-8 h-8 text-yellow-400 mx-auto mb-2" suppressHydrationWarning />
                      <p className="text-yellow-300 font-bold">Login Necessário</p>
                    </div>
                  </div>
                )}

                <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${
                  index < FREE_SONGS
                    ? 'bg-gradient-to-br from-purple-600/10 via-pink-600/5 to-orange-600/10'
                    : 'bg-gradient-to-br from-pink-600/10 via-purple-600/5 to-blue-600/10'
                }`}></div>

                <div className="relative z-10">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className={`text-lg sm:text-xl font-bold transition-colors duration-300 ${
                          index < FREE_SONGS ? 'text-white group-hover:text-purple-300' : 'text-white group-hover:text-pink-300'
                        }`}>
                          {song.title}
                        </h3>
                        {index < FREE_SONGS && (
                          <span className="text-xs bg-green-500 text-white px-2 py-1 rounded-full">GRÁTIS</span>
                        )}
                      </div>
                      <p className="text-gray-400 text-sm group-hover:text-gray-300 transition-colors">
                        {song.artist}
                      </p>
                      <div className="flex items-center gap-1 mt-3">
                        {[...Array(song.difficulty || 3)].map((_, i) => (
                          <Star
                            key={i}
                            className="w-3 h-3 text-yellow-400"
                            fill="currentColor"
                            suppressHydrationWarning
                          />
                        ))}
                        {[...Array(5 - (song.difficulty || 3))].map((_, i) => (
                          <Star
                            key={i + 5}
                            className="w-3 h-3 text-yellow-400/30"
                            fill="currentColor"
                            suppressHydrationWarning
                          />
                        ))}
                        <span className="text-xs text-gray-500 ml-2">
                          Dificuldade
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center group-hover:scale-110 group-hover:rotate-12 transition-all duration-300 shadow-lg ${
                        index < FREE_SONGS
                          ? 'bg-gradient-to-r from-purple-500 to-pink-500'
                          : 'bg-gradient-to-r from-pink-500 to-purple-500'
                      }`}>
                        <Play
                          className="w-4 h-4 text-white ml-0.5"
                          suppressHydrationWarning
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-700/50 group-hover:border-purple-500/30 transition-colors">
                    <Link href={`/songs/${encodeURIComponent(song.name)}/results`} className="flex items-center gap-2 text-xs text-gray-500 hover:text-white transition-colors"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <BarChart3 className="w-3 h-3" suppressHydrationWarning />
                      <span>Ranking</span>
                    </Link>
                    <div className="flex items-center gap-1">
                      <Flame
                        className="w-3 h-3 text-orange-400"
                        suppressHydrationWarning
                      />
                      <span className="text-xs text-gray-500">Energia</span>
                    </div>
                  </div>
                </div>
              </Card>
            ))}

            {!isLoggedIn && (
              <Card className="p-6 bg-gradient-to-br from-yellow-900/90 to-orange-900/90 border-yellow-700/50 hover:border-orange-500/50 cursor-pointer transition-all duration-500 transform hover:scale-105 hover:shadow-2xl hover:shadow-orange-500/25 backdrop-blur-sm rounded-2xl overflow-hidden">
                <div className="text-center">
                  <Lock className="w-12 h-12 text-yellow-400 mx-auto mb-4" suppressHydrationWarning />
                  <h3 className="text-lg font-bold text-yellow-300 mb-2">Desbloqueie Mais Músicas</h3>
                  <p className="text-gray-400 text-sm mb-4">
                    Faça login para acessar toda a biblioteca e fazer upload de suas próprias músicas!
                  </p>
                  <div className="bg-yellow-500/20 p-3 rounded-lg">
                    <p className="text-yellow-300 text-sm font-semibold">Benefícios do Login:</p>
                    <ul className="text-xs text-gray-400 mt-2 space-y-1">
                      <li>• Acesso a todas as músicas</li>
                      <li>• Upload de músicas personalizadas</li>
                      <li>• Histórico de jogos</li>
                      <li>• Participação em rankings</li>
                    </ul>
                  </div>
                </div>
              </Card>
            )}
          </div>
        </div>

        <div className="lg:col-span-1">
          <GameSidebar
            onFileUpload={onFileUpload}
            onStartUploadedGame={onStartUploadedGame}
            fileInputRef={fileInputRef}
            audioFile={audioFile}
            isMobile={isMobile}
            isLoggedIn={isLoggedIn}
          />
        </div>
      </div>
    </div>
  );
}
