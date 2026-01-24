'use client';

import { GameMode } from '@/(pages)/game/utils/health-system';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { ExperimentalGameModeSelection } from '../experimental/components/ExperimentalGameModeSelection';

function GameModeSelectionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleModeSelected = (mode: GameMode) => {
    // Get all existing params
    const params = new URLSearchParams(searchParams.toString());
    // Add game mode
    params.set('gameMode', mode);

    // Navigate to experimental game with all params including gameMode
    router.push(`/game-experimental?${params.toString()}`);
  };

  const songId = searchParams.get('songId');
  const title = searchParams.get('title');
  const artist = searchParams.get('artist');
  const imageUrl = searchParams.get('imageUrl');

  return (
    <ExperimentalGameModeSelection
      onModeSelected={handleModeSelected}
      artworkUrl={imageUrl || null}
      songTitle={title || undefined}
      songArtist={artist || undefined}
    />
  );
}

export default function GameModeSelectionPage() {
  return (
    <Suspense
      fallback={
        <div className='h-screen w-screen flex items-center justify-center bg-slate-900'>
          <div className='text-white'>Loading...</div>
        </div>
      }
    >
      <GameModeSelectionContent />
    </Suspense>
  );
}
