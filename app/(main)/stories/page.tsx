"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { Progress } from "@/app/components/ui/progress";
import { BookOpen, Play, Lock, Trophy, Award } from "lucide-react";
import { AnimatedBackground } from "../../components/AnimatedBackground";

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

const STORIES_DATA: Story[] = [
  {
    id: "story-1",
    title: "A Ascensão do Guitar Hero",
    description: "Prove que você tem o que é preciso para se tornar um verdadeiro mestre da guitarra.",
    theme: "Rock Clássico",
    chapters: 5,
    completed: 3,
    rewards: ["Guitarra Dourada", "Título 'Guitar Master'", "2000 Pontos"],
    isUnlocked: true,
    chaptersData: [
      {
        id: "chapter-1",
        title: "Primeiros Acordes",
        description: "Aprenda os fundamentos do rock clássico",
        songName: "Are You Ready for Me Baby",
        artist: "Funky Giraffe",
        difficulty: 2,
        isCompleted: true,
        bestScore: 85000,
        bestAccuracy: 95.2,
        rewards: ["Medalha de Bronze"]
      },
      {
        id: "chapter-2",
        title: "Riffs Poderosos",
        description: "Domine os riffs mais icônicos",
        songName: "Break It Down",
        artist: "Ikoliks",
        difficulty: 3,
        isCompleted: true,
        bestScore: 92000,
        bestAccuracy: 97.8,
        rewards: ["Medalha de Prata"]
      },
      {
        id: "chapter-3",
        title: "Solo Épico",
        description: "Desafie-se com solos complexos",
        songName: "Black Hole Blues",
        artist: "Itamar Haluts",
        difficulty: 4,
        isCompleted: true,
        bestScore: 78000,
        bestAccuracy: 92.1,
        rewards: ["Medalha de Ouro"]
      },
      {
        id: "chapter-4",
        title: "Velocidade Suprema",
        description: "Teste sua velocidade e precisão",
        songName: "Time to Move",
        artist: "MooveKa",
        difficulty: 5,
        isCompleted: false,
        requiredForUnlock: ["chapter-3"],
        rewards: ["Guitarra Elétrica"]
      },
      {
        id: "chapter-5",
        title: "Mestre do Rock",
        description: "O desafio final para provar sua maestria",
        songName: "Bad Girls",
        artist: "WEARETHEGOOD",
        difficulty: 5,
        isCompleted: false,
        requiredForUnlock: ["chapter-4"],
        rewards: ["Título 'Guitar Master'"]
      }
    ]
  },
  {
    id: "story-2",
    title: "O Desafio do Ritmo",
    description: "Supere desafios cada vez mais difíceis e descubra novos ritmos.",
    theme: "Eletrônica",
    chapters: 8,
    completed: 0,
    rewards: ["Bateria Elétrica", "Título 'Rhythm King'", "3000 Pontos"],
    isUnlocked: false,
    chaptersData: [
      {
        id: "chapter-1",
        title: "Batidas Básicas",
        description: "Aprenda os fundamentos do ritmo eletrônico",
        songName: "Sweatshirts",
        artist: "Noa Mazar",
        difficulty: 1,
        isCompleted: false,
        rewards: ["Medalha de Bronze"]
      },
      {
        id: "chapter-2",
        title: "Sintetizadores",
        description: "Explore o mundo dos sintetizadores",
        songName: "Kissing the Moon",
        artist: "Skygaze",
        difficulty: 2,
        isCompleted: false,
        requiredForUnlock: ["chapter-1"],
        rewards: ["Medalha de Prata"]
      }
    ]
  }
];

