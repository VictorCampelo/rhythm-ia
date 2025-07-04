import { Suspense } from "react";
import type { Metadata } from "next";
import { SongResultsContent, SongResultsLoading } from "./client";

export const metadata: Metadata = {
  title: "Ranking da Música | Rhyffy",
  description: "Veja o ranking e as estatísticas para esta música.",
};

export default async function SongResultsPage({ params }: { params: { songId: string }}) {
  return (
    <Suspense fallback={<SongResultsLoading />}>
      <SongResultsContent songId={params.songId} />
    </Suspense>
  );
}
