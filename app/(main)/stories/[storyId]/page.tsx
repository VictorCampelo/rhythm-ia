"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { BookOpen, Star, Play, Lock, Trophy, Flame, Users, Target, Award, Bookmark, ArrowRight } from "lucide-react";

interface StoryChapter {
  id: string;
  title: string;
  description: string;
  songName: string;
  artist: string;
  difficulty: number;
  isCompleted: boolean;
  bestScore?: number;
  bestAccuracy?: number;
  requiredForUnlock?: string[];
  rewards: string[];
}

interface Story {
  id: string;
  title: string;
  description: string;
  theme: string;
  chapters: number;
  completed: number;
  rewards: string[];
  isUnlocked: boolean;
  chaptersData: StoryChapter[];
}

const STORIES_DATA: Record<string, Story> = {
  "story-1": {
    id: "story-1",
    title: "A Ascensão do Guitar Hero",
    description: "Prove que você tem o que é preciso para se tornar um verdadeiro mestre da guitarra. Esta jornada épica irá testar suas habilidades desde os primeiros acordes até os solos mais complexos.",
    theme: "Rock Clássico",
    chapters: 5,
    completed: 3,
    rewards: ["Guitarra Dourada", "Título 'Guitar Master'", "2000 Pontos"],
    isUnlocked: true,
    chaptersData: [
      {
        id: "chapter-1",
        title: "Primeiros Acordes",
        description: "Aprenda os fundamentos do rock clássico com acordes básicos e progressões simples.",
        songName: "Are You Ready for Me Baby",
        artist: "Funky Giraffe",
        difficulty: 2,
        isCompleted: true,
        bestScore: 85000,
        bestAccuracy: 95.2,
        rewards: ["Medalha de Bronze", "100 Pontos"]
      },
      {
        id: "chapter-2",
        title: "Riffs Poderosos",
        description: "Domine os riffs mais icônicos e desenvolva sua técnica de palhetada.",
        songName: "Break It Down",
        artist: "Ikoliks",
        difficulty: 3,
        isCompleted: true,
        bestScore: 92000,
        bestAccuracy: 97.8,
        rewards: ["Medalha de Prata", "200 Pontos"]
      },
      {
        id: "chapter-3",
        title: "Solo Épico",
        description: "Desafie-se com solos complexos e melódicos que testarão sua precisão.",
        songName: "Black Hole Blues",
        artist: "Itamar Haluts",
        difficulty: 4,
        isCompleted: true,
        bestScore: 78000,
        bestAccuracy: 92.1,
        rewards: ["Medalha de Ouro", "500 Pontos"]
      },
      {
        id: "chapter-4",
        title: "Velocidade Suprema",
        description: "Teste sua velocidade e precisão com riffs rápidos e técnicas avançadas.",
        songName: "Time to Move",
        artist: "MooveKa",
        difficulty: 5,
        isCompleted: false,
        requiredForUnlock: ["chapter-3"],
        rewards: ["Guitarra Elétrica", "1000 Pontos"]
      },
      {
        id: "chapter-5",
        title: "Mestre do Rock",
        description: "O desafio final para provar sua maestria. Este é o teste definitivo de suas habilidades.",
        songName: "Bad Girls",
        artist: "WEARETHEGOOD",
        difficulty: 5,
        isCompleted: false,
        requiredForUnlock: ["chapter-4"],
        rewards: ["Título 'Guitar Master'", "2000 Pontos"]
      }
    ]
  },
  "story-2": {
    id: "story-2",
    title: "O Desafio do Ritmo",
    description: "Supere desafios cada vez mais difíceis e descubra novos ritmos. Esta jornada eletrônica irá transformar você em um verdadeiro mestre do ritmo.",
    theme: "Eletrônica",
    chapters: 8,
    completed: 0,
    rewards: ["Bateria Elétrica", "Título 'Rhythm King'", "3000 Pontos"],
    isUnlocked: false,
    chaptersData: [
      {
        id: "chapter-1",
        title: "Batidas Básicas",
        description: "Aprenda os fundamentos do ritmo eletrônico com batidas simples e progressivas.",
        songName: "Sweatshirts",
        artist: "Noa Mazar",
        difficulty: 1,
        isCompleted: false,
        rewards: ["Medalha de Bronze", "100 Pontos"]
      },
      {
        id: "chapter-2",
        title: "Sintetizadores",
        description: "Explore o mundo dos sintetizadores e desenvolva sua sensibilidade rítmica.",
        songName: "Kissing the Moon",
        artist: "Skygaze",
        difficulty: 2,
        isCompleted: false,
        requiredForUnlock: ["chapter-1"],
        rewards: ["Medalha de Prata", "200 Pontos"]
      }
    ]
  }
};

