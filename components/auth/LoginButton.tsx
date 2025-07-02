'use client'

import { signIn, signOut, useSession } from 'next-auth/react'
import { Button } from '../ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu'
import { useEffect } from 'react'

export function LoginButton() {
  const { data: session, status, update } = useSession()

  useEffect(() => {
    console.log('--- [LoginButton] Status da sessão ---')
    console.log('Status:', status)
    console.log('Session:', session)
  }, [session, status])

  const handleSignIn = () => {
    console.log('--- [LoginButton] Iniciando login ---')
    signIn()
  }

  const handleSignOut = () => {
    console.log('--- [LoginButton] Fazendo logout ---')
    signOut()
  }

  const handleUpdateSession = () => {
    console.log('--- [LoginButton] Forçando atualização da sessão ---')
    update()
  }

  if (status === 'loading') {
    return <Button disabled>Loading...</Button>
  }

  if (session) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="relative h-8 w-8 rounded-full">
            <Avatar className="h-8 w-8">
              <AvatarImage src={session.user?.image || ''} alt={session.user?.name || ''} />
              <AvatarFallback>{session.user?.name?.charAt(0) || 'U'}</AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" align="end" forceMount>
          <DropdownMenuItem onClick={handleUpdateSession}>
            Refresh Session
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleSignOut}>
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  return (
    <Button onClick={handleSignIn}>
      Sign in
    </Button>
  )
}
