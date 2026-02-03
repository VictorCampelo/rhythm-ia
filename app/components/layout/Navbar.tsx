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
    <>
      <nav className='w-full bg-gradient-to-r from-slate-950/98 via-purple-950/95 to-slate-950/98 backdrop-blur-2xl border-b border-purple-400/30 shadow-2xl shadow-purple-600/20 relative z-50'>
        {/* Animated gradient line at top */}
        <div className='absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-60 animate-pulse' />

        <div className='w-full px-3 sm:px-6 lg:px-8'>
          <div className='flex items-center justify-between h-16'>
            {/* Logo and Navigation - Left aligned */}
            <div className='flex items-center gap-6'>
              {/* Logo */}
              <div className='flex-shrink-0'>
                <Link
                  href='/'
                  className='group flex items-center gap-3 transition-all duration-500'
                >
                  <div className='relative'>
                    <div className='absolute inset-0 bg-gradient-to-r from-purple-500/50 via-pink-500/50 to-cyan-500/50 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-all duration-700 animate-pulse' />
                    <div className='absolute inset-0 bg-gradient-to-r from-purple-400/30 to-pink-400/30 blur-xl rounded-full opacity-0 group-hover:opacity-80 transition-all duration-500' />
                    <Image
                      src='/Rhyffy.png'
                      alt='Rhyffy'
                      width={44}
                      height={44}
                      className='relative group-hover:scale-115 group-hover:rotate-6 transition-all duration-500 ease-out drop-shadow-[0_0_10px_rgba(168,85,247,0.5)]'
                      priority
                      suppressHydrationWarning
                    />
                  </div>
                </Link>
              </div>

              {/* Desktop Navigation - Left aligned after logo */}
              <div className='hidden md:flex items-center gap-2'>
                {navLinks.map(({ href, icon: Icon, labelKey, gradient }) => (
                  <Link
                    key={href}
                    href={href}
                    className='group relative flex items-center gap-0 px-3.5 py-2.5 rounded-xl text-white/75 hover:text-white bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.08] hover:border-white/25 transition-all duration-400 overflow-hidden hover:shadow-lg hover:shadow-purple-500/10 hover:-translate-y-0.5'
                  >
                    <div
                      className={`absolute inset-0 bg-gradient-to-r ${gradient} opacity-0 group-hover:opacity-25 transition-all duration-400 blur-sm`}
                    />
                    <div className='absolute inset-0 bg-gradient-to-t from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300' />
                    <Icon
                      className='w-5 h-5 relative z-10 flex-shrink-0 transition-all duration-400 group-hover:scale-115 group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.4)]'
                      suppressHydrationWarning
                    />
                    <span className='relative z-10 max-w-0 group-hover:max-w-32 overflow-hidden whitespace-nowrap transition-all duration-600 ease-out opacity-0 group-hover:opacity-100 group-hover:ml-2.5 text-sm font-medium tracking-wide'>
                      {t(`layout.navbar.${labelKey}`)}
                    </span>
                  </Link>
                ))}

                <Button
                  variant='ghost'
                  size='sm'
                  onClick={() => setShowChallenges(true)}
                  className='group relative flex items-center gap-0 px-3.5 py-2.5 h-auto rounded-xl text-pink-200/90 hover:text-pink-50 bg-gradient-to-br from-pink-500/15 to-purple-500/10 hover:from-pink-500/25 hover:to-purple-500/20 border border-pink-400/25 hover:border-pink-400/50 transition-all duration-400 overflow-hidden hover:shadow-lg hover:shadow-pink-500/20 hover:-translate-y-0.5'
                  disabled={!canAccess('GAME_BASIC')}
                >
                  <div className='absolute inset-0 bg-gradient-to-r from-pink-500 via-purple-500 to-pink-500 opacity-0 group-hover:opacity-25 transition-all duration-400 animate-gradient-x' />
                  <div className='absolute -inset-1 bg-gradient-to-r from-pink-500/20 to-purple-500/20 blur-xl opacity-0 group-hover:opacity-60 transition-all duration-500' />
                  <Target className='w-5 h-5 relative z-10 flex-shrink-0 transition-all duration-400 group-hover:scale-115 group-hover:rotate-12 group-hover:drop-shadow-[0_0_8px_rgba(236,72,153,0.6)]' />
                  <span className='relative z-10 max-w-0 group-hover:max-w-32 overflow-hidden whitespace-nowrap transition-all duration-600 ease-out opacity-0 group-hover:opacity-100 group-hover:ml-2.5 text-sm font-medium tracking-wide'>
                    {t('tabs.challenges.label', 'songs')}
                  </span>
                </Button>
              </div>
            </div>

            {/* Desktop Actions - Right aligned */}
            <div className='hidden md:flex items-center gap-2 flex-shrink-0'>
              <div className='flex items-center justify-center h-10 px-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.08] hover:border-amber-400/40 transition-all duration-300'>
                <UserPointsDisplay />
              </div>
              <div className='flex items-center justify-center h-10 px-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.08] hover:border-purple-400/40 transition-all duration-300'>
                <PremiumIndicator />
              </div>
              <div className='flex items-center justify-center h-10 w-10 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.08] hover:border-white/25 transition-all duration-300'>
                <LanguageSelector />
              </div>
              <div className='flex items-center justify-center h-10 px-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.08] hover:border-purple-400/40 transition-all duration-300'>
                <LoginButton />
              </div>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className='md:hidden flex items-center justify-center h-10 w-10 rounded-xl text-white/75 hover:text-white bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.08] hover:border-purple-400/40 transition-all duration-300'
              aria-label={t('layout.navbar.toggleMenu')}
            >
              {isOpen ? (
                <X className='w-5 h-5 transition-transform duration-300 hover:rotate-90' />
              ) : (
                <Menu className='w-5 h-5' />
              )}
            </button>
          </div>
        </div>

        {/* Animated gradient line at bottom */}
        <div className='absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-pink-500/40 to-transparent' />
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
        <DialogContent className='max-w-4xl w-full p-0 bg-gradient-to-br from-purple-950/98 via-black/98 to-purple-950/98 backdrop-blur-xl border border-purple-500/20 rounded-2xl shadow-2xl'>
          <DialogHeader className='sr-only'>
            <DialogTitle>{t('tabs.challenges.label', 'songs')}</DialogTitle>
          </DialogHeader>
          <div className='max-h-[75vh] overflow-y-auto'>
            <AccessGate feature='GAME_BASIC'>
              <DailyChallengesTab onStartPreloaded={handleStartPreloaded} />
            </AccessGate>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
