'use client';

import { useUserData } from '@/contexts/UserDataContext';
import { useIntl } from '@/providers/IntlProvider';
import { useSession } from 'next-auth/react';
import { motion } from 'framer-motion';
import {
  Volume2,
  Globe,
  Star,
  Crown,
  Check,
  Menu,
  User,
  LogIn,
} from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface MenuItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  disabled?: boolean;
}

interface ExperimentalHeaderIconsProps {
  menuItems: MenuItem[];
  volume?: number;
  onVolumeChange?: (volume: number) => void;
  inline?: boolean; // If true, renders inline instead of absolute positioned
  minimal?: boolean; // If true, shows only points, login, and language
}

export function ExperimentalHeaderIcons({
  menuItems,
  volume = 1,
  onVolumeChange,
  inline = false,
  minimal = false,
}: ExperimentalHeaderIconsProps) {
  const router = useRouter();
  const { t, locale, setLocale } = useIntl();
  const { data: session } = useSession();
  const {
    points,
    hasActiveSubscription,
    subscriptionType,
    loading: pointsLoading,
  } = useUserData();
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const languages = [
    { code: 'pt', name: 'Português', flag: '🇧🇷' },
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'es', name: 'Español', flag: '🇪🇸' },
    { code: 'ja', name: '日本語', flag: '🇯🇵' },
    { code: 'zh', name: '中文', flag: '🇨🇳' },
  ];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        !target.closest('.menu-dropdown') &&
        !target.closest('.menu-button')
      ) {
        setShowMenu(false);
        setShowLanguageMenu(false);
      }
    };
    if (showMenu || showLanguageMenu) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [showMenu, showLanguageMenu]);

  const handleVolumeToggle = () => {
    if (onVolumeChange) {
      onVolumeChange(volume > 0 ? 0 : 1);
    }
  };

  return (
    <div
      className={`${inline ? '' : 'absolute top-4 right-4'} flex items-center gap-1 sm:gap-1.5 z-20 flex-shrink-0`}
    >
      {/* User Login/Avatar */}
      {session?.user ? (
        <motion.button
          onClick={() => router.push('/profile')}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className='relative w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-lg border border-white/20 transition-all overflow-hidden flex-shrink-0'
          title={session.user.name || session.user.email || 'Profile'}
        >
          {session.user.image ? (
            <Image
              src={session.user.image}
              alt={session.user.name || 'User'}
              fill
              className='object-cover'
            />
          ) : (
            <User className='w-3.5 h-3.5 sm:w-4 sm:h-4 text-white' />
          )}
        </motion.button>
      ) : (
        <motion.button
          onClick={() => router.push('/auth/signin')}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className='w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center bg-emerald-500/40 hover:bg-emerald-500/60 backdrop-blur-sm rounded-lg border border-emerald-400/30 transition-all text-white flex-shrink-0'
          title={t('nav.signin', 'Sign In')}
        >
          <LogIn className='w-3.5 h-3.5 sm:w-4 sm:h-4' />
        </motion.button>
      )}

      {/* Volume Control - Hidden in minimal mode */}
      {!minimal && (
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={handleVolumeToggle}
          className={`w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-lg text-white border border-white/20 transition-all flex-shrink-0 ${volume > 0 ? '' : 'opacity-50'}`}
          title={t('nav.volume', 'main')}
        >
          <Volume2 className='w-3.5 h-3.5 sm:w-4 sm:h-4' />
        </motion.button>
      )}

      {/* Language Selector */}
      <div className='relative'>
        <motion.button
          onClick={e => {
            e.stopPropagation();
            setShowLanguageMenu(!showLanguageMenu);
          }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className='menu-button w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-lg text-white border border-white/20 transition-all flex-shrink-0'
          title={t('nav.language', 'main')}
        >
          <Globe className='w-3.5 h-3.5 sm:w-4 sm:h-4' />
        </motion.button>

        {showLanguageMenu && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={e => e.stopPropagation()}
            className='menu-dropdown absolute top-full right-0 mt-2 bg-slate-800/95 backdrop-blur-xl rounded-xl border border-slate-700/50 shadow-2xl overflow-hidden z-50 min-w-[180px]'
          >
            {languages.map(lang => (
              <button
                key={lang.code}
                onClick={() => {
                  setLocale(lang.code as any);
                  setShowLanguageMenu(false);
                }}
                className={`w-full px-4 py-3 text-left flex items-center gap-3 hover:bg-slate-700/50 transition-colors ${
                  locale === lang.code
                    ? 'bg-purple-500/20 text-purple-300'
                    : 'text-slate-300'
                }`}
              >
                <span className='text-xl'>{lang.flag}</span>
                <span className='font-medium'>{lang.name}</span>
                {locale === lang.code && (
                  <Check className='w-4 h-4 ml-auto text-purple-400' />
                )}
              </button>
            ))}
          </motion.div>
        )}
      </div>

      {/* User Points Display */}
      {session?.user && (
        <motion.div
          whileHover={{ scale: 1.05 }}
          className='flex items-center gap-1 px-1.5 sm:px-2 py-0.5 sm:py-1 h-7 sm:h-8 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 rounded-lg backdrop-blur-sm flex-shrink-0'
        >
          <Star className='w-3 h-3 text-yellow-400 flex-shrink-0' />
          {pointsLoading ? (
            <div className='w-8 sm:w-12 h-2 bg-yellow-500/30 rounded animate-pulse' />
          ) : (
            <>
              <span className='text-yellow-300 font-bold text-[10px] sm:text-xs whitespace-nowrap'>
                {(points || 0).toLocaleString()}
              </span>
              <span className='text-yellow-400/70 text-[8px] sm:text-[10px] hidden sm:inline'>
                pts
              </span>
            </>
          )}
        </motion.div>
      )}

      {/* Premium Indicator - Hidden in minimal mode */}
      {!minimal && hasActiveSubscription && (
        <motion.div
          whileHover={{ scale: 1.1, rotate: 5 }}
          whileTap={{ scale: 0.9 }}
          className={`w-10 h-10 flex items-center justify-center backdrop-blur-sm rounded-lg border border-white/20 transition-all ${
            subscriptionType?.includes('plus')
              ? 'bg-gradient-to-br from-purple-500/40 to-pink-500/40 text-purple-300'
              : 'bg-gradient-to-br from-yellow-500/40 to-orange-500/40 text-yellow-300'
          }`}
          title={
            subscriptionType?.includes('plus')
              ? t('premium.premiumPlus', 'main')
              : t('premium.premium', 'main')
          }
        >
          {subscriptionType?.includes('plus') ? (
            <Crown className='w-5 h-5' />
          ) : (
            <Star className='w-5 h-5' />
          )}
        </motion.div>
      )}

      {/* Menu Icon with Dropdown - Hidden in minimal mode */}
      {!minimal && (
        <div className='relative'>
          <motion.button
            onClick={e => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            className={`menu-button w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center backdrop-blur-sm rounded-lg border border-white/20 transition-all ${
              showMenu
                ? 'bg-purple-500/40 text-white'
                : 'bg-white/10 hover:bg-white/20 text-white'
            }`}
          >
            <Menu className='w-4 h-4 sm:w-5 sm:h-5' />
          </motion.button>

          {showMenu && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              onClick={e => e.stopPropagation()}
              className='menu-dropdown absolute top-full right-0 mt-2 bg-slate-800/95 backdrop-blur-xl rounded-xl border border-slate-700/50 shadow-2xl overflow-hidden z-50 min-w-[200px]'
            >
              {menuItems.map(button => {
                const Icon = button.icon;
                return (
                  <button
                    key={button.id}
                    onClick={() => {
                      router.push(button.href);
                      setShowMenu(false);
                    }}
                    disabled={button.disabled}
                    className={`w-full px-4 py-3 text-left flex items-center gap-3 hover:bg-slate-700/50 transition-colors ${
                      button.disabled
                        ? 'opacity-50 cursor-not-allowed text-slate-500'
                        : 'text-slate-300'
                    }`}
                  >
                    <Icon className='w-5 h-5' />
                    {button.label}
                  </button>
                );
              })}
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}
