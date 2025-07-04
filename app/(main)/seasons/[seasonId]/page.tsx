"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { Progress } from "@/app/components/ui/progress";
import { Crown, Star, Play, Lock, Trophy, Flame, Users, Target, Award, Zap, Sparkles, ArrowRight, Calendar, Gift } from "lucide-react";
import { AnimatedBackground } from "../../../components/AnimatedBackground";

interface SeasonSong {
  id: string;
  name: string;
  artist: string;
  difficulty: number;
  isCompleted: boolean;
  bestScore?: number;
  bestAccuracy?: number;
  requiredForUnlock?: string[];
  rewards: string[];
  description: string;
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
  color: string;
  icon: string;
}

const SEASONS_DATA: Record<string, Season> = {
  "season-1": {
    id: "season-1",
    name: "Temporada 1: Início da Jornada",
    theme: "Rock Clássico",
    description: "Prove que você tem o que é preciso para se tornar um verdadeiro mestre da guitarra. Esta temporada irá testar suas habilidades desde os primeiros acordes até os solos mais complexos.",
    startDate: "2024-01-01",
    endDate: "2024-03-31",
    isActive: true,
    progress: 75,
    totalSongs: 8,
    completedSongs: 6,
    rewards: ["Tema Dourado", "Avatar Exclusivo", "1000 Pontos", "Título 'Rock Master'"],
    color: "purple",
    icon: "🎸",
    songs: [
      {
        id: "song-1",
        name: "Are You Ready for Me Baby",
        artist: "Funky Giraffe",
        difficulty: 4,
        isCompleted: true,
        bestScore: 85000,
        bestAccuracy: 95.2,
        rewards: ["Medalha de Bronze", "100 Pontos"],
        description: "Um clássico do funk que irá testar sua sincronização rítmica."
      },
      {
        id: "song-2",
        name: "Break It Down",
        artist: "Ikoliks",
        difficulty: 5,
        isCompleted: true,
        bestScore: 92000,
        bestAccuracy: 97.8,
        rewards: ["Medalha de Prata", "200 Pontos"],
        description: "Riffs poderosos que exigem precisão e velocidade."
      },
      {
        id: "song-3",
        name: "Black Hole Blues",
        artist: "Itamar Haluts",
        difficulty: 3,
        isCompleted: true,
        bestScore: 78000,
        bestAccuracy: 92.1,
        rewards: ["Medalha de Ouro", "500 Pontos"],
        description: "Blues melódico com solos expressivos."
      },
      {
        id: "song-4",
        name: "Time to Move",
        artist: "MooveKa",
        difficulty: 3,
        isCompleted: true,
        bestScore: 88000,
        bestAccuracy: 94.5,
        rewards: ["Medalha de Platina", "750 Pontos"],
        description: "Ritmo contagiante que fará você se mover."
      },
      {
        id: "song-5",
        name: "Bad Girls",
        artist: "WEARETHEGOOD",
        difficulty: 4,
        isCompleted: true,
        bestScore: 76000,
        bestAccuracy: 91.3,
        rewards: ["Medalha de Diamante", "1000 Pontos"],
        description: "Rock energético com batidas poderosas."
      },
      {
        id: "song-6",
        name: "Sweatshirts",
        artist: "Noa Mazar",
        difficulty: 1,
        isCompleted: true,
        bestScore: 95000,
        bestAccuracy: 98.7,
        rewards: ["Medalha de Bronze", "100 Pontos"],
        description: "Uma introdução suave ao mundo do ritmo."
      },
      {
        id: "song-7",
        name: "Kissing the Moon",
        artist: "Skygaze",
        difficulty: 2,
        isCompleted: false,
        requiredForUnlock: ["song-6"],
        rewards: ["Medalha de Prata", "200 Pontos"],
        description: "Melodia celestial que testará sua sensibilidade."
      },
      {
        id: "song-8",
        name: "Abraços e Beijo",
        artist: "Gil Felix",
        difficulty: 2,
        isCompleted: false,
        requiredForUnlock: ["song-7"],
        rewards: ["Medalha de Ouro", "500 Pontos"],
        description: "Romance e ritmo se encontram nesta canção."
      }
    ]
  },
  "season-2": {
    id: "season-2",
    name: "Temporada 2: Era Digital",
    theme: "Synthwave",
    description: "Entre no futuro com sintetizadores e batidas eletrônicas. Esta temporada irá transformar você em um mestre do ritmo digital.",
    startDate: "2024-04-01",
    endDate: "2024-06-30",
    isActive: false,
    progress: 0,
    totalSongs: 6,
    completedSongs: 0,
    rewards: ["Efeitos Neon", "Título 'Digital Master'", "2000 Pontos", "Avatar Cyberpunk"],
    color: "cyan",
    icon: "🎹",
    songs: [
      {
        id: "song-1",
        name: "Sweatshirts",
        artist: "Noa Mazar",
        difficulty: 1,
        isCompleted: false,
        rewards: ["Medalha de Bronze", "100 Pontos"],
        description: "Batidas eletrônicas básicas para começar."
      },
      {
        id: "song-2",
        name: "Kissing the Moon",
        artist: "Skygaze",
        difficulty: 2,
        isCompleted: false,
        requiredForUnlock: ["song-1"],
        rewards: ["Medalha de Prata", "200 Pontos"],
        description: "Sintetizadores atmosféricos."
      }
    ]
  }
};

