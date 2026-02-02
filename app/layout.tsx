import { AuthProvider } from '@/components/auth/AuthProvider';
import { ImagePreloader } from '@/components/common/ImagePreloader';
import Navbar from '@/components/layout/Navbar';
import { Toaster } from '@/components/ui/toaster';
import { UserDataProvider } from '@/contexts/UserDataContext';
import '@/globals.css';
import { cn } from '@/lib/utils/tw-merge';
import { ThemeProvider } from '@/providers/themeProvider';
import type { Metadata, Viewport } from 'next';
import { Inter as FontSans } from 'next/font/google';
import { IntlProvider } from './providers/IntlProvider';

const fontSans = FontSans({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  metadataBase: new URL('https://rhyffy.com'),
  title: 'Rhyffy',
  description: 'Rhyffy - A new rhythm game experience.',
  generator: 'Next.js',
  keywords: ['rhythm game', 'music', 'beat', 'audio', 'game'],
  authors: [{ name: 'Beat Master Team' }],
  icons: {
    icon: [
      { url: '/favicon/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    shortcut: '/favicon/favicon.ico',
    apple: '/favicon/apple-touch-icon.png',
    other: [
      {
        rel: 'android-chrome-192x192',
        url: '/favicon/android-chrome-192x192.png',
      },
      {
        rel: 'android-chrome-512x512',
        url: '/favicon/android-chrome-512x512.png',
      },
    ],
  },
  manifest: '/favicon/site.webmanifest',
  openGraph: {
    title: 'Rhyffy',
    description: 'A new rhythm game experience.',
    url: 'https://rhyffy.com',
    siteName: 'Rhyffy',
    images: [
      {
        url: '/Rhyffy.png',
        width: 1200,
        height: 630,
        alt: 'Rhyffy - Rhythm Game',
      },
    ],
    locale: 'pt_BR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Rhyffy',
    description: 'A new rhythm game experience.',
    images: ['/Rhyffy.png'],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#1a1a2e',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang='pt-BR'
      className={cn('dark', fontSans.variable)}
      suppressHydrationWarning
    >
      <head>
        <link rel='icon' href='/favicon/favicon.ico' />
        <link
          rel='icon'
          type='image/png'
          sizes='16x16'
          href='/favicon/favicon-16x16.png'
        />
        <link
          rel='icon'
          type='image/png'
          sizes='32x32'
          href='/favicon/favicon-32x32.png'
        />
        <link rel='apple-touch-icon' href='/favicon/apple-touch-icon.png' />
        <link rel='manifest' href='/favicon/site.webmanifest' />
        <meta name='apple-mobile-web-app-capable' content='yes' />
        <meta
          name='apple-mobile-web-app-status-bar-style'
          content='black-translucent'
        />
        <meta name='mobile-web-app-capable' content='yes' />
        <script
          async
          src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2896676192948976'
          crossOrigin='anonymous'
        />
      </head>
      <body
        className={cn(
          'bg-gradient-to-br from-gray-950 via-slate-950 to-gray-900 font-sans antialiased'
        )}
      >
        <ThemeProvider
          attribute='class'
          defaultTheme='dark'
          enableSystem
          disableTransitionOnChange
        >
          <IntlProvider>
            <AuthProvider>
              <UserDataProvider>
                <ImagePreloader />
                <div className='fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-transparent to-transparent pointer-events-none' />
                <div className='fixed inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-pink-900/20 via-transparent to-transparent pointer-events-none' />
                <Navbar />
                <main>
                  {children}
                </main>
                <Toaster />
              </UserDataProvider>
            </AuthProvider>
          </IntlProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
