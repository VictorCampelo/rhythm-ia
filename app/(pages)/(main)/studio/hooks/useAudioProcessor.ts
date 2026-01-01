import CoreAudioProcessor from '@/lib/processing/audio-processing';
import { useEffect, useRef } from 'react';

export function useAudioProcessor() {
  const audioProcessorRef = useRef<CoreAudioProcessor | null>(null);

  useEffect(() => {
    audioProcessorRef.current = new CoreAudioProcessor();
    return () => {
      audioProcessorRef.current?.dispose();
    };
  }, []);

  return audioProcessorRef;
}
