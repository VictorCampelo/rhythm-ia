'use client'

import { signIn, getSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Github, Chrome } from 'lucide-react'

export default function SignInPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(false)
  const callbackUrl = searchParams.get('callbackUrl') || '/'

  useEffect(() => {
    console.log('--- [SignInPage] Verificando sessão ---')
    getSession().then((session) => {
      console.log('Sessão encontrada:', session)
      if (session) {
        console.log('Redirecionando para:', callbackUrl)
        router.push(callbackUrl)
      }
    })
  }, [router, callbackUrl])

  const handleSignIn = async (provider: string) => {
    console.log('--- [SignInPage] Iniciando login com:', provider)
    setLoading(true)

    try {
      const result = await signIn(provider, {
        callbackUrl,
        redirect: false
      })

      console.log('Resultado do signIn:', result)

      if (result?.ok) {
        console.log('Login bem-sucedido, redirecionando...')
        router.push(callbackUrl)
      } else {
        console.error('Erro no login:', result?.error)
      }
    } catch (error) {
      console.error('Erro durante o login:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-950 via-slate-950 to-gray-900">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-transparent to-transparent pointer-events-none" />
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-pink-900/20 via-transparent to-transparent pointer-events-none" />

      <Card className="w-full max-w-md relative z-10 bg-black/50 backdrop-blur-xl border-gray-700/50">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold bg-gradient-to-r from-blue-400 via-pink-500 to-purple-500 bg-clip-text text-transparent">
            Welcome to Mira
          </CardTitle>
          <p className="text-gray-400">Sign in to save your game progress</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            onClick={() => handleSignIn('google')}
            disabled={loading}
            className="w-full bg-white text-black hover:bg-gray-100 transition-colors"
          >
            <Chrome className="w-4 h-4 mr-2" />
            Continue with Google
          </Button>

          <Button
            onClick={() => handleSignIn('github')}
            disabled={loading}
            className="w-full bg-gray-800 text-white hover:bg-gray-700 transition-colors"
          >
            <Github className="w-4 h-4 mr-2" />
            Continue with GitHub
          </Button>

          <div className="text-center">
            <Button
              variant="ghost"
              onClick={() => router.push('/')}
              className="text-gray-400 hover:text-white"
            >
              Continue without account
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
