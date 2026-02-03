'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogTitle
} from '@/components/ui/dialog';
import { Music as MusicType } from '@/lib/types/collections';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Edit,
  Globe,
  Loader2,
  Lock,
  Pause,
  Play,
  Send,
  Star,
  Trash2,
  Volume2
} from 'lucide-react';
import Image from 'next/image';
import { SavedMusic } from '../CollectionTab';


export function CollectionMusicDetailsModal(props: {
  isDialogOpen: boolean;
  setIsDialogOpen: (open: boolean) => void;
  selectedMusic: SavedMusic;
  toggleAudioPreview: (music: SavedMusic) => void;
  playingMusicId: string | null;
  t: (key: string, fallback: string) => string;
  setSelectedDialogDifficulty: (difficulty: Difficulty) => void;
  selectedDialogDifficulty: Difficulty;
  onStartPreloaded: (music: MusicType, difficulty: Difficulty) => void;
  handleRequestPublication: (music: SavedMusic) => void;
  isRemoving: string | null;
  handleRemoveFromCollection: (musicId: string) => void;
}) {
  return (
    <Dialog open={props.isDialogOpen} onOpenChange={props.setIsDialogOpen}>
      <DialogContent className='max-w-[95vw] w-full mx-auto sm:max-w-2xl lg:max-w-3xl max-h-[90dvh] overflow-y-auto border-slate-700/50 bg-slate-950/90 backdrop-blur-xl p-0 gap-0 overflow-hidden shadow-2xl shadow-purple-500/10'>
        <DialogTitle className='sr-only'>
          {props.selectedMusic?.title || 'Music Details'}
        </DialogTitle>
        <AnimatePresence mode='wait'>
          {props.selectedMusic && (
            <motion.div
              initial={{
                opacity: 0,
                y: 20,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                y: -20,
              }}
              transition={{
                duration: 0.3,
              }}
              className='relative'
            >
              {/* Header Background Banner */}
              <div className='absolute top-0 left-0 right-0 h-32 sm:h-40 overflow-hidden z-0'>
                <Image
                  src={props.selectedMusic.imageUrl}
                  alt=''
                  fill
                  className='object-cover blur-2xl opacity-40 scale-125'
                />
                <div className='absolute inset-0 bg-gradient-to-b from-transparent via-slate-950/80 to-slate-950' />
              </div>

              <div className='relative z-10 px-4 sm:px-8 pt-6 sm:pt-10 pb-8 space-y-8'>
                {/* Top Header Section */}
                <div className='flex flex-col sm:flex-row items-center sm:items-end gap-6 sm:gap-8'>
                  {/* Hero Image */}
                  <motion.div
                    whileHover={{
                      scale: 1.05,
                    }}
                    className='relative w-32 h-32 sm:w-44 sm:h-44 rounded-2xl overflow-hidden border-2 border-white/10 shadow-2xl ring-4 ring-purple-500/20 group'
                  >
                    <Image
                      src={props.selectedMusic.imageUrl}
                      alt={props.selectedMusic.title}
                      fill
                      className='object-cover transition-transform duration-500 group-hover:scale-110'
                    />
                    <div className='absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent' />
                    <button
                      onClick={() =>
                        props.toggleAudioPreview(props.selectedMusic)
                      }
                      className='absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity'
                    >
                      {props.playingMusicId === props.selectedMusic.songId ? (
                        <Pause className='w-10 h-10 text-white fill-current' />
                      ) : (
                        <Play className='w-10 h-10 text-white fill-current translate-x-1' />
                      )}
                    </button>
                  </motion.div>

                  {/* Song Details Header */}
                  <div className='flex-1 text-center sm:text-left space-y-3'>
                    <div className='space-y-1'>
                      <div className='flex items-center justify-center sm:justify-start gap-2 flex-wrap'>
                        {props.selectedMusic.isPublic ? (
                          <Badge className='bg-emerald-500/20 text-emerald-400 border-emerald-500/30 px-3 py-0.5 rounded-full text-[10px] font-black tracking-widest uppercase'>
                            <Globe className='w-3 h-3 mr-1' />{' '}
                            {props.t('tabs.collection.published', 'songs')}
                          </Badge>
                        ) : (
                          <Badge className='bg-amber-500/20 text-amber-400 border-amber-500/30 px-3 py-0.5 rounded-full text-[10px] font-black tracking-widest uppercase'>
                            <Lock className='w-3 h-3 mr-1' />{' '}
                            {props.t('tabs.collection.draft', 'songs')}
                          </Badge>
                        )}
                        <Badge className='bg-purple-500/20 text-purple-400 border-purple-500/30 px-3 py-0.5 rounded-full text-[10px] font-black tracking-widest uppercase'>
                          {props.selectedMusic.genre}
                        </Badge>
                      </div>
                      <h2 className='text-2xl sm:text-4xl font-black text-white leading-tight drop-shadow-lg break-words'>
                        {props.selectedMusic.title}
                      </h2>
                      <p className='text-sm sm:text-lg text-slate-400 font-medium'>
                        {props.selectedMusic.artist}
                      </p>
                    </div>

                    <div className='flex items-center justify-center sm:justify-start gap-6'>
                      <div className='flex flex-col'>
                        <span className='text-[10px] text-slate-500 uppercase font-black tracking-tighter'>
                          {props.t('tabs.library.stats.accuracy', 'songs')}
                        </span>
                        <span className='text-lg font-bold text-white'>
                          {props.selectedMusic.precision !== undefined && props.selectedMusic.precision > 0 ? `${props.selectedMusic.precision}%` : '--%'}
                        </span>
                      </div>
                      <div className='w-px h-8 bg-slate-800' />
                      <div className='flex flex-col'>
                        <span className='text-[10px] text-slate-500 uppercase font-black tracking-tighter'>
                          {props.t('tabs.library.stats.best', 'songs')}
                        </span>
                        <span className='text-lg font-bold text-yellow-400'>
                          {props.selectedMusic.bestScore !== undefined && props.selectedMusic.bestScore > 0 ? `${props.selectedMusic.bestScore.toLocaleString()} pts` : '0 pts'}
                        </span>
                      </div>
                      <div className='w-px h-8 bg-slate-800' />
                      <div className='flex flex-col'>
                        <span className='text-[10px] text-slate-500 uppercase font-black tracking-tighter'>
                          {props.t('tabs.library.stats.rank', 'songs')}
                        </span>
                        <div className='flex items-center gap-1'>
                          <Star className={`w-4 h-4 ${props.selectedMusic.rank && props.selectedMusic.rank !== '-' ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600 fill-slate-600'}`} />
                          <span className={`text-lg font-bold ${props.selectedMusic.rank && props.selectedMusic.rank !== '-' ? 'text-white' : 'text-slate-600'}`}>
                            {props.selectedMusic.rank && props.selectedMusic.rank !== '-' ? props.selectedMusic.rank : '-'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Difficulty Selection Segment */}
                <div className='bg-slate-900/40 border border-white/5 rounded-2xl p-4 sm:p-6 space-y-4 shadow-inner'>
                  <div className='flex items-center justify-between px-1'>
                    <h3 className='text-xs sm:text-sm font-black text-slate-300 uppercase tracking-widest flex items-center gap-2'>
                      <Star className='w-3 h-3 text-purple-400' />{' '}
                      {
                        props
                          .t('tabs.collection.difficultyLabel', 'songs')
                          .split(':')[0]
                      }
                    </h3>
                    <span className='text-xs font-bold text-purple-400 bg-purple-500/10 px-3 py-1 rounded-full border border-purple-500/20'>
                      LVL {props.selectedMusic.difficulty}
                    </span>
                  </div>

                  <div className='grid grid-cols-3 gap-2 sm:gap-4'>
                    {(['easy', 'medium', 'hard'] as Difficulty[]).map(diff => (
                      <motion.button
                        key={diff}
                        whileHover={{
                          scale: 1.02,
                        }}
                        whileTap={{
                          scale: 0.98,
                        }}
                        onClick={() => props.setSelectedDialogDifficulty(diff)}
                        className={`relative py-4 sm:py-6 px-2 rounded-xl border-2 transition-all duration-300 flex flex-col items-center gap-2 group overflow-hidden ${props.selectedDialogDifficulty === diff ? (diff === 'easy' ? 'bg-emerald-500/20 border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.2)]' : diff === 'medium' ? 'bg-blue-500/20 border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.2)]' : 'bg-rose-500/20 border-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.2)]') : 'bg-slate-800/20 border-white/5 grayscale hover:grayscale-0 hover:bg-slate-800/40 hover:border-white/10'}`}
                      >
                        <span
                          className={`text-[10px] sm:text-xs font-black tracking-widest uppercase ${props.selectedDialogDifficulty === diff ? (diff === 'easy' ? 'text-emerald-400' : diff === 'medium' ? 'text-blue-400' : 'text-rose-400') : 'text-slate-500'}`}
                        >
                          {props.t(
                            `tabs.collection.difficulty.${diff}`,
                            'songs'
                          )}
                        </span>
                        <div
                          className={`text-xl sm:text-2xl font-black ${props.selectedDialogDifficulty === diff ? 'text-white' : 'text-slate-600'}`}
                        >
                          {diff === 'easy'
                            ? 'I'
                            : diff === 'medium'
                              ? 'II'
                              : 'III'}
                        </div>
                        {props.selectedDialogDifficulty === diff && (
                          <motion.div
                            layoutId='activeGlow'
                            className={`absolute inset-0 blur-xl opacity-30 -z-10 ${diff === 'easy' ? 'bg-emerald-500' : diff === 'medium' ? 'bg-blue-500' : 'bg-rose-500'}`}
                          />
                        )}
                      </motion.button>
                    ))}
                  </div>

                  <Button
                    size='lg'
                    onClick={() => {
                      if (!props.selectedMusic) return;
                      props.onStartPreloaded(
                        props.selectedMusic as any,
                        props.selectedDialogDifficulty
                      );
                      props.setIsDialogOpen(false);
                    }}
                    className='w-full h-14 sm:h-16 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-lg sm:text-xl shadow-[0_0_30px_rgba(79,70,229,0.3)] hover:shadow-[0_0_40px_rgba(79,70,229,0.5)] transition-all rounded-xl mt-4 group'
                  >
                    <Play className='w-6 h-6 mr-3 fill-current transition-transform group-hover:scale-110' />
                    {props.t('tabs.collection.play', 'songs')}
                  </Button>
                </div>

                {/* Actions Utility Grid */}
                <div className='space-y-3'>
                  <h3 className='text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1'>
                    {props.t('tabs.collection.actionsLabel', 'songs')}
                  </h3>
                  <div className='grid grid-cols-2 sm:grid-cols-4 gap-3'>
                    <Button
                      variant='outline'
                      onClick={() =>
                        props.toggleAudioPreview(props.selectedMusic)
                      }
                      className={`h-12 justify-center gap-2 border-slate-800 transition-all font-bold rounded-xl ${props.playingMusicId === props.selectedMusic.songId ? 'bg-rose-500/20 text-rose-300 border-rose-500/30' : 'bg-slate-900/50 text-slate-300 hover:bg-slate-800 hover:text-white'}`}
                    >
                      {props.playingMusicId === props.selectedMusic.songId ? (
                        <Pause className='w-4 h-4' />
                      ) : (
                        <Volume2 className='w-4 h-4' />
                      )}
                      {props.t('tabs.collection.preview', 'songs')}
                    </Button>

                    <Button
                      variant='outline'
                      onClick={() => {
                        props.setIsDialogOpen(false);
                        window.location.href = `/studio?edit=${props.selectedMusic.songId}`;
                      }}
                      className='h-12 justify-center gap-2 bg-slate-900/50 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white transition-all font-bold rounded-xl'
                    >
                      <Edit className='w-4 h-4' />
                      {props.t('tabs.collection.edit', 'songs')}
                    </Button>

                    <Button
                      variant='outline'
                      onClick={() =>
                        props.handleRequestPublication(props.selectedMusic)
                      }
                      className='h-12 justify-center gap-2 bg-slate-900/50 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white transition-all font-bold rounded-xl'
                    >
                      <Send className='w-4 h-4' />
                      {props.t('tabs.collection.publish', 'songs')}
                    </Button>

                    <Button
                      variant='outline'
                      disabled={props.isRemoving === props.selectedMusic.songId}
                      onClick={() =>
                        props.handleRemoveFromCollection(
                          props.selectedMusic.songId
                        )
                      }
                      className='h-12 justify-center gap-2 bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20 hover:text-rose-300 hover:border-rose-500/40 transition-all font-bold rounded-xl'
                    >
                      {props.isRemoving === props.selectedMusic.songId ? (
                        <Loader2 className='w-4 h-4 animate-spin' />
                      ) : (
                        <Trash2 className='w-4 h-4' />
                      )}
                      {props.t('tabs.collection.remove', 'songs')}
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
