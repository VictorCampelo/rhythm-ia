"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { Progress } from "@/app/components/ui/progress";
import { Crown, Gift, Play } from "lucide-react";
import { SEASONS } from "@/app/constants/modes";
import { useRouter } from "next/navigation";

export function SeasonsTab() {
  const router = useRouter();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {SEASONS.map((season) => (
          <Card
            key={season.id}
            className={`group relative overflow-hidden transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-purple-500/20 hover:-translate-y-1 ${
              season.isActive
                ? "border-purple-500/50 bg-gradient-to-br from-slate-900 via-purple-950/50 to-slate-900"
                : "border-gray-800 bg-slate-900/50"
            }`}
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-3 text-lg">
                  <Crown
                    className={`h-6 w-6 transition-transform duration-300 group-hover:rotate-12 ${
                      season.isActive ? "text-yellow-400" : "text-gray-600"
                    }`}
                    suppressHydrationWarning
                  />
                  {season.name}
                </CardTitle>
                <Badge
                  variant={season.isActive ? "default" : "secondary"}
                  className={`transition-all ${
                    season.isActive
                      ? "bg-green-500/10 text-green-400 border-green-500/20"
                      : ""
                  }`}
                >
                  {season.isActive ? "ATIVA" : "CONCLUÍDA"}
                </Badge>
              </div>
              <p className="pt-1 text-sm text-gray-400">
                Tema: {season.theme}
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="mb-2 flex justify-between text-sm font-medium text-gray-300">
                  <span>Progresso</span>
                  <span className="font-bold">
                    {season.completedSongs}/{season.totalSongs} músicas
                  </span>
                </div>
                <Progress
                  value={season.progress}
                  className="h-2 w-full bg-slate-800"
                />
              </div>

              <div className="space-y-2 pt-2">
                <p className="text-sm font-semibold text-purple-300">
                  Recompensas Notáveis:
                </p>
                <div className="flex flex-wrap gap-2">
                  {season.rewards.map((reward, index) => (
                    <Badge
                      key={index}
                      variant="outline"
                      className="border-purple-500/30 bg-purple-950/50 text-purple-300"
                    >
                      <Gift className="mr-1.5 h-3 w-3" />
                      {reward}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
            <div className="p-6 pt-2">
              <Button
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg transition-all duration-300 ease-in-out hover:from-purple-500 hover:to-pink-500 hover:shadow-xl hover:scale-105 disabled:bg-gray-700"
                disabled={!season.isActive}
                onClick={() => router.push(`/seasons/${season.id}`)}
              >
                <Play className="mr-2 h-4 w-4" />
                {season.isActive ? "Jogar Temporada" : "Ver Resultados"}
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
