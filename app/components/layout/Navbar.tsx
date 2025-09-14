'use client';
import Link from 'next/link';
import { useState } from 'react';
import Image from 'next/image';
import {
  Menu,
  X,
  Play,
  BarChart3,
  Zap,
  Users,
  User,
  Music,
  ShoppingBag,
} from 'lucide-react';
import { LoginButton } from '@/components/auth/LoginButton';
import { UserPointsDisplay } from '@/components/user-points/UserPointsDisplay';
import { SubscriptionStatus } from '@/components/premium/SubscriptionStatus';
import { LanguageSelector } from '@/components/LanguageSelector';
import { useIntl } from '@/providers/IntlProvider';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useIntl();

  const toggleMenu = () => setIsOpen(!isOpen);

  return (
    <>
      <nav
        id='main-navbar'
        className='shrink-0 w-full bg-black/90 backdrop-blur-xl z-50 border-b border-gray-700/50 shadow-2xl'
      >
        <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='flex justify-between items-center py-3'>
            <Link
              href='/'
              className='group flex items-center gap-3 text-xl font-black text-white hover:scale-105 transition-transform duration-300'
            >
              <div className='relative w-8 h-8 group-hover:rotate-12 transition-transform duration-300'>
                <Image
                  src='/Rhyffy.png'
                  alt='Rhyffy Logo'
                  width={32}
                  height={32}
                  className='w-full h-full object-contain'
                  priority
                  suppressHydrationWarning
                />
              </div>
              <span className='bg-gradient-to-r from-blue-400 via-pink-500 to-purple-500 bg-clip-text text-transparent group-hover:from-pink-400 group-hover:via-purple-500 group-hover:to-orange-500 transition-all duration-300'>
                Rhyffy
              </span>
            </Link>

            <div className='hidden md:flex space-x-6 items-center'>
              <Link
                href='/game'
                className='group flex items-center gap-2 text-gray-300 hover:text-white transition-all duration-300 relative px-3 py-2 rounded-lg hover:bg-white/5'
              >
                <Play
                  className='w-4 h-4 group-hover:scale-110 transition-transform duration-300'
                  suppressHydrationWarning
                />
                <span className='font-semibold'>{t('layout.navbar.play')}</span>
                <span className='absolute left-0 -bottom-1 w-full h-0.5 bg-gradient-to-r from-purple-400 to-pink-500 scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 ease-out'></span>
              </Link>
              <Link
                href='/leaderboards'
                className='group flex items-center gap-2 text-gray-300 hover:text-white transition-all duration-300 relative px-3 py-2 rounded-lg hover:bg-white/5'
              >
                <BarChart3
                  className='w-4 h-4 group-hover:scale-110 transition-transform duration-300'
                  suppressHydrationWarning
                />
                <span className='font-semibold'>
                  {t('layout.navbar.leaderboards')}
                </span>
                <span className='absolute left-0 -bottom-1 w-full h-0.5 bg-gradient-to-r from-yellow-400 to-red-500 scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 ease-out'></span>
              </Link>
              <Link
                href='/studio'
                className='group flex items-center gap-2 text-gray-300 hover:text-white transition-all duration-300 relative px-3 py-2 rounded-lg hover:bg-white/5'
              >
                <Music
                  className='w-4 h-4 group-hover:scale-110 transition-transform duration-300'
                  suppressHydrationWarning
                />
                <span className='font-semibold'>
                  {t('layout.navbar.studio')}
                </span>
                <span className='absolute left-0 -bottom-1 w-full h-0.5 bg-gradient-to-r from-teal-400 to-blue-500 scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 ease-out'></span>
              </Link>
              <Link
                href='/community'
                className='group flex items-center gap-2 text-gray-300 hover:text-white transition-all duration-300 relative px-3 py-2 rounded-lg hover:bg-white/5'
              >
                <Users
                  className='w-4 h-4 group-hover:scale-110 transition-transform duration-300'
                  suppressHydrationWarning
                />
                <span className='font-semibold'>
                  {t('layout.navbar.community')}
                </span>
                <span className='absolute left-0 -bottom-1 w-full h-0.5 bg-gradient-to-r from-green-400 to-blue-500 scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 ease-out'></span>
              </Link>
              <Link
                href='/store'
                className='group flex items-center gap-2 text-gray-300 hover:text-white transition-all duration-300 relative px-3 py-2 rounded-lg hover:bg-white/5'
              >
                <ShoppingBag
                  className='w-4 h-4 group-hover:scale-110 transition-transform duration-300'
                  suppressHydrationWarning
                />
                <span className='font-semibold'>
                  {t('layout.navbar.store')}
                </span>
                <span className='absolute left-0 -bottom-1 w-full h-0.5 bg-gradient-to-r from-yellow-400 to-orange-500 scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 ease-out'></span>
              </Link>
              <Link
                href='/profile'
                className='group flex items-center gap-2 text-gray-300 hover:text-white transition-all duration-300 relative px-3 py-2 rounded-lg hover:bg-white/5'
              >
                <User
                  className='w-4 h-4 group-hover:scale-110 transition-transform duration-300'
                  suppressHydrationWarning
                />
                <span className='font-semibold'>
                  {t('layout.navbar.profile')}
                </span>
                <span className='absolute left-0 -bottom-1 w-full h-0.5 bg-gradient-to-r from-blue-500 to-cyan-500 scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 ease-out'></span>
              </Link>
              <UserPointsDisplay />
              <SubscriptionStatus />
              <LanguageSelector />
              <LoginButton />
            </div>

            <button
              onClick={toggleMenu}
              className='md:hidden p-2 text-white hover:text-purple-300 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 rounded-lg'
              aria-label={t('layout.navbar.toggleMenu')}
            >
              {isOpen ? (
                <X className='w-5 h-5' suppressHydrationWarning />
              ) : (
                <Menu className='w-5 h-5' suppressHydrationWarning />
              )}
            </button>
          </div>

          <div className='absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-purple-500/50 to-transparent'></div>
        </div>
      </nav>

      {isOpen && (
        <div className='fixed inset-0 z-40 md:hidden'>
          <div
            className='fixed inset-0 bg-black/50 backdrop-blur-sm'
            onClick={() => setIsOpen(false)}
          ></div>
          <div className='fixed top-0 right-0 h-full w-full sm:w-80 bg-black/95 backdrop-blur-xl border-l border-gray-700/50 shadow-2xl transform transition-transform duration-300 ease-in-out'>
            <div className='p-4 sm:p-6 space-y-3 sm:space-y-4'>
              <div className='flex justify-between items-center mb-4 sm:mb-6'>
                <span className='text-lg font-bold text-white'>
                  {t('layout.navbar.menu')}
                </span>
                <button
                  onClick={() => setIsOpen(false)}
                  className='p-2 text-white hover:text-purple-300 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 rounded-lg'
                >
                  <X className='w-5 h-5' suppressHydrationWarning />
                </button>
              </div>

              <Link
                href='/game'
                onClick={() => setIsOpen(false)}
                className='group flex items-center gap-3 text-gray-300 hover:text-white transition-all duration-300 px-3 py-3 rounded-lg hover:bg-gradient-to-r hover:from-purple-600/20 hover:to-pink-600/20'
              >
                <div className='w-8 h-8 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300'>
                  <Play className='w-4 h-4' suppressHydrationWarning />
                </div>
                <span className='font-semibold'>{t('layout.navbar.play')}</span>
              </Link>

              <Link
                href='/leaderboards'
                onClick={() => setIsOpen(false)}
                className='group flex items-center gap-3 text-gray-300 hover:text-white transition-all duration-300 px-3 py-3 rounded-lg hover:bg-gradient-to-r hover:from-yellow-600/20 hover:to-red-600/20'
              >
                <div className='w-8 h-8 bg-gradient-to-br from-yellow-500/20 to-red-500/20 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300'>
                  <BarChart3 className='w-4 h-4' suppressHydrationWarning />
                </div>
                <span className='font-semibold'>
                  {t('layout.navbar.leaderboards')}
                </span>
              </Link>

              <Link
                href='/studio'
                onClick={() => setIsOpen(false)}
                className='group flex items-center gap-3 text-gray-300 hover:text-white transition-all duration-300 px-3 py-3 rounded-lg hover:bg-gradient-to-r hover:from-teal-600/20 hover:to-blue-600/20'
              >
                <div className='w-8 h-8 bg-gradient-to-br from-teal-500/20 to-blue-500/20 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300'>
                  <Music className='w-4 h-4' suppressHydrationWarning />
                </div>
                <span className='font-semibold'>
                  {t('layout.navbar.studio')}
                </span>
              </Link>

              <Link
                href='/community'
                onClick={() => setIsOpen(false)}
                className='group flex items-center gap-3 text-gray-300 hover:text-white transition-all duration-300 px-3 py-3 rounded-lg hover:bg-gradient-to-r hover:from-green-600/20 hover:to-blue-600/20'
              >
                <div className='w-8 h-8 bg-gradient-to-br from-green-500/20 to-blue-500/20 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300'>
                  <Users className='w-4 h-4' suppressHydrationWarning />
                </div>
                <span className='font-semibold'>
                  {t('layout.navbar.community')}
                </span>
              </Link>

              <Link
                href='/store'
                onClick={() => setIsOpen(false)}
                className='group flex items-center gap-3 text-gray-300 hover:text-white transition-all duration-300 px-3 py-3 rounded-lg hover:bg-gradient-to-r hover:from-yellow-600/20 hover:to-orange-600/20'
              >
                <div className='w-8 h-8 bg-gradient-to-br from-yellow-500/20 to-orange-500/20 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300'>
                  <ShoppingBag className='w-4 h-4' suppressHydrationWarning />
                </div>
                <span className='font-semibold'>
                  {t('layout.navbar.store')}
                </span>
              </Link>

              <Link
                href='/profile'
                onClick={() => setIsOpen(false)}
                className='group flex items-center gap-3 text-gray-300 hover:text-white transition-all duration-300 px-3 py-3 rounded-lg hover:bg-gradient-to-r hover:from-blue-600/20 hover:to-cyan-600/20'
              >
                <div className='w-8 h-8 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300'>
                  <User className='w-4 h-4' suppressHydrationWarning />
                </div>
                <span className='font-semibold'>
                  {t('layout.navbar.profile')}
                </span>
              </Link>

              <div className='px-3 py-3 border-t border-gray-700/50 mt-4 sm:mt-6 pt-4 sm:pt-6'>
                <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4'>
                  <span className='text-sm text-gray-400'>Seus Pontos</span>
                  <UserPointsDisplay />
                </div>
                <div className='mb-3'>
                  <SubscriptionStatus />
                </div>
                <div className='mb-3'>
                  <LanguageSelector />
                </div>
                <LoginButton />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
