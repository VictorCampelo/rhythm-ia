"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { Calendar, Gift, Play, Star, Users, Zap } from "lucide-react";
import { WEEKLY_MUSIC } from "@/app/constants/modes";

interface WeeklyTabProps {
  onStartPreloaded: (name: string) => void;
}

export function WeeklyTab({ onStartPreloaded }: WeeklyTabProps) {
  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-orange-950 via-red-950 to-yellow-950/50 border-orange-500/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-lg text-orange-300">
            <Calendar className="h-6 w-6" suppressHydrationWarning />
            Músicas da Semana
          </CardTitle>
          <p className="pt-1 text-sm text-gray-400">
            Complete para ganhar bônus de XP e recompensas exclusivas!
          </p>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {WEEKLY_MUSIC.map((music) => (
          <Card
            key={music.id}
            className="group relative overflow-hidden transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-orange-500/20 hover:-translate-y-1 border-orange-800/50 bg-gradient-to-br from-slate-900 via-orange-950/40 to-slate-900"
          >
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1 space-y-2">
                  <h3 className="text-xl font-bold text-white group-hover:text-orange-300 transition-colors">
                    {music.name}
                  </h3>
                  <p className="text-gray-400 text-sm">{music.artist}</p>
                </div>
                <Badge className="bg-orange-500/10 text-orange-300 border-orange-500/20">
                  <Gift className="mr-1.5 h-3 w-3" />
                  SEMANAL
                </Badge>
              </div>
              <div className="my-4 flex items-center gap-4 text-sm text-gray-400">
                <div className="flex items-center gap-1.5">
                  <Star
                    className="h-4 w-4 text-yellow-400 transition-transform group-hover:scale-110"
                    suppressHydrationWarning
                  />
                  <span>Dificuldade {music.difficulty}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Zap
                    className="h-4 w-4 text-orange-400 transition-transform group-hover:scale-110"
                    suppressHydrationWarning
                  />
                  <span>+{music.bonus}% Bônus</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Users
                    className="h-4 w-4 text-blue-400 transition-transform group-hover:scale-110"
                    suppressHydrationWarning
                  />
                  <span>{music.plays.toLocaleString()}</span>
                </div>
              </div>

              <Button
                className="w-full bg-gradient-to-r from-orange-600 to-red-600 text-white shadow-lg transition-all duration-300 ease-in-out hover:from-orange-500 hover:to-red-500 hover:shadow-xl hover:scale-105"
                onClick={() => onStartPreloaded(music.name)}
              >
                <Play className="mr-2 h-4 w-4" />
                Jogar Agora
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
