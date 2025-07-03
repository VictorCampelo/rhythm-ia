"use client";

import { Card } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Crown, Star, Play, Music, Clock, User, Search, Filter, Zap, Trophy, Gamepad2, Grid3X3, List, Heart, ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useEffect, useMemo } from "react";
import { PRELOADED_SONGS } from "@/app/constants/songs";

interface LibraryTabProps {
  onStartPreloaded: (name: string) => void;
  isLoggedIn: boolean;
}

const getDifficultyText = (difficulty: number) => {
  if (difficulty <= 1) return "Easy";
  if (difficulty <= 2) return "Normal";
  if (difficulty <= 3) return "Hard";
  if (difficulty <= 4) return "Expert";
  return "Master";
};

const getDifficultyColor = (difficulty: number) => {
  if (difficulty <= 1) return "text-green-400 bg-green-500/20 border-green-500/50";
  if (difficulty <= 2) return "text-blue-400 bg-blue-500/20 border-blue-500/50";
  if (difficulty <= 3) return "text-orange-400 bg-orange-500/20 border-orange-500/50";
  if (difficulty <= 4) return "text-red-400 bg-red-500/20 border-red-500/50";
  return "text-purple-400 bg-purple-500/20 border-purple-500/50";
};

export function LibraryTab({ onStartPreloaded, isLoggedIn }: LibraryTabProps) {
  const router = useRouter();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");

  const genres = useMemo(() => {
    const allGenres = [...new Set(PRELOADED_SONGS.map(song => song.genre))];
    return ["all", ...allGenres];
  }, []);

  const filteredSongs = useMemo(() => {
    return PRELOADED_SONGS.filter(song => {
      const matchesSearch = song.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           song.artist.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesGenre = selectedGenre === "all" || song.genre === selectedGenre;
      const matchesDifficulty = selectedDifficulty === "all" ||
                               getDifficultyText(song.difficulty).toLowerCase() === selectedDifficulty;
      return matchesSearch && matchesGenre && matchesDifficulty;
    });
  }, [searchTerm, selectedGenre, selectedDifficulty]);

  const selectedSong = filteredSongs[selectedIndex] || PRELOADED_SONGS[0];

  const nextSong = () => {
    setSelectedIndex((prev) => (prev + 1) % filteredSongs.length);
  };

  const prevSong = () => {
    setSelectedIndex((prev) => (prev - 1 + filteredSongs.length) % filteredSongs.length);
  };

  useEffect(() => {
    setSelectedIndex(0);
  }, [searchTerm, selectedGenre, selectedDifficulty]);

  return (
    <div className="space-y-6">
      <div className="text-center space-y-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-indigo-300 via-purple-300 to-indigo-300 bg-clip-text text-transparent mb-2">
            Biblioteca Musical
          </h1>
          <p className="text-slate-300">Descubra sua próxima música favorita</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 max-w-4xl mx-auto">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Buscar músicas, artistas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-900/50 border border-gray-800 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500/50 transition-colors"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
              className="px-3 py-2 bg-slate-900/50 border border-gray-800 rounded-lg text-white focus:outline-none focus:border-indigo-500/50 transition-colors"
            >
              {genres.map(genre => (
                <option key={genre} value={genre} className="bg-slate-800">
                  {genre === "all" ? "Todos os Gêneros" : genre}
                </option>
              ))}
            </select>
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="px-3 py-2 bg-slate-900/50 border border-gray-800 rounded-lg text-white focus:outline-none focus:border-indigo-500/50 transition-colors"
            >
              <option value="all" className="bg-slate-800">Todos os Níveis</option>
              <option value="easy" className="bg-slate-800">Fácil</option>
              <option value="normal" className="bg-slate-800">Normal</option>
              <option value="hard" className="bg-slate-800">Difícil</option>
              <option value="expert" className="bg-slate-800">Expert</option>
              <option value="master" className="bg-slate-800">Master</option>
            </select>
          </div>
        </div>

        <div className="text-center text-slate-400 text-sm">
          {filteredSongs.length} música{filteredSongs.length !== 1 ? 's' : ''} encontrada{filteredSongs.length !== 1 ? 's' : ''}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 flex flex-col items-center justify-center space-y-6">
          <div className="relative flex items-center justify-center w-full max-w-sm">
            <button
              onClick={prevSong}
              className="absolute left-0 z-20 p-2 bg-indigo-600/80 hover:bg-indigo-500/90 rounded-full border border-indigo-400/30 text-white backdrop-blur-md transition-all duration-300 hover:scale-110"
              disabled={filteredSongs.length <= 1}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="relative w-48 h-48 sm:w-56 sm:h-56">
              <div className="absolute inset-0 rounded-full overflow-hidden border-4 border-indigo-400/30 shadow-2xl shadow-indigo-500/20">
                <div
                  className="w-full h-full bg-gradient-to-br from-indigo-800 to-purple-900 animate-spin"
                  style={{ animationDuration: '8s' }}
                >
                  <div className="relative w-full h-full">
                    <img
                      src={selectedSong.artwork}
                      alt={selectedSong.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-indigo-900/20 to-purple-900/60" />
                    <div className="absolute top-1/2 left-1/2 w-6 h-6 bg-black rounded-full transform -translate-x-1/2 -translate-y-1/2 border-2 border-indigo-300/50" />
                  </div>
                </div>
              </div>
              <div className="absolute -inset-4 bg-gradient-to-r from-indigo-600/10 via-purple-600/10 to-indigo-600/10 rounded-full blur-2xl" />
            </div>

            <button
              onClick={nextSong}
              className="absolute right-0 z-20 p-2 bg-indigo-600/80 hover:bg-indigo-500/90 rounded-full border border-indigo-400/30 text-white backdrop-blur-md transition-all duration-300 hover:scale-110"
              disabled={filteredSongs.length <= 1}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="text-center space-y-3 max-w-sm">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-white mb-1">{selectedSong.title}</h2>
              <p className="text-lg text-slate-300 flex items-center justify-center gap-2">
                <User className="w-4 h-4" />
                {selectedSong.artist}
              </p>
            </div>

            <div className="flex items-center justify-center gap-4">
              <div className={`px-3 py-1 rounded-full text-xs font-bold border ${getDifficultyColor(selectedSong.difficulty)}`}>
                {getDifficultyText(selectedSong.difficulty)}
              </div>
              <div className="px-3 py-1 bg-indigo-500/20 rounded-full text-xs font-bold text-indigo-300 border border-indigo-500/30">
                {selectedSong.genre}
              </div>
            </div>

            <Button
              onClick={() => onStartPreloaded(selectedSong.name)}
              disabled={!isLoggedIn}
              size="lg"
              className={`w-20 h-20 rounded-full text-lg font-bold transition-all duration-300 ${
                isLoggedIn
                  ? 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white hover:scale-110 shadow-2xl shadow-indigo-500/25'
                  : 'bg-slate-600 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Play className="w-8 h-8 fill-current" />
            </Button>

            {!isLoggedIn && (
              <p className="text-slate-400 text-xs">Login necessário para jogar</p>
            )}
          </div>
        </div>

        <div className="lg:col-span-2 flex flex-col">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-96 overflow-y-auto pr-2">
            {filteredSongs.map((song, index) => (
              <Card
                key={song.name}
                onClick={() => setSelectedIndex(index)}
                className={`cursor-pointer p-4 transition-all duration-300 hover:shadow-lg group ${
                  index === selectedIndex
                    ? 'bg-gradient-to-br from-indigo-950/50 via-purple-950/30 to-indigo-950/50 border-indigo-500/50 shadow-lg shadow-indigo-500/20'
                    : 'bg-slate-900/40 border-gray-800 hover:bg-slate-800/60 hover:border-gray-700 hover:shadow-indigo-500/10'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 border border-gray-700">
                    <img
                      src={song.artwork}
                      alt={song.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-white truncate text-sm group-hover:text-indigo-300 transition-colors">
                      {song.title}
                    </h3>
                    <p className="text-xs text-slate-400 truncate">{song.artist}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs px-2 py-0.5 rounded ${getDifficultyColor(song.difficulty)}`}>
                        {getDifficultyText(song.difficulty)}
                      </span>
                      <span className="text-xs text-slate-500">{song.genre}</span>
                    </div>
                  </div>
                  {index === selectedIndex && (
                    <div className="flex-shrink-0">
                      <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse" />
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>

          {!isLoggedIn && (
            <Card className="bg-gradient-to-br from-indigo-950/50 to-purple-950/50 border-indigo-500/30 p-4 text-center rounded-lg mt-4">
              <div className="mx-auto mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500/20">
                <Crown className="h-4 w-4 text-indigo-400" />
              </div>
              <h3 className="mb-2 text-sm font-bold text-indigo-300">
                Desbloqueie a Biblioteca Completa
              </h3>
              <p className="mb-3 text-xs text-slate-400">
                Faça login para acessar todas as músicas!
              </p>
              <Button
                onClick={() => router.push('/auth/signin')}
                size="sm"
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 font-bold text-white rounded-lg transition-all duration-300"
              >
                Fazer Login
              </Button>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
