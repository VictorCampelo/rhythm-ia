"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { Progress } from "@/app/components/ui/progress";
import { Lock, Play, Star, Trophy, Unlock } from "lucide-react";
import { STORIES } from "@/app/constants/modes";
import { useRouter } from "next/navigation";

export function StoriesTab() {
  const router = useRouter();

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-purple-950 via-blue-950 to-cyan-950/50 border-blue-500/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-lg text-blue-300">
            <Trophy className="h-6 w-6" suppressHydrationWarning />
            Histórias e Desafios
          </CardTitle>
          <p className="pt-1 text-sm text-gray-400">
            Complete sagas épicas para desbloquear recompensas e títulos únicos.
          </p>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {STORIES.map((story) => (
          <Card
            key={story.id}
            className={`group relative overflow-hidden transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-blue-500/20 hover:-translate-y-1 ${
              story.isUnlocked
                ? "border-blue-800/50 bg-gradient-to-br from-slate-900 via-blue-950/40 to-slate-900"
                : "border-gray-800 bg-slate-900/50 opacity-70"
            }`}
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-3 text-lg">
                  {story.isUnlocked ? (
                    <Unlock className="h-6 w-6 text-green-400" />
                  ) : (
                    <Lock className="h-6 w-6 text-gray-500" />
                  )}
                  {story.title}
                </CardTitle>
                <Badge
                  variant={story.isUnlocked ? "default" : "secondary"}
                  className={`transition-all ${
                    story.isUnlocked
                      ? "bg-blue-500/10 text-blue-300 border-blue-500/20"
                      : ""
                  }`}
                >
                  {story.completed}/{story.chapters} Caps.
                </Badge>
              </div>
              <p className="pt-1 text-sm text-gray-400">
                {story.description}
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="mb-2 flex justify-between text-sm font-medium text-gray-300">
                  <span>Progresso da História</span>
                  <span className="font-bold">
                    {((story.completed / story.chapters) * 100).toFixed(0)}%
                  </span>
                </div>
                <Progress
                  value={(story.completed / story.chapters) * 100}
                  className="h-2 w-full bg-slate-800"
                />
              </div>

              <div className="space-y-2 pt-2">
                <p className="text-sm font-semibold text-blue-300">
                  Recompensas Principais:
                </p>
                <div className="flex flex-wrap gap-2">
                  {story.rewards.map((reward, index) => (
                    <Badge
                      key={index}
                      variant="outline"
                      className="border-blue-500/30 bg-blue-950/50 text-blue-300"
                    >
                      <Star className="mr-1.5 h-3 w-3" />
                      {reward}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
            <div className="p-6 pt-2">
              <Button
                className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg transition-all duration-300 ease-in-out hover:from-blue-500 hover:to-cyan-500 hover:shadow-xl hover:scale-105 disabled:opacity-50"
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
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
