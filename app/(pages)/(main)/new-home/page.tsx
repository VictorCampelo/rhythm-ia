'use client';

import { useUserData } from '@/contexts/UserDataContext';
import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import {
  Check,
  Crown,
  FileMusic,
  Globe,
  Music,
  Settings,
  ShoppingBag,
  Star,
  UploadCloud,
  Users,
  Volume2,
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

function DiagonalMenuButton({
  icon: Icon,
  label,
  href,
  color,
  delay = 0,
  size = 'md',
  disabled = false,
  onHover,
}: {
  icon: any;
  label: string;
  href: string;
  color: string;
  delay?: number;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  onHover?: (hovered: boolean) => void;
}) {
  const router = useRouter();
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseEnter = () => {
    setIsHovered(true);
    onHover?.(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    onHover?.(false);
  };

  const sizeClasses = {
    sm: 'w-24 h-24',
    md: 'w-32 h-32',
    lg: 'w-40 h-40',
  };

  const handleClick = () => {
    if (!disabled && href !== '#') {
      router.push(href);
    }
  };

  return (
    <motion.button
      initial={{ opacity: 0, scale: 0.8, rotate: -45 }}
      animate={{ opacity: 1, scale: 1, rotate: 45 }}
      transition={{ delay, duration: 0.5, type: 'spring' }}
      whileHover={{ scale: disabled ? 1 : 1.2, rotate: 45 }}
      whileTap={{ scale: disabled ? 1 : 0.95, rotate: 45 }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      disabled={disabled}
      className={`${sizeClasses[size]} ${color} relative overflow-hidden cursor-pointer ${disabled ? 'opacity-50 cursor-not-allowed' : ''
        }`}
      style={{
        clipPath: 'polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)',
      }}
    >
      <motion.div
        className='absolute inset-0 bg-white/20'
        animate={{ opacity: isHovered && !disabled ? 0.3 : 0 }}
        transition={{ duration: 0.3 }}
      />

      <div className='absolute inset-0 flex flex-col items-center justify-center gap-2 -rotate-45'>
        <Icon className='w-8 h-8 md:w-10 md:h-10 text-white drop-shadow-lg' />
        <span className='text-white text-xs md:text-sm font-bold drop-shadow-lg text-center px-2'>
          {label}
        </span>
      </div>

      {isHovered && !disabled && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 0.6 }}
          className='absolute inset-0 bg-white/30 rounded-full blur-xl'
        />
      )}
    </motion.button>
  );
}

