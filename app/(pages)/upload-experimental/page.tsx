'use client';

import { Difficulty } from '@/lib/types/game-canvas-types';
import { useUserData } from '@/contexts/UserDataContext';
import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  Home,
  UploadCloud,
  FileAudio,
  Play,
  X,
  Music,
  Loader2,
  Users,
  FileMusic,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { FloatingElements } from './components/FloatingElements';
import { useSession } from 'next-auth/react';
import { DEBUG_MODE } from '@/constants/debug';
import { UPLOADS_TEST_MODE } from '@/constants/feature-flags';
import { ExperimentalHeaderIcons } from '@/components/layout/ExperimentalHeaderIcons';

export default function UploadExperimentalPage() {
  const router = useRouter();
  const { t } = useIntl();
  const { data: session } = useSession();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('medium');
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
      href: '/community-experimental',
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
    router.push(
      `/game?uploadedUrl=${encodeURIComponent(
        objectUrl
      )}&fileName=${encodeURIComponent(selectedFile.name)}&difficulty=${selectedDifficulty}`
    );
  }, [selectedFile, selectedDifficulty, isLoggedIn, router]);

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className='relative h-screen w-screen overflow-hidden bg-gradient-to-br from-purple-950 via-slate-950 to-purple-950'>
      {/* Background Pattern */}
      <FloatingElements />

      {/* Top Right Corner Icons - Header Elements */}
      <ExperimentalHeaderIcons
        menuItems={menuItems}
        volume={volume}
        onVolumeChange={setVolume}
      />

      {/* Main Content */}
      <div className='relative z-10 h-full flex flex-col'>
        {/* Main Content Area */}
        <div className='flex-1 overflow-y-auto p-8'>
          <div className='max-w-4xl mx-auto'>
            {/* Upload Area */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              className={`relative border-2 border-dashed rounded-3xl p-12 transition-all mb-8 ${
                isDragging
                  ? 'border-purple-400 bg-purple-500/20 scale-105'
                  : selectedFile
                    ? 'border-purple-500/50 bg-purple-500/10'
                    : 'border-slate-700 bg-slate-800/30 hover:border-purple-500/50 hover:bg-purple-500/10'
              }`}
            >
              {!selectedFile ? (
                <div className='text-center'>
                  <motion.div
                    animate={isDragging ? { scale: 1.1, rotate: 5 } : { scale: 1, rotate: 0 }}
                    className='inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-purple-500/30 to-pink-500/30 mb-6'
                  >
                    <UploadCloud className='w-12 h-12 text-purple-400' />
                  </motion.div>
                  <h2 className='text-3xl font-bold text-white mb-3'>
                    {isDragging ? 'Drop your audio file here' : 'Select Your Music'}
                  </h2>
                  <p className='text-slate-400 mb-6 text-lg'>
                    Drag and drop an audio file, or click to browse
                  </p>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => fileInputRef.current?.click()}
                    className='px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-bold text-lg hover:from-purple-600 hover:to-pink-600 transition-all shadow-lg shadow-purple-500/30'
                  >
                    <UploadCloud className='w-5 h-5 inline-block mr-2' />
                    Choose File
                  </motion.button>
                  <input
                    ref={fileInputRef}
                    type='file'
                    accept='audio/*'
                    onChange={handleFileInputChange}
                    className='hidden'
                  />
                  <p className='text-xs text-slate-500 mt-6'>
                    Supported formats: MP3, WAV, OGG, M4A, WEBM (Max 25MB)
                  </p>
                </div>
              ) : (
                <div className='space-y-6'>
                  {/* File Info */}
                  <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-4'>
                      <div className='w-16 h-16 rounded-xl bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center flex-shrink-0'>
                        <FileAudio className='w-8 h-8 text-purple-400' />
                      </div>
                      <div>
                        <h3 className='font-bold text-xl text-white mb-1'>{selectedFile.name}</h3>
                        <p className='text-sm text-slate-400'>{formatFileSize(selectedFile.size)}</p>
                      </div>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleFileSelect(null)}
                      className='w-10 h-10 rounded-lg bg-slate-700/50 hover:bg-slate-700 text-slate-300 hover:text-white transition-all flex items-center justify-center'
                    >
                      <X className='w-5 h-5' />
                    </motion.button>
                  </div>

                  {/* Difficulty Selector */}
                  <div className='bg-slate-800/60 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50'>
                    <h3 className='text-lg font-semibold text-white mb-4'>Select Difficulty</h3>
                    <div className='grid grid-cols-3 gap-4'>
                      {(['easy', 'medium', 'hard'] as Difficulty[]).map(diff => (
                        <motion.button
                          key={diff}
                          onClick={() => setSelectedDifficulty(diff)}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className={`px-6 py-4 rounded-xl text-sm font-bold transition-all ${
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
                      ))}
                    </div>
                  </div>

                  {/* Play Button */}
                  <motion.button
                    onClick={startGame}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className='w-full py-5 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-bold text-lg hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg shadow-green-500/30 flex items-center justify-center gap-3'
                  >
                    <Play className='w-6 h-6' />
                    Start Playing
                  </motion.button>
                </div>
              )}
            </motion.div>

            {/* Info Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className='bg-gradient-to-br from-purple-950/80 to-blue-950/80 border border-purple-500/30 rounded-2xl p-6 backdrop-blur-sm'
            >
              <div className='flex items-start gap-4'>
                <div className='w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center flex-shrink-0'>
                  <Music className='w-6 h-6 text-purple-400' />
                </div>
                <div className='flex-1'>
                  <h3 className='font-bold text-purple-300 text-lg mb-2'>How it works</h3>
                  <p className='text-slate-300 text-sm leading-relaxed'>
                    Select an audio file from your device. The game will automatically analyze the
                    music and generate beat patterns based on your selected difficulty level. No
                    upload required - everything is processed locally in your browser for instant
                    gameplay!
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
