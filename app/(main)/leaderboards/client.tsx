"use client";

import { useState, useEffect, useMemo } from "react";
import { GameResult } from "@/app/lib/types/auth";
import { PRELOADED_SONGS as songs } from "@/app/constants/songs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/app/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/app/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Trophy, Smartphone, Laptop } from "lucide-react";
import { Button } from "@/app/components/ui/button";

type Period = "daily" | "weekly" | "monthly" | "yearly" | "all_time";
type Platform = "all" | "web" | "mobile";

const LeaderboardTable = ({ results }: { results: GameResult[] }) => (
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead className="w-16">Rank</TableHead>
        <TableHead>Jogador</TableHead>
        <TableHead>Pontuação</TableHead>
        <TableHead>Precisão</TableHead>
        <TableHead>Plataforma</TableHead>
        <TableHead>Data</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {results.map((r, i) => (
        <TableRow key={r.id}>
          <TableCell className="font-bold text-lg">{i + 1}</TableCell>
          <TableCell>{r.userId.split("@")[0]}</TableCell>
          <TableCell>{r.score.toLocaleString()}</TableCell>
          <TableCell>{r.accuracy.toFixed(2)}%</TableCell>
          <TableCell>
            {r.deviceInfo?.isMobile ? (
              <Smartphone size={18} />
            ) : (
              <Laptop size={18} />
            )}
          </TableCell>
          <TableCell>{new Date(r.playedAt).toLocaleDateString()}</TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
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

  const songOptions: SongOption[] = useMemo(() => [
    { value: "global", label: "Global" },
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
          setLeaderboard(data);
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
    <div className="p-4 sm:p-6 md:p-8">
      <header className="text-center mb-12">
        <Trophy className="mx-auto w-12 h-12 text-yellow-400 mb-2" />
        <h1 className="text-4xl font-black">Rankings</h1>
        <p className="text-lg text-gray-400">
          Veja quem está no topo dos placares
        </p>
      </header>

      <Card className="bg-slate-800/50 border-slate-700/50">
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <CardTitle>Filtros</CardTitle>
            <div className="flex flex-wrap items-center gap-4">
              <Select value={song} onValueChange={setSong}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Selecione a música" />
                </SelectTrigger>
                <SelectContent>
                  {songOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Tabs value={platform} onValueChange={(v) => setPlatform(v as Platform)}>
                <TabsList>
                  <TabsTrigger value="all">Todos</TabsTrigger>
                  <TabsTrigger value="web">Web</TabsTrigger>
                  <TabsTrigger value="mobile">Mobile</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={period} onValueChange={(v) => setPeriod(v as Period)} className="mb-4">
            <TabsList>
              <TabsTrigger value="daily">Diário</TabsTrigger>
              <TabsTrigger value="weekly">Semanal</TabsTrigger>
              <TabsTrigger value="monthly">Mensal</TabsTrigger>
              <TabsTrigger value="yearly">Anual</TabsTrigger>
              <TabsTrigger value="all_time">Todo o período</TabsTrigger>
            </TabsList>
          </Tabs>

          {loading ? (
            <div className="space-y-4">
              <div className="h-10 bg-slate-700/50 rounded animate-pulse"></div>
              <div className="h-10 bg-slate-700/50 rounded animate-pulse"></div>
              <div className="h-10 bg-slate-700/50 rounded animate-pulse"></div>
            </div>
          ) : leaderboard.length > 0 ? (
            <LeaderboardTable results={leaderboard} />
          ) : (
            <div className="text-center py-12 text-gray-400">
              <p className="font-bold text-lg">Nenhum resultado encontrado</p>
              <p>Tente ajustar os filtros ou seja o primeiro a marcar pontos!</p>
            </div>
          )}
          <div className="flex justify-between mt-4">
            <Button onClick={() => setPage((prev) => Math.max(prev - 1, 1))} disabled={page === 1}>
              Anterior
            </Button>
            <Button onClick={() => setPage((prev) => prev + 1)}>
              Próximo
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
