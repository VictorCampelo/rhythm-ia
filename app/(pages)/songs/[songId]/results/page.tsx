import { MusicService } from '@/lib/services/music-service';
import { Music } from '@/lib/types/collections';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { SongResultsContent, SongResultsLoading } from './client';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ songId: string }>;
}): Promise<Metadata> {
  const { songId } = await params;
  const song = await MusicService.getMusicById(
    decodeURIComponent(songId)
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
  params: Promise<{ songId: string }>;
}) {
  const { songId } = await params;
  const song: Music | null = await MusicService.getMusicById(
    decodeURIComponent(songId)
  );

  if (!song || songId.startsWith('uploaded-')) {
    notFound();
  }

  return (
    <Suspense fallback={<SongResultsLoading />}>
      <SongResultsContent song={song} />
    </Suspense>
  );
}
