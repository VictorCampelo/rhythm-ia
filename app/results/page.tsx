import { Suspense } from "react";
import type { Metadata } from "next";
import { ResultsContent, ResultsLoading } from "./client";

type Props = {
  searchParams: { [key: string]: string | string[] | undefined };
};

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const score = searchParams.score || "0";
  const accuracy = searchParams.accuracy || "0";

  const title = `Rhythm Game Results: ${score} points!`;
  const description = `I scored ${score} with ${accuracy}% accuracy. Can you beat me?`;
  const imageUrl = `https://rhythm-game-beat-master.vercel.app/api/og?score=${score}&accuracy=${accuracy}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: "Rhythm Game Results",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default function ResultsPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<ResultsLoading />}>
      <ResultsContent />
    </Suspense>
  );
}
