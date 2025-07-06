import { Suspense } from "react";
import type { Metadata } from "next";
import { SongResultsContent, SongResultsLoading } from "./client";
import { PRELOADED_SONGS } from "@/constants/songs";

export async function generateMetadata({
  params,
}: {
  params: { songId: string };
}): Promise<Metadata> {
  const song = PRELOADED_SONGS.find(
    (s) => s.name === decodeURIComponent(params.songId)
  );

  if (!song) {
    return {
      title: "Ranking da Música | Rhyffy",
      description: "Veja o ranking e as estatísticas para esta música.",
    };
  }

  const title = `${song.title} - Ranking | Rhyffy`;
  const description = `Veja o ranking da música ${song.title} por ${song.artist} e compare sua pontuação com outros jogadores.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [
        {
          url: song.artwork,
          width: 512,
          height: 512,
          alt: song.title,
        },
      ],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [song.artwork],
    },
  };
}

export default async function SongResultsPage({
  params,
}: {
  params: { songId: string };
}) {
  return (
    <Suspense fallback={<SongResultsLoading />}>
      <SongResultsContent songId={params.songId} />
    </Suspense>
  );
}
