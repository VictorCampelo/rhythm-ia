'use client';

import { useUserData } from '@/contexts/UserDataContext';
import { useIntl } from '@/providers/IntlProvider';
import { motion, useMotionValue, useSpring, useTransform, useMotionTemplate } from 'framer-motion';
import {
  Check,
  ChevronRight,
  Crown,
  FileMusic,
  Globe,
  Menu,
  Music,
  Play,
  Settings,
  ShoppingBag,
  Sparkles,
  Star,
  UploadCloud,
  Users,
  Volume2
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

// Animated particles background - Optimized with fewer particles
function AnimatedParticles() {
  const particles = Array.from({ length: 20 }); // Reduced from 40 to 20

  return (
    <div className='absolute inset-0 overflow-hidden pointer-events-none'>
      {particles.map((_, i) => {
        const size = Math.random() * 3 + 1;
        const left = Math.random() * 100;
        const top = Math.random() * 100;
        const duration = 15 + Math.random() * 15;
        const delay = Math.random() * 5;

        return (
          <motion.div
            key={i}
            className='absolute rounded-full'
            style={{
              width: `${size}px`,
              height: `${size}px`,
              left: `${left}%`,
              top: `${top}%`,
              background: i % 3 === 0
                ? 'radial-gradient(circle, rgba(236, 72, 153, 0.3), transparent)'
                : i % 3 === 1
                  ? 'radial-gradient(circle, rgba(139, 92, 246, 0.3), transparent)'
                  : 'radial-gradient(circle, rgba(59, 130, 246, 0.3), transparent)',
              boxShadow: `0 0 ${size * 2}px currentColor`,
              willChange: 'transform, opacity',
            }}
            animate={{
              y: [0, -150, 0],
              x: [0, Math.random() * 60 - 30, 0],
              opacity: [0, 0.6, 0],
              scale: [0.3, 1.0, 0.3],
            }}
            transition={{
              duration,
              delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        );
      })}
    </div>
  );
}

// Floating geometric shapes - Optimized with fewer shapes
function FloatingShapes() {
  const shapes = Array.from({ length: 6 }); // Reduced from 12 to 6

  return (
    <div className='absolute inset-0 overflow-hidden pointer-events-none'>
      {shapes.map((_, i) => {
        const size = 100 + Math.random() * 150;
        const left = Math.random() * 100;
        const top = Math.random() * 100;
        const rotation = Math.random() * 360;
        const duration = 20 + Math.random() * 15;
        const delay = Math.random() * 5;
        const isCircle = Math.random() > 0.5;

        return (
          <motion.div
            key={i}
            className={`absolute ${isCircle ? 'rounded-full' : 'rounded-3xl'}`}
            style={{
              width: `${size}px`,
              height: `${size}px`,
              left: `${left}%`,
              top: `${top}%`,
              background: `linear-gradient(135deg, ${i % 4 === 0 ? 'rgba(236, 72, 153, 0.06)' :
                i % 4 === 1 ? 'rgba(139, 92, 246, 0.06)' :
                  i % 4 === 2 ? 'rgba(59, 130, 246, 0.06)' :
                    'rgba(251, 146, 60, 0.06)'
                }, transparent)`,
              border: `1px solid ${i % 4 === 0 ? 'rgba(236, 72, 153, 0.15)' :
                i % 4 === 1 ? 'rgba(139, 92, 246, 0.15)' :
                  i % 4 === 2 ? 'rgba(59, 130, 246, 0.15)' :
                    'rgba(251, 146, 60, 0.15)'
                }`,
              willChange: 'transform, opacity',
            }}
            animate={{
              rotate: rotation + 360,
              scale: [1, 1.2, 1],
              opacity: [0.1, 0.25, 0.1],
              x: [0, Math.sin(i) * 60, 0],
              y: [0, Math.cos(i) * 60, 0],
            }}
            transition={{
              duration,
              delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        );
      })}
    </div>
  );
}

// Enhanced interactive card component
function MenuCard({
  icon: Icon,
  label,
  href,
  gradient,
  delay = 0,
  onHover,
  isHovered,
  isDisabled = false,
}: {
  icon: any;
  label: string;
  href: string;
  gradient: string;
  delay?: number;
  onHover: (hovered: boolean) => void;
  isHovered: boolean;
  isDisabled?: boolean;
}) {
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [8, -8]), {
    stiffness: 300,
    damping: 30,
  });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-8, 8]), {
    stiffness: 300,
    damping: 30,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current || isDisabled) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    x.set((e.clientX - centerX) / rect.width);
    y.set((e.clientY - centerY) / rect.height);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
    onHover(false);
  };

  const handleClick = (e: React.MouseEvent) => {
    if (isDisabled || href === '#') {
      e.preventDefault();
      return;
    }
    router.push(href);
  };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 60, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, duration: 0.6, type: 'spring', stiffness: 100 }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => !isDisabled && onHover(true)}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX: isDisabled ? 0 : rotateX,
        rotateY: isDisabled ? 0 : rotateY,
        transformStyle: 'preserve-3d',
      }}
      className='perspective-1000'
    >
      <motion.button
        onClick={handleClick}
        whileTap={{ scale: isDisabled ? 1 : 0.95 }}
        disabled={isDisabled}
        className={`relative w-full h-36 md:h-44 rounded-3xl bg-gradient-to-br ${gradient} p-6 shadow-2xl overflow-hidden group cursor-pointer border-2 ${isDisabled
          ? 'opacity-60 cursor-not-allowed border-slate-700/30'
          : 'border-white/10 hover:border-white/20'
          }`}
        style={{ transform: 'translateZ(50px)' }}
      >
        {/* Animated background glow */}
        <motion.div
          className='absolute inset-0 bg-white/10'
          animate={{
            opacity: isHovered && !isDisabled ? [0.2, 0.4, 0.2] : 0.1,
          }}
          transition={{ duration: 2, repeat: Infinity }}
        />

        {/* Shine effect */}
        {!isDisabled && (
          <motion.div
            className='absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent'
            animate={{
              x: isHovered ? ['-100%', '200%'] : '-100%',
            }}
            transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 0.5 }}
          />
        )}

        {/* Content */}
        <div className='relative z-10 h-full flex flex-col items-center justify-center gap-3'>
          <div className='relative'>
            <Icon className='w-12 h-12 md:w-14 md:h-14 text-white drop-shadow-2xl' />
            {isHovered && !isDisabled && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1.2, opacity: 0 }}
                transition={{ duration: 0.6 }}
                className='absolute inset-0 bg-white/30 rounded-full blur-xl'
              />
            )}
          </div>
          <span className='text-white font-bold text-base md:text-lg drop-shadow-lg text-center'>
            {label}
          </span>
          {!isDisabled && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: isHovered ? 1 : 0, x: isHovered ? 0 : -10 }}
              className='absolute bottom-4 right-4'
            >
              <ChevronRight className='w-5 h-5 text-white/80' />
            </motion.div>
          )}
        </div>

        {/* Corner accent */}
        <div className='absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-bl-full' />
        <div className='absolute bottom-0 left-0 w-16 h-16 bg-white/5 rounded-tr-full' />
      </motion.button>
    </motion.div>
  );
}

