"use client";

import { useSearchParams } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import { GameResult, Achievement } from "@/lib/types/collections";
import ResultsStats from "@/components/ResultsStats";
import ShareCard from "@/components/ShareCard";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { ArrowLeft, Home, RotateCw, Share2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { AchievementNotifications } from "@/components/achievements/AchievementNotifications";

function ResultsContentComponent() {
  const params = useSearchParams();
  const router = useRouter();
  const [result, setResult] = useState<GameResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>([]);
  const [allAchievements, setAllAchievements] = useState<Achievement[]>([]);

  const resultId = params.get("resultId");
  const songName = result?.songName || params.get("songName");

  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        const response = await fetch('/api/achievements');
        if (response.ok) {
          const data = await response.json();
          setAllAchievements(data);
        }
      } catch (error) {
        console.error('Error fetching achievements:', error);
      }
    };

    fetchAchievements();
  }, []);

  useEffect(() => {
    if (resultId) {
      const fetchResult = async () => {
        setLoading(true);
        try {
          const response = await fetch(`/api/game-results/${resultId}`);
          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || "Failed to fetch results");
          }
          const data = await response.json();
          setResult(data);
          if (data.unlockedAchievements) {
            setUnlockedAchievements(data.unlockedAchievements);
          }
        } catch (err: any) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      };
      fetchResult();
    } else {
      // Fallback for non-logged-in users
      const score = parseInt(params.get("score") || "0", 10);
      const maxCombo = parseInt(params.get("maxCombo") || "0", 10);
      const accuracy = parseFloat(params.get("accuracy") || "0");
      const perfect = parseInt(params.get("perfect") || "0", 10);
      const good = parseInt(params.get("good") || "0", 10);
      const miss = parseInt(params.get("miss") || "0", 10);
      const ok = parseInt(params.get("ok") || "0", 10);
      const early = parseInt(params.get("early") || "0", 10);

      setResult({
        id: "local",
        userId: "local",
        songId: params.get("songName") || "unknown",
        songName: params.get("songName") || "Unknown Song",
        score,
        accuracy,
        maxCombo,
        notes: { total: perfect + good + miss, perfect, good, miss, ok, early },
        playedAt: new Date(),
        difficulty: "local",
        duration: 0,
        createdAt: new Date(),
      });
      setLoading(false);
    }
  }, [resultId, params]);

  if (loading) {
    return <ResultsLoading />;
  }

  if (error) {
    return (
      <div className="text-center text-red-400">
        <p>Error loading results: {error}</p>
        <Button onClick={() => router.push("/songs")} className="mt-4">
          Back to Songs
        </Button>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="text-center text-gray-400">
        No results to display.
        <Button onClick={() => router.push("/songs")} className="mt-4">
          Back to Songs
        </Button>
      </div>
    );
  }

  const { score, maxCombo, accuracy, notes, songId } = result;

  const handleReplay = () => {
    router.push(`/game?songName=${encodeURIComponent(songId)}`);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-slate-900 to-purple-950 text-white p-4">
      <AchievementNotifications
        unlockedAchievements={unlockedAchievements}
        allAchievements={allAchievements}
      />
      <div className="w-full max-w-2xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
            Results
          </h1>
          <p className="text-lg text-slate-300 mt-1">{songName}</p>
        </header>

        <ResultsStats
          score={score.toString()}
          combo={null}
          maxCombo={maxCombo.toString()}
          accuracy={accuracy.toFixed(1)}
          accuracyNum={accuracy}
          isExcellentPerformance={accuracy >= 95}
          perfectHits={notes?.perfect?.toString() || "0"}
          goodHits={notes?.good?.toString() || "0"}
          missedHits={notes?.miss?.toString() || "0"}
          songName={songName || ""}
        />

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ShareCard
            songName={songName || ""}
            score={score.toString()}
            maxCombo={maxCombo.toString()}
            accuracy={accuracy.toFixed(1)}
          />
          <div className="bg-slate-800/50 p-6 rounded-2xl flex flex-col justify-between">
            <h3 className="font-bold text-lg mb-4 text-slate-200">
              What's next?
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <Button
                onClick={handleReplay}
                variant="outline"
                className="bg-transparent border-slate-600 hover:bg-slate-700/50 hover:text-white"
              >
                <RotateCw className="mr-2 h-4 w-4" /> Replay
              </Button>
              <Button
                onClick={() => {
                  // Try to find the song by name and redirect to its specific leaderboard
                  if (result?.songId && result.songId !== 'local') {
                    router.push(`/leaderboards?song=${encodeURIComponent(result.songId)}`);
                  } else {
                    router.push(`/leaderboards`);
                  }
                }}
                variant="outline"
                className="bg-transparent border-slate-600 hover:bg-slate-700/50 hover:text-white"
              >
                <Home className="mr-2 h-4 w-4" /> Leaderboard
              </Button>
            </div>
            <Button
              onClick={() => router.push("/songs")}
              className="w-full mt-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500"
            >
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Songs
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ResultsContent() {
  return (
    <Suspense fallback={<ResultsLoading />}>
      <ResultsContentComponent />
    </Suspense>
  );
}

export function ResultsLoading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-white p-4">
      <div className="w-full max-w-2xl mx-auto">
        <header className="text-center mb-8">
          <Skeleton className="h-10 w-48 mx-auto" />
          <Skeleton className="h-6 w-64 mx-auto mt-2" />
        </header>

        <div className="bg-slate-800/50 p-6 rounded-2xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            {[...Array(4)].map((_, i) => (
              <div key={i}>
                <Skeleton className="h-8 w-24 mx-auto" />
                <Skeleton className="h-4 w-16 mx-auto mt-2" />
              </div>
            ))}
          </div>
          <div className="mt-6 border-t border-slate-700 pt-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              {[...Array(3)].map((_, i) => (
                <div key={i}>
                  <Skeleton className="h-8 w-20 mx-auto" />
                  <Skeleton className="h-4 w-12 mx-auto mt-2" />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-1 gap-4">
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
    </div>
  );
}