export default function StoryPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const [story, setStory] = useState<Story | null>(null);
  const [loading, setLoading] = useState(true);

  const storyId = params.storyId as string;
  const isLoggedIn = !!session?.user;

  useEffect(() => {
    const fetchStoryData = () => {
      const storyData = STORIES_DATA[storyId];
      if (storyData) {
        setStory(storyData);
      }
      setLoading(false);
    };
    fetchStoryData();
  }, [storyId]);

  const startChapter = (songName: string) => {
    if (!isLoggedIn) {
      alert("Faça login para jogar capítulos da história!");
      return;
    }
    window.location.href = `/game?songName=${encodeURIComponent(songName)}`;
  };

  const canPlayChapter = (chapter: StoryChapter) => {
    if (!isLoggedIn) return false;
    if (!chapter.requiredForUnlock) return true;
    return chapter.requiredForUnlock.every(requiredChapterId => {
      const requiredChapter = story?.chaptersData.find(c => c.id === requiredChapterId);
      return requiredChapter?.isCompleted;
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

  if (!story) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-red-400 mb-4">
            História Não Encontrada
          </h1>
          <p className="text-gray-400 mb-8">
            A história que você está procurando não existe ou não foi desbloqueada.
          </p>
          <Button onClick={() => (window.location.href = "/stories")}>
            Ver outras histórias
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
            <BookOpen
              className={`w-8 h-8 ${
                story.isUnlocked ? "text-purple-400" : "text-gray-500"
              }`}
            />
            <h1 className="text-4xl lg:text-5xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              {story.title}
            </h1>
          </div>
          <p className="text-lg text-gray-400 mb-6 max-w-3xl mx-auto">
            {story.description}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-gray-400">
            <div className="flex items-center gap-2">
              <Target />
              <span>Tema: {story.theme}</span>
            </div>
            <div className="flex items-center gap-2">
              <Bookmark />
              <span>{story.chapters} Capítulos</span>
            </div>
            <div className="flex items-center gap-2">
              <Trophy />
              <span>{story.completed} Completados</span>
            </div>
          </div>
        </header>

        {!isLoggedIn && (
          <Card className="mb-8 p-6 bg-gradient-to-r from-yellow-900/20 to-orange-900/20 border-yellow-500/50">
            <CardContent className="flex items-center gap-4">
              <Lock className="w-8 h-8 text-yellow-400" />
              <div className="flex-1">
                <h3 className="text-lg font-bold text-yellow-300 mb-1">Login Necessário</h3>
                <p className="text-gray-400 text-sm">
                  Faça login para acessar os capítulos da história e salvar seu progresso!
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
                {story.chaptersData.map((chapter, index) => {
                  const isPlayable = canPlayChapter(chapter);
                  return (
                    <div
                      key={chapter.id}
                      className="relative flex items-center gap-6 group"
                    >
                      <div
                        className={`z-10 flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-full border-4 transition-all duration-300 ${
                          chapter.isCompleted
                            ? "border-green-500 bg-green-900/50"
                            : isPlayable
                            ? "border-purple-500 bg-purple-900/50 group-hover:scale-110"
                            : "border-gray-600 bg-gray-800/50"
                        }`}
                      >
                        {chapter.isCompleted ? (
                          <Trophy className="h-7 w-7 text-yellow-400" />
                        ) : isPlayable ? (
                          <Play className="h-7 w-7 text-white" />
                        ) : (
                          <Lock className="h-7 w-7 text-gray-400" />
                        )}
                      </div>
                      <Card
                        className={`w-full transition-all duration-300 ${
                          chapter.isCompleted
                            ? "border-green-800/80 bg-slate-900/50"
                            : isPlayable
                            ? "border-purple-800/80 bg-slate-900/50 group-hover:border-purple-600"
                            : "border-gray-800 bg-slate-900/30 opacity-60"
                        }`}
                      >
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between">
                            <div className="flex-1 space-y-3">
                              <div>
                                <h3 className="font-bold text-white text-lg">
                                  {chapter.title}
                                </h3>
                                <p className="text-sm text-gray-400 mt-1">
                                  {chapter.description}
                                </p>
                              </div>

                              <div className="space-y-2">
                                <div className="flex items-center gap-4 text-sm text-gray-400">
                                  <div className="flex items-center gap-1.5">
                                    <Star
                                      className="h-4 w-4 text-yellow-400"
                                    />
                                    <span>Dificuldade {chapter.difficulty}</span>
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                    <Flame
                                      className="h-4 w-4 text-orange-400"
                                    />
                                    <span>{chapter.songName}</span>
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                    <Users
                                      className="h-4 w-4 text-blue-400"
                                    />
                                    <span>{chapter.artist}</span>
                                  </div>
                                </div>

                                {chapter.isCompleted && chapter.bestScore && (
                                  <div className="flex items-center gap-4 text-sm text-gray-300">
                                    <div className="flex items-center gap-1">
                                      <Trophy className="h-3 w-3 text-yellow-400" />
                                      <span>Melhor: {chapter.bestScore.toLocaleString()}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <Target className="h-3 w-3 text-green-400" />
                                      <span>{chapter.bestAccuracy?.toFixed(1)}%</span>
                                    </div>
                                  </div>
                                )}

                                <div className="flex flex-wrap gap-2">
                                  {chapter.rewards.map((reward, rewardIndex) => (
                                    <Badge
                                      key={rewardIndex}
                                      variant="outline"
                                      className="border-purple-500/30 bg-purple-950/50 text-purple-300 text-xs"
                                    >
                                      <Award className="mr-1 h-3 w-3" />
                                      {reward}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            </div>

                            <Button
                              size="lg"
                              className={`ml-4 ${
                                chapter.isCompleted
                                  ? "bg-green-600 hover:bg-green-500"
                                  : isPlayable
                                  ? "bg-purple-600 hover:bg-purple-500"
                                  : "bg-gray-700"
                              }`}
                              disabled={!isPlayable}
                              onClick={() => startChapter(chapter.songName)}
                            >
                              {chapter.isCompleted
                                ? "Jogar Novamente"
                                : "Jogar"}
                              <ArrowRight className="ml-2 h-4 w-4" />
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

          <div className="lg:col-span-1 space-y-6 sticky top-8">
            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="text-yellow-400" />
                  Recompensas da História
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {story.rewards.map((reward, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-slate-700/50 rounded-lg">
                    <div className="w-8 h-8 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                      <Trophy className="w-4 h-4 text-yellow-400" />
                    </div>
                    <span className="text-sm font-medium text-white">{reward}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="text-blue-400" />
                  Progresso da História
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-400">Capítulos Completados</span>
                  <span className="text-sm font-medium">{story.completed}/{story.chapters}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-400">Progresso</span>
                  <span className="text-sm font-medium">{((story.completed / story.chapters) * 100).toFixed(0)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-400">Status</span>
                  <Badge variant={story.isUnlocked ? "default" : "secondary"}>
                    {story.isUnlocked ? "DISPONÍVEL" : "BLOQUEADO"}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="text-purple-400" />
                  Próximos Passos
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm text-gray-400">
                  Complete todos os capítulos para desbloquear a recompensa final e provar sua maestria!
                </p>
                <Button
                  variant="outline"
                  className="w-full mt-3"
                  onClick={() => router.push('/stories')}
                >
                  Ver Outras Histórias
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
