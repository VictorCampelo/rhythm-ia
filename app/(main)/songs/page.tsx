"use client";
import { LibraryTab } from "@/app/components/songs/tabs/LibraryTab";
import { SeasonsTab } from "@/app/components/songs/tabs/SeasonsTab";
import { StoriesTab } from "@/app/components/songs/tabs/StoriesTab";
import { UploadsTab } from "@/app/components/songs/tabs/UploadsTab";
import { WeeklyTab } from "@/app/components/songs/tabs/WeeklyTab";
import { Alert, AlertDescription, AlertTitle } from "@/app/components/ui/alert";
import { Button } from "@/app/components/ui/button";
import {
  Calendar,
  Crown,
  Play,
  Terminal,
  Trophy,
  UploadCloud,
  Music,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { AnimatedBackground } from "../../components/AnimatedBackground";

function SongsPageContent() {
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    "seasons" | "weekly" | "stories" | "library" | "uploads"
  >("seasons");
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
      router.push(
        `/game?uploadedUrl=${encodeURIComponent(
          objectUrl
        )}&fileName=${encodeURIComponent(audioFile.name)}`
      );
    }
  };

  const tabs = [
    {
      id: "library",
      label: "Biblioteca",
      shortLabel: "Bibl",
      icon: Music,
      gradient: "from-indigo-600 to-purple-600",
      hoverGradient: "from-indigo-500 to-purple-500",
      shadowColor: "shadow-indigo-500/25",
      hoverBg: "hover:bg-indigo-950/30",
      borderColor: "border-indigo-500/30",
    },
    {
      id: "seasons",
      label: "Temporadas",
      shortLabel: "Temp",
      icon: Crown,
      gradient: "from-purple-600 to-pink-600",
      hoverGradient: "from-purple-500 to-pink-500",
      shadowColor: "shadow-purple-500/25",
      hoverBg: "hover:bg-purple-950/30",
      borderColor: "border-purple-500/30",
    },
    {
      id: "weekly",
      label: "Semanais",
      shortLabel: "Sem",
      icon: Calendar,
      gradient: "from-orange-600 to-red-600",
      hoverGradient: "from-orange-500 to-red-500",
      shadowColor: "shadow-orange-500/25",
      hoverBg: "hover:bg-orange-950/30",
      borderColor: "border-orange-500/30",
    },
    {
      id: "stories",
      label: "Histórias",
      shortLabel: "Hist",
      icon: Trophy,
      gradient: "from-blue-600 to-cyan-600",
      hoverGradient: "from-blue-500 to-cyan-500",
      shadowColor: "shadow-blue-500/25",
      hoverBg: "hover:bg-blue-950/30",
      borderColor: "border-blue-500/30",
    },
    {
      id: "uploads",
      label: "Uploads",
      shortLabel: "Up",
      icon: UploadCloud,
      gradient: "from-emerald-600 to-teal-600",
      hoverGradient: "from-emerald-500 to-teal-500",
      shadowColor: "shadow-emerald-500/25",
      hoverBg: "hover:bg-emerald-950/30",
      borderColor: "border-emerald-500/30",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white relative overflow-hidden">
      <AnimatedBackground />

      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,rgba(120,119,198,0.12),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,119,198,0.08),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_40%_40%,rgba(59,130,246,0.06),transparent_50%)]" />
      </div>

      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />

      {/* <header className="relative z-10 pt-8 pb-8 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center justify-center mb-4">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600/30 to-pink-600/30 rounded-2xl blur-lg" />
              <div className="relative flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600/20 to-pink-600/20 backdrop-blur-sm border border-purple-500/20">
                <Play className="w-6 h-6 text-purple-300" />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h1 className="relative">
              <span className="bg-gradient-to-r from-purple-300 via-pink-300 to-purple-300 bg-clip-text text-4xl lg:text-5xl font-black text-transparent tracking-tight">
                Rhytfy
              </span>
              <div className="absolute -inset-2 bg-gradient-to-r from-purple-600/10 via-pink-600/10 to-purple-600/10 blur-2xl -z-10" />
            </h1>

            <p className="text-sm lg:text-base text-slate-300/90 font-light max-w-xl mx-auto leading-relaxed">
              Descubra mundos sonoros únicos através de temporadas épicas,
              desafios semanais e histórias envolventes
            </p>
          </div>
        </div>
      </header> */}

      <div className="container max-w-16xl mx-auto px-4 pb-16 relative z-10 mt-10">
        {/* {error && (
          <div className="max-w-3xl mx-auto mb-8">
            <Alert className="bg-red-950/20 border border-red-500/30 backdrop-blur-sm rounded-2xl">
              <Terminal className="h-5 w-5 text-red-400" />
              <AlertTitle className="text-red-300 text-lg font-semibold">
                Erro no Processamento
              </AlertTitle>
              <AlertDescription className="text-red-200/80 mt-2">
                <p className="mb-2">
                  Não foi possível processar o áudio. Tente outro arquivo.
                </p>
                <p className="text-sm text-red-300/60 font-mono bg-red-950/30 p-2 rounded-lg">
                  {error}
                </p>
              </AlertDescription>
            </Alert>
          </div>
        )} */}

        <nav className="flex justify-center mb-8 px-2">
          <div className="w-full max-w-4xl">
            <div className="hidden sm:flex items-center justify-center bg-slate-900/40 backdrop-blur-xl rounded-2xl p-2 border border-white/5 shadow-2xl">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;

                return (
                  <Button
                    key={tab.id}
                    variant="ghost"
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`
                      relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-500 text-sm font-medium min-w-0 group flex-1
                      ${
                        isActive
                          ? `bg-gradient-to-r ${tab.gradient} border-transparent shadow-lg ${tab.shadowColor} text-white`
                          : `${tab.hoverBg} hover:text-white border-transparent text-slate-300`
                      }
                    `}
                  >
                    <div
                      className={`relative ${
                        isActive ? "scale-110" : "group-hover:scale-105"
                      } transition-transform duration-300`}
                    >
                      <Icon className="w-4 h-4 flex-shrink-0" />
                      {isActive && (
                        <div className="absolute inset-0 bg-white/20 rounded-full blur-sm" />
                      )}
                    </div>

                    <span className="font-semibold tracking-wide text-center flex-1">
                      {tab.label}
                    </span>

                    {isActive && (
                      <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent rounded-xl" />
                    )}
                  </Button>
                );
              })}
            </div>

            <div className="sm:hidden grid grid-cols-3 gap-2 bg-slate-900/40 backdrop-blur-xl rounded-2xl p-2 border border-white/5 shadow-2xl">
              {tabs.slice(0, 3).map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;

                return (
                  <Button
                    key={tab.id}
                    variant="ghost"
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`
                      relative flex flex-col items-center gap-1 px-2 py-3 rounded-xl transition-all duration-500 text-xs font-medium group
                      ${
                        isActive
                          ? `bg-gradient-to-r ${tab.gradient} border-transparent shadow-lg ${tab.shadowColor} text-white`
                          : `${tab.hoverBg} hover:text-white border-transparent text-slate-300`
                      }
                    `}
                  >
                    <div
                      className={`relative ${
                        isActive ? "scale-110" : "group-hover:scale-105"
                      } transition-transform duration-300`}
                    >
                      <Icon className="w-4 h-4 flex-shrink-0" />
                      {isActive && (
                        <div className="absolute inset-0 bg-white/20 rounded-full blur-sm" />
                      )}
                    </div>

                    <span className="font-semibold tracking-wide text-center">
                      {tab.shortLabel}
                    </span>

                    {isActive && (
                      <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent rounded-xl" />
                    )}
                  </Button>
                );
              })}
            </div>

            <div className="sm:hidden grid grid-cols-2 gap-2 mt-2 bg-slate-900/40 backdrop-blur-xl rounded-2xl p-2 border border-white/5 shadow-2xl">
              {tabs.slice(3).map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;

                return (
                  <Button
                    key={tab.id}
                    variant="ghost"
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`
                      relative flex flex-col items-center gap-1 px-2 py-3 rounded-xl transition-all duration-500 text-xs font-medium group
                      ${
                        isActive
                          ? `bg-gradient-to-r ${tab.gradient} border-transparent shadow-lg ${tab.shadowColor} text-white`
                          : `${tab.hoverBg} hover:text-white border-transparent text-slate-300`
                      }
                    `}
                  >
                    <div
                      className={`relative ${
                        isActive ? "scale-110" : "group-hover:scale-105"
                      } transition-transform duration-300`}
                    >
                      <Icon className="w-4 h-4 flex-shrink-0" />
                      {isActive && (
                        <div className="absolute inset-0 bg-white/20 rounded-full blur-sm" />
                      )}
                    </div>

                    <span className="font-semibold tracking-wide text-center">
                      {tab.shortLabel}
                    </span>

                    {isActive && (
                      <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent rounded-xl" />
                    )}
                  </Button>
                );
              })}
            </div>
          </div>
        </nav>

        <div className="max-w-7xl mx-auto">
          <div className="relative">
            <div className="absolute -inset-4 bg-gradient-to-r from-purple-600/5 via-pink-600/5 to-blue-600/5 rounded-2xl blur-2xl" />

            <div className="relative bg-slate-900/20 backdrop-blur-2xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent" />

              <div className="relative p-6 lg:p-8">
                {activeTab === "seasons" && <SeasonsTab />}
                {activeTab === "weekly" && (
                  <WeeklyTab onStartPreloaded={startPreloaded} />
                )}
                {activeTab === "stories" && <StoriesTab />}
                {activeTab === "library" && (
                  <LibraryTab
                    onStartPreloaded={startPreloaded}
                    isLoggedIn={isLoggedIn}
                  />
                )}
                {activeTab === "uploads" && (
                  <UploadsTab
                    fileInput={fileInput}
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

      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-400/30 to-transparent" />
    </div>
  );
}

export default function SongsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
          <div className="text-white text-xl">Loading...</div>
        </div>
      }
    >
      <SongsPageContent />
    </Suspense>
  );
}
