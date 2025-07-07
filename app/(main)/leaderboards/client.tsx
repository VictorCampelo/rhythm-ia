"use client";

import { useState, useEffect, useMemo } from "react";
import { GameResult } from "@/lib/types/auth";
import { PRELOADED_SONGS as songs } from "@/constants/songs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, Smartphone, Laptop, Crown, Medal, Award, Star, Flame, Target, Zap, Filter, Sparkles, Swords, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

type Period = "daily" | "weekly" | "monthly" | "yearly" | "all_time";
type Platform = "all" | "web" | "mobile";

const getRankIcon = (rank: number) => {
  if (rank === 1) return (
    <div className="relative">
      <div className="w-8 h-8 sm:w-10 md:w-12 sm:h-10 md:h-12 rounded-full bg-gradient-to-br from-yellow-400 via-yellow-500 to-yellow-600 flex items-center justify-center shadow-lg shadow-yellow-500/50 animate-pulse">
        <Crown className="w-4 h-4 sm:w-5 md:w-7 sm:h-5 md:h-7 text-yellow-900" />
      </div>
      <div className="absolute -top-1 -right-1 w-3 h-3 sm:w-4 sm:h-4 bg-yellow-300 rounded-full animate-ping"></div>
    </div>
  );
  if (rank === 2) return (
    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-gray-300 via-gray-400 to-gray-500 flex items-center justify-center shadow-lg shadow-gray-400/30">
      <Medal className="w-4 h-4 sm:w-6 sm:h-6 text-gray-800" />
    </div>
  );
  if (rank === 3) return (
    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-amber-500 via-amber-600 to-amber-700 flex items-center justify-center shadow-lg shadow-amber-600/30">
      <Award className="w-4 h-4 sm:w-6 sm:h-6 text-amber-900" />
    </div>
  );
  return (
    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-purple-600 via-purple-700 to-purple-800 flex items-center justify-center border-2 border-purple-400/50 shadow-lg shadow-purple-600/20">
      <span className="text-xs sm:text-sm font-bold text-purple-100">#{rank}</span>
    </div>
  );
};

const getScoreColor = (score: number) => {
  if (score >= 90000) return "text-yellow-400";
  if (score >= 75000) return "text-purple-400";
  if (score >= 60000) return "text-blue-400";
  return "text-gray-400";
};

const getAccuracyBadge = (accuracy: number) => {
  if (accuracy >= 95) return { color: "bg-yellow-500/20 text-yellow-300 border-yellow-500/50", icon: <Sparkles className="w-3 h-3" /> };
  if (accuracy >= 90) return { color: "bg-purple-500/20 text-purple-300 border-purple-500/50", icon: <Star className="w-3 h-3" /> };
  if (accuracy >= 80) return { color: "bg-blue-500/20 text-blue-300 border-blue-500/50", icon: <Target className="w-3 h-3" /> };
  return { color: "bg-gray-500/20 text-gray-300 border-gray-500/50", icon: <Shield className="w-3 h-3" /> };
};