export default function SeasonPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const [season, setSeason] = useState<Season | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSong, setSelectedSong] = useState<SeasonSong | null>(null);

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

  const startSong = (song: SeasonSong) => {
    if (!isLoggedIn) {
      alert("Faça login para jogar músicas da temporada!");
      return;
    }
    const fullSongName = `${song.artist} - ${song.name}`;
    router.push(`/game?songName=${encodeURIComponent(fullSongName)}`);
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
      <div className="bg-gradient-to-br from-slate-900 to-gray-900 text-white p-2 sm:p-4 md:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 sm:h-10 md:h-12 bg-gray-700 rounded-lg mb-4 sm:mb-6"></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-32 sm:h-40 md:h-48 bg-gray-700 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!season) {
    return (
      <div className="flex items-center justify-center p-4 sm:p-6 md:p-8 min-h-screen">
        <div className="text-center max-w-md mx-auto">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-red-400 mb-4">
            Temporada Não Encontrada
          </h1>
          <p className="text-sm sm:text-base text-gray-400 mb-6 sm:mb-8">
            A temporada que você está procurando não existe ou não foi iniciada.
          </p>
          <Button onClick={() => router.push("/songs")} className="w-full sm:w-auto">
            Ver outras temporadas
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-gray-900 text-white relative overflow-hidden">
      <AnimatedBackground />
      <div className="relative z-10 p-2 sm:p-4 md:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <header
            className="text-center mb-6 sm:mb-8 md:mb-12 rounded-xl bg-slate-900/50 p-4 sm:p-6 md:p-8 border border-slate-800 shadow-2xl shadow-purple-500/10 backdrop-blur-sm"
          >
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 mb-3 sm:mb-4">
              <div className="text-2xl sm:text-3xl md:text-4xl animate-bounce">{season.icon}</div>
              <Crown
                className={`w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 ${
                  season.isActive ? "text-yellow-400 animate-pulse" : "text-gray-500"
                }`}
              />
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent text-center">
                {season.name}
              </h1>
            </div>
            <p className="text-sm sm:text-base md:text-lg text-gray-400 mb-4 sm:mb-6 max-w-3xl mx-auto px-2">
              {season.description}
            </p>
            <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-x-4 sm:gap-x-6 gap-y-2 text-xs sm:text-sm text-gray-400">
              <div className="flex items-center gap-1 sm:gap-2">
                <Target className="w-3 h-3 sm:w-4 sm:h-4 animate-pulse" />
                <span>Tema: {season.theme}</span>
              </div>
              <div className="flex items-center gap-1 sm:gap-2">
                <Calendar className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">{season.startDate} - {season.endDate}</span>
                <span className="sm:hidden">Período da temporada</span>
              </div>
              <div className="flex items-center gap-1 sm:gap-2">
                <Trophy className="w-3 h-3 sm:w-4 sm:h-4" />
                <span>{season.completedSongs}/{season.totalSongs} Completadas</span>
              </div>
            </div>
          </header>

          {!isLoggedIn && (
            <Card className="mb-6 sm:mb-8 p-3 sm:p-4 md:p-6 bg-gradient-to-r from-yellow-900/20 to-orange-900/20 border-yellow-500/50 backdrop-blur-sm">
              <CardContent className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 p-0">
                <Lock className="w-6 h-6 sm:w-8 sm:h-8 text-yellow-400 animate-pulse flex-shrink-0" />
                <div className="flex-1 text-center sm:text-left">
                  <h3 className="text-base sm:text-lg font-bold text-yellow-300 mb-1">Login Necessário</h3>
                  <p className="text-gray-400 text-xs sm:text-sm">
                    Faça login para acessar as músicas da temporada e salvar seu progresso!
                  </p>
                </div>
                <Button
                  onClick={() => router.push('/auth/signin')}
                  className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 w-full sm:w-auto"
                  size="sm"
                >
                  Fazer Login
                </Button>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 sm:gap-8 items-start">
            <div className="xl:col-span-2 order-2 xl:order-1">
              <div className="relative w-full">
                <div className="hidden sm:block absolute left-6 md:left-8 top-0 h-full w-1 bg-gradient-to-b from-purple-500 to-pink-500 rounded-full animate-pulse" />

                <div className="space-y-4 sm:space-y-6 md:space-y-8">
                  {season.songs.map((song, index) => {
                    const isPlayable = canPlaySong(song);
                    return (
                      <div
                        key={song.id}
                        className="relative flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 md:gap-6 group"
                      >
                        <div
                          className={`z-10 flex h-12 w-12 sm:h-14 sm:w-14 md:h-16 md:w-16 flex-shrink-0 items-center justify-center rounded-full border-4 transition-all duration-300 self-center sm:self-auto ${
                            song.isCompleted
                              ? "border-green-500 bg-green-900/50 shadow-lg shadow-green-500/20"
                              : isPlayable
                              ? "border-purple-500 bg-purple-900/50 group-hover:scale-110 shadow-lg shadow-purple-500/20"
                              : "border-gray-600 bg-gray-800/50"
                          }`}
                        >
                          {song.isCompleted ? (
                            <Trophy className="h-5 w-5 sm:h-6 sm:w-6 md:h-7 md:w-7 text-yellow-400 animate-bounce" />
                          ) : isPlayable ? (
                            <Play className="h-5 w-5 sm:h-6 sm:w-6 md:h-7 md:w-7 text-white group-hover:scale-110" />
                          ) : (
                            <Lock className="h-5 w-5 sm:h-6 sm:w-6 md:h-7 md:w-7 text-gray-400" />
                          )}
                        </div>
                        <Card
                          className={`w-full transition-all duration-300 backdrop-blur-sm ${
                            song.isCompleted
                              ? "border-green-800/80 bg-slate-900/50 shadow-lg shadow-green-500/10"
                              : isPlayable
                              ? "border-purple-800/80 bg-slate-900/50 group-hover:border-purple-600 group-hover:shadow-lg group-hover:shadow-purple-500/20"
                              : "border-gray-800 bg-slate-900/30 opacity-60"
                          }`}
                        >
                          <CardContent className="p-3 sm:p-4 md:p-6">
                            <div className="flex flex-col lg:flex-row items-start justify-between gap-3 lg:gap-4">
                              <div className="flex-1 space-y-2 sm:space-y-3 w-full">
                                <div>
                                  <h3 className="font-bold text-white text-base sm:text-lg group-hover:text-purple-300 transition-colors">
                                    {song.name}
                                  </h3>
                                  <p className="text-xs sm:text-sm text-gray-400">
                                    {song.artist}
                                  </p>
                                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                                    {song.description}
                                  </p>
                                </div>

                                <div className="space-y-2">
                                  <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-400">
                                    <div className="flex items-center gap-1 sm:gap-1.5">
                                      <Star
                                        className="h-3 w-3 sm:h-4 sm:w-4 text-yellow-400"
                                      />
                                      <span>Dificuldade {song.difficulty}</span>
                                    </div>
                                    <div className="flex items-center gap-1 sm:gap-1.5">
                                      <Flame
                                        className="h-3 w-3 sm:h-4 sm:w-4 text-orange-400"
                                      />
                                      <span>#{index + 1}</span>
                                    </div>
                                  </div>

                                  {song.isCompleted && song.bestScore && (
                                    <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-300">
                                      <div className="flex items-center gap-1">
                                        <Trophy className="h-3 w-3 text-yellow-400" />
                                        <span>Melhor: {song.bestScore.toLocaleString()}</span>
                                      </div>
                                      <div className="flex items-center gap-1">
                                        <Target className="h-3 w-3 text-green-400" />
                                        <span>{song.bestAccuracy?.toFixed(1)}%</span>
                                      </div>
                                    </div>
                                  )}

                                  <div className="flex flex-wrap gap-1 sm:gap-2">
                                    {song.rewards.map((reward, rewardIndex) => (
                                      <Badge
                                        key={rewardIndex}
                                        variant="outline"
                                        className="border-purple-500/30 bg-purple-950/50 text-purple-300 text-xs"
                                      >
                                        <Award className="mr-1 h-2 w-2 sm:h-3 sm:w-3" />
                                        <span className="truncate">{reward}</span>
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              <Button
                                size={window.innerWidth < 640 ? "sm" : "lg"}
                                className={`w-full lg:w-auto lg:ml-4 transition-all duration-300 ${
                                  song.isCompleted
                                    ? "bg-green-600 hover:bg-green-500 hover:scale-105"
                                    : isPlayable
                                    ? "bg-purple-600 hover:bg-purple-500 hover:scale-105"
                                    : "bg-gray-700"
                                }`}
                                disabled={!isPlayable}
                                onClick={() => startSong(song)}
                              >
                                <span className="hidden sm:inline">
                                  {song.isCompleted
                                    ? "Jogar Novamente"
                                    : "Jogar"}
                                </span>
                                <span className="sm:hidden">
                                  {song.isCompleted ? "Repetir" : "Jogar"}
                                </span>
                                <ArrowRight className="ml-1 sm:ml-2 h-3 w-3 sm:h-4 sm:w-4" />
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="xl:col-span-1 order-1 xl:order-2 space-y-4 sm:space-y-6 xl:sticky xl:top-8">
              <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-sm">
                <CardHeader className="pb-3 sm:pb-4">
                  <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
                    <Award className="text-yellow-400 animate-pulse w-4 h-4 sm:w-5 sm:h-5" />
                    Recompensas da Temporada
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 sm:space-y-3">
                  {season.rewards.map((reward, index) => (
                    <div key={index} className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 bg-slate-700/50 rounded-lg hover:bg-slate-600/50 transition-colors">
                      <div className="w-6 h-6 sm:w-8 sm:h-8 bg-yellow-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Trophy className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-400" />
                      </div>
                      <span className="text-xs sm:text-sm font-medium text-white truncate">{reward}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-sm">
                <CardHeader className="pb-3 sm:pb-4">
                  <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
                    <Users className="text-blue-400 w-4 h-4 sm:w-5 sm:h-5" />
                    Estatísticas da Temporada
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 sm:space-y-3">
                  <div className="flex justify-between">
                    <span className="text-xs sm:text-sm text-gray-400">Músicas Completadas</span>
                    <span className="text-xs sm:text-sm font-medium">{season.completedSongs}/{season.totalSongs}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xs sm:text-sm text-gray-400">Progresso</span>
                    <span className="text-xs sm:text-sm font-medium">{season.progress}%</span>
                  </div>
                  <Progress
                    value={season.progress}
                    className="h-2 w-full bg-slate-800"
                  />
                  <div className="flex justify-between">
                    <span className="text-xs sm:text-sm text-gray-400">Status</span>
                    <Badge variant={season.isActive ? "default" : "secondary"} className="text-xs">
                      {season.isActive ? "ATIVA" : "EM BREVE"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-sm">
                <CardHeader className="pb-3 sm:pb-4">
                  <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
                    <Sparkles className="text-purple-400 w-4 h-4 sm:w-5 sm:h-5" />
                    Próximos Passos
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-xs sm:text-sm text-gray-400">
                    Complete todas as músicas para desbloquear a recompensa final e provar sua maestria!
                  </p>
                  <Button
                    variant="outline"
                    className="w-full mt-3"
                    onClick={() => router.push('/songs')}
                    size="sm"
                  >
                    Ver Outras Temporadas
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
