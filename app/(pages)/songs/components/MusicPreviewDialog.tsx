'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Slider } from '@/components/ui/slider';
import { MusicPlayer } from '@/lib/utils/music-player';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

// Helper to convert R2 URLs to proxy URLs for CORS
const getProxyUrl = (url: string): string => {
  if (url && url.includes('data.rhyffy.com')) {
    return `/api/r2-proxy?url=${encodeURIComponent(url)}&format=audio`;
  }
  return url;
};

interface MusicPreviewDialogProps {
  isOpen: boolean;
  onClose: () => void;
  musicUrl: string;
  title: string;
  artist: string;
  coverImage?: string;
}

export function MusicPreviewDialog({
  isOpen,
  onClose,
  musicUrl,
  title,
  artist,
  coverImage,
}: MusicPreviewDialogProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const musicPlayerRef = useRef<MusicPlayer | null>(null);
  const timeUpdateIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize music player
  useEffect(() => {
    if (!isOpen || !musicUrl) return;

    const initializePlayer = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Clean up previous player
        if (musicPlayerRef.current) {
          musicPlayerRef.current.dispose();
        }

        // Create new player using proxy for R2 URLs
        const audioUrl = getProxyUrl(musicUrl);
        const player = new MusicPlayer(audioUrl, () => {
          setIsPlaying(false);
          setCurrentTime(0);
        });

        await player.load();
        musicPlayerRef.current = player;
        setDuration(player.getDuration());
        setIsLoading(false);
      } catch (err) {
        setError('Failed to load audio file');
        setIsLoading(false);
        console.error('Audio loading error:', err);
      }
    };

    initializePlayer();

    return () => {
      if (musicPlayerRef.current) {
        musicPlayerRef.current.dispose();
        musicPlayerRef.current = null;
      }
    };
  }, [isOpen, musicUrl]);

  // Update current time while playing
  useEffect(() => {
    if (isPlaying && musicPlayerRef.current) {
      timeUpdateIntervalRef.current = setInterval(() => {
        if (musicPlayerRef.current) {
          setCurrentTime(musicPlayerRef.current.getCurrentTime());
        }
      }, 100);
    } else {
      if (timeUpdateIntervalRef.current) {
        clearInterval(timeUpdateIntervalRef.current);
        timeUpdateIntervalRef.current = null;
      }
    }

    return () => {
      if (timeUpdateIntervalRef.current) {
        clearInterval(timeUpdateIntervalRef.current);
      }
    };
  }, [isPlaying]);

  // Handle dialog close
  const handleClose = useCallback(() => {
    if (musicPlayerRef.current) {
      musicPlayerRef.current.stop();
    }
    setIsPlaying(false);
    setCurrentTime(0);
    onClose();
  }, [onClose]);

  // Handle play/pause
  const togglePlayPause = useCallback(() => {
    if (!musicPlayerRef.current || isLoading) return;

    if (isPlaying) {
      musicPlayerRef.current.pause();
      setIsPlaying(false);
    } else {
      musicPlayerRef.current.play();
      setIsPlaying(true);
    }
  }, [isPlaying, isLoading]);

  // Handle seek
  const handleSeek = useCallback((value: number[]) => {
    if (!musicPlayerRef.current) return;

    const newTime = value[0];
    musicPlayerRef.current.seek(newTime);
    setCurrentTime(newTime);
  }, []);

  // Handle volume change
  const handleVolumeChange = useCallback(
    (value: number[]) => {
      const newVolume = value[0];
      setVolume(newVolume);

      if (musicPlayerRef.current) {
        // Access the audio element directly to set volume
        const audioElement = (musicPlayerRef.current as any).audioElement;
        if (audioElement) {
          audioElement.volume = newVolume;
        }
      }

      if (newVolume === 0) {
        setIsMuted(true);
      } else if (isMuted) {
        setIsMuted(false);
      }
    },
    [isMuted]
  );

  // Handle mute toggle
  const toggleMute = useCallback(() => {
    if (musicPlayerRef.current) {
      const audioElement = (musicPlayerRef.current as any).audioElement;
      if (audioElement) {
        if (isMuted) {
          audioElement.volume = volume;
          setIsMuted(false);
        } else {
          audioElement.volume = 0;
          setIsMuted(true);
        }
      }
    }
  }, [isMuted, volume]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (!isOpen) return;

      if (event.code === 'Space') {
        event.preventDefault();
        if (event.repeat) return;
        togglePlayPause();
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, [isOpen, togglePlayPause]);

  // Format time display
  const formatTime = (time: number) => {
    if (!isFinite(time)) return '0:00';

    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle className='text-center'>{title}</DialogTitle>
          <p className='text-center text-sm text-muted-foreground'>{artist}</p>
        </DialogHeader>

        <div className='space-y-6'>
          {/* Cover Image */}
          {coverImage && (
            <div className='flex justify-center'>
              <img
                src={coverImage}
                alt={`${title} cover`}
                className='w-32 h-32 rounded-lg object-cover'
              />
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className='text-center text-sm text-destructive'>{error}</div>
          )}

          {/* Loading State */}
          {isLoading && (
            <div className='text-center text-sm text-muted-foreground'>
              Loading audio...
            </div>
          )}

          {/* Audio Controls */}
          {!isLoading && !error && (
            <>
              {/* Progress Bar */}
              <div className='space-y-2'>
                <Slider
                  value={[currentTime]}
                  max={duration}
                  step={0.1}
                  onValueChange={handleSeek}
                  className='w-full'
                />
                <div className='flex justify-between text-xs text-muted-foreground'>
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              {/* Play/Pause and Volume Controls */}
              <div className='flex items-center justify-center space-x-4'>
                {/* Play/Pause Button */}
                <Button
                  variant='outline'
                  size='icon'
                  onClick={togglePlayPause}
                  className='h-12 w-12'
                >
                  {isPlaying ? (
                    <Pause className='h-6 w-6' />
                  ) : (
                    <Play className='h-6 w-6' />
                  )}
                </Button>

                {/* Volume Controls */}
                <div className='flex items-center space-x-2 flex-1 max-w-32'>
                  <Button
                    variant='ghost'
                    size='icon'
                    onClick={toggleMute}
                    className='h-8 w-8'
                  >
                    {isMuted || volume === 0 ? (
                      <VolumeX className='h-4 w-4' />
                    ) : (
                      <Volume2 className='h-4 w-4' />
                    )}
                  </Button>
                  <Slider
                    value={[isMuted ? 0 : volume]}
                    max={1}
                    step={0.01}
                    onValueChange={handleVolumeChange}
                    className='flex-1'
                  />
                </div>
              </div>

              {/* Keyboard Shortcut Hint */}
              <div className='text-center text-xs text-muted-foreground'>
                Press spacebar to play/pause
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
