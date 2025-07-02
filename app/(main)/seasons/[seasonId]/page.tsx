"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { Progress } from "@/app/components/ui/progress";
import { Crown, Star, Play, Lock, Trophy, Flame, Users, Calendar, Target } from "lucide-react";

interface SeasonSong {
  id: string;
  name: string;
  artist: string;
  difficulty: number;
  isCompleted: boolean;
  bestScore?: number;
  bestAccuracy?: number;
  requiredForUnlock?: string[];
}

interface Season {
  id: string;
  name: string;
  theme: string;
  description: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  progress: number;
  totalSongs: number;
  completedSongs: number;
  rewards: string[];
  songs: SeasonSong[];
}

const SEASONS_DATA: Record<string, Season> = {
  "season-1": {
    id: "season-1",
    name: "Temporada 1: Início da Jornada",
    theme: "Rock Clássico",
    description: "Prove que você tem o que é preciso para se tornar um verdadeiro mestre da guitarra.",
    startDate: "2024-01-01",
    endDate: "2024-03-31",
    isActive: true,
    progress: 75,
    totalSongs: 8,
    completedSongs: 6,
    rewards: ["Tema Dourado", "Avatar Exclusivo", "1000 Pontos"],
    songs: [
      // ... (dados das músicas aqui)
    ],
  },
  // ... (outras temporadas)
};

