"use client";
import { LibraryTab } from "@/(pages)/songs/tabs/LibraryTab";
import { SeasonsTab } from "@/(pages)/songs/tabs/SeasonsTab";
import { UploadsTab } from "@/(pages)/songs/tabs/UploadsTab";
import { WeeklyTab } from "@/(pages)/songs/tabs/WeeklyTab";
import { DailyChallengesTab } from "@/(pages)/songs/tabs/DailyChallengesTab";
import { AnimatedBackground } from "@/components/layout/AnimatedBackground";
import { Button } from "@/components/ui/button";
import { DEBUG_MODE } from "@/constants/debug";
import { SPACING, TYPOGRAPHY, TOUCH_TARGETS, COMPONENT_SPACING } from "@/constants/design-system";
import { Music as MusicType } from "@/lib/types/collections";
import { Calendar, Crown, Music, UploadCloud, Target } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { RefObject, Suspense, useEffect, useRef, useState } from "react";
import { Difficulty } from "@/lib/types/game-canvas-types";

function SongsPageContent() {
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    "seasons" | "weekly" | "library" | "uploads" | "challenges"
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
      id: "challenges",
      label: "Desafios",
      icon: Target,
      gradient: "from-orange-600 to-red-600",
      shadowColor: "shadow-orange-500/25",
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
      gradient: "from-yellow-600 to-orange-600",
      shadowColor: "shadow-yellow-500/25",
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

      {/* Enhanced background with improved visual hierarchy */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,rgba(120,119,198,0.12),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,119,198,0.08),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_40%_40%,rgba(59,130,246,0.06),transparent_60%)]" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/20 via-transparent to-slate-950/10" />
      </div>

      <div className="relative z-10 flex-1 flex flex-col min-h-0">
        {/* Compact header section - content is the star */}
        <header
          className="flex-shrink-0"
          style={{
            paddingTop: SPACING['2xl'],
            paddingBottom: SPACING.lg,
            paddingLeft: SPACING.lg,
            paddingRight: SPACING.lg,
          }}
        >
          <div className="text-center mx-auto">
            {/* Simplified title */}
            {/* <h1
              className="font-bold leading-tight mb-6"
              style={{
                fontSize: TYPOGRAPHY.fontSize['2xl'],
                lineHeight: TYPOGRAPHY.lineHeight.tight,
                fontWeight: TYPOGRAPHY.fontWeight.bold
              }}
            >
              <span className="bg-gradient-to-r from-purple-300 via-pink-300 to-purple-300 bg-clip-text text-transparent">
                Biblioteca Musical
              </span>
            </h1> */}

            {/* Compact tab navigation */}
            <div className="flex justify-center">
              <nav
                className="bg-slate-900/60 backdrop-blur-xl rounded-xl border border-slate-700/50"
                style={{ padding: SPACING.xs }}
              >
                <div
                  className="flex flex-wrap justify-center"
                  style={{ gap: SPACING.xs }}
                >
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;

                    return (
                      <Button
                        key={tab.id}
                        variant="ghost"
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`
                          relative flex items-center justify-center rounded-lg transition-all duration-300 font-medium
                          ${isActive
                            ? `bg-gradient-to-r ${tab.gradient} text-white shadow-lg ${tab.shadowColor}`
                            : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                          }
                        `}
                        style={{
                          minHeight: TOUCH_TARGETS.medium,
                          paddingLeft: SPACING.md,
                          paddingRight: SPACING.md,
                          paddingTop: SPACING.sm,
                          paddingBottom: SPACING.sm,
                          gap: SPACING.xs,
                          fontSize: TYPOGRAPHY.fontSize.sm,
                        }}
                      >
                        <Icon className="w-4 h-4 flex-shrink-0" />
                        <span className="hidden sm:inline whitespace-nowrap">{tab.label}</span>
                      </Button>
                    );
                  })}
                </div>
              </nav>
            </div>
          </div>
        </header>

        {/* Expanded main content area - this is the star of the show */}
        <main
          className="flex-1 min-h-0 flex flex-col"
          style={{
            paddingLeft: SPACING.lg,
            paddingRight: SPACING.lg,
            paddingBottom: SPACING.lg
          }}
        >
          <div
            className="w-full h-full bg-slate-900/40 backdrop-blur-xl rounded-xl border border-slate-700/50 shadow-2xl overflow-hidden"
          >
            <div
              className="h-full"
              style={{ padding: SPACING['md'] }}
            >
              {activeTab === "library" && (
                <LibraryTab
                  onStartPreloaded={handleStartPreloaded}
                  isLoggedIn={isLoggedIn}
                />
              )}
              {activeTab === "challenges" && (
                <DailyChallengesTab onStartPreloaded={handleStartPreloaded} />
              )}
              {activeTab === "seasons" && (
                <SeasonsTab onStartPreloaded={handleStartPreloaded} />
              )}
              {activeTab === "weekly" && (
                <WeeklyTab onStartPreloaded={handleStartPreloaded} />
              )}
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
        </main>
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
