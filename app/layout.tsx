import type { Metadata, Viewport } from 'next';
import { Inter as FontSans } from 'next/font/google';
import '@/globals.css';
import { ThemeProvider } from '@/components/theme-provider';
import { AuthProvider } from '@/components/auth/AuthProvider';
import { UserDataProvider } from '@/contexts/UserDataContext';
import { Toaster } from '@/components/ui/toaster';
import { ImagePreloader } from '@/components/ImagePreloader';
import { cn } from '@/lib/utils/tw-merge';
import { IntlProvider } from './providers/IntlProvider';

const fontSans = FontSans({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'Rhyffy',
  description: 'Rhyffy - A new rhythm game experience.',
  generator: 'Next.js',
  keywords: ['rhythm game', 'music', 'beat', 'audio', 'game'],
  authors: [{ name: 'Beat Master Team' }],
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
        <meta name='apple-mobile-web-app-capable' content='yes' />
        <meta
          name='apple-mobile-web-app-status-bar-style'
          content='black-translucent'
        />
        <meta name='mobile-web-app-capable' content='yes' />
        <meta name='google-adsense-account' content='ca-pub-2896676192948976' />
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
                {children}
                <Toaster />
              </UserDataProvider>
            </AuthProvider>
          </IntlProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
