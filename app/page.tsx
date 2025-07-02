"use client";
import Hero from "./components/Hero";
import { AuthDebug } from "@/components/auth/AuthDebug";

export default function HomePage() {
  return (
    <div className="space-y-8">
      <Hero
        title="Mira"
        subtitle="Sinta a batida. Domine o ritmo. Uma nova experiência de jogo de ritmo."
        buttonText="Jogar Agora"
        href="/songs"
      />

      <div className="container mx-auto px-4">
        <AuthDebug />
      </div>
    </div>
  );
}
