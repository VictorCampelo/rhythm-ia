"use client";
import SongSelection from "../components/SongSelection";
import { useState, useRef, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal, Crown, Star, Lock, Unlock, Calendar, Gift, Zap, Users, Trophy, Play } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface Season {
  id: string;
  name: string;
  theme: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  progress: number;
  totalSongs: number;
  completedSongs: number;
  rewards: string[];
}

interface WeeklyMusic {
  id: string;
  name: string;
  artist: string;
  difficulty: number;
  bonus: number;
  expiresAt: string;
  plays: number;
}

interface Story {
  id: string;
  title: string;
  description: string;
  chapters: number;
  completed: number;
  rewards: string[];
  isUnlocked: boolean;
}

const SEASONS: Season[] = [
  {
    id: "season-1",
    name: "Temporada 1: Início da Jornada",
    theme: "Rock Clássico",
    startDate: "2024-01-01",
    endDate: "2024-03-31",
    isActive: true,
    progress: 75,
    totalSongs: 12,
    completedSongs: 9,
    rewards: ["Tema Dourado", "Avatar Exclusivo", "1000 Pontos"]
  },
  {
    id: "season-2",
    name: "Temporada 2: Era Digital",
    theme: "Synthwave",
    startDate: "2024-04-01",
    endDate: "2024-06-30",
    isActive: false,
    progress: 0,
    totalSongs: 15,
    completedSongs: 0,
    rewards: ["Efeitos Neon", "Título 'Digital Master'", "2000 Pontos"]
  }
];

const WEEKLY_MUSIC: WeeklyMusic[] = [
  {
    id: "weekly-1",
    name: "Are You Ready for Me Baby",
    artist: "Funky Giraffe",
    difficulty: 4,
    bonus: 50,
    expiresAt: "2024-12-31",
    plays: 1247
  },
  {
    id: "weekly-2",
    name: "Break It Down",
    artist: "Ikoliks",
    difficulty: 5,
    bonus: 75,
    expiresAt: "2024-12-31",
    plays: 892
  }
];

const STORIES: Story[] = [
  {
    id: "story-1",
    title: "A Ascensão do Guitar Hero",
    description: "Prove que você tem o que é preciso para se tornar um verdadeiro mestre da guitarra.",
    chapters: 5,
    completed: 3,
    rewards: ["Guitarra Dourada", "Título 'Guitar Master'"],
    isUnlocked: true
  },
  {
    id: "story-2",
    title: "O Desafio do Ritmo",
    description: "Supere desafios cada vez mais difíceis e descubra novos ritmos.",
    chapters: 8,
    completed: 0,
    rewards: ["Bateria Elétrica", "Título 'Rhythm King'"],
    isUnlocked: false
  }
];

