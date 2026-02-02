'use client';
import { DailyChallengesTab } from '@/(pages)/songs/tabs/DailyChallengesTab';
import { LoginButton } from '@/components/auth/LoginButton';
import { LanguageSelector } from '@/components/common/LanguageSelector';
import { UserPointsDisplay } from '@/components/layout/UserPointsDisplay';
import { AccessGate } from '@/components/premium/AccessGate';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAccessControl } from '@/hooks/use-access-control';
import { useIntl } from '@/providers/IntlProvider';
import {
  Crown,
  Menu,
  Music,
  Play,
  ShoppingBag,
  Star,
  Target,
  Trophy,
  User,
  Users,
  X,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useUserData } from '../../contexts/UserDataContext';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../ui/tooltip';

const navLinks = [
  {
    href: '/songs',
    icon: Play,
    labelKey: 'play',
    gradient: 'from-purple-400 to-pink-500',
  },
  {
    href: '/studio',
    icon: Music,
    labelKey: 'studio',
    gradient: 'from-teal-400 to-blue-500',
  },
  {
    href: '/community',
    icon: Users,
    labelKey: 'community',
    gradient: 'from-green-400 to-blue-500',
  },
  {
    href: '/store',
    icon: ShoppingBag,
    labelKey: 'store',
    gradient: 'from-yellow-400 to-orange-500',
  },
  {
    href: '/achievements',
    icon: Trophy,
    labelKey: 'achievements',
    gradient: 'from-orange-400 to-yellow-500',
  },
  {
    href: '/profile',
    icon: User,
    labelKey: 'profile',
    gradient: 'from-blue-500 to-cyan-500',
  },
];

