"use client";

import { useState, useEffect } from "react";
import { GameResult } from "@/lib/types/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy, Flame, Target, Star, ChevronUp, User, X } from "lucide-react";
import { useSession } from "next-auth/react";

const getRank = (score: number, accuracy: number): { rank: string, color: string } => {
  if (accuracy === 100 && score > 100000) return { rank: 'S+', color: 'text-yellow-400' };
  if (accuracy > 98 && score > 90000) return { rank: 'S', color: 'text-yellow-400' };
  if (accuracy > 95 && score > 75000) return { rank: 'A', color: 'text-green-400' };
  if (accuracy > 90 && score > 50000) return { rank: 'B', color: 'text-blue-400' };
  return { rank: 'C', color: 'text-orange-400' };
};

const LeaderboardItem = ({ result, rank }: { result: GameResult, rank: number }) => {
  const rankInfo = getRank(result.score, result.accuracy);
  const { data: session } = useSession();
  const isCurrentUser = session?.user && session.user.email === result.userId;

  return (
    <div className={`flex items-center p-3 rounded-lg transition-all ${isCurrentUser ? 'bg-purple-500/20 scale-105 border-2 border-purple-400' : 'bg-slate-800/50'}`}>
      <div className="w-10 text-center text-2xl font-bold text-gray-400">#{rank}</div>
      <div className="flex-1 ml-4">
        <p className={`font-bold ${isCurrentUser ? 'text-white' : 'text-gray-200'}`}>{result.userId.split('@')[0]}</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-400">
          <div className="flex items-center gap-1"><Flame size={12} /> {result.maxCombo}x</div>
          <div className="flex items-center gap-1"><Target size={12} /> {result.accuracy.toFixed(1)}%</div>
          <div className="flex items-center gap-1 text-green-400"><Star size={12} /> {result.notes.good ?? 0}</div>
          <div className="flex items-center gap-1 text-red-400"><X size={12} /> {result.notes.miss ?? 0}</div>
        </div>
      </div>
      <div className={`text-2xl font-black ${rankInfo.color} mr-4`}>{rankInfo.rank}</div>
      <div className="text-xl font-bold text-white">{result.score.toLocaleString()}</div>
    </div>
  );
};

export function SongResultsContent({ songId }: { songId: string }) {
  const [leaderboard, setLeaderboard] = useState<GameResult[]>([]);
  const [loading, setLoading] = useState(true);
  const { data: session } = useSession();

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/leaderboard/${songId}`);
        if (response.ok) {
          setLeaderboard(await response.json());
        }
      } catch (error) {
        console.error("Failed to fetch leaderboard", error);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, [songId]);

  const userEmail = session?.user?.email;
  const userBest = userEmail
    ? leaderboard.find((r) => r.userId === userEmail)
    : null;
  const userRank = userBest ? leaderboard.findIndex(r => r.id === userBest.id) + 1 : null;
  const scoreToBeat = userRank && userRank > 1 ? leaderboard[userRank - 2].score : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900/40 text-white p-4 sm:p-6 md:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <Trophy className="mx-auto w-12 h-12 text-yellow-400 mb-2" />
          <h1 className="text-4xl font-black">{decodeURIComponent(songId)}</h1>
          <p className="text-lg text-gray-400">Ranking da Música</p>
        </header>

        {loading ? <SongResultsLoading /> :
          <>
            {userBest && (
              <Card className="mb-8 p-4 bg-gradient-to-r from-purple-600 to-pink-600 border-none">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><User size={20}/>Seu Desafio</CardTitle>
                </CardHeader>
                <CardContent className="flex justify-between items-center">
                  <div>
                    <p className="text-lg">Seu melhor: <span className="font-bold">{userBest.score.toLocaleString()}</span> (Rank #{userRank})</p>
                  </div>
                  {scoreToBeat && (
                    <div className="text-right">
                      <p className="text-lg">Próximo alvo:</p>
                      <div className="flex items-center gap-2 font-bold text-xl text-yellow-300">
                         <ChevronUp size={20} /> {scoreToBeat.toLocaleString()}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            <div className="space-y-3">
              {leaderboard.map((result, i) => (
                <LeaderboardItem key={result.id} result={result} rank={i + 1} />
              ))}
            </div>
          </>
        }
      </div>
    </div>
  );
}

export function SongResultsLoading() {
  return (
    <div className="space-y-3">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="h-16 bg-slate-800/50 rounded-lg animate-pulse" />
      ))}
    </div>
  );
}
