'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, Info, Lock, Play, UploadCloud, Crown } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { DEBUG_MODE } from '@/constants/debug';
import { UPLOADS_TEST_MODE } from '@/constants/feature-flags';
import { useState } from 'react';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { AccessGate } from '@/components/premium/AccessGate';
import { useIntl } from '@/providers/IntlProvider';
import { TabLayout } from './shared/TabLayout';
import { TabFilterHeader } from './shared/TabFilterHeader';
import { motion, useReducedMotion } from 'framer-motion';
import { containerVariants, itemVariants } from './shared/tab-motion-variants';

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
            <p className='text-sm text-slate-400'>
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
        className='grid grid-cols-1 lg:grid-cols-3 gap-6 pb-10 pt-10'
      >
        <motion.div
          variants={itemVariants(!!shouldReduceMotion)}
          className='lg:col-span-2'
        >
          <Card className='bg-slate-800/50 border-slate-700'>
            <CardHeader className='pb-3'>
              <CardTitle className='text-lg font-bold text-white mb-2'>
                {t('page.title', 'uploads')}
              </CardTitle>
              <p className='text-sm text-slate-400'>
                {t('page.description', 'uploads')}
              </p>
            </CardHeader>

            <CardContent className='space-y-4'>
              <AccessGate feature='UPLOAD_BASIC'>
                <div className='flex items-center gap-4'>
                  <Button
                    variant='outline'
                    size='lg'
                    onClick={() => fileInput.current?.click()}
                    disabled={!isLoggedIn && !DEBUG_MODE && !UPLOADS_TEST_MODE}
                    className='w-full bg-gradient-to-r from-purple-600/20 to-pink-600/20 border-purple-500/50 hover:from-purple-600/30 hover:to-pink-600/30 text-sm'
                  >
                    <UploadCloud className='mr-2 h-5 w-5' />
                    {t('actions.selectFile', 'uploads')}
                  </Button>
                  <input
                    type='file'
                    accept='audio/*'
                    ref={fileInput}
                    onChange={onFileUpload}
                    className='hidden'
                  />
                </div>
              </AccessGate>

              {audioFile && (
                <div className='mt-4 space-y-4'>
                  <RadioGroup
                    defaultValue='medium'
                    className='grid grid-cols-3 gap-4'
                    onValueChange={setDifficulty}
                  >
                    <div>
                      <RadioGroupItem
                        value='easy'
                        id='easy'
                        className='peer sr-only'
                      />
                      <Label
                        htmlFor='easy'
                        className='flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary'
                      >
                        {t('difficulty.easy', 'uploads')}
                      </Label>
                    </div>
                    <div>
                      <RadioGroupItem
                        value='medium'
                        id='medium'
                        className='peer sr-only'
                      />
                      <Label
                        htmlFor='medium'
                        className='flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary'
                      >
                        {t('difficulty.medium', 'uploads')}
                      </Label>
                    </div>
                    <div>
                      <RadioGroupItem
                        value='hard'
                        id='hard'
                        className='peer sr-only'
                      />
                      <Label
                        htmlFor='hard'
                        className='flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary'
                      >
                        {t('difficulty.hard', 'uploads')}
                      </Label>
                    </div>
                  </RadioGroup>

                  {isLoggedIn || DEBUG_MODE || UPLOADS_TEST_MODE ? (
                    <Button
                      onClick={() => startUploaded(difficulty)}
                      className='w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white'
                    >
                      <Play className='mr-2 h-5 w-5' />
                      {t('actions.playMusic', 'uploads')}
                    </Button>
                  ) : (
                    <AccessGate feature='UPLOAD_UNLIMITED'>
                      <Button
                        onClick={() => startUploaded(difficulty)}
                        className='w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white'
                      >
                        <Play className='mr-2 h-5 w-5' />
                        {t('actions.playMusic', 'uploads')}
                      </Button>
                    </AccessGate>
                  )}
                </div>
              )}

              <AccessGate feature='UPLOAD_PRIORITY' showUpgradeButton={false}>
                <div className='mt-4 p-3 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-lg border border-purple-500/20'>
                  <div className='flex items-center gap-2 mb-2'>
                    <Crown className='w-4 h-4 text-purple-500' />
                    <span className='text-sm font-medium text-purple-400'>
                      {t('features.priorityProcessing', 'uploads')}
                    </span>
                  </div>
                  <p className='text-xs text-muted-foreground'>
                    {t('features.priorityDescription', 'uploads')}
                  </p>
                </div>
              </AccessGate>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          variants={itemVariants(!!shouldReduceMotion)}
          className='lg:col-span-1 space-y-4'
        >
          {!isLoggedIn && !UPLOADS_TEST_MODE ? (
            <Card className='bg-gradient-to-br from-yellow-950/80 to-orange-950/80 border-orange-700/50 p-4 text-center'>
              <div className='mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-orange-500/20'>
                <Lock className='h-5 w-5 text-yellow-400' />
              </div>
              <h3 className='mb-2 text-base font-bold text-yellow-300'>
                {t('access.blocked', 'uploads')}
              </h3>
              <p className='mb-4 text-sm text-slate-400'>
                {t('access.blockedDescription', 'uploads')}
              </p>
              <Button
                onClick={() => router.push('/auth/signin')}
                size='sm'
                className='w-full bg-gradient-to-r from-yellow-500 to-orange-500 font-bold text-white shadow-lg hover:shadow-yellow-500/20 text-sm'
              >
                {t('actions.login', 'uploads')}
              </Button>
            </Card>
          ) : (
            <Card className='bg-gradient-to-br from-purple-950/80 to-blue-950/80 border-blue-700/50 p-4'>
              <div className='space-y-3'>
                <div className='flex items-center gap-3'>
                  <div className='flex h-8 w-8 items-center justify-center rounded-full bg-blue-500/20'>
                    <Info className='h-4 w-4 text-blue-400' />
                  </div>
                  <div>
                    <h3 className='font-bold text-blue-300 text-sm'>
                      {t('access.tips', 'uploads')}
                    </h3>
                    <p className='text-xs text-slate-400'>
                      {t('access.tipsDescription', 'uploads')}
                    </p>
                  </div>
                </div>
                <ul className='space-y-2 text-xs text-slate-400'>
                  <li className='flex items-center gap-2'>
                    <Check className='h-3 w-3 text-green-400' />
                    {t('tips.highQuality', 'uploads')}
                  </li>
                  <li className='flex items-center gap-2'>
                    <Check className='h-3 w-3 text-green-400' />
                    {t('tips.maxSize', 'uploads')}
                  </li>
                  <li className='flex items-center gap-2'>
                    <Check className='h-3 w-3 text-green-400' />
                    {t('tips.avoidShort', 'uploads')}
                  </li>
                </ul>
              </div>
            </Card>
          )}
        </motion.div>
      </motion.div>
    </TabLayout>
  );
}
