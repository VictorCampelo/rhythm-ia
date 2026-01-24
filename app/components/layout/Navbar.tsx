'use client';
import { LoginButton } from '@/components/auth/LoginButton';
import { LanguageSelector } from '@/components/common/LanguageSelector';
import { UserPointsDisplay } from '@/components/layout/UserPointsDisplay';
import { useIntl } from '@/providers/IntlProvider';
import {
  BarChart3,
  Crown,
  Menu,
  Music,
  Play,
  ShoppingBag,
  Star,
  Trophy,
  User,
  Users,
  X,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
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
    href: '/leaderboards',
    icon: BarChart3,
    labelKey: 'leaderboards',
    gradient: 'from-yellow-400 to-red-500',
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
  const { t } = useIntl();

  return (
    <>
      <nav className='fixed top-0 w-full bg-black/80 backdrop-blur-lg z-50 border-b border-white/10'>
        <div className='container mx-auto px-4'>
          <div className='flex justify-between items-center h-14'>
            <Link
              href='/'
              className='group flex items-center gap-2 font-bold text-white'
            >
              <Image
                src='/Rhyffy.png'
                alt='Rhyffy'
                width={28}
                height={28}
                className='group-hover:rotate-12 transition-transform'
                priority
                suppressHydrationWarning
              />
              <span className='bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent'>
                Rhyffy
              </span>
            </Link>

            <div className='hidden md:flex items-center gap-1'>
              {navLinks.map(({ href, icon: Icon, labelKey, gradient }) => (
                <Link
                  key={href}
                  href={href}
                  className='group flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-300 hover:text-white rounded-md hover:bg-white/5 transition-all'
                >
                  <Icon className='w-4 h-4' suppressHydrationWarning />
                  <span>{t(`layout.navbar.${labelKey}`)}</span>
                  <span
                    className={`absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r ${gradient} scale-x-0 group-hover:scale-x-100 transition-transform origin-left`}
                  />
                </Link>
              ))}
            </div>

            <div className='hidden md:flex items-center gap-2'>
              <UserPointsDisplay />
              <PremiumIndicator />
              <LanguageSelector />
              <LoginButton />
            </div>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className='md:hidden p-2 text-white hover:bg-white/10 rounded-md transition-colors'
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
            className='fixed inset-0 bg-black/60'
            onClick={() => setIsOpen(false)}
          />
          <div className='fixed top-0 right-0 h-full w-72 bg-gray-900/95 backdrop-blur-lg border-l border-white/10'>
            <div className='p-4'>
              <div className='flex justify-between items-center mb-4'>
                <span className='font-semibold text-white'>
                  {t('layout.navbar.menu')}
                </span>
                <button
                  onClick={() => setIsOpen(false)}
                  className='p-1.5 hover:bg-white/10 rounded-md'
                >
                  <X className='w-5 h-5 text-white' />
                </button>
              </div>

              <div className='space-y-1'>
                {navLinks.map(({ href, icon: Icon, labelKey, gradient }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setIsOpen(false)}
                    className='flex items-center gap-3 px-3 py-2.5 text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-all'
                  >
                    <div
                      className={`w-8 h-8 bg-gradient-to-br ${gradient}/20 rounded-lg flex items-center justify-center`}
                    >
                      <Icon className='w-4 h-4' />
                    </div>
                    <span className='font-medium'>
                      {t(`layout.navbar.${labelKey}`)}
                    </span>
                  </Link>
                ))}
              </div>

              <div className='mt-4 pt-4 border-t border-white/10 space-y-3'>
                <div className='flex items-center justify-between'>
                  <UserPointsDisplay />
                  <PremiumIndicator />
                </div>
                <div className='flex items-center justify-between gap-2'>
                  <LanguageSelector />
                  <LoginButton />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
