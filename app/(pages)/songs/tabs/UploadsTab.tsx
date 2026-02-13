'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { DEBUG_MODE } from '@/constants/debug';
import { UPLOADS_TEST_MODE } from '@/constants/feature-flags';
import { useIntl } from '@/providers/IntlProvider';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, Play, UploadCloud } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { containerVariants, itemVariants } from './shared/tab-motion-variants';
import { TabFilterHeader } from './shared/TabFilterHeader';
import { TabLayout } from './shared/TabLayout';

interface UploadsTabProps {
  fileInput: React.RefObject<HTMLInputElement>;
  isLoggedIn: boolean;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  audioFile: File | null;
  startUploaded: (difficulty: string) => void;
}

export function UploadsTab({
  fileInput,
  isLoggedIn,
  onFileUpload,
  audioFile,
  startUploaded,
}: UploadsTabProps) {
  const router = useRouter();
  const [difficulty, setDifficulty] = useState('medium');
  const { t } = useIntl();
  const shouldReduceMotion = useReducedMotion();

  return (
    <TabLayout
      showBackground
      header={
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: shouldReduceMotion ? 0.1 : 0.4,
            ease: 'easeOut',
          }}
        >
          <TabFilterHeader title={t('page.title', 'uploads')}>
            <p className='text-xs sm:text-sm text-slate-400'>
              {t('page.description', 'uploads')}
            </p>
          </TabFilterHeader>
        </motion.div>
      }
    >
      <motion.div
        variants={containerVariants(!!shouldReduceMotion)}
        initial='hidden'
        animate='show'
        className='w-full px-2 sm:px-4 py-4 sm:py-6 space-y-4 sm:space-y-6'
      >
        <motion.div
          variants={itemVariants(!!shouldReduceMotion)}
          className='grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6'
        >
          {/* Upload Section */}
          <Card className='bg-gradient-to-br from-slate-900/90 to-slate-800/70 border-slate-700/50 backdrop-blur-sm overflow-hidden relative group'>
            <div className='absolute inset-0 bg-gradient-to-br from-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500' />

            <CardContent className='p-4 sm:p-6 relative z-10 space-y-4'>
              <div className='flex items-center gap-3 sm:gap-4'>
                <div className='flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30 flex-shrink-0'>
                  <UploadCloud className='w-6 h-6 sm:w-7 sm:h-7 text-purple-400' />
                </div>
                <div>
                  <h3 className='text-lg sm:text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400'>
                    {t('page.title', 'uploads')}
                  </h3>
                  <p className='text-xs sm:text-sm text-slate-400 mt-0.5'>
                    {t('page.description', 'uploads')}
                  </p>
                </div>
              </div>

              <motion.div
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button
                  variant='outline'
                  onClick={() => fileInput.current?.click()}
                  disabled={!isLoggedIn && !DEBUG_MODE && !UPLOADS_TEST_MODE}
                  className='w-full h-20 sm:h-24 bg-gradient-to-br from-purple-600/10 to-pink-600/10 border-2 border-dashed border-purple-500/40 hover:border-purple-500/70 rounded-xl transition-all duration-300 flex flex-col items-center justify-center gap-2'
                >
                  <UploadCloud className='h-6 w-6 sm:h-8 sm:w-8 text-purple-400' />
                  <span className='font-bold text-xs sm:text-sm text-purple-300'>
                    {t('actions.selectFile', 'uploads')}
                  </span>
                </Button>
              </motion.div>
              <input
                type='file'
                accept='audio/*'
                ref={fileInput}
                onChange={onFileUpload}
                className='hidden'
              />
            </CardContent>
          </Card>

          {/* Selected File & Play Section */}
          <Card
            className={`bg-gradient-to-br from-slate-900/90 to-slate-800/70 border-slate-700/50 backdrop-blur-sm overflow-hidden relative transition-all duration-300 ${audioFile ? 'opacity-100' : 'opacity-50'}`}
          >
            <CardContent className='p-4 sm:p-6 relative z-10 space-y-4 h-full flex flex-col justify-center'>
              {audioFile ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className='space-y-4'
                >
                  <div className='flex items-center gap-3 p-3 sm:p-4 bg-emerald-500/10 rounded-xl border border-emerald-500/30'>
                    <Check className='w-5 h-5 sm:w-6 sm:h-6 text-emerald-400 flex-shrink-0' />
                    <div className='min-w-0'>
                      <p className='text-xs text-slate-400 uppercase tracking-wider font-medium'>
                        {t('labels.selectedFile', 'uploads')}
                      </p>
                      <p className='text-sm sm:text-base font-bold text-emerald-400 truncate'>
                        {audioFile.name}
                      </p>
                    </div>
                  </div>

                  <div className='space-y-2'>
                    <p className='text-xs sm:text-sm font-medium text-slate-300'>
                      {t('labels.selectDifficulty', 'uploads')}
                    </p>
                    <RadioGroup
                      defaultValue='medium'
                      className='grid grid-cols-3 gap-2 sm:gap-3'
                      onValueChange={setDifficulty}
                    >
                      {(['easy', 'medium', 'hard'] as const).map(diff => (
                        <div key={diff}>
                          <RadioGroupItem
                            value={diff}
                            id={diff}
                            className='peer sr-only'
                          />
                          <Label
                            htmlFor={diff}
                            className={`flex items-center justify-center rounded-xl border-2 p-2.5 sm:p-3 cursor-pointer transition-all ${
                              difficulty === diff
                                ? diff === 'easy'
                                  ? 'bg-emerald-500/20 border-emerald-500'
                                  : diff === 'medium'
                                    ? 'bg-blue-500/20 border-blue-500'
                                    : 'bg-rose-500/20 border-rose-500'
                                : 'bg-slate-800/30 border-slate-700/50 hover:border-slate-600'
                            }`}
                          >
                            <span
                              className={`text-xs sm:text-sm font-bold uppercase ${
                                difficulty === diff
                                  ? diff === 'easy'
                                    ? 'text-emerald-400'
                                    : diff === 'medium'
                                      ? 'text-blue-400'
                                      : 'text-rose-400'
                                  : 'text-slate-400'
                              }`}
                            >
                              {t(`difficulty.${diff}`, 'uploads')}
                            </span>
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </div>

                  <Button
                    onClick={() => startUploaded(difficulty)}
                    className='w-full h-12 sm:h-14 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-bold text-sm sm:text-base rounded-xl shadow-lg shadow-emerald-500/20'
                  >
                    <Play className='mr-2 h-4 w-4 sm:h-5 sm:w-5' />
                    {t('actions.playMusic', 'uploads')}
                  </Button>
                </motion.div>
              ) : (
                <div className='flex flex-col items-center justify-center text-center py-6'>
                  <div className='w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-slate-800/50 border border-slate-700/50 flex items-center justify-center mb-3'>
                    <Play className='w-5 h-5 sm:w-6 sm:h-6 text-slate-500' />
                  </div>
                  <p className='text-sm sm:text-base text-slate-500 font-medium'>
                    {t('labels.noFileSelected', 'uploads')}
                  </p>
                  <p className='text-xs text-slate-600 mt-1'>
                    {t('labels.uploadToStart', 'uploads')}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </TabLayout>
  );
}
