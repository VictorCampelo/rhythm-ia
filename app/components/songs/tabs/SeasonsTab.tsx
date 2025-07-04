"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Crown, Gift, Play } from "lucide-react";
import { SEASONS } from "@/constants/modes";
import { useRouter } from "next/navigation";

export function SeasonsTab() {
  const router = useRouter();

  return (
    <div className="h-full overflow-y-auto">
      <div className="space-y-4">
        <div className="text-center mb-6">
          <h2 className="text-xl font-bold mb-2">
            <span className="bg-gradient-to-r from-purple-400 via-pink-500 to-red-500 bg-clip-text text-transparent">
              Temporadas Épicas
            </span>
          </h2>
          <p className="text-slate-400 text-sm">
            Desafios sazonais que testam suas habilidades rítmicas
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SEASONS.map((season) => (
            <Card
              key={season.id}
              className={`transition-all duration-300 hover:shadow-lg hover:-translate-y-1 ${
                season.isActive
                  ? "border-purple-500/50 bg-slate-800/50"
                  : "border-slate-700 bg-slate-800/30"
              }`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-3 text-base">
                    <Crown
                      className={`h-5 w-5 transition-transform duration-300 ${
                        season.isActive ? "text-yellow-400" : "text-slate-500"
                      }`}
                    />
                    {season.name}
                  </CardTitle>
                  <Badge
                    variant={season.isActive ? "default" : "secondary"}
                    className={`text-xs ${
                      season.isActive
                        ? "bg-green-500/20 text-green-400 border-green-500/30"
                        : "bg-slate-700 text-slate-300"
                    }`}
                  >
                    {season.isActive ? "ATIVA" : "CONCLUÍDA"}
                  </Badge>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Tema: {season.theme}
                </p>
              </CardHeader>

              <CardContent className="space-y-4">
                <div>
                  <div className="mb-2 flex justify-between text-xs text-slate-300">
                    <span>Progresso</span>
                    <span className="font-medium">
                      {season.completedSongs}/{season.totalSongs} músicas
                    </span>
                  </div>
                  <Progress
                    value={season.progress}
                    className="h-2 bg-slate-700"
                  />
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-purple-300">
                    Recompensas:
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {season.rewards.map((reward, index) => (
                      <Badge
                        key={index}
                        variant="outline"
                        className="text-xs border-purple-500/30 bg-purple-950/30 text-purple-300"
                      >
                        <Gift className="mr-1 h-3 w-3" />
                        {reward}
                      </Badge>
                    ))}
                  </div>
                </div>

                <Button
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white transition-all duration-300 disabled:bg-slate-700 text-sm"
                  disabled={!season.isActive}
                  onClick={() => router.push(`/seasons/${season.id}`)}
                >
                  <Play className="mr-2 h-4 w-4" />
                  {season.isActive ? "Jogar Temporada" : "Ver Resultados"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
