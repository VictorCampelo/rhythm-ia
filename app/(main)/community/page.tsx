import { Suspense } from "react";
import type { Metadata } from "next";
import { CommunityResultsContent, CommunityResultsLoading } from "./client";

export const metadata: Metadata = {
  title: "Resultados da Comunidade | Rhytfy",
  description: "Veja os resultados e recordes mais recentes da comunidade do Rhytfy.",
};

export default function CommunityResultsPage() {
  return (
    <Suspense fallback={<CommunityResultsLoading />}>
      <CommunityResultsContent />
    </Suspense>
  );
}
