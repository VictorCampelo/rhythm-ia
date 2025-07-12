"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Play,
  User,
  Search,
  Crown,
  Music,
  Filter,
  X,
  Trophy,
  Star,
  Target,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useEffect, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Music as MusicType } from "@/lib/types/collections";
import { Skeleton } from "@/components/ui/skeleton";
import { DEBUG_MODE } from "@/constants/debug";
import { Label } from "@/components/ui/label";
import { Difficulty } from "@/lib/types/game-canvas-types";

interface LibraryTabProps {
  onStartPreloaded: (music: MusicType, difficulty: Difficulty) => void;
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
    return "bg-emerald-500/30 text-emerald-200 border-emerald-400/50";
  if (difficulty <= 2) return "bg-blue-500/30 text-blue-200 border-blue-400/50";
  if (difficulty <= 3)
    return "bg-amber-500/30 text-amber-200 border-amber-400/50";
  if (difficulty <= 4) return "bg-red-500/30 text-red-200 border-red-400/50";
  return "bg-purple-500/30 text-purple-200 border-purple-400/50";
};

const getRandomScore = () => Math.floor(Math.random() * 100000) + 50000;
const getRandomAccuracy = () => Math.floor(Math.random() * 20) + 80;
const getRandomRank = () => {
  const ranks = ["S", "A", "B", "C"];
  return ranks[Math.floor(Math.random() * ranks.length)];
};