export default function NewHome() {
  const { t, locale, setLocale } = useIntl();
  const router = useRouter();
  const { data: session } = useSession();
  const { points, hasActiveSubscription, subscriptionType, loading: pointsLoading } = useUserData();
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const [volume, setVolume] = useState(1);

  // Use motion values for smooth, performant mouse tracking
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 50, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 50, damping: 20 });

  // Throttled mouse move handler for better performance
  useEffect(() => {
    let rafId: number | null = null;
    let lastUpdate = 0;
    const throttleMs = 16; // ~60fps

    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now();
      if (now - lastUpdate < throttleMs) {
        if (rafId === null) {
          rafId = requestAnimationFrame(() => {
            mouseX.set(e.clientX);
            mouseY.set(e.clientY);
            lastUpdate = Date.now();
            rafId = null;
          });
        }
      } else {
        mouseX.set(e.clientX);
        mouseY.set(e.clientY);
        lastUpdate = now;
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [mouseX, mouseY]);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.menu-dropdown') && !target.closest('.menu-button')) {
        setShowMenu(false);
        setShowLanguageMenu(false);
      }
    };
    if (showMenu || showLanguageMenu) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
    return undefined;
  }, [showMenu, showLanguageMenu]);

  const mainMenuButtons = [
    {
      id: 'library',
      label: t('tabs.library.label', 'songs'),
      icon: Music,
      href: '/experimental',
      gradient: 'from-indigo-600 via-purple-600 to-pink-600',
      disabled: false,
    },
    {
      id: 'community',
      label: t('tabs.community.label', 'songs'),
      icon: Users,
      href: '/community',
      gradient: 'from-emerald-600 via-teal-600 to-cyan-600',
      disabled: false,
    },
    {
      id: 'store',
      label: t('store.title', 'Store'),
      icon: ShoppingBag,
      href: '/store',
      gradient: 'from-yellow-600 via-orange-600 to-yellow-600',
      disabled: false,
    },
    {
      id: 'uploads',
      label: t('tabs.uploads.label', 'songs'),
      icon: UploadCloud,
      href: '/upload-experimental',
      gradient: 'from-blue-600 via-indigo-600 to-purple-600',
      disabled: false,
    },
    {
      id: 'collection',
      label: t('tabs.collection.label', 'songs'),
      icon: FileMusic,
      href: '/collection-experimental',
      gradient: 'from-indigo-600 via-purple-600 to-pink-600',
      disabled: false,
    },
  ];

  const topNavIcons = [
    { icon: Settings, href: '/profile', label: t('nav.settings', 'main') },
    { icon: Play, href: '/experimental', label: t('nav.play', 'main'), active: true },
    { icon: Users, href: '/community', label: t('nav.community', 'main') },
    { icon: Music, href: '/studio', label: t('nav.studio', 'main') },
  ];

  const languages = [
    { code: 'pt', name: 'Português', flag: '🇧🇷' },
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'es', name: 'Español', flag: '🇪🇸' },
    { code: 'ja', name: '日本語', flag: '🇯🇵' },
    { code: 'zh', name: '中文', flag: '🇨🇳' },
  ];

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
    // Volume control can be implemented here
    const newVolume = volume > 0 ? 0 : 1;
    setVolume(newVolume);
  };

  // Transform mouse position to percentage for gradient
  const gradientX = useTransform(springX, (x) => {
    if (typeof window === 'undefined') return 50;
    return (x / window.innerWidth) * 100;
  });
  const gradientY = useTransform(springY, (y) => {
    if (typeof window === 'undefined') return 50;
    return (y / window.innerHeight) * 100;
  });

  // Use motion template for optimized background updates
  const background = useMotionTemplate`radial-gradient(circle at ${gradientX}% ${gradientY}%, rgba(139, 92, 246, 0.2), rgba(236, 72, 153, 0.12), rgba(59, 130, 246, 0.08), transparent)`;

  return (
    <div className='relative min-h-screen w-full overflow-hidden'>
      {/* Dynamic gradient background - Optimized with motion values */}
      <motion.div
        className='absolute inset-0'
        style={{ background }}
      />
      <div className='absolute inset-0 bg-gradient-to-br from-slate-950 via-purple-950/50 to-slate-950' />

      {/* Animated elements */}
      <AnimatedParticles />
      <FloatingShapes />

      {/* Top Navigation Bar */}
      <motion.div
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className='relative z-20 w-full bg-slate-900/70 backdrop-blur-2xl border-b border-slate-700/40 shadow-2xl'
      >
        <div className='flex items-center justify-between px-4 md:px-8 py-4 overflow-hidden'>
          {/* Left Icons */}
          <div className='flex items-center gap-2 md:gap-3 flex-shrink-0'>
            {topNavIcons.map((item, index) => (
              <motion.button
                key={index}
                onClick={() => handleNavigation(item.href)}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.15, y: -2 }}
                whileTap={{ scale: 0.9 }}
                className={`p-2.5 md:p-3 rounded-xl transition-all flex-shrink-0 ${item.active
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
          <div className='flex items-center gap-2 md:gap-3 flex-shrink-0 min-w-0'>
            {/* Volume Control */}
            <motion.button
              onClick={handleVolumeClick}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
              className={`p-2.5 md:p-3 rounded-xl transition-all ${volume > 0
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
                onClick={(e) => {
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
                  onClick={(e) => e.stopPropagation()}
                  className='menu-dropdown absolute top-full right-0 mt-2 bg-slate-800/95 backdrop-blur-xl rounded-xl border border-slate-700/50 shadow-2xl overflow-hidden z-50 min-w-[180px]'
                >
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => handleLanguageChange(lang.code)}
                      className={`w-full px-4 py-3 text-left flex items-center gap-3 hover:bg-slate-700/50 transition-colors ${locale === lang.code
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
                className={`p-2.5 md:p-3 rounded-xl ${subscriptionType?.includes('plus')
                  ? 'bg-gradient-to-br from-purple-500/40 to-pink-500/40 text-purple-300'
                  : 'bg-gradient-to-br from-yellow-500/40 to-orange-500/40 text-yellow-300'
                  }`}
                title={subscriptionType?.includes('plus') ? t('premium.premiumPlus', 'main') : t('premium.premium', 'main')}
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
              <motion.button
                onClick={() => router.push('/profile')}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.9 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className='flex items-center gap-2 md:gap-3 pl-3 md:pl-4 border-l border-slate-700 cursor-pointer transition-all hover:opacity-80 flex-shrink-0'
              >
                <span className='text-white text-sm md:text-base font-medium hidden sm:block whitespace-nowrap overflow-hidden text-ellipsis max-w-[120px] md:max-w-[200px]'>
                  {session.user.name || t('user', 'main')}
                </span>
                {session.user.image ? (
                  <div className='flex-shrink-0 w-10 h-10 flex items-center justify-center'>
                    <Image
                      src={session.user.image}
                      alt={session.user.name || t('user', 'main')}
                      width={40}
                      height={40}
                      className='rounded-full border-2 border-purple-500/50 shadow-lg shadow-purple-500/30 object-cover w-10 h-10'
                    />
                  </div>
                ) : (
                  <div className='w-10 h-10 md:w-11 md:h-11 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-base md:text-lg shadow-lg shadow-purple-500/30 flex-shrink-0'>
                    {(session.user.name || 'U')[0].toUpperCase()}
                  </div>
                )}
              </motion.button>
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
            <div className='relative'>
              <motion.button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMenu(!showMenu);
                }}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1 }}
                whileHover={{ scale: 1.15, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                className={`menu-button p-2.5 md:p-3 rounded-xl transition-all ${showMenu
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
                  onClick={(e) => e.stopPropagation()}
                  className='menu-dropdown absolute top-full right-0 mt-2 bg-slate-800/95 backdrop-blur-xl rounded-xl border border-slate-700/50 shadow-2xl overflow-hidden z-50 min-w-[200px]'
                >
                  {mainMenuButtons.map((button) => (
                    <button
                      key={button.id}
                      onClick={() => {
                        handleNavigation(button.href);
                        setShowMenu(false);
                      }}
                      disabled={button.disabled}
                      className={`w-full px-4 py-3 text-left flex items-center gap-3 hover:bg-slate-700/50 transition-colors ${button.disabled
                        ? 'opacity-50 cursor-not-allowed text-slate-500'
                        : 'text-slate-300'
                        }`}
                    >
                      <button.icon className='w-5 h-5' />
                      <span className='font-medium'>{button.label}</span>
                      {!button.disabled && (
                        <ChevronRight className='w-4 h-4 ml-auto text-slate-500' />
                      )}
                    </button>
                  ))}
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className='relative z-10 flex flex-col items-center justify-center min-h-[calc(100vh-80px)] px-4 md:px-6 py-8 md:py-16'>
        {/* Main Logo with enhanced animation */}
        <motion.div
          initial={{ scale: 0, rotate: -180, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ duration: 1, type: 'spring', stiffness: 200, damping: 15 }}
          className='mb-10 md:mb-16'
        >
          <motion.button
            onClick={() => router.push('/experimental')}
            whileHover={{ scale: 1.1, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
            className='relative group'
          >
            {/* Outer glow rings */}
            <motion.div
              className='absolute inset-0 bg-gradient-to-r from-pink-500 via-purple-500 to-pink-500 rounded-full blur-3xl opacity-60'
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.6, 0.8, 0.6],
              }}
              transition={{ duration: 3, repeat: Infinity }}
            />
            <motion.div
              className='absolute inset-0 bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500 rounded-full blur-2xl opacity-40'
              animate={{
                scale: [1, 1.15, 1],
                opacity: [0.4, 0.6, 0.4],
              }}
              transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
            />

            {/* Main logo */}
            <div className='relative w-36 h-36 md:w-44 md:h-44 rounded-full bg-gradient-to-br from-pink-500 via-purple-500 to-pink-600 shadow-2xl shadow-pink-500/50 border-4 border-white/20 flex items-center justify-center overflow-hidden'>
              {/* Rotating sparkles */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                className='absolute'
              >
                <Sparkles className='w-20 h-20 md:w-24 md:h-24 text-white/30' />
              </motion.div>
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
                className='absolute'
              >
                <Sparkles className='w-16 h-16 md:w-20 md:h-20 text-white/20' />
              </motion.div>

              {/* Logo text */}
              <span className='relative z-10 text-white font-black text-3xl md:text-4xl drop-shadow-2xl'>
                RHYFFY
              </span>

              {/* Shine overlay */}
              <motion.div
                className='absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent'
                animate={{
                  x: ['-100%', '200%'],
                }}
                transition={{ duration: 3, repeat: Infinity, repeatDelay: 1 }}
              />
            </div>
          </motion.button>
        </motion.div>

        {/* Menu Grid */}
        <div className='w-full max-w-7xl'>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 md:gap-6'
          >
            {mainMenuButtons.map((button, index) => (
              <MenuCard
                key={button.id}
                icon={button.icon}
                label={button.label}
                href={button.href}
                gradient={button.gradient}
                delay={0.3 + index * 0.1}
                onHover={(hovered) => setHoveredCard(hovered ? button.id : null)}
                isHovered={hoveredCard === button.id}
                isDisabled={button.disabled}
              />
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