const LeaderboardTable = ({ results }: { results: GameResult[] }) => (
  <div className="space-y-2 sm:space-y-3">
    {results.map((r, i) => {
      const accuracyBadge = getAccuracyBadge(r.accuracy);
      return (
        <div key={r.id} className={`
          relative overflow-hidden rounded-xl sm:rounded-2xl border-2 transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl group
          ${i === 0 ? 'bg-gradient-to-r from-yellow-500/20 via-yellow-600/15 to-yellow-700/20 border-yellow-400/60 shadow-xl shadow-yellow-500/20' :
            i === 1 ? 'bg-gradient-to-r from-gray-400/20 via-gray-500/15 to-gray-600/20 border-gray-400/60 shadow-xl shadow-gray-400/20' :
            i === 2 ? 'bg-gradient-to-r from-amber-500/20 via-amber-600/15 to-amber-700/20 border-amber-500/60 shadow-xl shadow-amber-600/20' :
            'bg-gradient-to-r from-slate-800/60 via-purple-900/20 to-slate-800/60 border-slate-600/50 hover:border-purple-500/50'
          }
        `}>
          {i < 3 && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer"></div>
          )}

          <div className="relative p-3 sm:p-4 md:p-5 flex items-center gap-3 sm:gap-4 md:gap-5">
            <div className="flex-shrink-0">
              {getRankIcon(i + 1)}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-2">
                <h3 className="font-black text-lg sm:text-xl text-white truncate group-hover:text-purple-300 transition-colors">
                  {r.userId.split("@")[0]}
                </h3>
                <div className="flex items-center gap-1">
                  {r.deviceInfo?.isMobile ? (
                    <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-blue-500/20 border border-blue-400/50">
                      <Smartphone className="w-3 h-3 text-blue-400" />
                      <span className="text-xs text-blue-300 font-medium">Mobile</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-green-500/20 border border-green-400/50">
                      <Laptop className="w-3 h-3 text-green-400" />
                      <span className="text-xs text-green-300 font-medium">Desktop</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                <p className="text-xs sm:text-sm text-gray-400 font-medium">
                  {new Date(r.playedAt).toLocaleDateString('pt-BR')}
                </p>
                <Badge className={`${accuracyBadge.color} border text-xs font-bold w-fit`}>
                  {accuracyBadge.icon}
                  <span className="ml-1">{r.accuracy.toFixed(1)}%</span>
                </Badge>
              </div>
            </div>

            <div className="text-right flex-shrink-0">
              <div className="flex flex-col sm:flex-row items-end sm:items-center gap-1 sm:gap-2 mb-2">
                <div className="p-1.5 sm:p-2 rounded-full bg-gradient-to-br from-yellow-500/20 to-orange-500/20">
                  <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-400" />
                </div>
                <div>
                  <span className={`text-lg sm:text-xl md:text-2xl font-black ${getScoreColor(r.score)} drop-shadow-lg`}>
                    {r.score.toLocaleString()}
                  </span>
                  <div className="text-xs text-gray-500 font-medium">pontos</div>
                </div>
              </div>
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-600/50 via-pink-500/50 to-purple-600/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        </div>
      );
    })}
  </div>
);

interface SongOption {
  value: string;
  label: string;
}

export function LeaderboardClient() {
  const [leaderboard, setLeaderboard] = useState<GameResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [song, setSong] = useState("global");
  const [period, setPeriod] = useState<Period>("all_time");
  const [platform, setPlatform] = useState<Platform>("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const songOptions: SongOption[] = useMemo(() => [
    { value: "global", label: "🌍 Ranking Global" },
    ...songs.map((s: { name: string; title: string }) => ({ value: s.name, label: s.title })),
  ], []);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      const url =
        song === "global"
          ? `/api/leaderboard?period=${period}&platform=${platform}&page=${page}`
          : `/api/leaderboard/${song}?period=${period}&platform=${platform}&page=${page}`;

      try {
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          setLeaderboard(data.results);
          setTotalPages(data.totalPages);
        }
      } catch (error) {
        console.error("Failed to fetch leaderboard", error);
        setLeaderboard([]);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, [song, period, platform, page]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-slate-900/50 to-slate-900"></div>
      <div className="absolute top-0 left-1/4 w-48 h-48 sm:w-72 sm:h-72 md:w-96 md:h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-0 right-1/4 w-48 h-48 sm:w-72 sm:h-72 md:w-96 md:h-96 bg-yellow-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>

      <div className="relative container mx-auto px-4 py-6 sm:py-8 max-w-5xl">
        <div className="text-center mb-8 sm:mb-12">
          <div className="flex items-center justify-center gap-4 mb-4 sm:mb-6">
            <div className="relative">
              <div className="p-3 sm:p-4 rounded-full bg-gradient-to-br from-yellow-500/30 via-purple-500/30 to-pink-500/30 shadow-2xl shadow-purple-500/25">
                <Trophy className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-yellow-400" />
              </div>
              <div className="absolute -top-2 -right-2 w-5 h-5 sm:w-6 sm:h-6 bg-yellow-400 rounded-full animate-bounce flex items-center justify-center">
                <Sparkles className="w-2 h-2 sm:w-3 sm:h-3 text-yellow-900" />
              </div>
            </div>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black bg-gradient-to-r from-yellow-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-4 drop-shadow-2xl">
            HALL DA FAMA
          </h1>
          <p className="text-lg sm:text-xl text-gray-300 font-medium px-4">Os maiores mestres do ritmo se encontram aqui</p>
          <div className="flex items-center justify-center gap-2 mt-4">
            <Swords className="w-4 h-4 sm:w-5 sm:h-5 text-purple-400" />
            <span className="text-sm sm:text-base text-purple-300 font-bold">Batalhe pelos primeiros lugares</span>
            <Swords className="w-4 h-4 sm:w-5 sm:h-5 text-purple-400" />
          </div>
        </div>

        <div className="grid gap-6 sm:gap-8">
          <Card className="bg-gradient-to-br from-slate-800/80 via-slate-800/60 to-purple-900/40 border-2 border-slate-600/50 backdrop-blur-xl shadow-2xl">
            <CardHeader className="pb-4 sm:pb-6">
              <CardTitle className="flex items-center gap-3 text-purple-300 text-lg sm:text-xl font-black">
                <div className="p-2 rounded-full bg-purple-500/20">
                  <Filter className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                Configurações de Batalha
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                <div className="space-y-3">
                  <label className="text-sm font-bold text-gray-200 uppercase tracking-wide">Arena Musical</label>
                  <Select value={song} onValueChange={setSong}>
                    <SelectTrigger className="bg-slate-700/80 border-2 border-slate-600 h-10 sm:h-12 text-white font-medium hover:border-purple-500/50 transition-colors">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-2 border-slate-600">
                      {songOptions.map(option => (
                        <SelectItem key={option.value} value={option.value} className="text-white font-medium hover:bg-purple-900/50">
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-bold text-gray-200 uppercase tracking-wide">Campo de Batalha</label>
                  <Tabs value={platform} onValueChange={(v) => setPlatform(v as Platform)}>
                    <TabsList className="bg-slate-700/80 w-full h-10 sm:h-12 border border-slate-600">
                      <TabsTrigger value="all" className="flex-1 font-bold text-xs sm:text-sm">Todas</TabsTrigger>
                      <TabsTrigger value="web" className="flex-1 font-bold text-xs sm:text-sm">Web</TabsTrigger>
                      <TabsTrigger value="mobile" className="flex-1 font-bold text-xs sm:text-sm">Mobile</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-bold text-gray-200 uppercase tracking-wide">Temporada</label>
                <Tabs value={period} onValueChange={(v) => setPeriod(v as Period)}>
                  <TabsList className="bg-slate-700/80 w-full h-10 sm:h-12 border border-slate-600 grid grid-cols-5">
                    <TabsTrigger value="daily" className="text-xs sm:text-sm font-bold">Hoje</TabsTrigger>
                    <TabsTrigger value="weekly" className="text-xs sm:text-sm font-bold">Semana</TabsTrigger>
                    <TabsTrigger value="monthly" className="text-xs sm:text-sm font-bold">Mês</TabsTrigger>
                    <TabsTrigger value="yearly" className="text-xs sm:text-sm font-bold">Ano</TabsTrigger>
                    <TabsTrigger value="all_time" className="text-xs sm:text-sm font-bold">Lendário</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-slate-800/60 via-slate-800/40 to-purple-900/30 border-2 border-slate-600/50 backdrop-blur-xl shadow-2xl">
            <CardHeader className="pb-4 sm:pb-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <CardTitle className="flex items-center gap-3 text-purple-300 text-lg sm:text-xl font-black">
                  <div className="p-2 rounded-full bg-yellow-500/20">
                    <Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400" />
                  </div>
                  Ranking dos Campeões
                </CardTitle>
                {song !== "global" && (
                  <Badge className="bg-gradient-to-r from-purple-600/30 to-pink-600/30 text-purple-200 border-2 border-purple-400/50 px-3 sm:px-4 py-1 sm:py-2 text-xs sm:text-sm font-bold w-fit">
                    {songOptions.find(s => s.value === song)?.label}
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-3 sm:space-y-4">
                  {[...Array(10)].map((_, i) => (
                    <div key={i} className="h-16 sm:h-20 bg-gradient-to-r from-slate-700/40 via-slate-600/40 to-slate-700/40 rounded-xl sm:rounded-2xl animate-pulse"></div>
                  ))}
                </div>
              ) : leaderboard.length > 0 ? (
                <>
                  <LeaderboardTable results={leaderboard} />
                  <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-6 sm:mt-8 pt-4 sm:pt-6 border-t-2 border-slate-600/50">
                    <Button
                      onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                      disabled={page === 1 || loading}
                      variant="outline"
                      size="lg"
                      className="border-2 border-purple-500/50 text-purple-300 hover:bg-purple-900/50 font-bold px-4 sm:px-6 py-2 sm:py-3 disabled:opacity-50 w-full sm:w-auto"
                    >
                      ← Anterior
                    </Button>
                    <div className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-slate-700/50 rounded-full border border-slate-600">
                      <span className="text-sm text-gray-300 font-bold">Página</span>
                      <span className="text-lg text-purple-300 font-black">{page}</span>
                      <span className="text-sm text-gray-400 font-bold">de {totalPages}</span>
                    </div>
                    <Button
                      onClick={() => setPage((prev) => prev + 1)}
                      disabled={page >= totalPages || loading}
                      variant="outline"
                      size="lg"
                      className="border-2 border-purple-500/50 text-purple-300 hover:bg-purple-900/50 font-bold px-4 sm:px-6 py-2 sm:py-3 w-full sm:w-auto"
                    >
                      Próxima →
                    </Button>
                  </div>
                </>
              ) : (
                <div className="text-center py-12 sm:py-16">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-slate-700/50 to-purple-700/50 flex items-center justify-center mx-auto mb-4 sm:mb-6 shadow-xl">
                    <Trophy className="w-10 h-10 sm:w-12 sm:h-12 text-gray-400" />
                  </div>
                  <h3 className="font-black text-xl sm:text-2xl text-gray-300 mb-3">Arena Vazia</h3>
                  <p className="text-gray-400 text-base sm:text-lg font-medium mb-4 px-4">Seja o primeiro guerreiro a conquistar este ranking!</p>
                  <div className="flex items-center justify-center gap-2 text-purple-400">
                    <Flame className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span className="font-bold text-sm sm:text-base">A batalha te aguarda</span>
                    <Flame className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
