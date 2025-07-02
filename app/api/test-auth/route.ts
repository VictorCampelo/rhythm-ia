import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]/route'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    console.log('--- [Test Auth API] ---')
    console.log('Session:', session)

    return NextResponse.json({
      success: true,
      session: session,
      message: session ? 'Usuário autenticado' : 'Usuário não autenticado'
    })
  } catch (error) {
    console.error('Erro no teste de auth:', error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 })
  }
}