function PremiumIndicator() {
  const { hasActiveSubscription, subscriptionType } = useUserData();

  if (!hasActiveSubscription) return null;

  const isPremiumPlus = subscriptionType?.includes('plus');

  return (
    <div
      className={`p-1.5 rounded-md ${isPremiumPlus ? 'bg-purple-500/20 text-purple-400' : 'bg-yellow-500/20 text-yellow-400'}`}
      title={isPremiumPlus ? 'Premium+' : 'Premium'}
    >
      {isPremiumPlus ? (
        <Crown className='w-4 h-4' />
      ) : (
        <Star className='w-4 h-4' />
      )}
    </div>
  );
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [showChallenges, setShowChallenges] = useState(false);
  const { t } = useIntl();
  const router = useRouter();
  const { canAccess } = useAccessControl();

  const handleStartPreloaded = (
    music: any,
    difficulty: 'easy' | 'medium' | 'hard'
  ) => {
    const baseJsonUrl = music.jsonUrl.replace('.json', '');
    const jsonUrlWithDifficulty = `${baseJsonUrl}-${difficulty}.json`;

    const params = new URLSearchParams({
      songId: music.songId,
      title: music.title,
      artist: music.artist,
      musicUrl: music.musicUrl,
      imageUrl: music.imageUrl,
      jsonUrl: jsonUrlWithDifficulty,
      difficulty,
    });

    router.push(`/game?${params.toString()}`);
    setShowChallenges(false);
  };

  return (
    <TooltipProvider>
      <nav className='fixed top-0 w-full bg-gradient-to-b from-black/90 to-black/70 backdrop-blur-lg z-50 border-b border-white/10'>
        <div className='container mx-auto px-4'>
          <div className='flex items-center h-14 gap-3'>
            <div className='flex items-center gap-2'>
              <Link
                href='/'
                className='group flex items-center gap-1.5 font-semibold text-white text-sm hover:text-opacity-80 transition-colors'
              >
                <Image
                  src='/Rhyffy.png'
                  alt='Rhyffy'
                  width={24}
                  height={24}
                  className='group-hover:rotate-12 transition-transform duration-300'
                  priority
                  suppressHydrationWarning
                />
                <span className='sr-only'>Rhyffy</span>
              </Link>
            </div>

            <div className='hidden md:flex items-center gap-2 flex-1'>
              {navLinks.map(({ href, icon: Icon, labelKey, gradient }) => (
                <Tooltip key={href}>
                  <TooltipTrigger asChild>
                    <Link
                      href={href}
                      className={`group flex items-center justify-center w-10 h-10 rounded-lg transition-all duration-300 ${gradient} hover:bg-gradient-to-br hover:shadow-lg hover:shadow-current/20 hover:scale-105 hover:bg-opacity-25`}
                      aria-label={t(`layout.navbar.${labelKey}`)}
                    >
                      <Icon
                        className={`w-5 h-5 text-gray-300 group-hover:text-white group-hover:drop-shadow-sm transition-all duration-300`}
                        suppressHydrationWarning
                      />
                      <span className='sr-only'>
                        {t(`layout.navbar.${labelKey}`)}
                      </span>
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent
                    side='bottom'
                    className='bg-black/90 text-white border-white/20'
                  >
                    <p>{t(`layout.navbar.${labelKey}`)}</p>
                  </TooltipContent>
                </Tooltip>
              ))}
            </div>

            <div className='hidden md:flex items-center gap-2'>
              <UserPointsDisplay />
              <Button
                variant='secondary'
                size='sm'
                onClick={() => setShowChallenges(true)}
                className='h-9 w-9 p-0 flex items-center justify-center bg-slate-800/70 hover:bg-slate-700 border border-slate-700/70 text-white shadow-sm'
                disabled={!canAccess('GAME_BASIC')}
              >
                <Target className='w-4 h-4' />
                <span className='sr-only'>
                  {t('tabs.challenges.label', 'songs')}
                </span>
              </Button>
              <PremiumIndicator />
              <LanguageSelector />
              <LoginButton />
            </div>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className='md:hidden p-2 text-white hover:bg-white/10 rounded-md transition-colors duration-200 ml-auto'
              aria-label={t('layout.navbar.toggleMenu')}
            >
              {isOpen ? (
                <X className='w-5 h-5' />
              ) : (
                <Menu className='w-5 h-5' />
              )}
            </button>
          </div>
        </div>
      </nav>

      {isOpen && (
        <div className='fixed inset-0 z-40 md:hidden'>
          <div
            className='fixed inset-0 bg-black/70 backdrop-blur-sm'
            onClick={() => setIsOpen(false)}
          />
          <div className='fixed top-0 right-0 h-full w-72 bg-gray-900/95 backdrop-blur-lg border-l border-white/10'>
            <div className='p-4 flex flex-col h-full'>
              <div className='flex justify-between items-center mb-4'>
                <span className='font-semibold text-white text-sm'>
                  {t('layout.navbar.menu')}
                </span>
                <button
                  onClick={() => setIsOpen(false)}
                  className='p-1.5 hover:bg-white/10 rounded-md transition-colors duration-200'
                >
                  <X className='w-5 h-5 text-white' />
                </button>
              </div>

              <div className='flex-1 overflow-y-auto space-y-2'>
                {navLinks.map(({ href, icon: Icon, labelKey, gradient }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setIsOpen(false)}
                    className='flex items-center gap-3 px-3 py-2.5 text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-all duration-200'
                  >
                    <div
                      className={`w-8 h-8 bg-gradient-to-br ${gradient}/20 rounded-md flex items-center justify-center`}
                    >
                      <Icon className='w-4 h-4' />
                    </div>
                    <span className='font-medium text-sm truncate'>
                      {t(`layout.navbar.${labelKey}`)}
                    </span>
                  </Link>
                ))}
                <button
                  onClick={() => {
                    setShowChallenges(true);
                    setIsOpen(false);
                  }}
                  className='w-full flex items-center gap-3 px-3 py-2.5 text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-all duration-200'
                  disabled={!canAccess('GAME_BASIC')}
                >
                  <div className='w-8 h-8 bg-gradient-to-br from-orange-600/20 to-red-600/20 rounded-md flex items-center justify-center'>
                    <Target className='w-4 h-4 text-orange-300' />
                  </div>
                  <span className='font-medium text-sm truncate'>
                    {t('tabs.challenges.label', 'songs')}
                  </span>
                </button>
              </div>

              <div className='mt-auto pt-4 border-t border-white/10 space-y-4'>
                <div className='flex items-center justify-between px-1'>
                  <UserPointsDisplay />
                  <PremiumIndicator />
                </div>
                <div className='flex items-center justify-between gap-3 px-1'>
                  <LanguageSelector />
                  <LoginButton />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <Dialog open={showChallenges} onOpenChange={setShowChallenges}>
        <DialogContent className='max-w-5xl w-full p-0 sm:p-0 px-3 bg-transparent border-none shadow-2xl backdrop-blur-none data-[state=open]:animate-none'>
          <DialogHeader className='hidden'>
            <DialogTitle>{t('tabs.challenges.label', 'songs')}</DialogTitle>
          </DialogHeader>
          <div className='bg-slate-900/85 backdrop-blur-xl rounded-xl border border-slate-700/50 overflow-hidden max-h-[80vh] flex flex-col'>
            <div className='flex-1 overflow-y-auto'>
              <AccessGate feature='GAME_BASIC'>
                <DailyChallengesTab
                  onStartPreloaded={handleStartPreloaded}
                  compact
                />
              </AccessGate>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  );
}
