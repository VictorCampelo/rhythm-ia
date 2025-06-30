"use client";
import RhythmGame from "../components/rhythm-game";
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

function GamePageContent() {
  const searchParams = useSearchParams();
  const songName = searchParams.get('song');
  const uploadedFileUrl = searchParams.get('uploaded'); // Placeholder

  return <RhythmGame songName={songName} uploadedFileUrl={uploadedFileUrl} />;
}

export default function GamePage() {
  return (
    <Suspense fallback={<div>Carregando...</div>}>
      <GamePageContent />
    </Suspense>
  );
}
