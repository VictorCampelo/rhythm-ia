"use client";
import { LibraryTab } from "@/(pages)/songs/tabs/LibraryTab";
import { SeasonsTab } from "@/(pages)/songs/tabs/SeasonsTab";
import { StoriesTab } from "@/(pages)/songs/tabs/StoriesTab";
import { UploadsTab } from "@/(pages)/songs/tabs/UploadsTab";
import { WeeklyTab } from "@/(pages)/songs/tabs/WeeklyTab";
import { AnimatedBackground } from "@/components/layout/AnimatedBackground";
import { Button } from "@/components/ui/button";
import { DEBUG_MODE } from "@/constants/debug";
import { Music as MusicType } from "@/lib/types/collections";
import { Calendar, Crown, Music, Trophy, UploadCloud } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { RefObject, Suspense, useEffect, useRef, useState } from "react";
import { Difficulty } from "@/lib/types/game-canvas-types";

function SongsPageContent() {
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    "seasons" | "weekly" | "stories" | "library" | "uploads"
  >("library");
  const router = useRouter();
  const searchParams = useSearchParams();
  const fileInput = useRef<HTMLInputElement | null>(null);
  const { data: session, status } = useSession();

  const isLoggedIn = !!session?.user;

  useEffect(() => {
    const err = searchParams.get("error");
    if (err) {
      setError(err);
      router.replace("/songs", { scroll: false });
    }
  }, [searchParams, router]);

  const onFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isLoggedIn && !DEBUG_MODE) {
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

  const handleStartPreloaded = (music: MusicType, difficulty: Difficulty) => {
    const baseJsonUrl = music.jsonUrl.replace('.json', '');
    const jsonUrlWithDifficulty = `${baseJsonUrl}-${difficulty}.json`;

    const params = new URLSearchParams({
      songId: music.songId,
      title: music.title,
      artist: music.artist,
      musicUrl: music.musicUrl,
      imageUrl: music.imageUrl,
      jsonUrl: jsonUrlWithDifficulty,
      difficulty: difficulty,
    });
    router.push(`/game?${params.toString()}`);
  };

  const startUploaded = async (difficulty: string) => {
    if (!isLoggedIn && !DEBUG_MODE) {
      alert("Faça login para jogar músicas personalizadas!");
      return;
    }
    if (audioFile && (isLoggedIn || DEBUG_MODE)) {
      const objectUrl = URL.createObjectURL(audioFile);
      router.push(
        `/game?uploadedUrl=${encodeURIComponent(
          objectUrl
        )}&fileName=${encodeURIComponent(audioFile.name)}&difficulty=${difficulty}`
      );
    }
  };

  const tabs = [
    {
      id: "library",
      label: "Biblioteca",
      icon: Music,
      gradient: "from-indigo-600 to-purple-600",
      shadowColor: "shadow-indigo-500/25",
    },
    {
      id: "seasons",
      label: "Temporadas",
      icon: Crown,
      gradient: "from-purple-600 to-pink-600",
      shadowColor: "shadow-purple-500/25",
    },
    {
      id: "weekly",
      label: "Semanais",
      icon: Calendar,
      gradient: "from-orange-600 to-red-600",
      shadowColor: "shadow-orange-500/25",
    },
    {
      id: "stories",
      label: "Histórias",
      icon: Trophy,
      gradient: "from-blue-600 to-cyan-600",
      shadowColor: "shadow-blue-500/25",
    },
    {
      id: "uploads",
      label: "Uploads",
      icon: UploadCloud,
      gradient: "from-emerald-600 to-teal-600",
      shadowColor: "shadow-emerald-500/25",
    },
  ];

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 relative overflow-hidden">
      <AnimatedBackground />

      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,rgba(120,119,198,0.08),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,119,198,0.06),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_40%_40%,rgba(59,130,246,0.04),transparent_50%)]" />
      </div>

      <div className="relative z-10 flex-1 flex flex-col min-h-0">
        <div className="flex-shrink-0 px-4 py-6">
          <div className="text-center mb-6">
            <h1 className="text-2xl md:text-3xl font-bold mb-2">
              <span className="bg-gradient-to-r from-purple-300 via-pink-300 to-purple-300 bg-clip-text text-transparent">
                Biblioteca Musical
              </span>
            </h1>
            <p className="text-slate-400 text-sm">
              Descubra mundos sonoros únicos
            </p>
          </div>

          <div className="flex justify-center">
            <div className="bg-slate-900/50 backdrop-blur-xl rounded-xl p-1 border border-slate-700/50">
              <div className="flex gap-1">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;

                  return (
                    <Button
                      key={tab.id}
                      variant="ghost"
                      size="sm"
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`
                        relative flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-300 text-xs font-medium
                        ${
                          isActive
                            ? `bg-gradient-to-r ${tab.gradient} text-white shadow-lg ${tab.shadowColor}`
                            : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                        }
                      `}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="hidden sm:inline">{tab.label}</span>
                    </Button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 px-4 pb-4 min-h-0 flex flex-col lg:items-center">
          <div className="w-full lg:max-w-[80vw] h-full bg-slate-900/30 backdrop-blur-xl rounded-xl border border-slate-700/50 overflow-hidden">
            <div className="h-full p-4">
              {activeTab === "library" && (
                <LibraryTab
                  onStartPreloaded={handleStartPreloaded}
                  isLoggedIn={isLoggedIn}
                />
              )}
              {activeTab === "seasons" && <SeasonsTab />}
              {activeTab === "weekly" && (
                <WeeklyTab onStartPreloaded={handleStartPreloaded} />
              )}
              {activeTab === "stories" && <StoriesTab />}
              {activeTab === "uploads" && (
                <UploadsTab
                  fileInput={fileInput as RefObject<HTMLInputElement>}
                  isLoggedIn={isLoggedIn}
                  onFileUpload={onFileUpload}
                  audioFile={audioFile}
                  startUploaded={startUploaded}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SongsPage() {
  return (
    <Suspense
      fallback={
        <div className="h-full bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
          <div className="text-white text-xl">Carregando...</div>
        </div>
      }
    >
      <SongsPageContent />
    </Suspense>
  );
}
