"use client";
import RhythmGame from "../components/rhythm-game";
import { Suspense } from 'react';

function GamePageContent() {
  return <RhythmGame />;
}

export default function GamePage() {
  return (
    <Suspense fallback={<div>Carregando...</div>}>
      <GamePageContent />
    </Suspense>
  );
}
