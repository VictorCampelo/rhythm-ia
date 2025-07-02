"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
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
      {
        id: "song-1",
        name: "Noa Mazar - Sweatshirts",
        artist: "Noa Mazar",
        difficulty: 1,
        isCompleted: true,
        bestScore: 85000,
        bestAccuracy: 98.5,
      },
      {
        id: "song-2",
        name: "Skygaze - Kissing the Moon",
        artist: "Skygaze",
        difficulty: 2,
        isCompleted: true,
        bestScore: 92000,
        bestAccuracy: 97.2,
      },
      {
        id: "song-3",
        name: "Gil Felix - Abraços e Beijo",
        artist: "Gil Felix",
        difficulty: 2,
        isCompleted: true,
        bestScore: 88000,
        bestAccuracy: 96.8,
      },
      {
        id: "song-4",
        name: "Itamar Haluts - Black Hole Blues",
        artist: "Itamar Haluts",
        difficulty: 3,
        isCompleted: true,
        bestScore: 95000,
        bestAccuracy: 95.5,
      },
      {
        id: "song-5",
        name: "MooveKa - Time to Move",
        artist: "MooveKa",
        difficulty: 3,
        isCompleted: true,
        bestScore: 87000,
        bestAccuracy: 94.2,
      },
      {
        id: "song-6",
        name: "Funky Giraffe - Are You Ready for Me Baby",
        artist: "Funky Giraffe",
        difficulty: 4,
        isCompleted: true,
        bestScore: 102000,
        bestAccuracy: 93.8,
      },
      {
        id: "song-7",
        name: "WEARETHEGOOD - Bad Girls",
        artist: "WEARETHEGOOD",
        difficulty: 4,
        isCompleted: false,
        requiredForUnlock: ["song-6"],
      },
      {
        id: "song-8",
        name: "Ikoliks - Break It Down",
        artist: "Ikoliks",
        difficulty: 5,
        isCompleted: false,
        requiredForUnlock: ["song-7"],
      },
    ],
  },
  "season-2": {
    id: "season-2",
    name: "Temporada 2: Era Digital",
    theme: "Synthwave",
    description: "Entre no futuro da música com ritmos eletrônicos.",
    startDate: "2024-04-01",
    endDate: "2024-06-30",
    isActive: false,
    progress: 0,
    totalSongs: 10,
    completedSongs: 0,
    rewards: ["Efeitos Neon", "Título 'Digital Master'", "2000 Pontos"],
    songs: [],
  },
};

