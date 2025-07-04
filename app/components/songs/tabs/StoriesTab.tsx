"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Lock, Play, Star, Trophy, Unlock } from "lucide-react";
import { STORIES } from "@/constants/modes";
import { useRouter } from "next/navigation";

export function StoriesTab() {
  const router = useRouter();

  return (
    <div className="h-full overflow-y-auto">
      <div className="space-y-4">
        <Card className="bg-gradient-to-r from-purple-950 via-blue-950 to-cyan-950/50 border-blue-500/30">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-3 text-base text-blue-300">
              <Trophy className="h-5 w-5" />
              Histórias e Desafios
            </CardTitle>
            <p className="text-xs text-slate-400">
              Complete sagas épicas para desbloquear recompensas e títulos únicos.
            </p>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {STORIES.map((story) => (
            <Card
              key={story.id}
              className={`transition-all duration-300 hover:shadow-lg hover:-translate-y-1 ${
                story.isUnlocked
                  ? "border-blue-800/50 bg-slate-800/50"
                  : "border-slate-700 bg-slate-800/30 opacity-70"
              }`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-3 text-base">
                    {story.isUnlocked ? (
                      <Unlock className="h-5 w-5 text-green-400" />
                    ) : (
                      <Lock className="h-5 w-5 text-slate-500" />
                    )}
                    {story.title}
                  </CardTitle>
                  <Badge
                    variant={story.isUnlocked ? "default" : "secondary"}
                    className={`text-xs ${
                      story.isUnlocked
                        ? "bg-blue-500/20 text-blue-300 border-blue-500/30"
                        : "bg-slate-700 text-slate-400"
                    }`}
                  >
                    {story.completed}/{story.chapters} Caps.
                  </Badge>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {story.description}
                </p>
              </CardHeader>

              <CardContent className="space-y-4">
                <div>
                  <div className="mb-2 flex justify-between text-xs text-slate-300">
                    <span>Progresso da História</span>
                    <span className="font-medium">
                      {((story.completed / story.chapters) * 100).toFixed(0)}%
                    </span>
                  </div>
                  <Progress
                    value={(story.completed / story.chapters) * 100}
                    className="h-2 bg-slate-700"
                  />
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-blue-300">
                    Recompensas:
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {story.rewards.map((reward, index) => (
                      <Badge
                        key={index}
                        variant="outline"
                        className="text-xs border-blue-500/30 bg-blue-950/30 text-blue-300"
                      >
                        <Star className="mr-1 h-3 w-3" />
                        {reward}
                      </Badge>
                    ))}
                  </div>
                </div>

                <Button
                  className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white transition-all duration-300 disabled:bg-slate-700 text-sm"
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
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
