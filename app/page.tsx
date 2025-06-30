"use client";
import Hero from "./components/Hero";

export default function HomePage() {
  return (
    <Hero
      title="BeatSync"
      subtitle="Sinta o beat e domine o ritmo"
      buttonText="Jogar Agora"
      href="/songs"
    />
  );
}
