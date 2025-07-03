import { Suspense } from "react";
import type { Metadata } from "next";
import { ResultsContent, ResultsLoading } from "./client";

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const resolvedSearchParams = await searchParams;
  const score = resolvedSearchParams.score || "0";
  const accuracy = resolvedSearchParams.accuracy || "0";

  const title = `Rhytfy Results: ${score} points!`;
  const description = `I scored ${score} with ${accuracy}% accuracy in Rhytfy. Can you beat me?`;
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
          alt: "Rhytfy Results",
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

export default async function ResultsPage({ searchParams }: Props) {
  const resolvedSearchParams = await searchParams;

  return (
    <Suspense fallback={<ResultsLoading />}>
      <ResultsContent
        score={resolvedSearchParams.score as string}
        accuracy={resolvedSearchParams.accuracy as string}
        combo={resolvedSearchParams.combo as string}
        maxCombo={resolvedSearchParams.maxCombo as string}
        perfect={resolvedSearchParams.perfect as string}
        good={null}
        miss={null}
        songName={null}
        isUploaded={false}
      />
    </Suspense>
  );
}
