'use client';

import { useCallback, useEffect, useRef } from 'react';

let sharedAudioContext: AudioContext | null = null;

function getAudioContext() {
  if (sharedAudioContext) {
    return sharedAudioContext;
  }

  const AudioCtx =
    typeof window !== 'undefined'
      ? window.AudioContext ||
        (window as Window & { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext
      : null;
  if (!AudioCtx) {
    return null;
  }

  sharedAudioContext = new AudioCtx();
  return sharedAudioContext;
}

export function useClickSound(enabled = true) {
  const contextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    contextRef.current = getAudioContext();
    if (contextRef.current && contextRef.current.state === 'suspended') {
      contextRef.current.resume().catch(() => {});
    }
  }, [enabled]);

  return useCallback(() => {
    if (!enabled) {
      return;
    }

    const context = contextRef.current ?? getAudioContext();
    if (!context) {
      return;
    }

    if (context.state === 'suspended') {
      context.resume().catch(() => {});
    }

    const now = context.currentTime;

    // Som sutil estilo Pokémon - blip suave e curto
    const osc = context.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now); // A5
    osc.frequency.setValueAtTime(1047, now + 0.015); // C6

    const gainNode = context.createGain();
    gainNode.gain.setValueAtTime(0.03, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    // Filtro suave
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2500, now);
    filter.Q.setValueAtTime(0.3, now);

    osc.connect(gainNode);
    gainNode.connect(filter);
    filter.connect(context.destination);

    osc.start(now);
    osc.stop(now + 0.05);
  }, [enabled]);
}
