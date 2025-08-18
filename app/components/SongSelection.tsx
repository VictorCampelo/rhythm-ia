"use client";

import { Card } from "@/components/ui/card";
import { PRELOADED_SONGS } from "../constants/songs";
import type React from "react";
import { Play, Star, Lock, Crown, Heart, Search, Filter, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { preloadImages } from "@/hooks/useImageCache";
import { useState, useMemo, useEffect } from "react";

interface SongSelectionProps {
  onStartPreloaded: (name: string) => void;
  isMobile: boolean;
  isLoggedIn?: boolean;
}

const FREE_SONGS = 3;

// Array of unique genres from songs
const GENRES = Array.from(new Set(PRELOADED_SONGS.map(song => song.genre)));
const DIFFICULTIES = [1, 2, 3, 4, 5];

export default function SongSelection({
  onStartPreloaded,
  isMobile,
  isLoggedIn = false,
}: SongSelectionProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<number | null>(null);

  const availableSongs = useMemo(() => {
    let filtered = isLoggedIn ? PRELOADED_SONGS : PRELOADED_SONGS.slice(0, FREE_SONGS);

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(song =>
        song.title.toLowerCase().includes(query) ||
        song.artist.toLowerCase().includes(query)
      );
    }

    if (selectedGenre) {
      filtered = filtered.filter(song => song.genre === selectedGenre);
    }

    if (selectedDifficulty !== null) {
      filtered = filtered.filter(song => song.difficulty === selectedDifficulty);
    }

    return filtered;
  }, [isLoggedIn, searchQuery, selectedGenre, selectedDifficulty]);

  useEffect(() => {
    const imageUrls = PRELOADED_SONGS
      .map(song => song.imageUrl)
      .filter(Boolean) as string[];

    if (imageUrls.length > 0) {
      preloadImages(imageUrls).catch(console.error);
    }
  }, []);

  return (
    <div className="w-full space-y-6">
      {!isLoggedIn && (
        <Card className="p-6 bg-gradient-to-r from-blue-950 to-purple-950/80 border border-blue-800/80 rounded-xl">
          <div className="flex items-center gap-6">
            <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-blue-500/20">
              <Crown className="h-8 w-8 text-blue-300" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-1">Modo Visitante</h3>
              <p className="text-gray-400">
                Você pode jogar {FREE_SONGS} músicas gratuitas. Faça login para mais!
              </p>
            </div>
          </div>
        </Card>
      )}

      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
            <Input
              placeholder="Buscar por título ou artista..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-slate-900/50 border-gray-800 focus:border-purple-500/50 transition-colors"
            />
            {searchQuery && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-2 top-1/2 -translate-y-1/2 h-6 w-6 text-gray-500 hover:text-gray-400"
                onClick={() => setSearchQuery("")}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
          <div className="flex gap-2 flex-wrap sm:flex-nowrap">
            <div className="relative group">
              <Button
                variant="outline"
                className={`flex items-center gap-2 ${
                  selectedGenre ? 'border-purple-500/50 text-purple-300' : 'border-gray-800'
                }`}
                onClick={() => setSelectedGenre(null)}
              >
                <Filter className="h-4 w-4" />
                {selectedGenre || "Gênero"}
              </Button>
              <div className="absolute top-full left-0 mt-2 w-48 py-2 bg-slate-900 rounded-lg border border-gray-800 shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                {GENRES.map((genre) => (
                  <button
                    key={genre}
                    className={`w-full px-4 py-2 text-left hover:bg-purple-500/10 text-sm ${
                      selectedGenre === genre ? 'text-purple-300 bg-purple-500/20' : 'text-gray-300'
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedGenre(genre);
                    }}
                  >
                    {genre}
                  </button>
                ))}
              </div>
            </div>
            <div className="relative group">
              <Button
                variant="outline"
                className={`flex items-center gap-2 ${
                  selectedDifficulty !== null ? 'border-purple-500/50 text-purple-300' : 'border-gray-800'
                }`}
                onClick={() => setSelectedDifficulty(null)}
              >
                <Filter className="h-4 w-4" />
                {selectedDifficulty !== null ? `Dificuldade ${selectedDifficulty}` : "Dificuldade"}
              </Button>
              <div className="absolute top-full left-0 mt-2 w-48 py-2 bg-slate-900 rounded-lg border border-gray-800 shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                {DIFFICULTIES.map((difficulty) => (
                  <button
                    key={difficulty}
                    className={`w-full px-4 py-2 text-left hover:bg-purple-500/10 text-sm ${
                      selectedDifficulty === difficulty ? 'text-purple-300 bg-purple-500/20' : 'text-gray-300'
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedDifficulty(difficulty);
                    }}
                  >
                    <div className="flex items-center gap-1">
                      {[...Array(difficulty)].map((_, i) => (
                        <Star key={`filter-filled-${difficulty}-${i}`} className="h-3.5 w-3.5 text-yellow-400" fill="currentColor" />
                      ))}
                      {[...Array(5 - difficulty)].map((_, i) => (
                        <Star key={`filter-empty-${difficulty}-${i}`} className="h-3.5 w-3.5 text-yellow-400/30" fill="currentColor" />
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </div>
            {(selectedGenre || selectedDifficulty !== null) && (
              <Button
                variant="ghost"
                className="text-gray-400 hover:text-gray-300"
                onClick={() => {
                  setSelectedGenre(null);
                  setSelectedDifficulty(null);
                }}
              >
                Limpar Filtros
              </Button>
            )}
          </div>
        </div>

        {availableSongs.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400">Nenhuma música encontrada com os filtros selecionados.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {availableSongs.map((song, index) => (
              <Card
                key={song.name}
                onClick={() => {
                  if (index >= FREE_SONGS && !isLoggedIn) return;
                  onStartPreloaded(song.name);
                }}
                className={`group relative overflow-hidden transition-all duration-300 rounded-xl border ${
                  index >= FREE_SONGS && !isLoggedIn
                    ? "cursor-not-allowed bg-slate-900/30 border-gray-800"
                    : "cursor-pointer bg-slate-900/50 border-purple-500/10 hover:bg-slate-800/70 hover:border-purple-500/30 hover:shadow-lg hover:shadow-purple-500/10"
                }`}
              >
                {index >= FREE_SONGS && !isLoggedIn && (
                  <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/30 backdrop-blur-[2px] rounded-xl">
                    <div className="flex flex-col items-center gap-2">
                      <Lock className="h-6 w-6 text-yellow-400" />
                      <span className="text-sm text-yellow-400/80">Login Necessário</span>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-4 p-4">
                  <div
                    className={`flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600/50 to-pink-600/50 transition-transform duration-300 group-hover:scale-105 ${
                      index >= FREE_SONGS && !isLoggedIn ? "opacity-30" : ""
                    }`}
                  >
                    <Play className="h-8 w-8 text-white" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="text-lg font-bold text-white truncate group-hover:text-purple-300 transition-colors">
                      {song.title}
                    </h4>
                    <p className="text-sm text-gray-400 truncate">{song.artist}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <div className="flex items-center gap-1">
                        {[...Array(song.difficulty || 3)].map((_, i) => (
                          <Star key={`filled-${song.name}-${i}`} className="h-3.5 w-3.5 text-yellow-400" fill="currentColor" />
                        ))}
                        {[...Array(5 - (song.difficulty || 3))].map((_, i) => (
                          <Star key={`empty-${song.name}-${i}`} className="h-3.5 w-3.5 text-yellow-400/30" fill="currentColor" />
                        ))}
                      </div>
                      <Badge variant="secondary" className="bg-purple-950/50 text-purple-300 border-purple-500/30">
                        {song.genre}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="rounded-full text-gray-400 hover:text-purple-300 hover:bg-purple-950/50"
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                    >
                      <Heart className="h-5 w-5" />
                    </Button>
                    <div className={`flex h-12 w-12 items-center justify-center rounded-full transition-all duration-300 group-hover:scale-110 ${
                        index >= FREE_SONGS && !isLoggedIn
                          ? "bg-gray-700"
                          : "bg-gradient-to-r from-purple-600 to-pink-600 group-hover:from-purple-500 group-hover:to-pink-500"
                    }`}>
                      <Play className="h-5 w-5 text-white" />
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
