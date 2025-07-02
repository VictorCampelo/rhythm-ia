"use client";

import { useState, useEffect } from "react";
import { GameResult } from "@/app/lib/types/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Trophy, Users, Flame, Target, TrendingUp, Music, Laptop, Smartphone } from "lucide-react";
import { Button } from "@/app/components/ui/button";

const getRank = (score: number, accuracy: number): { rank: string, color: string } => {
  if (accuracy === 100 && score > 100000) return { rank: 'S+', color: 'text-yellow-400' };
  if (accuracy > 98 && score > 90000) return { rank: 'S', color: 'text-yellow-400' };
  if (accuracy > 95 && score > 75000) return { rank: 'A', color: 'text-green-400' };
  if (accuracy > 90 && score > 50000) return { rank: 'B', color: 'text-blue-400' };
  if (accuracy > 80 && score > 25000) return { rank: 'C', color: 'text-orange-400' };
  if (accuracy > 70) return { rank: 'D', color: 'text-gray-400' };
  return { rank: 'E', color: 'text-red-500' };
};

const CommunityResultCard = ({ result }: { result: GameResult }) => {
  const { rank, color } = getRank(result.score, result.accuracy);
  const platformIcon = result.deviceInfo?.isMobile ? (
    <Smartphone className="w-4 h-4 text-gray-400" />
  ) : (
    <Laptop className="w-4 h-4 text-gray-400" />
  );

  return (
    <Card className="bg-slate-800/60 border border-slate-700/50 hover:bg-slate-800/80 transition-all duration-300">
      <CardContent className="p-4 flex items-center space-x-4">
        <div
          className="w-16 h-16 rounded-lg flex items-center justify-center text-2xl font-black"
          style={{ backgroundColor: color }}
        >
          {rank}
        </div>
        <div className="flex-grow">
          <div className="flex items-center gap-2">
             <p className="font-bold text-lg text-purple-300">{result.userId.split('@')[0]}</p>
             {platformIcon}
          </div>
          <p className="text-sm text-gray-300">
            marcou <span className="font-bold text-white">{result.score.toLocaleString()}</span> pontos em <span className="font-bold text-purple-300">{result.songName}</span>
          </p>
          <p className="text-xs text-gray-400 mt-1">
            {new Date(result.playedAt).toLocaleString()}
          </p>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold text-white">{result.accuracy.toFixed(2)}%</p>
          <p className="text-xs text-gray-400">Precisão</p>
        </div>
      </CardContent>
    </Card>
  );
};

const LeaderboardItem = ({ result, rank }: { result: GameResult, rank: number }) => (
  <div className="flex items-center p-2 rounded-lg hover:bg-slate-700/50">
    <div className="w-8 text-center font-bold text-gray-400">#{rank}</div>
    <div className="flex-1 ml-3">
      <p className="font-bold text-sm text-purple-300">{result.userId.split('@')[0]}</p>
      <p className="text-xs text-gray-400">{result.songName}</p>
    </div>
    <div className="text-lg font-bold text-white">{result.score.toLocaleString()}</div>
  </div>
);

interface SongStat {
  _id: string;
  totalPlays: number;
  avgScore: number;
  avgAccuracy: number;
  sRanks: number;
}

const SongStatsCard = ({ stats }: { stats: SongStat[] }) => (
  <Card className="bg-slate-800/50 border-slate-700/50">
    <CardHeader>
      <CardTitle className="flex items-center gap-2">
        <TrendingUp className="text-green-400" />
        Estatísticas das Músicas
      </CardTitle>
    </CardHeader>
    <CardContent className="space-y-3">
      {stats.slice(0, 5).map(stat => (
        <div key={stat._id} className="p-2 rounded-lg hover:bg-slate-700/50">
          <p className="font-bold text-sm text-green-300">{stat._id}</p>
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>{stat.totalPlays} jogadas</span>
            <span>{stat.avgScore.toFixed(0)} pontos (média)</span>
            <span>{stat.sRanks} S-Ranks</span>
          </div>
        </div>
      ))}
    </CardContent>
  </Card>
);

export function CommunityResultsContent() {
  const [results, setResults] = useState<GameResult[]>([]);
  const [leaderboard, setLeaderboard] = useState<GameResult[]>([]);
  const [songStats, setSongStats] = useState<SongStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const fetchCommunityData = async () => {
      setLoading(true);
      try {
        const [feedRes, leaderboardRes, songStatsRes] = await Promise.all([
          fetch(`/api/community-results?page=${page}`),
          fetch("/api/leaderboard"),
          fetch("/api/songs-stats"),
        ]);

        if (feedRes.ok) setResults(await feedRes.json());
        if (leaderboardRes.ok) setLeaderboard(await leaderboardRes.json());
        if (songStatsRes.ok) setSongStats(await songStatsRes.json());

      } catch (error) {
        console.error("Failed to fetch community data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCommunityData();
  }, [page]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-gray-900 text-white p-4 sm:p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-12">
          <Users className="mx-auto w-12 h-12 text-purple-400 mb-2" />
          <h1 className="text-4xl font-black">Hub da Comunidade</h1>
          <p className="text-lg text-gray-400">Atividade recente e líderes de pontuação</p>
        </header>

        {loading ? (
          <CommunityResultsLoading />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              {/* Live Feed */}
              <div>
                <h2 className="text-2xl font-bold mb-4">Atividade Recente</h2>
                <div className="space-y-4">
                  {results.map((result) => (
                    <CommunityResultCard key={result.id} result={result} />
                  ))}
                </div>
                <div className="flex justify-between mt-4">
                  <Button onClick={() => setPage((prev) => Math.max(prev - 1, 1))} disabled={page === 1}>
                    Anterior
                  </Button>
                  <Button onClick={() => setPage((prev) => prev + 1)}>
                    Próximo
                  </Button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-1 space-y-8">
              {/* Leaderboard */}
              <Card className="bg-slate-800/50 border-slate-700/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="text-yellow-400" />
                    Ranking Global
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {leaderboard.map((result, i) => (
                    <LeaderboardItem key={result.id} result={result} rank={i + 1} />
                  ))}
                </CardContent>
              </Card>

              {/* Song Stats */}
              <SongStatsCard stats={songStats} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function CommunityResultsLoading() {
  return (
    <div className="space-y-4">
      {[...Array(5)].map((_, i) => (
        <Card key={i} className="p-4 bg-slate-800/50 border-slate-700/50 h-20 animate-pulse" />
      ))}
    </div>
  );
}
