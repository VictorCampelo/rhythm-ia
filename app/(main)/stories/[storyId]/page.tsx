"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { BookOpen, Star, Play, Lock, Trophy, Flame, Users, Target, Award, Bookmark, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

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
  const [currentPage, setCurrentPage] = useState(0);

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

  const nextPage = () => {
    if (story && currentPage < story.chaptersData.length - 1) {
      setCurrentPage(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 p-2 sm:p-4 md:p-6 lg:p-8">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse">
            <div className="h-16 bg-slate-700 rounded-lg mb-8"></div>
            <div className="bg-slate-800 rounded-2xl shadow-2xl p-8">
              <div className="h-64 bg-slate-700 rounded-lg"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!story) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 flex items-center justify-center p-4">
        <div className="text-center bg-slate-800 rounded-2xl shadow-2xl p-8 max-w-md border border-slate-700">
          <BookOpen className="w-16 h-16 text-purple-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-purple-300 mb-4">
            História Não Encontrada
          </h1>
          <p className="text-gray-400 mb-6">
            A história que você está procurando não existe ou não foi desbloqueada.
          </p>
          <Button
            onClick={() => router.push("/stories")}
            className="bg-purple-600 hover:bg-purple-700"
          >
            Ver outras histórias
          </Button>
        </div>
      </div>
    );
  }

  const currentChapter = story.chaptersData[currentPage];
  const isPlayable = canPlayChapter(currentChapter);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 p-2 sm:p-4 md:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="bg-slate-800 rounded-3xl shadow-2xl overflow-hidden border-2 border-slate-700">
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-4 sm:p-6 md:p-8 text-white">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <BookOpen className="w-8 h-8 sm:w-10 sm:h-10 text-purple-100 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2 break-words">
                  {story.title}
                </h1>
                <p className="text-purple-100 text-sm sm:text-base opacity-90">
                  {story.theme} • {story.chapters} Capítulos
                </p>
              </div>
              <div className="flex items-center gap-2 text-sm bg-white/20 px-3 py-1 rounded-full">
                <Trophy className="w-4 h-4" />
                <span>{story.completed}/{story.chapters}</span>
              </div>
            </div>
          </div>

          {!isLoggedIn && (
            <div className="bg-gradient-to-r from-yellow-900/30 to-orange-900/30 border-b-2 border-yellow-500/50 p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <Lock className="w-8 h-8 text-yellow-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-bold text-yellow-300 mb-1">Login Necessário</h3>
                  <p className="text-gray-400 text-sm">
                    Faça login para acessar os capítulos da história e salvar seu progresso!
                  </p>
                </div>
                <Button
                  onClick={() => window.location.href = '/auth/signin'}
                  className="bg-yellow-600 hover:bg-yellow-700 w-full sm:w-auto"
                >
                  Fazer Login
                </Button>
              </div>
            </div>
          )}

          <div className="flex flex-col lg:flex-row min-h-[600px]">
            <div className="flex-1 p-4 sm:p-6 md:p-8">
              <div className="bg-gradient-to-br from-slate-700/50 to-purple-900/30 rounded-2xl p-4 sm:p-6 md:p-8 h-full border border-slate-600">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center border-3 ${
                      currentChapter.isCompleted
                        ? "border-green-500 bg-green-900/50"
                        : isPlayable
                        ? "border-purple-500 bg-purple-900/50"
                        : "border-gray-500 bg-gray-800/50"
                    }`}>
                      {currentChapter.isCompleted ? (
                        <Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400" />
                      ) : isPlayable ? (
                        <Play className="w-5 h-5 sm:w-6 sm:h-6 text-purple-400" />
                      ) : (
                        <Lock className="w-5 h-5 sm:w-6 sm:h-6 text-gray-400" />
                      )}
                    </div>
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-purple-300">
                        Capítulo {currentPage + 1}
                      </h2>
                      <p className="text-gray-400 text-sm">
                        {currentChapter.title}
                      </p>
                    </div>
                  </div>
                  <div className="text-right text-sm text-purple-400">
                    {currentPage + 1} de {story.chapters}
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="prose prose-purple max-w-none">
                    <p className="text-gray-300 leading-relaxed text-sm sm:text-base">
                      {currentChapter.description}
                    </p>
                  </div>

                  <div className="bg-slate-800/80 rounded-xl p-4 sm:p-6 border border-slate-600">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-purple-300 text-lg mb-1">
                          {currentChapter.songName}
                        </h3>
                        <p className="text-gray-400 text-sm">
                          por {currentChapter.artist}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < currentChapter.difficulty
                                ? "text-yellow-400 fill-current"
                                : "text-gray-600"
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    {currentChapter.isCompleted && currentChapter.bestScore && (
                      <div className="flex flex-wrap gap-4 text-sm text-gray-300 mb-4">
                        <div className="flex items-center gap-1">
                          <Trophy className="w-4 h-4 text-yellow-400" />
                          <span>Melhor: {currentChapter.bestScore.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Target className="w-4 h-4 text-green-400" />
                          <span>{currentChapter.bestAccuracy?.toFixed(1)}%</span>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2 mb-4">
                      {currentChapter.rewards.map((reward, index) => (
                        <Badge
                          key={index}
                          className="bg-purple-900/50 text-purple-300 border-purple-500/30 text-xs"
                        >
                          <Award className="w-3 h-3 mr-1" />
                          {reward}
                        </Badge>
                      ))}
                    </div>

                    <Button
                      size="lg"
                      className={`w-full ${
                        currentChapter.isCompleted
                          ? "bg-green-600 hover:bg-green-700"
                          : isPlayable
                          ? "bg-purple-600 hover:bg-purple-700"
                          : "bg-gray-600"
                      }`}
                      disabled={!isPlayable}
                      onClick={() => startChapter(currentChapter.songName)}
                    >
                      {currentChapter.isCompleted ? "Jogar Novamente" : "Jogar Capítulo"}
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="w-full lg:w-80 bg-gradient-to-b from-slate-800/80 to-purple-900/50 p-4 sm:p-6 border-t-2 lg:border-t-0 lg:border-l-2 border-slate-600">
              <div className="space-y-4 sm:space-y-6">
                <Card className="bg-slate-800/80 border-slate-600">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-purple-300 text-lg">
                      <Award className="w-5 h-5 text-yellow-400" />
                      Recompensas
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {story.rewards.map((reward, index) => (
                      <div key={index} className="flex items-center gap-3 p-2 bg-slate-700/50 rounded-lg">
                        <div className="w-6 h-6 bg-yellow-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                          <Trophy className="w-3 h-3 text-yellow-400" />
                        </div>
                        <span className="text-xs sm:text-sm font-medium text-gray-300 break-words">
                          {reward}
                        </span>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className="bg-slate-800/80 border-slate-600">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-purple-300 text-lg">
                      <Bookmark className="w-5 h-5 text-purple-400" />
                      Progresso
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Completados</span>
                      <span className="font-medium text-gray-300">{story.completed}/{story.chapters}</span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-2">
                      <div
                        className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${(story.completed / story.chapters) * 100}%` }}
                      />
                    </div>
                    <div className="text-center text-sm font-medium text-purple-300">
                      {((story.completed / story.chapters) * 100).toFixed(0)}% Concluído
                    </div>
                  </CardContent>
                </Card>

                <div className="grid grid-cols-2 gap-2">
                  {story.chaptersData.map((chapter, index) => (
                    <button
                      key={chapter.id}
                      onClick={() => setCurrentPage(index)}
                      className={`p-2 rounded-lg text-xs font-medium transition-all ${
                        index === currentPage
                          ? "bg-purple-600 text-white"
                          : chapter.isCompleted
                          ? "bg-green-800/50 text-green-300 hover:bg-green-700/50"
                          : canPlayChapter(chapter)
                          ? "bg-slate-700/50 text-purple-300 hover:bg-slate-600/50"
                          : "bg-gray-800/50 text-gray-500"
                      }`}
                    >
                      Cap. {index + 1}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-slate-800/80 to-purple-900/50 p-4 sm:p-6 border-t-2 border-slate-600">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <Button
                variant="outline"
                onClick={prevPage}
                disabled={currentPage === 0}
                className="border-purple-500/50 text-purple-300 hover:bg-purple-900/30 w-full sm:w-auto"
              >
                <ChevronLeft className="w-4 h-4 mr-2" />
                Capítulo Anterior
              </Button>

              <div className="flex items-center gap-2 text-sm text-purple-400">
                <BookOpen className="w-4 h-4" />
                <span>Página {currentPage + 1} de {story.chapters}</span>
              </div>

              <Button
                variant="outline"
                onClick={nextPage}
                disabled={currentPage === story.chapters - 1}
                className="border-purple-500/50 text-purple-300 hover:bg-purple-900/30 w-full sm:w-auto"
              >
                Próximo Capítulo
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Button
            variant="outline"
            onClick={() => router.push('/stories')}
            className="border-purple-500/50 text-purple-300 hover:bg-purple-900/30"
          >
            Voltar às Histórias
          </Button>
        </div>
      </div>
    </div>
  );
}
