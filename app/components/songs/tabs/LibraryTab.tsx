"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Crown,
  Star,
  Play,
  Music,
  Clock,
  User,
  Search,
  Filter,
  Zap,
  Trophy,
  Gamepad2,
  Grid3X3,
  List,
  Heart,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useEffect, useMemo } from "react";
import { PRELOADED_SONGS } from "@/constants/songs";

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
  if (difficulty <= 1)
    return "text-green-400 bg-green-500/20 border-green-500/50";
  if (difficulty <= 2) return "text-blue-400 bg-blue-500/20 border-blue-500/50";
  if (difficulty <= 3)
    return "text-orange-400 bg-orange-500/20 border-orange-500/50";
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
    const allGenres = [...new Set(PRELOADED_SONGS.map((song) => song.genre))];
    return ["all", ...allGenres];
  }, []);

  const filteredSongs = useMemo(() => {
    return PRELOADED_SONGS.filter((song) => {
      const matchesSearch =
        song.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        song.artist.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesGenre =
        selectedGenre === "all" || song.genre === selectedGenre;
      const difficultyText = getDifficultyText(song.difficulty).toLowerCase();
      const matchesDifficulty =
        selectedDifficulty === "all" || difficultyText === selectedDifficulty;
      return matchesSearch && matchesGenre && matchesDifficulty;
    });
  }, [searchTerm, selectedGenre, selectedDifficulty]);

  const selectedSong = filteredSongs[selectedIndex] || PRELOADED_SONGS[0];

  const nextSong = () => {
    setSelectedIndex((prev) => (prev + 1) % filteredSongs.length);
  };

  const prevSong = () => {
    setSelectedIndex(
      (prev) => (prev - 1 + filteredSongs.length) % filteredSongs.length
    );
  };

  useEffect(() => {
    setSelectedIndex(0);
  }, [searchTerm, selectedGenre, selectedDifficulty]);

  return (
    <div className="space-y-4">
      <div className="text-center space-y-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-indigo-300 via-purple-300 to-indigo-300 bg-clip-text text-transparent mb-1">
            Biblioteca Musical
          </h1>
          <p className="text-slate-300 text-sm">
            Descubra sua próxima música favorita
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 max-w-3xl mx-auto">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Buscar músicas, artistas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-900/50 border border-gray-800 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500/50 transition-colors text-sm"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
              className="px-3 py-2 bg-slate-900/50 border border-gray-800 rounded-lg text-white focus:outline-none focus:border-indigo-500/50 transition-colors text-sm"
            >
              {genres.map((genre) => (
                <option key={genre} value={genre} className="bg-slate-800">
                  {genre === "all" ? "Todos os Gêneros" : genre}
                </option>
              ))}
            </select>
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="px-3 py-2 bg-slate-900/50 border border-gray-800 rounded-lg text-white focus:outline-none focus:border-indigo-500/50 transition-colors text-sm"
            >
              <option value="all" className="bg-slate-800">
                Todos os Níveis
              </option>
              <option value="easy" className="bg-slate-800">
                Fácil
              </option>
              <option value="normal" className="bg-slate-800">
                Normal
              </option>
              <option value="hard" className="bg-slate-800">
                Difícil
              </option>
              <option value="expert" className="bg-slate-800">
                Expert
              </option>
              <option value="master" className="bg-slate-800">
                Master
              </option>
            </select>
          </div>
        </div>

        <div className="text-center text-slate-400 text-xs">
          {filteredSongs.length} música{filteredSongs.length !== 1 ? "s" : ""}{" "}
          encontrada{filteredSongs.length !== 1 ? "s" : ""}
        </div>
      </div>

      <div
        className="grid grid-cols-1 lg:grid-cols-3 gap-4 relative overflow-hidden rounded-xl"
        style={{
          backgroundImage: `url(${selectedSong.artwork})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/95 via-slate-900/85 to-slate-900/95 backdrop-blur-sm" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-slate-900/60" />

        <div className="lg:col-span-1 flex flex-col items-center justify-center space-y-6 p-4 relative z-10">
          <div className="relative flex items-center justify-center w-full max-w-sm">
            <button
              onClick={prevSong}
              className="absolute left-2 z-20 p-2 bg-gradient-to-r from-indigo-600/90 to-purple-600/90 hover:from-indigo-500 hover:to-purple-500 rounded-full border border-indigo-400/40 text-white backdrop-blur-md transition-all duration-300 hover:scale-110 shadow-lg shadow-indigo-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              disabled={filteredSongs.length <= 1}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="relative w-40 h-40 sm:w-48 sm:h-48 md:w-56 md:h-56">
              <div className="absolute inset-0 rounded-full overflow-hidden border-4 border-gradient-to-r from-indigo-400/50 via-purple-400/50 to-indigo-400/50 shadow-2xl shadow-indigo-500/30">
                <div
                  className="w-full h-full bg-gradient-to-br from-indigo-800 via-purple-800 to-indigo-900 animate-spin"
                  style={{ animationDuration: "12s" }}
                >
                  <div className="relative w-full h-full">
                    <img
                      src={selectedSong.artwork}
                      alt={selectedSong.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-br from-transparent via-indigo-900/30 to-purple-900/60" />
                  </div>
                </div>
              </div>
              <div className="absolute -inset-4 bg-gradient-to-r from-indigo-600/20 via-purple-600/20 to-indigo-600/20 rounded-full blur-2xl animate-pulse" />
              <div className="absolute top-1/2 left-1/2 w-12 h-12 bg-black/80 rounded-full transform -translate-x-1/2 -translate-y-1/2 border-2 border-indigo-300/60 shadow-lg flex items-center justify-center z-10">
                <Button
                  onClick={() => onStartPreloaded(selectedSong.name)}
                  disabled={!isLoggedIn}
                  className={`w-8 h-8 rounded-full p-0 transition-all duration-300 relative overflow-hidden group ${
                    isLoggedIn
                      ? "bg-gradient-to-r from-indigo-500 via-purple-600 to-indigo-500 hover:from-indigo-400 hover:via-purple-500 hover:to-indigo-400 text-white hover:scale-110 shadow-lg shadow-indigo-500/40 hover:shadow-purple-500/40 border-2 border-indigo-400/60"
                      : "bg-slate-700/80 text-slate-400 cursor-not-allowed border-2 border-slate-600/50"
                  }`}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <Play className="w-4 h-4 fill-current relative z-10 drop-shadow-sm" />
                </Button>
              </div>
            </div>

            <button
              onClick={nextSong}
              className="absolute right-2 z-20 p-2 bg-gradient-to-r from-indigo-600/90 to-purple-600/90 hover:from-indigo-500 hover:to-purple-500 rounded-full border border-indigo-400/40 text-white backdrop-blur-md transition-all duration-300 hover:scale-110 shadow-lg shadow-indigo-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              disabled={filteredSongs.length <= 1}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="text-center space-y-4 max-w-sm w-full px-4">
            <div className="space-y-2">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-white leading-tight">
                  {selectedSong.title}
                </h2>
              <p className="text-sm sm:text-base text-slate-300 flex items-center justify-center gap-2">
                <User className="w-4 h-4 text-indigo-400" />
                {selectedSong.artist}
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 flex-wrap">
              <div
                className={`px-3 py-1.5 rounded-full text-sm font-bold border backdrop-blur-sm ${getDifficultyColor(
                  selectedSong.difficulty
                )}`}
              >
                {getDifficultyText(selectedSong.difficulty)}
              </div>
              <div className="px-3 py-1.5 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-full text-sm font-bold text-indigo-300 border border-indigo-500/40 backdrop-blur-sm">
                {selectedSong.genre}
              </div>
            </div>

            {!isLoggedIn && (
              <div className="bg-red-950/20 border border-red-500/30 rounded-lg p-3 backdrop-blur-sm">
                <p className="text-red-300 text-sm font-medium text-center">
                  Login necessário para jogar
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-2 flex flex-col h-96 relative z-10">
          <div className="flex-1 overflow-hidden bg-slate-900/40 backdrop-blur-md rounded-lg border border-slate-700/50">
            <div className="flex flex-col gap-2 h-full overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-slate-800 p-2">
              {filteredSongs.map((song, index) => (
                <Card
                  key={`${song.artist}-${song.title}`}
                  onClick={() => setSelectedIndex(index)}
                  className={`cursor-pointer p-3 transition-all duration-300 hover:shadow-lg group flex-shrink-0 ${
                    index === selectedIndex
                      ? "bg-gradient-to-br from-indigo-950/50 via-purple-950/30 to-indigo-950/50 border-indigo-500/50 shadow-lg shadow-indigo-500/20"
                      : "bg-slate-900/40 border-gray-800 hover:bg-slate-800/60 hover:border-gray-700 hover:shadow-indigo-500/10"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 border border-gray-700">
                      <img
                        src={song.artwork}
                        alt={song.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                      />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <h3 className="font-medium text-white truncate text-sm group-hover:text-indigo-300 transition-colors">
                        {song.title}
                      </h3>
                      <p className="text-xs text-slate-400 truncate flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {song.artist}
                      </p>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-medium ${getDifficultyColor(
                            song.difficulty
                          )}`}
                        >
                          {getDifficultyText(song.difficulty)}
                        </span>
                        <span className="text-xs px-2 py-0.5 bg-indigo-500/20 text-indigo-300 rounded-full border border-indigo-500/30">
                          {song.genre}
                        </span>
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
          </div>

          {!isLoggedIn && (
            <Card className="bg-gradient-to-br from-indigo-950/50 to-purple-950/50 border-indigo-500/30 p-3 text-center rounded-lg mt-3 flex-shrink-0 backdrop-blur-md">
              <div className="mx-auto mb-2 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500/20">
                <Crown className="h-3 w-3 text-indigo-400" />
              </div>
              <h3 className="mb-1 text-sm font-bold text-indigo-300">
                Desbloqueie a Biblioteca Completa
              </h3>
              <p className="mb-2 text-xs text-slate-400">
                Faça login para acessar todas as músicas!
              </p>
              <Button
                onClick={() => router.push("/auth/signin")}
                size="sm"
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 font-bold text-white rounded-lg transition-all duration-300 text-xs"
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
