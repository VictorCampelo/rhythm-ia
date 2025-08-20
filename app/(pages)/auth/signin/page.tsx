'use client';

import { signIn, getSession } from 'next-auth/react';
import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Github, Chrome } from 'lucide-react';
import { useIntl } from '@/providers/IntlProvider';

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const { t } = useIntl();
  const callbackUrl = searchParams.get('callbackUrl') || '/';

  useEffect(() => {
    getSession().then(session => {
      if (session) {
        router.push(callbackUrl);
      }
    });
  }, [router, callbackUrl]);

  const handleSignIn = async (provider: string) => {
    setLoading(true);

    try {
      const result = await signIn(provider, {
        callbackUrl,
        redirect: false,
      });

      if (result?.ok) {
        router.push(callbackUrl);
      } else {
        console.error('Login error:', result?.error);
      }
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-950 via-slate-950 to-gray-900'>
      <div className='fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-transparent to-transparent pointer-events-none' />
      <div className='fixed inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-pink-900/20 via-transparent to-transparent pointer-events-none' />

      <Card className='w-full max-w-md relative z-10 bg-black/50 backdrop-blur-xl border-gray-700/50'>
        <CardHeader className='text-center'>
          <CardTitle className='text-2xl font-bold bg-gradient-to-r from-blue-400 via-pink-500 to-purple-500 bg-clip-text text-transparent'>
            {t('signin.title', 'auth')}
          </CardTitle>
          <p className='text-gray-400'>{t('signin.subtitle', 'auth')}</p>
        </CardHeader>
        <CardContent className='space-y-4'>
          <Button
            onClick={() => handleSignIn('google')}
            disabled={loading}
            className='w-full bg-white text-black hover:bg-gray-100 transition-colors'
          >
            <Chrome className='w-4 h-4 mr-2' />
            {t('signin.googleButton', 'auth')}
          </Button>

          <Button
            onClick={() => handleSignIn('github')}
            disabled={loading}
            className='w-full bg-gray-800 text-white hover:bg-gray-700 transition-colors'
          >
            <Github className='w-4 h-4 mr-2' />
            {t('signin.githubButton', 'auth')}
          </Button>

          <div className='text-center'>
            <Button
              variant='ghost'
              onClick={() => router.push('/')}
              className='text-gray-400 hover:text-white'
            >
              {t('signin.continueWithoutAccount', 'auth')}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function SignInPage() {
  const { t } = useIntl();
  
  return (
    <Suspense fallback={<div>{t('signin.loading', 'auth')}</div>}>
      <SignInContent />
    </Suspense>
  );
}
