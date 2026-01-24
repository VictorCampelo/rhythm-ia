'use client';

import { ExperimentalHeaderIcons } from '@/components/layout/ExperimentalHeaderIcons';
import { DEBUG_MODE } from '@/constants/debug';
import { UPLOADS_TEST_MODE } from '@/constants/feature-flags';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  FileAudio,
  FileMusic,
  Home,
  Music,
  Play,
  UploadCloud,
  Users,
  X,
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useCallback, useRef, useState } from 'react';
import { toast } from 'sonner';
import { FloatingElements } from '../experimental/components/FloatingElements';

export default function UploadExperimentalPage() {
  const router = useRouter();
  const { t } = useIntl();
  const { data: session } = useSession();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<Difficulty>('medium');
  const [volume, setVolume] = useState(1);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isLoggedIn = !!session?.user;

  const menuItems = [
    {
      id: 'library',
      label: t('tabs.library.label', 'songs'),
      icon: Music,
      href: '/experimental',
      disabled: false,
    },
    {
      id: 'community',
      label: t('tabs.community.label', 'songs'),
      icon: Users,
      href: '/community',
      disabled: false,
    },
    {
      id: 'community-gallery',
      label: t('tabs.communityGallery.label', 'Community Music'),
      icon: Users,
      href: '/community-gallery',
      disabled: false,
    },
    {
      id: 'uploads',
      label: t('tabs.uploads.label', 'songs'),
      icon: UploadCloud,
      href: '/upload-experimental',
      disabled: false,
    },
    {
      id: 'collection',
      label: t('tabs.collection.label', 'songs'),
      icon: FileMusic,
      href: '/collection-experimental',
      disabled: false,
    },
  ];

  const handleFileSelect = (file: File | null) => {
    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (!file.type.startsWith('audio/')) {
      toast.error('Please select an audio file');
      return;
    }

    const maxSize = 25 * 1024 * 1024; // 25MB
    if (file.size > maxSize) {
      toast.error('File size must be less than 25MB');
      return;
    }

    setSelectedFile(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    handleFileSelect(file || null);
  };

  const startGame = useCallback(() => {
    if (!selectedFile) {
      toast.error('Please select an audio file first');
      return;
    }

    if (!isLoggedIn && !DEBUG_MODE && !UPLOADS_TEST_MODE) {
      toast.error('Please sign in to play');
      router.push('/auth/signin');
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    const params = new URLSearchParams({
      uploadedUrl: objectUrl,
      fileName: selectedFile.name,
      difficulty: selectedDifficulty,
    });
    // Navigate to mode selection first, then to game-experimental
    router.push(`/game-mode-selection?${params.toString()}`);
  }, [selectedFile, selectedDifficulty, isLoggedIn, router]);

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className='relative h-screen w-screen overflow-hidden bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900'>
      {/* Floating Elements Background */}
      <FloatingElements />

      {/* Main Layout */}
      <div className='flex flex-col md:flex-row w-full h-screen relative p-2 sm:p-3 md:p-4 gap-2 sm:gap-3 md:gap-4 overflow-hidden'>
        {/* Left Panel - Navigation */}
        <div className='w-full md:w-[40%] lg:w-[38%] flex-shrink-0 flex flex-col relative z-10 bg-slate-900/30 backdrop-blur-sm md:border-r border-slate-700/30 rounded-xl shadow-xl overflow-hidden h-full'>
          {/* Top Navigation Bar */}
          <div className='flex-shrink-0 relative'>
            <div className='absolute inset-0 bg-gradient-to-r from-purple-500/10 via-pink-500/5 to-purple-500/10' />
            <div className='relative flex items-center justify-between gap-1.5 sm:gap-2 p-2 border-b border-slate-700/30 min-w-0'>
              <div className='flex items-center gap-1.5 sm:gap-2 flex-shrink-0'>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => router.back()}
                  className='w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center bg-indigo-400/90 hover:bg-indigo-400 rounded-lg shadow-lg shadow-indigo-500/50 text-slate-900 transition-all flex-shrink-0'
                >
                  <ChevronLeft className='w-4 h-4 sm:w-4 sm:h-4 font-bold' />
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => router.push('/new-home')}
                  className='w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center bg-purple-500/30 hover:bg-purple-500/40 rounded-lg text-purple-300 transition-all border border-purple-400/30 flex-shrink-0'
                >
                  <Home className='w-3.5 h-3.5 sm:w-3.5 sm:h-3.5' />
                </motion.button>
              </div>

              {/* Header Icons */}
              <div className='flex-shrink-0'>
                <ExperimentalHeaderIcons
                  menuItems={menuItems}
                  volume={volume}
                  onVolumeChange={setVolume}
                  inline={true}
                  minimal={true}
                />
              </div>
            </div>
          </div>

          {/* Scrollable Content */}
          <div className='flex-1 overflow-y-auto min-h-0 p-4 space-y-4'>
            {/* Info Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className='bg-gradient-to-br from-purple-950/80 to-blue-950/80 border border-purple-500/30 rounded-xl p-4 backdrop-blur-sm'
            >
              <div className='flex items-start gap-3'>
                <div className='w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center flex-shrink-0'>
                  <Music className='w-5 h-5 text-purple-400' />
                </div>
                <div className='flex-1 min-w-0'>
                  <h3 className='font-bold text-purple-300 text-sm mb-1.5'>
                    How it works
                  </h3>
                  <p className='text-slate-300 text-xs leading-relaxed'>
                    Select an audio file from your device. The game will
                    automatically analyze the music and generate beat patterns
                    based on your selected difficulty level. No upload required
                    - everything is processed locally in your browser for
                    instant gameplay!
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Right Panel - Upload Area */}
        <div className='flex-1 w-full md:w-auto flex flex-col relative z-10 rounded-xl overflow-hidden h-full'>
          <div className='flex-1 overflow-y-auto min-h-0 h-full p-4 md:p-6'>
            <div className='max-w-2xl mx-auto h-full flex flex-col'>
              {/* Upload Area */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => !selectedFile && fileInputRef.current?.click()}
                className={`relative border-2 border-dashed rounded-2xl p-6 md:p-8 transition-all flex-1 flex flex-col cursor-pointer ${
                  isDragging
                    ? 'border-purple-400 bg-purple-500/20 scale-[1.02]'
                    : selectedFile
                      ? 'border-purple-500/50 bg-purple-500/10 cursor-default'
                      : 'border-slate-700 bg-slate-800/30 hover:border-purple-500/50 hover:bg-purple-500/10'
                }`}
              >
                {!selectedFile ? (
                  <div className='flex-1 flex flex-col items-center justify-center text-center'>
                    <motion.div
                      animate={
                        isDragging
                          ? { scale: 1.1, rotate: 5 }
                          : { scale: 1, rotate: 0 }
                      }
                      className='inline-flex items-center justify-center w-20 h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-purple-500/30 to-pink-500/30 mb-4 md:mb-6'
                    >
                      <UploadCloud className='w-10 h-10 md:w-12 md:h-12 text-purple-400' />
                    </motion.div>
                    <h2 className='text-2xl md:text-3xl font-bold text-white mb-2 md:mb-3'>
                      {isDragging
                        ? 'Drop your audio file here'
                        : 'Select Your Music'}
                    </h2>
                    <p className='text-slate-400 mb-4 md:mb-6 text-sm md:text-base'>
                      Drag and drop an audio file, or click anywhere to browse
                    </p>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={e => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className='px-6 md:px-8 py-3 md:py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-bold text-base md:text-lg hover:from-purple-600 hover:to-pink-600 transition-all shadow-lg shadow-purple-500/30'
                    >
                      <UploadCloud className='w-4 h-4 md:w-5 md:h-5 inline-block mr-2' />
                      Choose File
                    </motion.button>
                    <input
                      ref={fileInputRef}
                      type='file'
                      accept='audio/*'
                      onChange={handleFileInputChange}
                      className='hidden'
                    />
                    <p className='text-xs text-slate-500 mt-4 md:mt-6'>
                      Supported formats: MP3, WAV, OGG, M4A, WEBM (Max 25MB)
                    </p>
                  </div>
                ) : (
                  <div className='flex-1 flex flex-col space-y-4 md:space-y-6'>
                    {/* File Info */}
                    <div className='flex items-center justify-between flex-shrink-0'>
                      <div className='flex items-center gap-3 md:gap-4 flex-1 min-w-0'>
                        <div className='w-12 h-12 md:w-16 md:h-16 rounded-xl bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center flex-shrink-0'>
                          <FileAudio className='w-6 h-6 md:w-8 md:h-8 text-purple-400' />
                        </div>
                        <div className='flex-1 min-w-0'>
                          <h3 className='font-bold text-lg md:text-xl text-white mb-1 truncate'>
                            {selectedFile.name}
                          </h3>
                          <p className='text-xs md:text-sm text-slate-400'>
                            {formatFileSize(selectedFile.size)}
                          </p>
                        </div>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleFileSelect(null)}
                        className='w-9 h-9 md:w-10 md:h-10 rounded-lg bg-slate-700/50 hover:bg-slate-700 text-slate-300 hover:text-white transition-all flex items-center justify-center flex-shrink-0'
                      >
                        <X className='w-4 h-4 md:w-5 md:h-5' />
                      </motion.button>
                    </div>

                    {/* Difficulty Selector */}
                    <div className='bg-slate-800/60 backdrop-blur-sm rounded-xl p-4 md:p-6 border border-slate-700/50 flex-shrink-0'>
                      <h3 className='text-base md:text-lg font-semibold text-white mb-3 md:mb-4'>
                        Select Difficulty
                      </h3>
                      <div className='grid grid-cols-3 gap-3 md:gap-4'>
                        {(['easy', 'medium', 'hard'] as Difficulty[]).map(
                          diff => (
                            <motion.button
                              key={diff}
                              onClick={() => setSelectedDifficulty(diff)}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              className={`px-4 md:px-6 py-3 md:py-4 rounded-xl text-xs md:text-sm font-bold transition-all ${
                                selectedDifficulty === diff
                                  ? diff === 'easy'
                                    ? 'bg-green-500/90 text-white shadow-md shadow-green-500/50'
                                    : diff === 'medium'
                                      ? 'bg-yellow-500/90 text-white shadow-md shadow-yellow-500/50'
                                      : 'bg-red-500/90 text-white shadow-md shadow-red-500/50'
                                  : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
                              }`}
                            >
                              {diff.toUpperCase()}
                            </motion.button>
                          )
                        )}
                      </div>
                    </div>

                    {/* Play Button */}
                    <motion.button
                      onClick={startGame}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className='w-full py-4 md:py-5 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-bold text-base md:text-lg hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg shadow-green-500/30 flex items-center justify-center gap-3 flex-shrink-0'
                    >
                      <Play className='w-5 h-5 md:w-6 md:h-6' />
                      Start Playing
                    </motion.button>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
