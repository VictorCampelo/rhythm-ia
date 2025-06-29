"use client";
import { useSearchParams, useRouter } from "next/navigation";
import ResultsStats from "../components/ResultsStats";

export default function ResultsPage() {
  const params = useSearchParams();
  const score = params.get("score");
  const combo = params.get("combo");
  const maxCombo = params.get("maxCombo");
  const accuracy = params.get("accuracy");
  const router = useRouter();

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-900 to-gray-900 text-white">
      <div className="max-w-md mx-auto text-center space-y-6">
        <h1 className="text-4xl font-bold">Resultados</h1>
        <ResultsStats
          score={score}
          combo={combo}
          maxCombo={maxCombo}
          accuracy={accuracy}
        />
        <div className="mt-6 flex justify-center gap-4">
          <button
            onClick={() => router.push("/game")}
            className="px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-lg"
          >
            Jogar de novo
          </button>
          <button
            onClick={() => router.push("/")}
            className="px-6 py-3 bg-gray-600 hover:bg-gray-500 text-white rounded-lg"
          >
            Voltar ao menu
          </button>
        </div>
      </div>
    </div>
  );
}
