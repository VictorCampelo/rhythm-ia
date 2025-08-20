'use client';
import Hero from '@/components/layout/Hero';
import { DailyChallengeCard } from '@/components/daily-challenges/DailyChallengeCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function Home() {
  return (
    <div className='min-h-screen bg-gradient-to-br from-slate-900 to-purple-950'>
      <Hero
        title='Rhyffy'
        subtitle='Sinta a batida, domine o ritmo. Uma nova experiência de jogo de ritmo espera por você.'
        buttonText='Comece a Jogar'
        href='/songs'
      />

      <div className='container mx-auto px-4 py-8 max-w-4xl'>
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
          <DailyChallengeCard />

          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                🎮 Sistema de Conquistas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className='space-y-3'>
                <p className='text-sm text-muted-foreground'>
                  Desbloqueie conquistas, ganhe pontos e acesse features
                  exclusivas!
                </p>
                <ul className='text-sm space-y-1'>
                  <li>• Conquistas por música e temporada</li>
                  <li>• Desafios diários com recompensas</li>
                  <li>• Sistema de domínio de música</li>
                  <li>• Features premium desbloqueáveis</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
