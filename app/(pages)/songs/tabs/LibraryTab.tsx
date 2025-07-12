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
import { useState, useEffect, useMemo, useCallback } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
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

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 20,
    scale: 0.95,
  },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 25,
    },
  },
};

const hoverVariants = {
  hover: {
    y: -6,
    scale: 1.03,
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 20,
    },
  },
  tap: {
    scale: 0.97,
    transition: {
      type: "spring",
      stiffness: 600,
      damping: 30,
    },
  },
};

const backdropVariants = {
  hidden: {
    opacity: 0,
    scale: 1.05,
    filter: "blur(20px)",
  },
  visible: {
    opacity: 1,
    scale: 1,
    filter: "blur(60px)",
    transition: {
      duration: 0.6,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
  exit: {
    opacity: 0,
    scale: 1.05,
    filter: "blur(20px)",
    transition: {
      duration: 0.4,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
};

const dialogVariants = {
  hidden: {
    opacity: 0,
    scale: 0.85,
    y: 30,
    filter: "blur(4px)",
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 30,
      mass: 0.8,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.9,
    y: 20,
    filter: "blur(4px)",
    transition: {
      duration: 0.2,
      ease: "easeInOut",
    },
  },
};

export function LibraryTab({ onStartPreloaded, isLoggedIn }: LibraryTabProps) {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const [musics, setMusics] = useState<MusicType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedGameDifficulty, setSelectedGameDifficulty] =
    useState<Difficulty>("medium");
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());

  const [detailedSong, setDetailedSong] = useState<MusicType | null>(null);

  useEffect(() => {
    const fetchMusic = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/musics");
        if (res.ok) {
          const data = await res.json();
          setMusics(data);
        } else {
          console.error("Failed to fetch music:", res.status, res.statusText);
        }
      } catch (error) {
        console.error("Failed to fetch music", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMusic();
  }, []);

  const handleImageError = useCallback((songId: string) => {
    setImageErrors(prev => new Set(prev).add(songId));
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

  const clearFilters = useCallback(() => {
    setSearchTerm("");
    setSelectedGenre("all");
    setSelectedDifficulty("all");
  }, []);

  const handleSongClick = useCallback((song: MusicType) => {
    setDetailedSong(song);
  }, []);

  const hasActiveFilters =
    searchTerm || selectedGenre !== "all" || selectedDifficulty !== "all";

  return (
    <div className="relative h-full flex flex-col">
      <AnimatePresence mode="wait">
        {detailedSong && (
          <motion.div
            key="backdrop"
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="absolute inset-0 w-full h-full -z-10 will-change-transform"
          >
            <img
              src={detailedSong.imageUrl}
              alt="Song artwork background"
              className="w-full h-full object-cover scale-110"
              loading="lazy"
              onError={() => handleImageError(detailedSong.songId)}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/90 to-slate-900/60" />
          </motion.div>
        )}
      </AnimatePresence>
      <div className="absolute inset-0 bg-slate-900/85 -z-20" />

      <div className="relative z-10 flex flex-col h-full mt-4 sm:mt-6">
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: shouldReduceMotion ? 0.1 : 0.4,
            ease: "easeOut",
          }}
          className="flex-shrink-0 space-y-3 sm:space-y-4 mb-3 sm:mb-4 px-3 sm:px-6"
        >
          <div className="flex flex-col gap-3 sm:gap-4">
            <div className="relative">
              <Search className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4 sm:w-5 sm:h-5" />
              <input
                type="text"
                placeholder="Buscar músicas, artistas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 sm:pl-12 pr-12 sm:pr-16 py-2.5 sm:py-3 bg-slate-800/60 backdrop-blur-xl border border-slate-600/50 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-400/20 transition-all duration-200 text-sm"
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className="absolute right-1.5 sm:right-2 top-1/2 transform -translate-y-1/2 h-7 w-7 sm:h-8 sm:w-8 p-0 hover:bg-slate-700/50 rounded-lg transition-colors duration-200"
              >
                <Filter className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400" />
              </Button>
            </div>

            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ opacity: 0, height: 0, y: -10 }}
                  animate={{ opacity: 1, height: "auto", y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -10 }}
                  transition={{
                    duration: shouldReduceMotion ? 0.1 : 0.25,
                    ease: "easeInOut",
                  }}
                  className="overflow-hidden"
                >
                  <div className="bg-slate-800/40 backdrop-blur-xl rounded-xl p-3 sm:p-4 border border-slate-600/30">
                    <div className="flex flex-col gap-2.5 sm:gap-3">
                      <select
                        value={selectedGenre}
                        onChange={(e) => setSelectedGenre(e.target.value)}
                        className="w-full px-2.5 sm:px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:border-indigo-400/60 transition-all duration-200 text-sm"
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
                        className="w-full px-2.5 sm:px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:border-indigo-400/60 transition-all duration-200 text-sm"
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
                          className="px-2.5 sm:px-3 py-2 border-slate-600/50 hover:bg-slate-700/50 text-slate-300 hover:text-white text-sm transition-colors duration-200"
                        >
                          <X className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2" />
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
              transition={{ delay: shouldReduceMotion ? 0 : 0.15 }}
              className="flex items-center justify-between"
            >
              <div className="text-slate-400 text-xs sm:text-sm">
                <span className="font-medium text-white">
                  {filteredSongs.length}
                </span>{" "}
                música
                {filteredSongs.length !== 1 ? "s" : ""} encontrada
                {filteredSongs.length !== 1 ? "s" : ""}
              </div>
              {hasActiveFilters && (
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <motion.div
                    className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-indigo-400 rounded-full"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                  <span className="text-xs text-indigo-300">
                    Filtros ativos
                  </span>
                </div>
              )}
            </motion.div>
          </div>
        </motion.div>

        <div className="flex-1 overflow-y-auto min-h-0 px-3 sm:px-6">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 pb-4"
          >
            {loading
              ? [...Array(12)].map((_, i) => (
                  <motion.div
                    key={i}
                    variants={itemVariants}
                    className="space-y-2"
                  >
                    <Skeleton className="w-full aspect-square rounded-full" />
                    <Skeleton className="h-3 sm:h-4 w-3/4 mx-auto" />
                    <Skeleton className="h-3 sm:h-4 w-1/2 mx-auto" />
                  </motion.div>
                ))
              : filteredSongs.map((song) => (
                  <motion.div
                    key={song.songId}
                    variants={itemVariants}
                    whileHover={shouldReduceMotion ? {} : "hover"}
                    whileTap={shouldReduceMotion ? {} : "tap"}
                    className="will-change-transform"
                  >
                    <motion.div
                      variants={hoverVariants}
                      onClick={() => handleSongClick(song)}
                      className="cursor-pointer group relative"
                    >
                      <div className="relative w-full aspect-square">
                        <div className="absolute inset-0 bg-gradient-to-br from-slate-700 to-slate-800 rounded-full shadow-2xl group-hover:shadow-indigo-500/30 transition-shadow duration-300">
                          {imageErrors.has(song.songId) ? (
                            <div className="w-full h-full rounded-full border-2 sm:border-4 border-slate-600/50 bg-slate-700 flex items-center justify-center">
                              <Music className="w-8 h-8 sm:w-12 sm:h-12 text-slate-400" />
                            </div>
                          ) : (
                            <img
                              src={song.imageUrl}
                              alt={song.title}
                              loading="lazy"
                              width="256"
                              height="256"
                              className="w-full h-full object-cover rounded-full border-2 sm:border-4 border-slate-600/50 group-hover:border-indigo-400/60 transition-all duration-300 group-hover:scale-105"
                              onError={() => handleImageError(song.songId)}
                            />
                          )}
                          <div className="absolute inset-0 rounded-full bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                          <motion.div
                            className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300"
                            whileHover={shouldReduceMotion ? {} : { scale: 1.1 }}
                            transition={{ type: "spring", stiffness: 400, damping: 25 }}
                          >
                            <div className="w-8 h-8 sm:w-12 sm:h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30 shadow-xl">
                              <Play className="w-4 h-4 sm:w-6 sm:h-6 text-white fill-white ml-0.5" />
                            </div>
                          </motion.div>

                          <div className="absolute top-1 right-1 sm:top-2 sm:right-2">
                            <div
                              className={`text-xs px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full font-bold border backdrop-blur-sm ${getDifficultyColor(
                                song.difficulty
                              )}`}
                            >
                              {getDifficultyText(song.difficulty)}
                            </div>
                          </div>

                          {isLoggedIn && (
                            <div className="absolute top-1 left-1 sm:top-2 sm:left-2">
                              <div className="bg-gradient-to-r from-yellow-500/40 to-orange-500/40 backdrop-blur-sm border border-yellow-400/60 rounded-full w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center shadow-lg">
                                <span className="text-xs font-bold text-yellow-200">
                                  {getRandomRank()}
                                </span>
                              </div>
                            </div>
                          )}

                          <div className="absolute inset-0 rounded-full border-2 border-transparent group-hover:border-white/20 transition-all duration-300" />

                          <div className="absolute inset-2 sm:inset-4 rounded-full border border-slate-500/30 group-hover:border-indigo-400/40 transition-all duration-300" />
                        </div>
                      </div>

                      <div className="mt-1.5 sm:mt-2 text-center space-y-0.5 sm:space-y-1">
                        <h4 className="font-semibold text-white text-xs sm:text-sm truncate group-hover:text-indigo-300 transition-colors duration-200">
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
                    </motion.div>
                  </motion.div>
                ))}
          </motion.div>
        </div>

        {!isLoggedIn && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: shouldReduceMotion ? 0 : 0.3,
              duration: shouldReduceMotion ? 0.1 : 0.4,
            }}
            className="flex-shrink-0 p-3 sm:p-4 mt-3 sm:mt-4"
          >
            <Card className="bg-gradient-to-r from-indigo-900/60 via-purple-900/60 to-pink-900/60 backdrop-blur-xl border-indigo-400/30 p-3 sm:p-4 text-center">
              <motion.div
                animate={shouldReduceMotion ? {} : { rotate: [0, 8, -8, 0] }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  repeatDelay: 4,
                  ease: "easeInOut",
                }}
                className="flex items-center justify-center mb-2 sm:mb-3"
              >
                <Crown className="h-5 w-5 sm:h-6 sm:w-6 text-indigo-300" />
              </motion.div>
              <h4 className="text-sm sm:text-base font-bold text-indigo-200 mb-1.5 sm:mb-2">
                Biblioteca Completa
              </h4>
              <p className="text-xs sm:text-sm text-slate-300 mb-3 sm:mb-4">
                Faça login para acessar todas as músicas
              </p>
              <Button
                onClick={() => router.push("/auth/signin")}
                size="sm"
                className="w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-400 hover:via-purple-400 hover:to-pink-400 text-white font-bold py-2 text-xs sm:text-sm transition-all duration-300"
              >
                Fazer Login
              </Button>
            </Card>
          </motion.div>
        )}
      </div>

      <AnimatePresence mode="wait">
        {detailedSong && (
          <Dialog
            open={!!detailedSong}
            onOpenChange={(isOpen) => {
              if (!isOpen) setDetailedSong(null);
            }}
          >
            <DialogContent className="bg-transparent border-0 p-1 sm:p-3 text-white max-w-[95vw] sm:max-w-sm max-h-[90vh] overflow-hidden mx-auto">
              <motion.div
                key="dialog-content"
                variants={dialogVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="bg-slate-900/95 backdrop-blur-xl border border-indigo-400/30 rounded-xl overflow-hidden shadow-2xl will-change-transform max-h-full flex flex-col"
              >
                <div className="relative flex-shrink-0">
                  <div className="relative w-full aspect-square">
                    {imageErrors.has(detailedSong.songId) ? (
                      <div className="w-full h-full bg-slate-700 flex items-center justify-center">
                        <Music className="w-12 h-12 text-slate-400" />
                      </div>
                    ) : (
                      <img
                        src={detailedSong.imageUrl}
                        alt={detailedSong.title}
                        loading="lazy"
                        className="w-full h-full object-cover"
                        onError={() => handleImageError(detailedSong.songId)}
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />
                  </div>

                  <div className="absolute top-2 right-2">
                    <div
                      className={`px-2 py-1 rounded-lg text-xs font-bold border backdrop-blur-sm ${getDifficultyColor(
                        detailedSong.difficulty
                      )}`}
                    >
                      {getDifficultyText(detailedSong.difficulty)}
                    </div>
                  </div>

                  {isLoggedIn && (
                    <div className="absolute top-2 left-2">
                      <div className="bg-gradient-to-r from-yellow-500/40 to-orange-500/40 backdrop-blur-sm border border-yellow-400/60 rounded-lg px-2 py-1">
                        <div className="flex items-center gap-1 text-yellow-200">
                          <Trophy className="w-3 h-3" />
                          <span className="text-xs font-bold">
                            {getRandomRank()}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-2 sm:p-3 space-y-2 sm:space-y-3 overflow-y-auto flex-1 min-h-0">
                  <DialogHeader className="text-left space-y-1">
                    <DialogTitle className="text-sm sm:text-lg font-bold bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300 bg-clip-text text-transparent line-clamp-2">
                      {detailedSong.title}
                    </DialogTitle>
                    <DialogDescription className="text-slate-300 text-xs sm:text-sm flex items-center gap-2 line-clamp-1">
                      <User className="w-3 h-3 flex-shrink-0" /> {detailedSong.artist}
                    </DialogDescription>
                  </DialogHeader>

                  <div className="px-2 py-1 bg-indigo-500/20 text-indigo-300 rounded-lg text-xs border border-indigo-400/30 inline-flex items-center gap-1">
                    <Music className="w-3 h-3" />
                    {detailedSong.genre}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-white flex items-center gap-1">
                      <Target className="w-3 h-3 text-indigo-400" />
                      Dificuldade
                    </Label>
                    <div className="grid grid-cols-3 gap-1 sm:gap-2">
                      <Button
                        variant={
                          selectedGameDifficulty === "easy"
                            ? "default"
                            : "outline"
                        }
                        size="sm"
                        onClick={() => setSelectedGameDifficulty("easy")}
                        className={`h-8 sm:h-10 text-xs font-medium transition-all duration-200 ${
                          selectedGameDifficulty === "easy"
                            ? "bg-gradient-to-br from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white border-0"
                            : "bg-slate-800/50 border-slate-600/50 text-emerald-300 hover:bg-emerald-600/20"
                        }`}
                      >
                        Easy
                      </Button>
                      <Button
                        variant={
                          selectedGameDifficulty === "medium"
                            ? "default"
                            : "outline"
                        }
                        size="sm"
                        onClick={() => setSelectedGameDifficulty("medium")}
                        className={`h-8 sm:h-10 text-xs font-medium transition-all duration-200 ${
                          selectedGameDifficulty === "medium"
                            ? "bg-gradient-to-br from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white border-0"
                            : "bg-slate-800/50 border-slate-600/50 text-blue-300 hover:bg-blue-600/20"
                        }`}
                      >
                        Medium
                      </Button>
                      <Button
                        variant={
                          selectedGameDifficulty === "hard"
                            ? "default"
                            : "outline"
                        }
                        size="sm"
                        onClick={() => setSelectedGameDifficulty("hard")}
                        className={`h-8 sm:h-10 text-xs font-medium transition-all duration-200 ${
                          selectedGameDifficulty === "hard"
                            ? "bg-gradient-to-br from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white border-0"
                            : "bg-slate-800/50 border-slate-600/50 text-red-300 hover:bg-red-600/20"
                        }`}
                      >
                        Hard
                      </Button>
                    </div>
                  </div>

                  {isLoggedIn && (
                    <div className="bg-slate-800/50 rounded-lg p-2 sm:p-3 space-y-2">
                      <h3 className="text-xs font-bold text-white flex items-center gap-1">
                        <Trophy className="w-3 h-3 text-yellow-400" />
                        Resultados
                      </h3>
                      <div className="grid grid-cols-3 gap-1 sm:gap-2">
                        <div className="text-center p-1.5 sm:p-2 bg-slate-700/40 rounded-lg">
                          <div className="text-xs sm:text-sm font-bold text-indigo-300">
                            {(getRandomScore() / 1000).toFixed(0)}k
                          </div>
                          <div className="text-xs text-slate-400">Score</div>
                        </div>
                        <div className="text-center p-1.5 sm:p-2 bg-slate-700/40 rounded-lg">
                          <div className="text-xs sm:text-sm font-bold text-green-300">
                            {getRandomAccuracy()}%
                          </div>
                          <div className="text-xs text-slate-400">Precisão</div>
                        </div>
                        <div className="text-center p-1.5 sm:p-2 bg-slate-700/40 rounded-lg">
                          <div className="text-xs sm:text-sm font-bold text-yellow-300">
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
                    className="w-full h-9 sm:h-10 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-400 hover:via-purple-400 hover:to-pink-400 transition-all duration-300 text-sm font-bold rounded-lg"
                  >
                    <Play className="mr-2 h-4 w-4 fill-white" />
                    JOGAR
                  </Button>

                  {!isLoggedIn && DEBUG_MODE && (
                    <p className="text-center text-red-300 text-xs bg-red-500/10 border border-red-500/20 rounded-lg p-2">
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
