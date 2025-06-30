"use client";
import RhythmGame from "../components/rhythm-game";
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

function GamePageContent() {
  const searchParams = useSearchParams();
  const songName = searchParams.get('song');
  const uploadedUrl = searchParams.get('uploadedUrl');
  const fileName = searchParams.get('fileName');

  return <RhythmGame songName={songName} uploadedUrl={uploadedUrl} fileName={fileName} />;
}

export default function GamePage() {
  return (
    <Suspense fallback={<div>Carregando...</div>}>
      <GamePageContent />
    </Suspense>
  );
}
