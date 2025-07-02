"use client";
import RhythmGame from "@/app/components/rhythm-game";
import { Suspense } from 'react';

function GamePageContent() {
  return <RhythmGame />;
}

export default function GamePage() {
  return (
    <div className="h-full">
      <Suspense fallback={<div className="flex h-full items-center justify-center">Carregando...</div>}>
        <GamePageContent />
      </Suspense>
    </div>
  );
}