export default function NewHome() {
  const { t, locale, setLocale } = useIntl();
  const router = useRouter();
  const { data: session } = useSession();
  const {
    points,
    hasActiveSubscription,
    loading: pointsLoading,
  } = useUserData();
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const [volume, setVolume] = useState(1);
  const [hoveredButton, setHoveredButton] = useState<string | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        !target.closest('.language-dropdown') &&
        !target.closest('.language-button')
      ) {
        setShowLanguageMenu(false);
      }
    };
    if (showLanguageMenu) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
    return undefined;
  }, [showLanguageMenu]);

  const languages = [
    { code: 'pt', name: 'Português', flag: '🇧🇷' },
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'es', name: 'Español', flag: '🇪🇸' },
    { code: 'ja', name: '日本語', flag: '🇯🇵' },
    { code: 'zh', name: '中文', flag: '🇨🇳' },
  ];

  const handleLanguageChange = (langCode: string) => {
    setLocale(langCode as any);
    setShowLanguageMenu(false);
  };

  const handleVolumeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newVolume = volume > 0 ? 0 : 1;
    setVolume(newVolume);
  };

  const backgroundGradients: Record<string, string> = {
    library: 'linear-gradient(135deg, #ec4899, #f43f5e, #6d28d9)',
    community: 'linear-gradient(135deg, #06b6d4, #2563eb, #312e81)',
    store: 'linear-gradient(135deg, #fbbf24, #fb923c, #b91c1c)',
    uploads: 'linear-gradient(135deg, #a855f7, #7c3aed, #312e81)',
    collection: 'linear-gradient(135deg, #10b981, #14b8a6, #0f766e)',
    default: 'linear-gradient(135deg, #ec4899, #8b5cf6, #1d1b4b)',
  };

  const currentGradient = backgroundGradients[hoveredButton ?? 'default'];

  return (
    <motion.div
      style={{ background: backgroundGradients.default }}
      animate={{ background: currentGradient }}
      transition={{ duration: 1.8, ease: 'easeInOut' }}
      className='relative min-h-screen w-full overflow-hidden'
    >
      <motion.div
        className='absolute inset-0 bg-gradient-to-t from-slate-950/70 via-purple-900/20 to-transparent'
        animate={{ opacity: hoveredButton ? 0.45 : 1 }}
        transition={{ duration: 1.2 }}
      />
      <motion.div
        className='absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-orange-500/10'
        animate={{ opacity: hoveredButton ? 0.25 : 1 }}
        transition={{ duration: 1.2 }}
      />

      <div className='absolute top-0 right-0 w-1/2 h-full opacity-30'>
        <div className='relative w-full h-full'>
          <div className='absolute inset-0 bg-gradient-to-l from-fuchsia-400/20 via-cyan-400/10 to-transparent' />
        </div>
      </div>

      <motion.div
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className='relative z-20 w-full bg-black/20 backdrop-blur-md border-b border-white/10'
      >
        <div className='flex items-center justify-between px-4 md:px-8 py-3'>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className='flex items-center gap-3'
          >
            <div className='w-10 h-10 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center'>
              <Music className='w-6 h-6 text-white' />
            </div>
            <span className='text-white font-black text-xl hidden sm:block'>
              RHYFFY
            </span>
          </motion.div>

          <div className='flex items-center gap-2 md:gap-3'>
            <motion.button
              onClick={handleVolumeClick}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={`p-2 rounded-lg transition-all ${volume > 0
                ? 'bg-white/20 text-white'
                : 'bg-white/10 text-white/50'
                }`}
            >
              <Volume2 className='w-5 h-5' />
            </motion.button>

            <div className='relative'>
              <motion.button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowLanguageMenu(!showLanguageMenu);
                }}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className='language-button p-2 rounded-lg bg-white/20 text-white transition-all'
              >
                <Globe className='w-5 h-5' />
              </motion.button>

              {showLanguageMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className='language-dropdown absolute top-full right-0 mt-2 bg-white/95 backdrop-blur-xl rounded-xl shadow-2xl overflow-hidden z-50 min-w-[180px]'
                >
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => handleLanguageChange(lang.code)}
                      className={`w-full px-4 py-3 text-left flex items-center gap-3 hover:bg-black/5 transition-colors ${locale === lang.code
                        ? 'bg-purple-500/20 text-purple-700'
                        : 'text-slate-700'
                        }`}
                    >
                      <span className='text-xl'>{lang.flag}</span>
                      <span className='font-medium'>{lang.name}</span>
                      {locale === lang.code && (
                        <Check className='w-4 h-4 ml-auto text-purple-600' />
                      )}
                    </button>
                  ))}
                </motion.div>
              )}
            </div>

            {session?.user && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
                className='flex items-center gap-2 px-3 py-1.5 bg-white/20 backdrop-blur-sm rounded-lg'
              >
                <Star className='w-4 h-4 text-yellow-300' />
                {pointsLoading ? (
                  <div className='w-12 h-4 bg-white/30 rounded animate-pulse' />
                ) : (
                  <span className='text-white font-bold text-sm'>
                    {(points || 0).toLocaleString()}
                  </span>
                )}
              </motion.div>
            )}

            {hasActiveSubscription && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.7 }}
                whileHover={{ scale: 1.1 }}
                className='p-2 rounded-lg bg-gradient-to-br from-yellow-400/30 to-orange-400/30 backdrop-blur-sm'
              >
                <Crown className='w-5 h-5 text-yellow-300' />
              </motion.div>
            )}

            {session?.user ? (
              <motion.button
                onClick={() => router.push('/profile')}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className='flex items-center gap-2 pl-3 border-l border-white/20'
              >
                {session.user.image ? (
                  <Image
                    src={session.user.image}
                    alt={session.user.name || 'User'}
                    width={36}
                    height={36}
                    className='rounded-full border-2 border-white/30 object-cover w-9 h-9'
                  />
                ) : (
                  <div className='w-9 h-9 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white font-bold text-sm'>
                    {(session.user.name || 'U')[0].toUpperCase()}
                  </div>
                )}
              </motion.button>
            ) : (
              <motion.a
                href='/auth/signin'
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className='px-4 py-2 bg-white/90 text-purple-600 rounded-lg text-sm font-bold hover:bg-white transition-all shadow-lg'
              >
                {t('loginButton.signIn', 'auth')}
              </motion.a>
            )}

            <motion.button
              onClick={() => router.push('/profile')}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.9 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className='p-2 rounded-lg bg-white/20 text-white'
            >
              <Settings className='w-5 h-5' />
            </motion.button>
          </div>
        </div>
      </motion.div>

      <div className='relative z-10 flex flex-col items-center justify-center min-h-[calc(100vh-80px)] px-4 py-8'>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className='mb-8 text-center'
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, duration: 0.8, type: 'spring' }}
            className='relative inline-block mb-4'
          >
            <motion.div
              className='absolute inset-0 bg-gradient-to-r from-pink-500 via-purple-500 to-pink-500 rounded-3xl blur-2xl opacity-60'
              animate={{
                scale: [1, 1.1, 1],
                opacity: [0.6, 0.8, 0.6],
              }}
              transition={{ duration: 3, repeat: Infinity }}
            />
            <div className='relative px-8 py-4 bg-gradient-to-br from-pink-500 via-purple-600 to-pink-600 rounded-3xl border-4 border-white/30 shadow-2xl'>
              <h1 className='text-6xl md:text-8xl font-black text-white drop-shadow-2xl'>
                RHYFFY
              </h1>
            </div>
          </motion.div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className='text-white/90 text-lg md:text-xl font-bold drop-shadow-lg'
          >
            {t('home.subtitle', 'main') || 'Feel the Rhythm, Live the Beat'}
          </motion.p>
        </motion.div>

        <div className='relative w-full max-w-4xl'>
          <div className='flex items-center justify-center gap-4 md:gap-6 flex-wrap'>
            <DiagonalMenuButton
              icon={Music}
              label={t('tabs.library.label', 'songs')}
              href='/experimental'
              color='bg-gradient-to-br from-pink-500 via-rose-500 to-fuchsia-600'
              delay={0.3}
              size='lg'
              onHover={(hovered) =>
                setHoveredButton(hovered ? 'library' : null)
              }
            />

            <DiagonalMenuButton
              icon={Users}
              label={t('tabs.community.label', 'songs')}
              href='/community'
              color='bg-gradient-to-br from-cyan-500 via-blue-500 to-indigo-600'
              delay={0.4}
              size='lg'
              onHover={(hovered) =>
                setHoveredButton(hovered ? 'community' : null)
              }
            />

            <DiagonalMenuButton
              icon={ShoppingBag}
              label={t('store.title', 'Store')}
              href='/store'
              color='bg-gradient-to-br from-amber-500 via-orange-500 to-red-500'
              delay={0.5}
              size='lg'
              onHover={(hovered) => setHoveredButton(hovered ? 'store' : null)}
            />

            <DiagonalMenuButton
              icon={UploadCloud}
              label={t('tabs.uploads.label', 'songs')}
              href='/upload-experimental'
              color='bg-gradient-to-br from-violet-500 via-purple-500 to-indigo-600'
              delay={0.6}
              size='lg'
              onHover={(hovered) =>
                setHoveredButton(hovered ? 'uploads' : null)
              }
            />

            <DiagonalMenuButton
              icon={FileMusic}
              label={t('tabs.collection.label', 'songs')}
              href='/collection-experimental'
              color='bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600'
              delay={0.7}
              size='lg'
              onHover={(hovered) =>
                setHoveredButton(hovered ? 'collection' : null)
              }
            />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className='mt-12 flex items-center gap-4 text-white/60 text-sm'
        >
          <div className='flex items-center gap-2'>
            <div className='w-2 h-2 rounded-full bg-green-400 animate-pulse' />
            <span>Score: 0923306</span>
          </div>
          <div className='w-px h-4 bg-white/20' />
          <span>Rank: A</span>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.5 }}
        transition={{ delay: 0.5, duration: 1 }}
        className='absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-cyan-400/30 to-blue-500/20 rounded-tr-full'
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.5 }}
        transition={{ delay: 0.7, duration: 1 }}
        className='absolute top-1/4 right-0 w-48 h-48 bg-gradient-to-l from-fuchsia-400/30 to-purple-500/20 rounded-l-full'
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.3 }}
        transition={{ delay: 0.9, duration: 1 }}
        className='absolute top-0 left-1/4 w-40 h-40 bg-gradient-to-br from-orange-400/20 to-pink-500/15 rounded-full blur-3xl'
      />
    </motion.div>
  );
}
