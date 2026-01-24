'use client';

import { useUserData } from '@/contexts/UserDataContext';
import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import {
  Check,
  Crown,
  Globe,
  Menu,
  Music,
  Play,
  Settings,
  Star,
  UploadCloud,
  Users,
  Volume2,
  FileMusic,
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

interface ExperimentalHeaderProps {
  topNavIcons?: Array<{
    icon: any;
    href: string;
    label: string;
    active?: boolean;
  }>;
  showMenu?: boolean;
  menuItems?: Array<{
    id: string;
    label: string;
    icon: any;
    href: string;
    disabled?: boolean;
  }>;
}

export function ExperimentalHeader({
  topNavIcons,
  showMenu: showMenuProp = true,
  menuItems,
}: ExperimentalHeaderProps) {
  const { t, locale, setLocale } = useIntl();
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useSession();
  const {
    points,
    hasActiveSubscription,
    subscriptionType,
    loading: pointsLoading,
  } = useUserData();
  const [showMenu, setShowMenu] = useState(false);
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const [volume, setVolume] = useState(1);

  // Default top nav icons if not provided
  const defaultTopNavIcons = topNavIcons || [
    { icon: Settings, href: '/profile', label: t('nav.settings', 'main') },
    {
      icon: Play,
      href: '/experimental',
      label: t('nav.play', 'main'),
      active: pathname === '/experimental',
    },
    {
      icon: Users,
      href: '/community',
      label: t('nav.community', 'main'),
      active: pathname === '/community',
    },
    { icon: Music, href: '/studio', label: t('nav.studio', 'main') },
  ];

  // Default menu items if not provided
  const defaultMenuItems = menuItems || [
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

  const handleNavigation = (href: string) => {
    if (href && href !== '#') {
      router.push(href);
    }
  };

  const handleLanguageChange = (langCode: string) => {
    setLocale(langCode as any);
    setShowLanguageMenu(false);
  };

  const handleVolumeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newVolume = volume > 0 ? 0 : 1;
    setVolume(newVolume);
  };

  return (
    <motion.div
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className='relative z-20 w-full bg-slate-900/70 backdrop-blur-2xl border-b border-slate-700/40 shadow-2xl'
    >
      <div className='flex items-center justify-between px-4 md:px-8 py-4'>
        {/* Left Icons */}
        <div className='flex items-center gap-2 md:gap-3'>
          {defaultTopNavIcons.map((item, index) => (
            <motion.button
              key={index}
              onClick={() => handleNavigation(item.href)}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.15, y: -2 }}
              whileTap={{ scale: 0.9 }}
              className={`p-2.5 md:p-3 rounded-xl transition-all ${
                item.active
                  ? 'bg-gradient-to-br from-purple-500/40 to-pink-500/40 text-white shadow-lg shadow-purple-500/30'
                  : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
              }`}
              title={item.label}
            >
              <item.icon className='w-5 h-5 md:w-6 md:h-6' />
            </motion.button>
          ))}
        </div>

        {/* Right Icons & User Info */}
        <div className='flex items-center gap-2 md:gap-3'>
          {/* Volume Control */}
          <motion.button
            onClick={handleVolumeClick}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.9 }}
            className={`p-2.5 md:p-3 rounded-xl transition-all ${
              volume > 0
                ? 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                : 'text-slate-500 hover:bg-slate-800/60'
            }`}
            title={t('nav.volume', 'main')}
          >
            <Volume2 className='w-5 h-5 md:w-6 md:h-6' />
          </motion.button>

          {/* Language Selector */}
          <div className='relative'>
            <motion.button
              onClick={e => {
                e.stopPropagation();
                setShowLanguageMenu(!showLanguageMenu);
              }}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 }}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
              className='menu-button p-2.5 md:p-3 rounded-xl text-slate-300 hover:bg-slate-800/60 hover:text-white transition-all'
              title={t('nav.language', 'main')}
            >
              <Globe className='w-5 h-5 md:w-6 md:h-6' />
            </motion.button>

            {/* Language Dropdown */}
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
                    onClick={() => handleLanguageChange(lang.code)}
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
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 }}
              className='flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 rounded-lg'
            >
              <Star className='w-4 h-4 text-yellow-400' />
              {pointsLoading ? (
                <div className='w-12 h-4 bg-yellow-500/30 rounded animate-pulse' />
              ) : (
                <>
                  <span className='text-yellow-300 font-bold text-sm'>
                    {(points || 0).toLocaleString()}
                  </span>
                  <span className='text-yellow-400/70 text-xs'>pts</span>
                </>
              )}
            </motion.div>
          )}

          {/* Premium Indicator */}
          {hasActiveSubscription && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8 }}
              whileHover={{ scale: 1.15, rotate: 5 }}
              className={`p-2.5 md:p-3 rounded-xl ${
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
                <Crown className='w-5 h-5 md:w-6 md:h-6' />
              ) : (
                <Star className='w-5 h-5 md:w-6 md:h-6' />
              )}
            </motion.div>
          )}

          {/* User Profile */}
          {session?.user ? (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.9 }}
              whileHover={{ scale: 1.05 }}
              className='flex items-center gap-2 md:gap-3 pl-3 md:pl-4 border-l border-slate-700'
            >
              <span className='text-white text-sm md:text-base font-medium hidden sm:block'>
                {session.user.name || t('user', 'main')}
              </span>
              {session.user.image ? (
                <Image
                  src={session.user.image}
                  alt={session.user.name || t('user', 'main')}
                  width={40}
                  height={40}
                  className='rounded-full border-2 border-purple-500/50 shadow-lg shadow-purple-500/30'
                />
              ) : (
                <div className='w-10 h-10 md:w-11 md:h-11 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-base md:text-lg shadow-lg shadow-purple-500/30'>
                  {(session.user.name || 'U')[0].toUpperCase()}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.a
              href='/auth/signin'
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.9 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className='px-4 md:px-6 py-2.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl text-sm font-medium hover:from-purple-600 hover:to-pink-600 transition-all shadow-lg shadow-purple-500/30'
            >
              {t('loginButton.signIn', 'auth')}
            </motion.a>
          )}

          {/* Menu Icon with Dropdown */}
          {showMenuProp && (
            <div className='relative'>
              <motion.button
                onClick={e => {
                  e.stopPropagation();
                  setShowMenu(!showMenu);
                }}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1 }}
                whileHover={{ scale: 1.15, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                className={`menu-button p-2.5 md:p-3 rounded-xl transition-all ${
                  showMenu
                    ? 'bg-purple-500/40 text-white'
                    : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                <Menu className='w-5 h-5 md:w-6 md:h-6' />
              </motion.button>

              {/* Menu Dropdown */}
              {showMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  onClick={e => e.stopPropagation()}
                  className='menu-dropdown absolute top-full right-0 mt-2 bg-slate-800/95 backdrop-blur-xl rounded-xl border border-slate-700/50 shadow-2xl overflow-hidden z-50 min-w-[200px]'
                >
                  {defaultMenuItems.map(button => (
                    <button
                      key={button.id}
                      onClick={() => {
                        handleNavigation(button.href);
                        setShowMenu(false);
                      }}
                      disabled={button.disabled}
                      className={`w-full px-4 py-3 text-left flex items-center gap-3 hover:bg-slate-700/50 transition-colors ${
                        button.disabled
                          ? 'opacity-50 cursor-not-allowed text-slate-500'
                          : 'text-slate-300'
                      }`}
                    >
                      <button.icon className='w-5 h-5' />
                      {button.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
