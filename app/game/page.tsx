"use client";
import RhythmGame from "@/components/rhythm-game/rhythm-game";
import { Suspense } from "react";

function GamePageContent() {
  return <RhythmGame />;
}

export default function GamePage() {
  return (
    <div className="h-full">
      <Suspense fallback={<div className="flex h-full items-center justify-center bg-gradient-to-br from-slate-900 to-gray-900 text-white">Carregando...</div>}>
        <GamePageContent />
      </Suspense>
    </div>
  );
}