export default function SeasonPage() {
  const params = useParams();
  const { data: session } = useSession();
  const [season, setSeason] = useState<Season | null>(null);
  const [loading, setLoading] = useState(true);

  const seasonId = params.seasonId as string;
  const isLoggedIn = !!session?.user;

  useEffect(() => {
    const foundSeason = SEASONS_DATA[seasonId];
    if (foundSeason) {
      setSeason(foundSeason);
    }
    setLoading(false);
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
      <div className="bg-gradient-to-br from-slate-900 to-gray-900 text-white p-4 sm:p-6 md:p-8">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-4xl font-bold text-red-400 mb-4">Temporada Não Encontrada</h1>
          <p className="text-gray-400 mb-8">A temporada que você está procurando não existe.</p>
          <Button onClick={() => window.history.back()}>
            Voltar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-gray-900 text-white p-4 sm:p-6 md:p-8">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Crown className={`w-8 h-8 ${season.isActive ? 'text-yellow-400' : 'text-gray-500'}`} suppressHydrationWarning />
            <h1 className="text-4xl lg:text-5xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              {season.name}
            </h1>
          </div>
          <p className="text-lg text-gray-400 mb-4">{season.description}</p>
          <div className="flex items-center justify-center gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" suppressHydrationWarning />
              <span>{new Date(season.startDate).toLocaleDateString()} - {new Date(season.endDate).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center gap-1">
              <Target className="w-4 h-4" suppressHydrationWarning />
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card className="bg-slate-800/50 border-slate-700/50 mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="text-yellow-400" suppressHydrationWarning />
                  Progresso da Temporada
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span>Progresso Geral</span>
                  <span>{season.completedSongs}/{season.totalSongs} músicas</span>
                </div>
                <Progress value={season.progress} className="h-3" />

                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div className="text-center p-4 bg-slate-700/50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-400">{season.completedSongs}</div>
                    <div className="text-sm text-gray-400">Completadas</div>
                  </div>
                  <div className="text-center p-4 bg-slate-700/50 rounded-lg">
                    <div className="text-2xl font-bold text-orange-400">{season.totalSongs - season.completedSongs}</div>
                    <div className="text-sm text-gray-400">Restantes</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {season.songs.map((song, index) => (
                <Card
                  key={song.id}
                  className={`relative overflow-hidden transition-all duration-300 ${
                    song.isCompleted
                      ? 'border-green-500/50 bg-gradient-to-br from-green-900/20 to-emerald-900/20'
                      : canPlaySong(song)
                      ? 'border-purple-500/50 bg-gradient-to-br from-purple-900/20 to-pink-900/20 hover:border-purple-400/70'
                      : 'border-gray-700/50 bg-slate-800/50'
                  }`}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-bold text-white">{song.name}</h3>
                          {song.isCompleted && (
                            <Badge className="bg-green-500 text-white">
                              <Trophy className="w-3 h-3 mr-1" suppressHydrationWarning />
                              COMPLETA
                            </Badge>
                          )}
                        </div>
                        <p className="text-gray-400 text-sm mb-3">{song.artist}</p>
                        <div className="flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-yellow-400" suppressHydrationWarning />
                            <span>Dificuldade {song.difficulty}</span>
                          </div>
                          {song.bestScore && (
                            <div className="flex items-center gap-1">
                              <Flame className="w-4 h-4 text-orange-400" suppressHydrationWarning />
                              <span>{song.bestScore.toLocaleString()}</span>
                            </div>
                          )}
                        </div>
                        {song.bestAccuracy && (
                          <div className="flex items-center gap-1 mt-2 text-sm text-green-400">
                            <Target className="w-3 h-3" suppressHydrationWarning />
                            <span>Melhor: {song.bestAccuracy.toFixed(1)}%</span>
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-gray-400">#{index + 1}</div>
                      </div>
                    </div>

                    {!canPlaySong(song) && song.requiredForUnlock && (
                      <div className="mb-4 p-3 bg-yellow-500/20 rounded-lg border border-yellow-500/30">
                        <p className="text-sm text-yellow-300">
                          Complete as músicas anteriores para desbloquear
                        </p>
                      </div>
                    )}

                    <Button
                      className={`w-full ${
                        song.isCompleted
                          ? 'bg-green-600 hover:bg-green-700'
                          : canPlaySong(song)
                          ? 'bg-purple-600 hover:bg-purple-700'
                          : 'bg-gray-600 cursor-not-allowed'
                      }`}
                      disabled={!canPlaySong(song)}
                      onClick={() => startSong(song.name)}
                    >
                      <div className="flex items-center gap-2">
                        {song.isCompleted ? (
                          <Trophy className="w-4 h-4" suppressHydrationWarning />
                        ) : canPlaySong(song) ? (
                          <Play className="w-4 h-4" suppressHydrationWarning />
                        ) : (
                          <Lock className="w-4 h-4" suppressHydrationWarning />
                        )}
                        <span>
                          {song.isCompleted ? 'Jogar Novamente' : canPlaySong(song) ? 'Jogar' : 'Bloqueado'}
                        </span>
                      </div>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div className="lg:col-span-1 space-y-6">
            <Card className="bg-slate-800/50 border-slate-700/50">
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

            <Card className="bg-slate-800/50 border-slate-700/50">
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
