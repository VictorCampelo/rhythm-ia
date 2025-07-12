"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Play, Star, Clock, Target } from "lucide-react";
import { useEffect, useState } from "react";
import { Music } from "@/lib/types/collections";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { Difficulty } from "@/lib/types/game-canvas-types";

interface WeeklyTabProps {
  onStartPreloaded: (music: Music, difficulty: Difficulty) => void;
}

export function WeeklyTab({ onStartPreloaded }: WeeklyTabProps) {
  const [weeklyMusic, setWeeklyMusic] = useState<Music[]>([]);
  const [loading, setLoading] = useState(true);
  const [difficulties, setDifficulties] = useState<Map<string, Difficulty>>(new Map());

  useEffect(() => {
    const fetchWeeklyMusic = async () => {
      setLoading(true);
      try {
        const response = await fetch("/api/musics?limit=2&period=weekly");
        if (response.ok) {
          const allMusic = await response.json();
          const music = allMusic.slice(0, 2);
          setWeeklyMusic(music);

          const initialDifficulties = new Map();
          music.forEach((m: Music) => {
            initialDifficulties.set(m.songId, "medium" as Difficulty);
          });
          setDifficulties(initialDifficulties);
        }
      } catch (error) {
        console.error("Failed to fetch weekly music", error);
      } finally {
        setLoading(false);
      }
    };
    fetchWeeklyMusic();
  }, []);

  const updateDifficulty = (songId: string, difficulty: Difficulty) => {
    setDifficulties(prev => new Map(prev).set(songId, difficulty));
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="space-y-4">
        <Card className="bg-gradient-to-r from-orange-950 via-red-950 to-yellow-950/50 border-orange-500/30">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-3 text-base text-orange-300">
              <Calendar className="h-5 w-5" />
              Músicas da Semana
            </CardTitle>
            <p className="text-xs text-slate-400">
              Complete para ganhar bônus de XP e recompensas exclusivas!
            </p>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {weeklyMusic.map((music) => (
            <Card
              key={music.songId}
              className="bg-slate-800/50 border-slate-700 transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-3 text-base">
                    <Star className="h-5 w-5 text-yellow-400" />
                    {music.title}
                  </CardTitle>
                  <Badge className="bg-orange-500/20 text-orange-300 border-orange-500/30 text-xs">
                    {music.difficulty}
                  </Badge>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Por: {music.artist}
                </p>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-orange-300 flex items-center gap-2">
                    <Target className="w-4 h-4" />
                    Dificuldade:
                  </Label>
                  <div className="grid grid-cols-3 gap-2">
                    <Button
                      variant={difficulties.get(music.songId) === "easy" ? "default" : "outline"}
                      size="sm"
                      onClick={() => updateDifficulty(music.songId, "easy")}
                      className={`h-12 text-xs font-medium transition-all duration-300 ${
                        difficulties.get(music.songId) === "easy"
                          ? "bg-gradient-to-br from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white border-0 shadow-lg shadow-emerald-500/25"
                          : "bg-slate-800/50 border-slate-600/50 text-emerald-300 hover:bg-emerald-600/20 hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-500/10"
                      }`}
                    >
                      <div className="flex flex-col items-center gap-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-current"></div>
                        <span className="font-semibold text-xs">Easy</span>
                      </div>
                    </Button>
                    <Button
                      variant={difficulties.get(music.songId) === "medium" ? "default" : "outline"}
                      size="sm"
                      onClick={() => updateDifficulty(music.songId, "medium")}
                      className={`h-12 text-xs font-medium transition-all duration-300 ${
                        difficulties.get(music.songId) === "medium"
                          ? "bg-gradient-to-br from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white border-0 shadow-lg shadow-blue-500/25"
                          : "bg-slate-800/50 border-slate-600/50 text-blue-300 hover:bg-blue-600/20 hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/10"
                      }`}
                    >
                      <div className="flex flex-col items-center gap-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-current"></div>
                        <span className="font-semibold text-xs">Medium</span>
                      </div>
                    </Button>
                    <Button
                      variant={difficulties.get(music.songId) === "hard" ? "default" : "outline"}
                      size="sm"
                      onClick={() => updateDifficulty(music.songId, "hard")}
                      className={`h-12 text-xs font-medium transition-all duration-300 ${
                        difficulties.get(music.songId) === "hard"
                          ? "bg-gradient-to-br from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white border-0 shadow-lg shadow-red-500/25"
                          : "bg-slate-800/50 border-slate-600/50 text-red-300 hover:bg-red-600/20 hover:border-red-500/50 hover:shadow-lg hover:shadow-red-500/10"
                      }`}
                    >
                      <div className="flex flex-col items-center gap-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-current"></div>
                        <span className="font-semibold text-xs">Hard</span>
                      </div>
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-orange-300">
                    Bônus desta semana:
                  </p>
                  <Badge
                    variant="outline"
                    className="text-xs border-orange-500/30 bg-orange-950/30 text-orange-300"
                  >
                    +50% XP Bônus
                  </Badge>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Clock className="w-4 h-4" />
                  <span>Jogado muitas vezes</span>
                </div>

                <Button
                  onClick={() => onStartPreloaded(music, difficulties.get(music.songId) || "medium")}
                  className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white transition-all duration-300 text-sm"
                >
                  <Play className="mr-2 h-4 w-4" />
                  Jogar Agora
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
