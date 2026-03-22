'use client';
import { DailyChallengesTab } from '@/(pages)/songs/tabs/DailyChallengesTab';
import { LoginButton } from '@/components/auth/LoginButton';
import { LanguageSelector } from '@/components/common/LanguageSelector';
import { UserPointsDisplay } from '@/components/layout/UserPointsDisplay';
import { AccessGate } from '@/components/premium/AccessGate';
import { useAdminPermissions } from '@/hooks/use-admin-permissions';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useIntl } from '@/providers/IntlProvider';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Crown,
  ShieldCheck,
  Menu,
  Music,
  Palette,
  Play,
  ShoppingBag,
  Target,
  Trophy,
  User,
  Users,
  X,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useUserData } from '../../contexts/UserDataContext';

const navLinks = [
  { href: '/songs', icon: Play, labelKey: 'play' },
  { href: '/studio', icon: Music, labelKey: 'studio' },
  { href: '/community', icon: Users, labelKey: 'community' },
  { href: '/store', icon: ShoppingBag, labelKey: 'store' },
  { href: '/achievements', icon: Trophy, labelKey: 'achievements' },
  { href: '/profile', icon: User, labelKey: 'profile' },
  { href: '/settings', icon: Palette, labelKey: 'settings' },
];

function PremiumIndicator() {
  const { t } = useIntl();
  const { hasActiveSubscription, subscriptionType } = useUserData();
  if (!hasActiveSubscription) return null;
  const isPremiumPlus = subscriptionType?.includes('plus');

  return (
    <div
      className={`flex items-center justify-center w-9 h-9 rounded-full ${
        isPremiumPlus
          ? 'bg-purple-500/20 text-purple-400 border-purple-500/30'
          : 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
      } border backdrop-blur-md shadow-lg shadow-black/20`}
      title={
        isPremiumPlus
          ? t('premiumPlus', 'layout.navbar')
          : t('premium', 'layout.navbar')
      }
    >
      <Crown className='w-4 h-4' />
    </div>
  );
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [showChallenges, setShowChallenges] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { t } = useIntl();
  const pathname = usePathname();
  const { isAdmin } = useAdminPermissions();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <div className='sticky top-0 left-0 right-0 z-30 flex justify-center p-2 sm:p-3'>
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className='w-full max-w-5xl'
        >
          <div
            className={`relative flex items-center justify-between px-6 py-1.5 rounded-full border transition-all duration-500 overflow-hidden ${
              scrolled
                ? 'bg-black/60 backdrop-blur-3xl border-white/10 shadow-[0_4px_24px_rgba(0,0,0,0.5)]'
                : 'bg-white/[0.03] backdrop-blur-2xl border-white/[0.08]'
            }`}
          >
            {/* Animated Glow Border (Beam) */}
            <div className='absolute inset-0 bg-gradient-to-r from-transparent via-primary/20 to-transparent translate-x-[-100%] animate-[shimmer_3s_infinite] pointer-events-none' />

            {/* Logo */}
            <Link
              href='/'
              className='flex items-center gap-2 group shrink-0 relative z-10'
            >
              <div className='relative'>
                <div className='absolute inset-0 bg-primary/30 blur-lg rounded-full opacity-0 group-hover:opacity-100 transition-opacity' />
                <Image
                  src='/Rhyffy.png'
                  alt='Rhyffy'
                  width={34}
                  height={34}
                  className='relative transition-transform duration-500 group-hover:scale-110 group-hover:rotate-12'
                />
              </div>
              <span className='font-display font-black text-lg sm:text-xl tracking-tighter text-white drop-shadow-sm'>
                RHYFFY
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className='hidden md:flex items-center gap-0.5 bg-white/[0.03] rounded-full p-1 border border-white/5'>
              {navLinks.map(({ href, icon: Icon, labelKey }) => {
                const isActive = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    className={`relative group/item flex items-center justify-center h-9 transition-all duration-500 ${
                      isActive ? 'px-3' : 'px-2 hover:px-3'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId='nav-active'
                        className='absolute inset-0 bg-white shadow-[0_0_15px_rgba(255,255,255,0.4)] rounded-full'
                        transition={{
                          type: 'spring',
                          bounce: 0.2,
                          duration: 0.6,
                        }}
                      />
                    )}
                    <div
                      className={`relative z-10 flex items-center gap-2 transition-colors duration-400 ${
                        isActive
                          ? 'text-black font-bold'
                          : 'text-white/40 group-hover/item:text-white'
                      }`}
                    >
                      <Icon size={14} />
                      <span
                        className={`text-[9px] font-black uppercase tracking-[0.2em] transition-all duration-500 overflow-hidden whitespace-nowrap ${
                          isActive
                            ? 'max-w-24 ml-2 opacity-100'
                            : 'max-w-0 ml-0 opacity-0 group-hover/item:max-w-24 group-hover/item:ml-2 group-hover/item:opacity-100'
                        }`}
                      >
                        {t(labelKey, 'layout.navbar')}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Secondary Actions */}
            <div className='flex items-center gap-1.5 sm:gap-3 relative z-10'>
              <div className='hidden md:flex items-center gap-1.5'>
                <UserPointsDisplay />
                <PremiumIndicator />
                {isAdmin && (
                  <Link
                    href='/admin'
                    className='relative group flex items-center justify-center w-9 h-9 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 hover:bg-cyan-500 hover:text-white transition-all duration-300'
                    title={t('admin', 'layout.navbar')}
                  >
                    <ShieldCheck
                      size={16}
                      className='transition-transform group-hover:scale-110'
                    />
                  </Link>
                )}
                <LanguageSelector />
                <button
                  onClick={() => setShowChallenges(true)}
                  className='relative group flex items-center justify-center w-9 h-9 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 hover:bg-orange-500 hover:text-white transition-all duration-300'
                  title={t('challenges', 'layout.navbar')}
                >
                  <Target
                    size={16}
                    className='transition-transform group-hover:scale-110'
                  />
                  <div className='absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-slate-950 animate-pulse' />
                </button>
              </div>

              <div className='hidden sm:block'>
                <LoginButton />
              </div>

              <button
                onClick={() => setIsOpen(!isOpen)}
                className='md:hidden flex items-center justify-center h-10 w-10 rounded-full bg-white/5 border border-white/10 text-white/60 hover:text-white transition-all hover:bg-white/10'
              >
                <Menu size={20} />
              </button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isOpen && (
          <div className='fixed inset-0 z-[110] md:hidden'>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className='absolute inset-0 bg-black/80 backdrop-blur-md'
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className='absolute top-0 right-0 h-full w-[280px] bg-slate-950 border-l border-white/10 flex flex-col'
            >
              <div className='flex items-center justify-between p-6 border-b border-white/5'>
                <div className='flex items-center gap-2'>
                  <Image
                    src='/Rhyffy.png'
                    alt='Rhyffy'
                    width={36}
                    height={36}
                  />
                  <span className='font-display font-black text-2xl tracking-tighter'>
                    {t('menu', 'layout.navbar')}
                  </span>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className='p-2 rounded-full bg-white/5 text-white/40 hover:text-white'
                >
                  <X size={26} />
                </button>
              </div>

              <div className='flex-1 overflow-y-auto p-4 space-y-2.5'>
                {navLinks.map(({ href, icon: Icon, labelKey }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center gap-4 p-4 rounded-2xl transition-all ${
                      pathname === href
                        ? 'bg-gradient-to-r from-primary to-accent text-white shadow-xl shadow-primary/30'
                        : 'bg-white/5 text-white/60 hover:bg-white/10'
                    }`}
                  >
                    <Icon size={20} />
                    <span className='font-bold uppercase tracking-[0.2em] text-[10px]'>
                      {t(`layout.navbar.${labelKey}`)}
                    </span>
                  </Link>
                ))}

                {isAdmin && (
                  <Link
                    href='/admin'
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center gap-4 p-4 rounded-2xl transition-all ${
                      pathname === '/admin'
                        ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-xl shadow-cyan-500/30'
                        : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 hover:bg-cyan-500/20'
                    }`}
                  >
                    <ShieldCheck size={20} />
                    <span className='font-bold uppercase tracking-[0.2em] text-[10px]'>
                      {t('admin', 'layout.navbar')}
                    </span>
                  </Link>
                )}

                <button
                  onClick={() => {
                    setShowChallenges(true);
                    setIsOpen(false);
                  }}
                  className='w-full flex items-center gap-4 p-4 rounded-2xl bg-orange-500/10 text-orange-400 border border-orange-500/20'
                >
                  <Target size={20} />
                  <span className='font-bold uppercase tracking-[0.2em] text-[10px]'>
                    {t('challenges', 'layout.navbar')}
                  </span>
                </button>
              </div>

              <div className='p-4 border-t border-white/5 space-y-4'>
                <div className='flex items-center justify-between px-2 bg-white/5 p-3 rounded-2xl'>
                  <UserPointsDisplay />
                  <PremiumIndicator />
                </div>
                <div className='grid grid-cols-2 gap-3'>
                  <div className='bg-white/5 rounded-2xl p-1 flex justify-center items-center'>
                    <LanguageSelector />
                  </div>
                  <div className='bg-white/5 rounded-2xl p-1 flex justify-center items-center'>
                    <LoginButton />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Challenges Dialog */}
      <Dialog open={showChallenges} onOpenChange={setShowChallenges}>
        <DialogContent className='max-w-[95vw] sm:max-w-lg p-0 bg-slate-950/95 backdrop-blur-3xl border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden'>
          <DialogHeader className='px-6 pt-6 pb-2 border-b border-white/5'>
            <div className='flex items-center gap-3'>
              <div className='w-10 h-10 rounded-xl bg-orange-500/20 flex items-center justify-center border border-orange-500/30'>
                <Target className='w-5 h-5 text-orange-400' />
              </div>
              <div>
                <DialogTitle className='text-xl font-display font-black tracking-tight text-white mb-0.5 uppercase'>
                  {t('challenges', 'layout.navbar')}
                </DialogTitle>
                <p className='text-xs text-slate-400 font-medium'>
                  {t('challengesDescription', 'layout.navbar')}
                </p>
              </div>
            </div>
          </DialogHeader>
          <div className='p-4 max-h-[70vh] overflow-y-auto custom-scrollbar'>
            <AccessGate feature='GAME_BASIC'>
              <DailyChallengesTab />
            </AccessGate>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