export default function SeasonPage() {
  const params = useParams();
  const { data: session } = useSession();
  const [season, setSeason] = useState<Season | null>(null);
  const [loading, setLoading] = useState(true);

  const seasonId = params.seasonId as string;
  const isLoggedIn = !!session?.user;

  useEffect(() => {
    const fetchSeasonData = () => {
      const seasonData = SEASONS_DATA[seasonId];
      if (seasonData) {
        setSeason(seasonData);
      }
      setLoading(false);
    };
    fetchSeasonData();
  }, [seasonId]);

  const startSong = (songName: string) => {
    if (!isLoggedIn) {
      alert("Faça login para jogar músicas da temporada!");
      return;
    }
    window.location.href = `/game?songName=${encodeURIComponent(songName)}`;
  };

  const canPlaySong = (song: SeasonSong) => {
    if (!isLoggedIn) return false;
    if (!song.requiredForUnlock) return true;
    return song.requiredForUnlock.every(requiredSongId => {
      const requiredSong = season?.songs.find(s => s.id === requiredSongId);
      return requiredSong?.isCompleted;
    });
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-slate-900 to-gray-900 text-white p-4 sm:p-6 md:p-8">
        <div className="max-w-6xl mx-auto">
          <div className="animate-pulse">
            <div className="h-12 bg-gray-700 rounded-lg mb-6"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-48 bg-gray-700 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!season) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-red-400 mb-4">
            Temporada Não Encontrada
          </h1>
          <p className="text-gray-400 mb-8">
            A temporada que você está procurando não existe ou não foi iniciada.
          </p>
          <Button onClick={() => (window.location.href = "/songs")}>
            Ver outras temporadas
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-b from-slate-900 via-purple-950 to-slate-900 text-white p-4 sm:p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        <header
          className="text-center mb-12 rounded-xl bg-slate-900/50 p-8 border border-slate-800 shadow-2xl shadow-purple-500/10"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <Crown
              className={`w-8 h-8 ${
                season.isActive ? "text-yellow-400" : "text-gray-500"
              }`}
            />
            <h1 className="text-4xl lg:text-5xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              {season.name}
            </h1>
          </div>
          <p className="text-lg text-gray-400 mb-6 max-w-2xl mx-auto">
            {season.description}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-gray-400">
            <div className="flex items-center gap-2">
              <Target />
              <span>Tema: {season.theme}</span>
            </div>
          </div>
        </header>

        {!isLoggedIn && (
          <Card className="mb-8 p-6 bg-gradient-to-r from-yellow-900/20 to-orange-900/20 border-yellow-500/50">
            <CardContent className="flex items-center gap-4">
              <Lock className="w-8 h-8 text-yellow-400" suppressHydrationWarning />
              <div className="flex-1">
                <h3 className="text-lg font-bold text-yellow-300 mb-1">Login Necessário</h3>
                <p className="text-gray-400 text-sm">
                  Faça login para acessar as músicas da temporada e salvar seu progresso!
                </p>
              </div>
              <Button
                onClick={() => window.location.href = '/auth/signin'}
                className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600"
              >
                Fazer Login
              </Button>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2">
            <div className="relative w-full">
              <div className="absolute left-8 top-0 h-full w-1 bg-slate-800/70 rounded-full" />

              <div className="space-y-8">
                {season.songs.map((song, index) => {
                  const isPlayable = canPlaySong(song);
                  return (
                    <div
                      key={song.id}
                      className="relative flex items-center gap-6 group"
                    >
                      <div
                        className={`z-10 flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-full border-4 transition-all duration-300 ${
                          song.isCompleted
                            ? "border-green-500 bg-green-900/50"
                            : isPlayable
                            ? "border-purple-500 bg-purple-900/50 group-hover:scale-110"
                            : "border-gray-600 bg-gray-800/50"
                        }`}
                      >
                        {song.isCompleted ? (
                          <Trophy className="h-7 w-7 text-yellow-400" />
                        ) : isPlayable ? (
                          <Play className="h-7 w-7 text-white" />
                        ) : (
                          <Lock className="h-7 w-7 text-gray-400" />
                        )}
                      </div>
                      <Card
                        className={`w-full transition-all duration-300 ${
                          song.isCompleted
                            ? "border-green-800/80 bg-slate-900/50"
                            : isPlayable
                            ? "border-purple-800/80 bg-slate-900/50 group-hover:border-purple-600"
                            : "border-gray-800 bg-slate-900/30 opacity-60"
                        }`}
                      >
                        <CardContent className="flex items-center justify-between p-4">
                          <div className="flex-1">
                            <h3 className="font-bold text-white">
                              {song.name}
                            </h3>
                            <p className="text-sm text-gray-400">
                              {song.artist}
                            </p>
                            <div className="mt-2 flex items-center gap-2">
                              <div className="flex items-center">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`h-4 w-4 ${
                                      i < song.difficulty
                                        ? "text-yellow-400"
                                        : "text-gray-600"
                                    }`}
                                    fill="currentColor"
                                  />
                                ))}
                              </div>
                            </div>
                          </div>
                          <Button
                            size="lg"
                            className={`ml-4 ${
                              song.isCompleted
                                ? "bg-green-600 hover:bg-green-500"
                                : isPlayable
                                ? "bg-purple-600 hover:bg-purple-500"
                                : "bg-gray-700"
                            }`}
                            disabled={!isPlayable}
                            onClick={() => startSong(song.name)}
                          >
                            {song.isCompleted
                              ? "Jogar Novamente"
                              : "Jogar"}
                          </Button>
                        </CardContent>
                      </Card>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1 space-y-6 sticky top-8">
            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Crown className="text-yellow-400" suppressHydrationWarning />
                  Recompensas
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {season.rewards.map((reward, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-slate-700/50 rounded-lg">
                    <div className="w-8 h-8 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                      <Trophy className="w-4 h-4 text-yellow-400" suppressHydrationWarning />
                    </div>
                    <span className="text-sm font-medium text-white">{reward}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="text-blue-400" suppressHydrationWarning />
                  Estatísticas
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-400">Músicas Completadas</span>
                  <span className="text-sm font-medium">{season.completedSongs}/{season.totalSongs}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-400">Progresso</span>
                  <span className="text-sm font-medium">{season.progress}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-400">Status</span>
                  <Badge variant={season.isActive ? "default" : "secondary"}>
                    {season.isActive ? "ATIVA" : "EM BREVE"}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
