import { SongResultsContent, SongResultsLoading } from './client';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { MusicService } from '@/lib/services/music-service';
import { Music } from '@/lib/types/collections';
import { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: { songId: string };
}): Promise<Metadata> {
  const song = await MusicService.getMusicById(
    decodeURIComponent(params.songId)
  );
  if (!song) {
    return {
      title: 'Song Not Found',
    };
  }
  
  // Para metadata, vamos usar inglês como padrão
  // As traduções serão aplicadas no componente cliente
  return {
    title: `Results for ${song.title}`,
    description: `Leaderboard for ${song.title} by ${song.artist}.`,
  };
}

export default async function SongResultsPage({
  params,
}: {
  params: { songId: string };
}) {
  const { songId } = params;
  const song: Music | null = await MusicService.getMusicById(
    decodeURIComponent(songId)
  );

  if (!song) {
    notFound();
  }

  return (
    <Suspense fallback={<SongResultsLoading />}>
      <SongResultsContent song={song} />
    </Suspense>
  );
}
