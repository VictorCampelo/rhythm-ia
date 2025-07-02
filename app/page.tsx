"use client";
import Hero from "./components/Hero";

export default function HomePage() {
  return (
    <Hero
      title="Mira"
      subtitle="Sinta a batida. Domine o ritmo. Uma nova experiência de jogo de ritmo."
      buttonText="Jogar Agora"
      href="/songs"
    />
  );
}
