"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Play, Star, Clock } from "lucide-react";
import { WEEKLY_MUSIC } from "@/constants/modes";

interface WeeklyTabProps {
  onStartPreloaded: (name: string, artwork: string) => void;
}

export function WeeklyTab({ onStartPreloaded }: WeeklyTabProps) {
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
          {WEEKLY_MUSIC.map((music) => (
            <Card
              key={music.id}
              className="bg-slate-800/50 border-slate-700 transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
            >
              <CardHeader className="pb-3">
                                 <div className="flex items-center justify-between">
                   <CardTitle className="flex items-center gap-3 text-base">
                     <Star className="h-5 w-5 text-yellow-400" />
                     {music.name}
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
                                 <div className="space-y-2">
                   <p className="text-xs font-medium text-orange-300">
                     Bônus desta semana:
                   </p>
                   <Badge
                     variant="outline"
                     className="text-xs border-orange-500/30 bg-orange-950/30 text-orange-300"
                   >
                     +{music.bonus}% XP Bônus
                   </Badge>
                 </div>

                 <div className="flex items-center gap-2 text-xs text-slate-400">
                   <Clock className="w-4 h-4" />
                   <span>{music.plays.toLocaleString()} jogadas esta semana</span>
                 </div>

                 <Button
                   onClick={() => onStartPreloaded(music.name, music.artwork)}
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