function SongsPageContent() {
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'seasons' | 'weekly' | 'stories' | 'library'>('seasons');
  const router = useRouter();
  const searchParams = useSearchParams();
  const fileInput = useRef<HTMLInputElement | null>(null);
  const { data: session, status } = useSession();

  const isLoggedIn = !!session?.user;

  useEffect(() => {
    const err = searchParams.get('error');
    if (err) {
      setError(err);
      router.replace('/songs', { scroll: false });
    }
  }, [searchParams, router]);

  const onFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isLoggedIn) {
      alert("Faça login para fazer upload de músicas!");
      return;
    }
    const f = e.target.files?.[0];
    if (f && f.type.startsWith("audio/")) {
      setAudioFile(f);
    } else {
      setAudioFile(null);
    }
  };

  const startPreloaded = async (name: string) => {
    router.push(`/game?songName=${encodeURIComponent(name)}`);
  };

  const startUploaded = async () => {
    if (!isLoggedIn) {
      alert("Faça login para jogar músicas personalizadas!");
      return;
    }
    if (audioFile) {
      const objectUrl = URL.createObjectURL(audioFile);
      router.push(`/game?uploadedUrl=${encodeURIComponent(objectUrl)}&fileName=${encodeURIComponent(audioFile.name)}`);
    }
  }

  const renderSeasonsTab = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {SEASONS.map((season) => (
          <Card key={season.id} className={`relative overflow-hidden ${season.isActive ? 'border-purple-500/50 bg-gradient-to-br from-purple-900/20 to-pink-900/20' : 'border-gray-700/50 bg-slate-800/50'}`}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Crown className={`w-5 h-5 ${season.isActive ? 'text-yellow-400' : 'text-gray-500'}`} suppressHydrationWarning />
                  {season.name}
                </CardTitle>
                <Badge variant={season.isActive ? "default" : "secondary"}>
                  {season.isActive ? "ATIVA" : "EM BREVE"}
                </Badge>
              </div>
              <p className="text-sm text-gray-400">Tema: {season.theme}</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm">
                <span>Progresso</span>
                <span>{season.completedSongs}/{season.totalSongs} músicas</span>
              </div>
              <Progress value={season.progress} className="h-2" />

              <div className="space-y-2">
                <p className="text-sm font-semibold text-purple-300">Recompensas:</p>
                <div className="flex flex-wrap gap-2">
                  {season.rewards.map((reward, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {reward}
                    </Badge>
                  ))}
                </div>
              </div>

              <Button
                className="w-full"
                disabled={!season.isActive}
                onClick={() => router.push(`/seasons/${season.id}`)}
              >
                {season.isActive ? "Continuar Jornada" : "Em Breve"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderWeeklyTab = () => (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-orange-900/20 to-red-900/20 border-orange-500/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-orange-300">
            <Calendar className="w-5 h-5" suppressHydrationWarning />
            Músicas da Semana
          </CardTitle>
          <p className="text-sm text-gray-400">Complete as músicas da semana para ganhar bônus exclusivos!</p>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {WEEKLY_MUSIC.map((music) => (
          <Card key={music.id} className="bg-gradient-to-br from-orange-900/20 to-red-900/20 border-orange-500/50 hover:border-orange-400/70 transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-white mb-1">{music.name}</h3>
                  <p className="text-gray-400 text-sm mb-3">{music.artist}</p>
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-400" suppressHydrationWarning />
                      <span>Dificuldade {music.difficulty}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Zap className="w-4 h-4 text-orange-400" suppressHydrationWarning />
                      <span>+{music.bonus}% bônus</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4 text-blue-400" suppressHydrationWarning />
                      <span>{music.plays} jogadas</span>
                    </div>
                  </div>
                </div>
                <Badge className="bg-orange-500 text-white">
                  <Gift className="w-3 h-3 mr-1" suppressHydrationWarning />
                  SEMANAL
                </Badge>
              </div>

              <Button
                className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
                onClick={() => startPreloaded(music.name)}
              >
                <Play className="w-4 h-4 mr-2" suppressHydrationWarning />
                Jogar Agora
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderStoriesTab = () => (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-purple-900/20 to-blue-900/20 border-purple-500/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-300">
            <Trophy className="w-5 h-5" suppressHydrationWarning />
            Histórias e Desafios
          </CardTitle>
          <p className="text-sm text-gray-400">Complete histórias épicas e desbloqueie recompensas únicas!</p>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {STORIES.map((story) => (
          <Card key={story.id} className={`relative overflow-hidden ${story.isUnlocked ? 'border-purple-500/50 bg-gradient-to-br from-purple-900/20 to-blue-900/20' : 'border-gray-700/50 bg-slate-800/50'}`}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  {story.isUnlocked ? (
                    <Unlock className="w-5 h-5 text-green-400" suppressHydrationWarning />
                  ) : (
                    <Lock className="w-5 h-5 text-gray-500" suppressHydrationWarning />
                  )}
                  {story.title}
                </CardTitle>
                <Badge variant={story.isUnlocked ? "default" : "secondary"}>
                  {story.completed}/{story.chapters}
                </Badge>
              </div>
              <p className="text-sm text-gray-400">{story.description}</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm">
                <span>Progresso</span>
                <span>{story.completed}/{story.chapters} capítulos</span>
              </div>
              <Progress value={(story.completed / story.chapters) * 100} className="h-2" />

              <div className="space-y-2">
                <p className="text-sm font-semibold text-purple-300">Recompensas:</p>
                <div className="flex flex-wrap gap-2">
                  {story.rewards.map((reward, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {reward}
                    </Badge>
                  ))}
                </div>
              </div>

              <Button
                className="w-full"
                disabled={!story.isUnlocked}
                onClick={() => router.push(`/stories/${story.id}`)}
              >
                {story.isUnlocked ? "Continuar História" : "Bloqueado"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderLibraryTab = () => (
    <div className="space-y-6">
      {!isLoggedIn && (
        <Card className="bg-gradient-to-r from-yellow-900/20 to-orange-900/20 border-yellow-500/50">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <Lock className="w-8 h-8 text-yellow-400" suppressHydrationWarning />
              <div className="flex-1">
                <h3 className="text-lg font-bold text-yellow-300 mb-1">Faça Login para Acesso Completo</h3>
                <p className="text-gray-400 text-sm">
                  Visitantes podem jogar apenas 3 músicas gratuitas. Faça login para acessar toda a biblioteca e fazer upload de suas próprias músicas!
                </p>
              </div>
              <Button
                onClick={() => router.push('/auth/signin')}
                className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600"
              >
                Fazer Login
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <SongSelection
        onStartPreloaded={startPreloaded}
        onFileUpload={onFileUpload}
        onStartUploadedGame={startUploaded}
        fileInputRef={fileInput}
        audioFile={audioFile}
        isMobile={false}
        isLoggedIn={isLoggedIn}
      />
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-gray-900 text-white">
      <header className="text-center py-8 px-4">
        <h1 className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-4xl lg:text-5xl font-bold text-transparent">
          Mira - Centro de Músicas
        </h1>
        <p className="text-lg text-gray-300 mt-2">
          Explore temporadas, desafios semanais e histórias épicas
        </p>
      </header>

      <div className="container mx-auto px-4 pb-8">
        {error && (
          <Alert variant="destructive" className="mb-6 bg-red-900/20 border-red-500/50 text-red-300">
            <Terminal className="h-4 w-4" />
            <AlertTitle>Erro no Processamento</AlertTitle>
            <AlertDescription>
              <p>Não foi possível processar o áudio. Tente outro arquivo.</p>
              <p className="text-xs mt-2 text-red-400/80">Detalhes: {error}</p>
            </AlertDescription>
          </Alert>
        )}

        <div className="flex flex-wrap gap-2 mb-6">
          <Button
            variant={activeTab === 'seasons' ? 'default' : 'outline'}
            onClick={() => setActiveTab('seasons')}
            className="flex items-center gap-2"
          >
            <Crown className="w-4 h-4" suppressHydrationWarning />
            Temporadas
          </Button>
          <Button
            variant={activeTab === 'weekly' ? 'default' : 'outline'}
            onClick={() => setActiveTab('weekly')}
            className="flex items-center gap-2"
          >
            <Calendar className="w-4 h-4" suppressHydrationWarning />
            Semanais
          </Button>
          <Button
            variant={activeTab === 'stories' ? 'default' : 'outline'}
            onClick={() => setActiveTab('stories')}
            className="flex items-center gap-2"
          >
            <Trophy className="w-4 h-4" suppressHydrationWarning />
            Histórias
          </Button>
          <Button
            variant={activeTab === 'library' ? 'default' : 'outline'}
            onClick={() => setActiveTab('library')}
            className="flex items-center gap-2"
          >
            <Play className="w-4 h-4" suppressHydrationWarning />
            Biblioteca
          </Button>
        </div>

        {activeTab === 'seasons' && renderSeasonsTab()}
        {activeTab === 'weekly' && renderWeeklyTab()}
        {activeTab === 'stories' && renderStoriesTab()}
        {activeTab === 'library' && renderLibraryTab()}
      </div>
    </div>
  );
}

export default function SongsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SongsPageContent />
    </Suspense>
  );
}