function StoriesPageContent() {
  const [activeTab, setActiveTab] = useState<'active' | 'locked' | 'completed'>('active');
  const router = useRouter();
  const { data: session } = useSession();

  const isLoggedIn = !!session?.user;

  const activeStories = STORIES_DATA.filter(story => story.isUnlocked && story.completed < story.chapters);
  const lockedStories = STORIES_DATA.filter(story => !story.isUnlocked);
  const completedStories = STORIES_DATA.filter(story => story.isUnlocked && story.completed === story.chapters);

  const renderStoryCard = (story: Story) => (
    <Card
      key={story.id}
      className={`group relative overflow-hidden transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-purple-500/20 hover:-translate-y-1 ${
        story.isUnlocked
          ? "border-purple-500/50 bg-gradient-to-br from-slate-900 via-purple-950/50 to-slate-900"
          : "border-gray-800 bg-slate-900/50"
      }`}
    >
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-3 text-lg">
            <BookOpen
              className={`h-6 w-6 transition-transform duration-300 group-hover:rotate-12 ${
                story.isUnlocked ? "text-purple-400" : "text-gray-600"
              }`}
            />
            {story.title}
          </CardTitle>
          <Badge
            variant={story.isUnlocked ? "default" : "secondary"}
            className={`transition-all ${
              story.isUnlocked
                ? "bg-purple-500/10 text-purple-400 border-purple-500/20"
                : ""
            }`}
          >
            {story.isUnlocked ? "DISPONÍVEL" : "BLOQUEADO"}
          </Badge>
        </div>
        <p className="pt-1 text-sm text-gray-400">
          Tema: {story.theme}
        </p>
        <p className="pt-1 text-sm text-gray-300">
          {story.description}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="mb-2 flex justify-between text-sm font-medium text-gray-300">
            <span>Progresso</span>
            <span className="font-bold">
              {story.completed}/{story.chapters} capítulos
            </span>
          </div>
          <Progress
            value={(story.completed / story.chapters) * 100}
            className="h-2 w-full bg-slate-800"
          />
        </div>

        <div className="space-y-2 pt-2">
          <p className="text-sm font-semibold text-purple-300">
            Recompensas Principais:
          </p>
          <div className="flex flex-wrap gap-2">
            {story.rewards.slice(0, 2).map((reward, index) => (
              <Badge
                key={index}
                variant="outline"
                className="border-purple-500/30 bg-purple-950/50 text-purple-300"
              >
                <Award className="mr-1.5 h-3 w-3" />
                {reward}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
      <div className="p-6 pt-2">
        <Button
          className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg transition-all duration-300 ease-in-out hover:from-purple-500 hover:to-pink-500 hover:shadow-xl hover:scale-105 disabled:bg-gray-700"
          disabled={!story.isUnlocked}
          onClick={() => router.push(`/stories/${story.id}`)}
        >
          <Play className="mr-2 h-4 w-4" />
          {story.isUnlocked ? "Continuar História" : "Bloqueado"}
        </Button>
      </div>
    </Card>
  );

  const renderActiveTab = () => (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-purple-950 via-blue-950 to-cyan-950/50 border-purple-500/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-lg text-purple-300">
            <BookOpen className="h-6 w-6" />
            Histórias Ativas
          </CardTitle>
          <p className="pt-1 text-sm text-gray-400">
            Continue suas jornadas épicas e desbloqueie recompensas únicas.
          </p>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {activeStories.map(renderStoryCard)}
      </div>
    </div>
  );

  const renderLockedTab = () => (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-gray-950 via-slate-950 to-gray-950/50 border-gray-500/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-lg text-gray-300">
            <Lock className="h-6 w-6" />
            Histórias Bloqueadas
          </CardTitle>
          <p className="pt-1 text-sm text-gray-400">
            Complete outras histórias para desbloquear estas aventuras.
          </p>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {lockedStories.map(renderStoryCard)}
      </div>
    </div>
  );

  const renderCompletedTab = () => (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-green-950 via-emerald-950 to-green-950/50 border-green-500/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-lg text-green-300">
            <Trophy className="h-6 w-6" />
            Histórias Concluídas
          </CardTitle>
          <p className="pt-1 text-sm text-gray-400">
            Parabéns! Você completou estas histórias épicas.
          </p>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {completedStories.map(renderStoryCard)}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-gray-900 text-white relative overflow-hidden">
      <AnimatedBackground />
      <header className="text-center py-8 px-4 relative z-10">
        <h1 className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-4xl lg:text-5xl font-bold text-transparent">
          Rhytfy - Histórias Épicas
        </h1>
        <p className="text-lg text-gray-300 mt-2">
          Complete sagas épicas e desbloqueie recompensas únicas
        </p>
      </header>

      <div className="container mx-auto px-4 pb-8 relative z-10">
        {!isLoggedIn && (
          <Card className="mb-6 p-6 bg-gradient-to-r from-yellow-900/20 to-orange-900/20 border-yellow-500/50">
            <CardContent className="flex items-center gap-4">
              <Lock className="w-8 h-8 text-yellow-400" />
              <div className="flex-1">
                <h3 className="text-lg font-bold text-yellow-300 mb-1">Login Necessário</h3>
                <p className="text-gray-400 text-sm">
                  Faça login para acessar as histórias e salvar seu progresso!
                </p>
              </div>
              <Button
                onClick={() => router.push('/auth/signin')}
                className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600"
              >
                Fazer Login
              </Button>
            </CardContent>
          </Card>
        )}

        <div className="flex flex-wrap gap-2 mb-6">
          <Button
            variant={activeTab === 'active' ? 'default' : 'outline'}
            onClick={() => setActiveTab('active')}
            className="flex items-center gap-2"
          >
            <BookOpen className="w-4 h-4" />
            Ativas ({activeStories.length})
          </Button>
          <Button
            variant={activeTab === 'locked' ? 'default' : 'outline'}
            onClick={() => setActiveTab('locked')}
            className="flex items-center gap-2"
          >
            <Lock className="w-4 h-4" />
            Bloqueadas ({lockedStories.length})
          </Button>
          <Button
            variant={activeTab === 'completed' ? 'default' : 'outline'}
            onClick={() => setActiveTab('completed')}
            className="flex items-center gap-2"
          >
            <Trophy className="w-4 h-4" />
            Concluídas ({completedStories.length})
          </Button>
        </div>

        {activeTab === 'active' && renderActiveTab()}
        {activeTab === 'locked' && renderLockedTab()}
        {activeTab === 'completed' && renderCompletedTab()}
      </div>
    </div>
  );
}

export default function StoriesPage() {
  return (
    <StoriesPageContent />
  );
}