export function LibraryTab({ onStartPreloaded, isLoggedIn }: LibraryTabProps) {
  const router = useRouter();
  const [musics, setMusics] = useState<MusicType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedGameDifficulty, setSelectedGameDifficulty] =
    useState<Difficulty>("medium");

  const [detailedSong, setDetailedSong] = useState<MusicType | null>(null);

  useEffect(() => {
    const fetchMusic = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/musics");
        if (res.ok) {
          const data = await res.json();
          setMusics(data);
        }
      } catch (error) {
        console.error("Failed to fetch music", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMusic();
  }, []);

  const genres = useMemo(() => {
    if (musics.length === 0) return [];
    const allGenres = [...new Set(musics.map((song) => song.genre))];
    return ["all", ...allGenres];
  }, [musics]);

  const filteredSongs = useMemo(() => {
    return musics.filter((song) => {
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
  }, [musics, searchTerm, selectedGenre, selectedDifficulty]);

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedGenre("all");
    setSelectedDifficulty("all");
  };

  const hasActiveFilters =
    searchTerm || selectedGenre !== "all" || selectedDifficulty !== "all";

  return (
    <div className="relative h-full flex flex-col">
      <AnimatePresence>
        {detailedSong && (
          <motion.div
            key="backdrop"
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="absolute inset-0 w-full h-full -z-10"
          >
            <img
              src={detailedSong.imageUrl}
              alt="Song artwork background"
              className="w-full h-full object-cover blur-3xl scale-125"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/90 to-slate-900/60" />
          </motion.div>
        )}
      </AnimatePresence>
      <div className="absolute inset-0 bg-slate-900/85 -z-20" />

      <div className="relative z-10 flex flex-col h-full mt-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex-shrink-0 space-y-4 mb-4 px-6"
        >
          <div className="flex flex-col gap-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Buscar músicas, artistas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-16 py-3 bg-slate-800/60 backdrop-blur-xl border border-slate-600/50 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-400/20 transition-all text-sm"
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0 hover:bg-slate-700/50 rounded-lg"
              >
                <Filter className="w-4 h-4 text-slate-400" />
              </Button>
            </div>

            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="bg-slate-800/40 backdrop-blur-xl rounded-xl p-4 border border-slate-600/30">
                    <div className="flex flex-col gap-3">
                      <select
                        value={selectedGenre}
                        onChange={(e) => setSelectedGenre(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:border-indigo-400/60 transition-all text-sm"
                      >
                        {genres.map((genre) => (
                          <option
                            key={genre}
                            value={genre}
                            className="bg-slate-800"
                          >
                            {genre === "all" ? "Todos os Gêneros" : genre}
                          </option>
                        ))}
                      </select>
                      <select
                        value={selectedDifficulty}
                        onChange={(e) => setSelectedDifficulty(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:border-indigo-400/60 transition-all text-sm"
                      >
                        <option value="all" className="bg-slate-800">
                          Todas as Dificuldades
                        </option>
                        <option value="easy" className="bg-slate-800">
                          Easy
                        </option>
                        <option value="normal" className="bg-slate-800">
                          Normal
                        </option>
                        <option value="hard" className="bg-slate-800">
                          Hard
                        </option>
                        <option value="expert" className="bg-slate-800">
                          Expert
                        </option>
                        <option value="master" className="bg-slate-800">
                          Master
                        </option>
                      </select>
                      {hasActiveFilters && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={clearFilters}
                          className="px-3 py-2 border-slate-600/50 hover:bg-slate-700/50 text-slate-300 hover:text-white text-sm"
                        >
                          <X className="w-4 h-4 mr-2" />
                          Limpar
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="flex items-center justify-between"
            >
              <div className="text-slate-400 text-sm">
                <span className="font-medium text-white">
                  {filteredSongs.length}
                </span>{" "}
                música
                {filteredSongs.length !== 1 ? "s" : ""} encontrada
                {filteredSongs.length !== 1 ? "s" : ""}
              </div>
              {hasActiveFilters && (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse" />
                  <span className="text-xs text-indigo-300">
                    Filtros ativos
                  </span>
                </div>
              )}
            </motion.div>
          </div>
        </motion.div>

        <div className="flex-1 overflow-y-auto min-h-0 px-6">
          <motion.div
            variants={{
              hidden: { opacity: 0 },
              show: {
                opacity: 1,
                transition: { staggerChildren: 0.08 },
              },
            }}
            initial="hidden"
            animate="show"
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 pb-4"
          >
            {loading
              ? [...Array(12)].map((_, i) => (
                  <div key={i} className="space-y-2">
                    <Skeleton className="w-full aspect-square rounded-full" />
                    <Skeleton className="h-4 w-3/4 mx-auto" />
                    <Skeleton className="h-4 w-1/2 mx-auto" />
                  </div>
                ))
              : filteredSongs.map((song) => (
                  <motion.div
                    key={song.songId}
                    variants={{
                      hidden: { opacity: 0, y: 30, scale: 0.9 },
                      show: { opacity: 1, y: 0, scale: 1 },
                    }}
                    whileHover={{ y: -4, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div
                      onClick={() => setDetailedSong(song)}
                      className="cursor-pointer group relative"
                    >
                      <div className="relative w-full aspect-square">
                        <div className="absolute inset-0 bg-gradient-to-br from-slate-700 to-slate-800 rounded-full shadow-2xl group-hover:shadow-indigo-500/30 transition-all duration-500">
                          <img
                            src={song.imageUrl}
                            alt={song.title}
                            loading="lazy"
                            width="256"
                            height="256"
                            className="w-full h-full object-cover rounded-full border-4 border-slate-600/50 group-hover:border-indigo-400/60 transition-all duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 rounded-full bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                          <motion.div
                            className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300"
                            whileHover={{ scale: 1.1 }}
                          >
                            <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30 shadow-xl">
                              <Play className="w-6 h-6 text-white fill-white ml-0.5" />
                            </div>
                          </motion.div>

                          <div className="absolute top-2 right-2">
                            <div
                              className={`text-xs px-2 py-1 rounded-full font-bold border backdrop-blur-sm ${getDifficultyColor(
                                song.difficulty
                              )}`}
                            >
                              {getDifficultyText(song.difficulty)}
                            </div>
                          </div>

                          {isLoggedIn && (
                            <div className="absolute top-2 left-2">
                              <div className="bg-gradient-to-r from-yellow-500/40 to-orange-500/40 backdrop-blur-sm border border-yellow-400/60 rounded-full w-8 h-8 flex items-center justify-center shadow-lg">
                                <span className="text-xs font-bold text-yellow-200">
                                  {getRandomRank()}
                                </span>
                              </div>
                            </div>
                          )}

                          <div className="absolute inset-0 rounded-full border-2 border-transparent group-hover:border-white/20 transition-all duration-500" />

                          <div className="absolute inset-4 rounded-full border border-slate-500/30 group-hover:border-indigo-400/40 transition-all duration-500" />
                        </div>
                      </div>

                      <div className="mt-2 text-center space-y-1">
                        <h4 className="font-semibold text-white text-sm truncate group-hover:text-indigo-300 transition-colors">
                          {song.title}
                        </h4>
                        <p className="text-xs text-slate-400 truncate">
                          {song.artist}
                        </p>
                        {isLoggedIn && (
                          <div className="text-xs text-indigo-300 font-medium">
                            {getRandomScore().toLocaleString()} pts
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
          </motion.div>
        </div>

        {!isLoggedIn && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex-shrink-0 p-4 mt-4"
          >
            <Card className="bg-gradient-to-r from-indigo-900/60 via-purple-900/60 to-pink-900/60 backdrop-blur-xl border-indigo-400/30 p-4 text-center">
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                className="flex items-center justify-center mb-3"
              >
                <Crown className="h-6 w-6 text-indigo-300" />
              </motion.div>
              <h4 className="text-base font-bold text-indigo-200 mb-2">
                Biblioteca Completa
              </h4>
              <p className="text-sm text-slate-300 mb-4">
                Faça login para acessar todas as músicas
              </p>
              <Button
                onClick={() => router.push("/auth/signin")}
                size="sm"
                className="w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-400 hover:via-purple-400 hover:to-pink-400 text-white font-bold py-2 text-sm"
              >
                Fazer Login
              </Button>
            </Card>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {detailedSong && (
          <Dialog
            open={!!detailedSong}
            onOpenChange={(isOpen) => {
              if (!isOpen) setDetailedSong(null);
            }}
          >
            <DialogContent className="bg-transparent border-0 p-4 text-white max-w-md sm:max-w-lg overflow-hidden mx-auto">
              <motion.div
                key="dialog-content"
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="bg-slate-900/95 backdrop-blur-xl border border-indigo-400/30 rounded-2xl overflow-hidden shadow-2xl"
              >
                <div className="relative">
                  <div className="relative w-full h-48 sm:h-56">
                    <img
                      src={detailedSong.imageUrl}
                      alt={detailedSong.title}
                      loading="lazy"
                      width="512"
                      height="512"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />
                  </div>

                  <div className="absolute top-3 right-3">
                    <div
                      className={`px-3 py-1.5 rounded-lg text-sm font-bold border backdrop-blur-sm ${getDifficultyColor(
                        detailedSong.difficulty
                      )}`}
                    >
                      {getDifficultyText(detailedSong.difficulty)}
                    </div>
                  </div>

                  {isLoggedIn && (
                    <div className="absolute top-3 left-3">
                      <div className="bg-gradient-to-r from-yellow-500/40 to-orange-500/40 backdrop-blur-sm border border-yellow-400/60 rounded-lg px-3 py-1.5">
                        <div className="flex items-center gap-1.5 text-yellow-200">
                          <Trophy className="w-4 h-4" />
                          <span className="text-sm font-bold">
                            {getRandomRank()}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-4 space-y-4">
                  <DialogHeader className="text-left space-y-2">
                    <DialogTitle className="text-xl font-bold bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">
                      {detailedSong.title}
                    </DialogTitle>
                    <DialogDescription className="text-slate-300 text-base flex items-center gap-2">
                      <User className="w-4 h-4" /> {detailedSong.artist}
                    </DialogDescription>
                  </DialogHeader>

                  <div className="flex items-center gap-2">
                    <div className="px-3 py-1.5 bg-indigo-500/20 text-indigo-300 rounded-lg text-sm border border-indigo-400/30">
                      <Music className="w-4 h-4 inline mr-2" />
                      {detailedSong.genre}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label className="text-sm font-bold text-white flex items-center gap-2">
                      <Target className="w-4 h-4 text-indigo-400" />
                      Nível de Dificuldade
                    </Label>
                    <div className="grid grid-cols-3 gap-3">
                      <Button
                        variant={
                          selectedGameDifficulty === "easy"
                            ? "default"
                            : "outline"
                        }
                        size="sm"
                        onClick={() => setSelectedGameDifficulty("easy")}
                        className={`h-14 text-sm font-medium transition-all duration-300 ${
                          selectedGameDifficulty === "easy"
                            ? "bg-gradient-to-br from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white border-0 shadow-lg shadow-emerald-500/25"
                            : "bg-slate-800/50 border-slate-600/50 text-emerald-300 hover:bg-emerald-600/20 hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-500/10"
                        }`}
                      >
                        <div className="flex flex-col items-center gap-1">
                          <div className="w-2 h-2 rounded-full bg-current"></div>
                          <span className="font-semibold">Easy</span>
                        </div>
                      </Button>
                      <Button
                        variant={
                          selectedGameDifficulty === "medium"
                            ? "default"
                            : "outline"
                        }
                        size="sm"
                        onClick={() => setSelectedGameDifficulty("medium")}
                        className={`h-14 text-sm font-medium transition-all duration-300 ${
                          selectedGameDifficulty === "medium"
                            ? "bg-gradient-to-br from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white border-0 shadow-lg shadow-blue-500/25"
                            : "bg-slate-800/50 border-slate-600/50 text-blue-300 hover:bg-blue-600/20 hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/10"
                        }`}
                      >
                        <div className="flex flex-col items-center gap-1">
                          <div className="w-2 h-2 rounded-full bg-current"></div>
                          <span className="font-semibold">Medium</span>
                        </div>
                      </Button>
                      <Button
                        variant={
                          selectedGameDifficulty === "hard"
                            ? "default"
                            : "outline"
                        }
                        size="sm"
                        onClick={() => setSelectedGameDifficulty("hard")}
                        className={`h-14 text-sm font-medium transition-all duration-300 ${
                          selectedGameDifficulty === "hard"
                            ? "bg-gradient-to-br from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white border-0 shadow-lg shadow-red-500/25"
                            : "bg-slate-800/50 border-slate-600/50 text-red-300 hover:bg-red-600/20 hover:border-red-500/50 hover:shadow-lg hover:shadow-red-500/10"
                        }`}
                      >
                        <div className="flex flex-col items-center gap-1">
                          <div className="w-2 h-2 rounded-full bg-current"></div>
                          <span className="font-semibold">Hard</span>
                        </div>
                      </Button>
                    </div>
                  </div>

                  {isLoggedIn && (
                    <div className="bg-slate-800/50 rounded-xl p-4 space-y-3">
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-yellow-400" />
                        Seus Resultados
                      </h3>
                      <div className="grid grid-cols-3 gap-3">
                        <div className="text-center p-3 bg-slate-700/40 rounded-lg">
                          <div className="text-lg font-bold text-indigo-300">
                            {(getRandomScore() / 1000).toFixed(0)}k
                          </div>
                          <div className="text-xs text-slate-400">Score</div>
                        </div>
                        <div className="text-center p-3 bg-slate-700/40 rounded-lg">
                          <div className="text-lg font-bold text-green-300">
                            {getRandomAccuracy()}%
                          </div>
                          <div className="text-xs text-slate-400">Precisão</div>
                        </div>
                        <div className="text-center p-3 bg-slate-700/40 rounded-lg">
                          <div className="text-lg font-bold text-yellow-300">
                            {getRandomRank()}
                          </div>
                          <div className="text-xs text-slate-400">Rank</div>
                        </div>
                      </div>
                    </div>
                  )}

                  <Button
                    onClick={() => {
                      if (detailedSong) {
                        onStartPreloaded(detailedSong, selectedGameDifficulty);
                        setDetailedSong(null);
                      }
                    }}
                    disabled={!isLoggedIn && !DEBUG_MODE}
                    size="lg"
                    className="w-full h-12 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-400 hover:via-purple-400 hover:to-pink-400 transition-all duration-300 text-base font-bold rounded-xl"
                  >
                    <Play className="mr-3 h-5 w-5 fill-white" />
                    JOGAR AGORA
                  </Button>

                  {!isLoggedIn && DEBUG_MODE && (
                    <p className="text-center text-red-300 text-sm bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                      Faça login para jogar esta música
                    </p>
                  )}
                </div>
              </motion.div>
            </DialogContent>
          </Dialog>
        )}
      </AnimatePresence>
    </div>
  );
}
