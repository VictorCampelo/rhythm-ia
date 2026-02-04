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
  Palette,
  Play,
  ShoppingBag,
  Star,
  Target,
  Trophy,
  User,
  Users,
  X
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useUserData } from '../../contexts/UserDataContext';
import { Music as MusicType } from '../../lib/types/collections';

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
    href: '/settings',
    icon: Palette,
    labelKey: 'settings',
    gradient: 'from-pink-400 to-purple-500',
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
    music: MusicType,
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
    <>
      <nav className='w-full bg-gradient-to-r from-slate-900/95 via-purple-900/90 to-slate-900/95 backdrop-blur-xl border-b border-purple-500/20 shadow-lg shadow-purple-900/30 relative z-50'>
        {/* Subtle gradient line at top */}
        <div className='absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-400/50 to-transparent' />

        <div className='w-full px-4 sm:px-6 lg:px-8'>
          <div className='flex items-center justify-between h-16'>
            {/* Logo and Navigation - Left aligned */}
            <div className='flex items-center gap-8'>
              {/* Logo */}
              <div className='flex-shrink-0'>
                <Link
                  href='/'
                  className='group flex items-center gap-3 transition-all duration-500 ease-in-out'
                >
                  <div className='relative'>
                    <div className='absolute inset-0 bg-purple-500/30 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700 ease-in-out' />
                    <Image
                      src='/Rhyffy.png'
                      alt='Rhyffy'
                      width={40}
                      height={40}
                      className='relative group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 ease-in-out drop-shadow-lg'
                      priority
                      suppressHydrationWarning
                    />
                  </div>
                </Link>
              </div>

              {/* Desktop Navigation - Left aligned after logo */}
              <div className='hidden md:flex items-center gap-1'>
                {navLinks.map(({ href, icon: Icon, labelKey }) => (
                  <Link
                    key={href}
                    href={href}
                    className='group relative flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-500 ease-in-out hover:bg-gradient-to-r hover:from-purple-500/20 hover:to-pink-500/20'
                  >
                    <div className='relative'>
                      <div className='absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 blur-md rounded-full opacity-0 group-hover:opacity-60 transition-all duration-500 ease-in-out' />
                      <Icon
                        className='relative w-5 h-5 transition-all duration-500 ease-in-out group-hover:scale-125 group-hover:rotate-12 text-purple-300 group-hover:text-white group-hover:drop-shadow-[0_0_8px_rgba(168,85,247,0.8)]'
                        suppressHydrationWarning
                      />
                    </div>
                    <span className='text-sm font-medium opacity-0 max-w-0 group-hover:opacity-100 group-hover:max-w-24 overflow-hidden whitespace-nowrap transition-all duration-500 ease-in-out text-white'>
                      {t(`layout.navbar.${labelKey}`)}
                    </span>
                    <div className='absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500 ease-in-out bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-400/30' />
                  </Link>
                ))}

                <Button
                  variant='ghost'
                  size='sm'
                  onClick={() => setShowChallenges(true)}
                  className='group relative flex items-center gap-2 px-4 py-2 h-auto rounded-lg text-purple-300 hover:text-white hover:bg-gradient-to-r hover:from-orange-500/20 hover:to-red-500/20 border border-transparent hover:border-orange-400/30 transition-all duration-500 ease-in-out'
                  disabled={!canAccess('GAME_BASIC')}
                >
                  <div className='relative'>
                    <div className='absolute inset-0 bg-gradient-to-r from-orange-500 to-red-500 blur-md rounded-full opacity-0 group-hover:opacity-60 transition-all duration-500 ease-in-out animate-pulse' />
                    <Target className='relative w-5 h-5 transition-all duration-500 ease-in-out group-hover:scale-125 group-hover:rotate-180 group-hover:text-orange-300 group-hover:drop-shadow-[0_0_8px_rgba(249,115,22,0.8)]' />
                  </div>
                  <span className='text-sm font-medium opacity-0 max-w-0 group-hover:opacity-100 group-hover:max-w-24 overflow-hidden whitespace-nowrap transition-all duration-500 ease-in-out'>
                    {t('tabs.challenges.label', 'songs')}
                  </span>
                </Button>
              </div>
            </div>

            {/* Desktop Actions - Right aligned */}
            <div className='hidden md:flex items-center gap-3 flex-shrink-0'>
              <div className='group flex items-center justify-center h-9 px-3 rounded-lg bg-gradient-to-r from-white/5 to-white/10 hover:from-cyan-500/20 hover:to-blue-500/20 border border-white/20 hover:border-cyan-400/40 transition-all duration-500 ease-in-out hover:shadow-[0_0_15px_rgba(6,182,212,0.3)]'>
                <UserPointsDisplay />
              </div>
              <div className='group flex items-center justify-center h-9 px-3 rounded-lg bg-gradient-to-r from-white/5 to-white/10 hover:from-yellow-500/20 hover:to-amber-500/20 border border-white/20 hover:border-yellow-400/40 transition-all duration-500 ease-in-out hover:shadow-[0_0_15px_rgba(234,179,8,0.3)]'>
                <PremiumIndicator />
              </div>
              <div className='group flex items-center justify-center h-9 w-9 rounded-lg bg-gradient-to-r from-white/5 to-white/10 hover:from-green-500/20 hover:to-emerald-500/20 border border-white/20 hover:border-green-400/40 transition-all duration-500 ease-in-out hover:shadow-[0_0_15px_rgba(34,197,94,0.3)]'>
                <LanguageSelector />
              </div>
              <div className='group flex items-center justify-center h-9 px-3 rounded-lg bg-gradient-to-r from-white/5 to-white/10 hover:from-purple-500/20 hover:to-pink-500/20 border border-white/20 hover:border-purple-400/40 transition-all duration-500 ease-in-out hover:shadow-[0_0_15px_rgba(168,85,247,0.3)]'>
                <LoginButton />
              </div>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className='md:hidden group flex items-center justify-center h-9 w-9 rounded-lg text-purple-300 hover:text-white bg-gradient-to-r from-white/5 to-white/10 hover:from-purple-500/30 hover:to-pink-500/30 border border-white/10 hover:border-purple-400/50 transition-all duration-500 ease-in-out hover:shadow-[0_0_20px_rgba(168,85,247,0.4)]'
              aria-label={t('layout.navbar.toggleMenu')}
            >
              {isOpen ? (
                <X className='w-5 h-5 transition-all duration-500 ease-in-out group-hover:scale-125 group-hover:rotate-90 group-hover:text-pink-400 group-hover:drop-shadow-[0_0_8px_rgba(236,72,153,0.8)]' />
              ) : (
                <Menu className='w-5 h-5 transition-all duration-500 ease-in-out group-hover:scale-125 group-hover:rotate-180 group-hover:text-purple-400 group-hover:drop-shadow-[0_0_8px_rgba(168,85,247,0.8)]' />
              )}
            </button>
          </div>
        </div>

        {/* Subtle gradient line at bottom */}
        <div className='absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-500/30 to-transparent' />
      </nav>

      {/* Mobile Menu Overlay */}
      <div
        className={`fixed inset-0 z-[50] md:hidden transition-all duration-300 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
      >
        {/* Backdrop */}
        <div
          className='fixed inset-0 bg-black/60 backdrop-blur-sm'
          onClick={() => setIsOpen(false)}
        />

        {/* Slide-in Panel */}
        <div
          className={`fixed top-0 right-0 h-full w-[280px] bg-gradient-to-b from-slate-900 via-purple-950/90 to-slate-900 border-l border-purple-500/20 shadow-xl transition-transform duration-300 ease-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
        >
          <div className='flex flex-col h-full'>
            {/* Header */}
            <div className='flex items-center justify-between p-4 border-b border-white/10'>
              <div className='flex items-center gap-2'>
                <Image
                  src='/Rhyffy.png'
                  alt='Rhyffy'
                  width={32}
                  height={32}
                />
                <span className='font-semibold text-white'>Menu</span>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className='p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors'
              >
                <X className='w-5 h-5' />
              </button>
            </div>

            {/* Navigation Links */}
            <div className='flex-1 overflow-y-auto p-3 space-y-1'>
              {navLinks.map(({ href, icon: Icon, labelKey, gradient }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setIsOpen(false)}
                  className='flex items-center gap-3 px-3 py-2.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors'
                >
                  <Icon className='w-5 h-5' />
                  <span className='text-sm font-medium'>
                    {t(`layout.navbar.${labelKey}`)}
                  </span>
                </Link>
              ))}

              {/* Challenges Button */}
              <button
                onClick={() => {
                  setShowChallenges(true);
                  setIsOpen(false);
                }}
                disabled={!canAccess('GAME_BASIC')}
                className='w-full flex items-center gap-3 px-3 py-2.5 text-pink-300 hover:text-pink-200 hover:bg-pink-500/10 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed'
              >
                <Target className='w-5 h-5' />
                <span className='text-sm font-medium'>
                  {t('tabs.challenges.label', 'songs')}
                </span>
              </button>
            </div>

            {/* Footer */}
            <div className='p-4 border-t border-white/10'>
              <div className='flex items-center justify-between gap-3 px-3 py-3 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-xl border border-white/5'>
                <div className='flex items-center gap-2'>
                  <UserPointsDisplay />
                  <PremiumIndicator />
                </div>
                <div className='flex items-center gap-2'>
                  <LanguageSelector />
                  <LoginButton />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Challenges Dialog */}
      <Dialog open={showChallenges} onOpenChange={setShowChallenges}>
        <DialogContent className='max-w-[95vw] sm:max-w-2xl lg:max-w-4xl w-full p-0 bg-gradient-to-br from-purple-950/98 via-black/98 to-purple-950/98 backdrop-blur-xl border border-purple-500/20 rounded-3xl shadow-2xl overflow-hidden'>
          <DialogHeader className='sr-only'>
            <DialogTitle>{t('tabs.challenges.label', 'songs')}</DialogTitle>
          </DialogHeader>
          <div className='max-h-[80dvh] sm:max-h-[75vh] overflow-y-auto rounded-3xl'>
            <AccessGate feature='GAME_BASIC'>
              <DailyChallengesTab />
            </AccessGate>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
