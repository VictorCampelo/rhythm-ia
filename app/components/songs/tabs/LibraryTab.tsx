"use client";

import SongSelection from "@/app/components/SongSelection";
import { Card } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Crown, Star } from "lucide-react";
import { useRouter } from "next/navigation";

interface LibraryTabProps {
  onStartPreloaded: (name: string) => void;
  isLoggedIn: boolean;
}

export function LibraryTab({ onStartPreloaded, isLoggedIn }: LibraryTabProps) {
  const router = useRouter();

  return (
    <div className="grid grid-cols-1 gap-8">
      <div className="w-full">
        <SongSelection
          onStartPreloaded={onStartPreloaded}
          isMobile={false}
          isLoggedIn={isLoggedIn}
        />
      </div>

      {!isLoggedIn && (
        <div className="w-full">
          <Card className="bg-gradient-to-br from-yellow-950/80 to-orange-950/80 border-orange-700/50 p-6 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-orange-500/20">
              <Crown className="h-6 w-6 text-yellow-400" />
            </div>
            <h3 className="mb-2 text-lg font-bold text-yellow-300">
              Desbloqueie Mais Músicas
            </h3>
            <p className="mb-4 text-sm text-gray-400">
              Faça login para acessar toda a biblioteca!
            </p>
            <div className="rounded-lg bg-yellow-500/10 p-4 text-left">
              <p className="mb-2 text-sm font-semibold text-yellow-200">
                Benefícios do Login:
              </p>
              <ul className="space-y-1 text-xs text-gray-400">
                <li className="flex items-center gap-2"><Star className="h-3 w-3 text-yellow-400"/> Acesso a todas as músicas</li>
                <li className="flex items-center gap-2"><Star className="h-3 w-3 text-yellow-400"/> Upload de músicas personalizadas</li>
                <li className="flex items-center gap-2"><Star className="h-3 w-3 text-yellow-400"/> Histórico de jogos e rankings</li>
              </ul>
            </div>
            <Button
              onClick={() => router.push('/auth/signin')}
              className="mt-4 w-full bg-gradient-to-r from-yellow-500 to-orange-500 font-bold text-white shadow-lg hover:shadow-yellow-500/20"
            >
              Fazer Login
            </Button>
          </Card>
        </div>
      )}
    </div>
  );
}
