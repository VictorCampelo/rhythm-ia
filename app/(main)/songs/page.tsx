"use client";
import SongSelection from "../../components/SongSelection";
import { useState, useRef, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { Alert, AlertDescription, AlertTitle } from "@/app/components/ui/alert";
import { Terminal, Crown, Star, Lock, Unlock, Calendar, Gift, Zap, Users, Trophy, Play } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { Progress } from "@/app/components/ui/progress";
import { AnimatedBackground } from "../../components/AnimatedBackground";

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
          <Card
            key={season.id}
            className={`group relative overflow-hidden transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-purple-500/20 hover:-translate-y-1 ${
              season.isActive
                ? "border-purple-500/50 bg-gradient-to-br from-slate-900 via-purple-950/50 to-slate-900"
                : "border-gray-800 bg-slate-900/50"
            }`}
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-3 text-lg">
                  <Crown
                    className={`h-6 w-6 transition-transform duration-300 group-hover:rotate-12 ${
                      season.isActive ? "text-yellow-400" : "text-gray-600"
                    }`}
                    suppressHydrationWarning
                  />
                  {season.name}
                </CardTitle>
                <Badge
                  variant={season.isActive ? "default" : "secondary"}
                  className={`transition-all ${
                    season.isActive
                      ? "bg-green-500/10 text-green-400 border-green-500/20"
                      : ""
                  }`}
                >
                  {season.isActive ? "ATIVA" : "CONCLUÍDA"}
                </Badge>
              </div>
              <p className="pt-1 text-sm text-gray-400">
                Tema: {season.theme}
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="mb-2 flex justify-between text-sm font-medium text-gray-300">
                  <span>Progresso</span>
                  <span className="font-bold">
                    {season.completedSongs}/{season.totalSongs} músicas
                  </span>
                </div>
                <Progress
                  value={season.progress}
                  className="h-2 w-full bg-slate-800"
                />
              </div>

              <div className="space-y-2 pt-2">
                <p className="text-sm font-semibold text-purple-300">
                  Recompensas Notáveis:
                </p>
                <div className="flex flex-wrap gap-2">
                  {season.rewards.map((reward, index) => (
                    <Badge
                      key={index}
                      variant="outline"
                      className="border-purple-500/30 bg-purple-950/50 text-purple-300"
                    >
                      <Gift className="mr-1.5 h-3 w-3" />
                      {reward}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
            <div className="p-6 pt-2">
              <Button
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg transition-all duration-300 ease-in-out hover:from-purple-500 hover:to-pink-500 hover:shadow-xl hover:scale-105 disabled:bg-gray-700"
                disabled={!season.isActive}
                onClick={() => router.push(`/seasons/${season.id}`)}
              >
                <Play className="mr-2 h-4 w-4" />
                {season.isActive ? "Jogar Temporada" : "Ver Resultados"}
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderWeeklyTab = () => (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-orange-950 via-red-950 to-yellow-950/50 border-orange-500/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-lg text-orange-300">
            <Calendar className="h-6 w-6" suppressHydrationWarning />
            Músicas da Semana
          </CardTitle>
          <p className="pt-1 text-sm text-gray-400">
            Complete para ganhar bônus de XP e recompensas exclusivas!
          </p>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {WEEKLY_MUSIC.map((music) => (
          <Card
            key={music.id}
            className="group relative overflow-hidden transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-orange-500/20 hover:-translate-y-1 border-orange-800/50 bg-gradient-to-br from-slate-900 via-orange-950/40 to-slate-900"
          >
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1 space-y-2">
                  <h3 className="text-xl font-bold text-white group-hover:text-orange-300 transition-colors">
                    {music.name}
                  </h3>
                  <p className="text-gray-400 text-sm">{music.artist}</p>
                </div>
                <Badge className="bg-orange-500/10 text-orange-300 border-orange-500/20">
                  <Gift className="mr-1.5 h-3 w-3" />
                  SEMANAL
                </Badge>
              </div>
              <div className="my-4 flex items-center gap-4 text-sm text-gray-400">
                <div className="flex items-center gap-1.5">
                  <Star
                    className="h-4 w-4 text-yellow-400 transition-transform group-hover:scale-110"
                    suppressHydrationWarning
                  />
                  <span>Dificuldade {music.difficulty}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Zap
                    className="h-4 w-4 text-orange-400 transition-transform group-hover:scale-110"
                    suppressHydrationWarning
                  />
                  <span>+{music.bonus}% Bônus</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Users
                    className="h-4 w-4 text-blue-400 transition-transform group-hover:scale-110"
                    suppressHydrationWarning
                  />
                  <span>{music.plays.toLocaleString()}</span>
                </div>
              </div>

              <Button
                className="w-full bg-gradient-to-r from-orange-600 to-red-600 text-white shadow-lg transition-all duration-300 ease-in-out hover:from-orange-500 hover:to-red-500 hover:shadow-xl hover:scale-105"
                onClick={() => startPreloaded(music.name)}
              >
                <Play className="mr-2 h-4 w-4" />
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
      <Card className="bg-gradient-to-r from-purple-950 via-blue-950 to-cyan-950/50 border-blue-500/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-lg text-blue-300">
            <Trophy className="h-6 w-6" suppressHydrationWarning />
            Histórias e Desafios
          </CardTitle>
          <p className="pt-1 text-sm text-gray-400">
            Complete sagas épicas para desbloquear recompensas e títulos únicos.
          </p>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {STORIES.map((story) => (
          <Card
            key={story.id}
            className={`group relative overflow-hidden transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-blue-500/20 hover:-translate-y-1 ${
              story.isUnlocked
                ? "border-blue-800/50 bg-gradient-to-br from-slate-900 via-blue-950/40 to-slate-900"
                : "border-gray-800 bg-slate-900/50 opacity-70"
            }`}
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-3 text-lg">
                  {story.isUnlocked ? (
                    <Unlock className="h-6 w-6 text-green-400" />
                  ) : (
                    <Lock className="h-6 w-6 text-gray-500" />
                  )}
                  {story.title}
                </CardTitle>
                <Badge
                  variant={story.isUnlocked ? "default" : "secondary"}
                  className={`transition-all ${
                    story.isUnlocked
                      ? "bg-blue-500/10 text-blue-300 border-blue-500/20"
                      : ""
                  }`}
                >
                  {story.completed}/{story.chapters} Caps.
                </Badge>
              </div>
              <p className="pt-1 text-sm text-gray-400">
                {story.description}
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="mb-2 flex justify-between text-sm font-medium text-gray-300">
                  <span>Progresso da História</span>
                  <span className="font-bold">
                    {((story.completed / story.chapters) * 100).toFixed(0)}%
                  </span>
                </div>
                <Progress
                  value={(story.completed / story.chapters) * 100}
                  className="h-2 w-full bg-slate-800"
                />
              </div>

              <div className="space-y-2 pt-2">
                <p className="text-sm font-semibold text-blue-300">
                  Recompensas Principais:
                </p>
                <div className="flex flex-wrap gap-2">
                  {story.rewards.map((reward, index) => (
                    <Badge
                      key={index}
                      variant="outline"
                      className="border-blue-500/30 bg-blue-950/50 text-blue-300"
                    >
                      <Star className="mr-1.5 h-3 w-3" />
                      {reward}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
            <div className="p-6 pt-2">
              <Button
                className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg transition-all duration-300 ease-in-out hover:from-blue-500 hover:to-cyan-500 hover:shadow-xl hover:scale-105 disabled:opacity-50"
                disabled={!story.isUnlocked}
                onClick={() => router.push(`/stories/${story.id}`)}
              >
                {story.isUnlocked ? (
                  <>
                    <Play className="mr-2 h-4 w-4" />
                    Continuar História
                  </>
                ) : (
                  "Bloqueado"
                )}
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderLibraryTab = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
      <div className="lg:col-span-2">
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

      <div className="space-y-6 lg:col-span-1">
        <Card className="bg-gradient-to-br from-yellow-950/80 to-orange-950/80 border-orange-700/50 p-6 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-orange-500/20">
              <Lock className="h-6 w-6 text-yellow-400" />
            </div>
            <h3 className="mb-2 text-lg font-bold text-yellow-300">
              Upload Bloqueado
            </h3>
            <p className="mb-4 text-sm text-gray-400">
              Faça login para poder enviar suas próprias músicas.
            </p>
        </Card>

        {!isLoggedIn && (
           <Card className="bg-gradient-to-br from-yellow-950/80 to-orange-950/80 border-orange-700/50 p-6 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-orange-500/20">
                <Crown className="h-6 w-6 text-yellow-400" />
            </div>
            <h3 className="mb-2 text-lg font-bold text-yellow-300">
              Desbloqueie Mais Músicas
            </h3>
            <p className="mb-4 text-sm text-gray-400">
              Faça login para acessar toda a biblioteca!
            </p>
            <div className="rounded-lg bg-yellow-500/10 p-4 text-left">
              <p className="mb-2 text-sm font-semibold text-yellow-200">
                Benefícios do Login:
              </p>
              <ul className="space-y-1 text-xs text-gray-400">
                <li className="flex items-center gap-2"><Star className="h-3 w-3 text-yellow-400"/> Acesso a todas as músicas</li>
                <li className="flex items-center gap-2"><Star className="h-3 w-3 text-yellow-400"/> Upload de músicas personalizadas</li>
                <li className="flex items-center gap-2"><Star className="h-3 w-3 text-yellow-400"/> Histórico de jogos e rankings</li>
              </ul>
            </div>
             <Button
                onClick={() => router.push('/auth/signin')}
                className="mt-4 w-full bg-gradient-to-r from-yellow-500 to-orange-500 font-bold text-white shadow-lg hover:shadow-yellow-500/20"
              >
                Fazer Login
              </Button>
          </Card>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-gray-900 text-white relative overflow-hidden">
      <AnimatedBackground />
      <header className="text-center py-8 px-4 relative z-10">
        <h1 className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-4xl lg:text-5xl font-bold text-transparent">
          Rhytfy - Centro de Músicas
        </h1>
        <p className="text-lg text-gray-300 mt-2">
          Explore temporadas, desafios semanais e histórias épicas
        </p>
      </header>

      <div className="container mx-auto px-4 pb-8 relative z-10">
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
