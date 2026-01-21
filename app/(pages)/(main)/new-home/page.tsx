'use client';

import { useIntl } from '@/providers/IntlProvider';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import {
  Play,
  Settings,
  Music,
  Users,
  Globe,
  MessageCircle,
  Volume2,
  Menu,
  Crown,
  Star,
  Sparkles,
  Zap,
  Target,
  Calendar,
  UploadCloud,
  FileMusic,
  ChevronRight,
} from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useUserData } from '@/contexts/UserDataContext';

// Animated particles background
function AnimatedParticles() {
  const particles = Array.from({ length: 40 });
  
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
                ? 'radial-gradient(circle, rgba(236, 72, 153, 0.4), transparent)' 
                : i % 3 === 1
                ? 'radial-gradient(circle, rgba(139, 92, 246, 0.4), transparent)'
                : 'radial-gradient(circle, rgba(59, 130, 246, 0.4), transparent)',
              boxShadow: `0 0 ${size * 3}px currentColor`,
            }}
            animate={{
              y: [0, -150, 0],
              x: [0, Math.random() * 60 - 30, 0],
              opacity: [0, 0.8, 0],
              scale: [0.3, 1.2, 0.3],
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

// Floating geometric shapes
function FloatingShapes() {
  const shapes = Array.from({ length: 12 });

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
              background: `linear-gradient(135deg, ${
                i % 4 === 0 ? 'rgba(236, 72, 153, 0.08)' :
                i % 4 === 1 ? 'rgba(139, 92, 246, 0.08)' :
                i % 4 === 2 ? 'rgba(59, 130, 246, 0.08)' :
                'rgba(251, 146, 60, 0.08)'
              }, transparent)`,
              border: `1px solid ${
                i % 4 === 0 ? 'rgba(236, 72, 153, 0.2)' :
                i % 4 === 1 ? 'rgba(139, 92, 246, 0.2)' :
                i % 4 === 2 ? 'rgba(59, 130, 246, 0.2)' :
                'rgba(251, 146, 60, 0.2)'
              }`,
            }}
            animate={{
              rotate: rotation + 360,
              scale: [1, 1.3, 1],
              opacity: [0.15, 0.3, 0.15],
              x: [0, Math.sin(i) * 80, 0],
              y: [0, Math.cos(i) * 80, 0],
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
        className={`relative w-full h-36 md:h-44 rounded-3xl bg-gradient-to-br ${gradient} p-6 shadow-2xl overflow-hidden group cursor-pointer border-2 ${
          isDisabled 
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
  const { t } = useIntl();
  const router = useRouter();
  const { data: session } = useSession();
  const { hasActiveSubscription, subscriptionType } = useUserData();
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const mainMenuButtons = [
    {
      id: 'library',
      label: t('tabs.library.label', 'Library'),
      icon: Music,
      href: '/experimental',
      gradient: 'from-indigo-600 via-purple-600 to-pink-600',
      disabled: false,
    },
    {
      id: 'community',
      label: 'Community Gallery',
      icon: Users,
      href: '/community-experimental',
      gradient: 'from-emerald-600 via-teal-600 to-cyan-600',
      disabled: false,
    },
    {
      id: 'challenges',
      label: t('tabs.challenges.label', 'Challenges'),
      icon: Target,
      href: '#',
      gradient: 'from-orange-600 via-red-600 to-rose-600',
      disabled: true,
    },
    {
      id: 'seasons',
      label: t('tabs.seasons.label', 'Seasons'),
      icon: Crown,
      href: '#',
      gradient: 'from-purple-600 via-pink-600 to-rose-600',
      disabled: true,
    },
    {
      id: 'weekly',
      label: t('tabs.weekly.label', 'Weekly'),
      icon: Calendar,
      href: '#',
      gradient: 'from-yellow-600 via-amber-600 to-orange-600',
      disabled: true,
    },
    {
      id: 'uploads',
      label: t('tabs.uploads.label', 'Uploads'),
      icon: UploadCloud,
      href: '#',
      gradient: 'from-blue-600 via-indigo-600 to-purple-600',
      disabled: true,
    },
    {
      id: 'collection',
      label: t('tabs.collection.label', 'Collection'),
      icon: FileMusic,
      href: '#',
      gradient: 'from-slate-600 via-slate-700 to-slate-800',
      disabled: true,
    },
  ];

  const topNavIcons = [
    { icon: Settings, href: '/profile', label: 'Settings' },
    { icon: Play, href: '/experimental', label: 'Play', active: true },
    { icon: Target, href: '/experimental', label: 'Challenges' },
    { icon: Users, href: '/community', label: 'Community' },
    { icon: Music, href: '/studio', label: 'Studio' },
  ];

  const rightNavIcons = [
    { icon: Volume2, href: '#', label: 'Volume' },
    { icon: Globe, href: '#', label: 'Language' },
    { icon: MessageCircle, href: '/community', label: 'Community' },
    { icon: Users, href: '/community', label: 'Users' },
    { icon: Music, href: '/experimental', label: 'Music' },
  ];

  // Calculate gradient position based on mouse
  const gradientX = typeof window !== 'undefined' ? (mousePosition.x / window.innerWidth) * 100 : 50;
  const gradientY = typeof window !== 'undefined' ? (mousePosition.y / window.innerHeight) * 100 : 50;

  return (
    <div className='relative min-h-screen w-full overflow-hidden'>
      {/* Dynamic gradient background */}
      <div
        className='absolute inset-0 transition-all duration-1000'
        style={{
          background: `radial-gradient(circle at ${gradientX}% ${gradientY}%, rgba(139, 92, 246, 0.25), rgba(236, 72, 153, 0.15), rgba(59, 130, 246, 0.1), transparent)`,
        }}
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
        <div className='flex items-center justify-between px-4 md:px-8 py-4'>
          {/* Left Icons */}
          <div className='flex items-center gap-2 md:gap-3'>
            {topNavIcons.map((item, index) => (
              <motion.a
                key={index}
                href={item.href}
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
              </motion.a>
            ))}
          </div>

          {/* Right Icons & User Info */}
          <div className='flex items-center gap-2 md:gap-3'>
            {rightNavIcons.map((item, index) => (
              <motion.a
                key={index}
                href={item.href}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: (index + 5) * 0.1 }}
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.9 }}
                className='p-2.5 md:p-3 rounded-xl text-slate-300 hover:bg-slate-800/60 hover:text-white transition-all'
                title={item.label}
              >
                <item.icon className='w-5 h-5 md:w-6 md:h-6' />
              </motion.a>
            ))}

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
                title={subscriptionType?.includes('plus') ? 'Premium+' : 'Premium'}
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
                  {session.user.name || 'User'}
                </span>
                {session.user.image ? (
                  <Image
                    src={session.user.image}
                    alt={session.user.name || 'User'}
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
                Sign In
              </motion.a>
            )}

            {/* Menu Icon */}
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1 }}
              whileHover={{ scale: 1.15, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              className='p-2.5 md:p-3 rounded-xl text-slate-300 hover:bg-slate-800/60 hover:text-white transition-all'
            >
              <Menu className='w-5 h-5 md:w-6 md:h-6' />
            </motion.button>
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

        {/* Quick Start Button */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.6 }}
          className='mt-12 md:mt-16'
        >
          <motion.button
            onClick={() => router.push('/experimental')}
            whileHover={{ scale: 1.05, y: -3 }}
            whileTap={{ scale: 0.95 }}
            className='group relative px-10 md:px-14 py-5 md:py-6 bg-gradient-to-r from-purple-500 via-pink-500 to-purple-600 text-white rounded-2xl text-lg md:text-xl font-bold shadow-2xl shadow-purple-500/50 hover:shadow-purple-500/70 transition-all overflow-hidden border-2 border-white/20'
          >
            {/* Animated background */}
            <motion.div
              className='absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-purple-700'
              animate={{
                opacity: [0.5, 1, 0.5],
              }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            
            {/* Shine effect */}
            <div className='absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000' />
            
            {/* Content */}
            <div className='relative flex items-center gap-3'>
              <Zap className='w-6 h-6 md:w-7 md:h-7' />
              {t('main.buttonText', 'Start Playing')}
              <ChevronRight className='w-5 h-5 md:w-6 md:h-6 group-hover:translate-x-1 transition-transform' />
            </div>
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
