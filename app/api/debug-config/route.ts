import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const config = {
    NEXTAUTH_URL: process.env.NEXTAUTH_URL,
    NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET ? 'Definido' : 'NÃO DEFINIDO',
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID ? 'Definido' : 'NÃO DEFINIDO',
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET ? 'Definido' : 'NÃO DEFINIDO',
    MONGODB_URI: process.env.MONGODB_URI ? 'Definido' : 'NÃO DEFINIDO',
    NODE_ENV: process.env.NODE_ENV,
  }

  console.log('--- [Debug Config] ---')
  console.log('Configurações:', config)

  return NextResponse.json({
    success: true,
    config,
    message: 'Configurações carregadas'
  })
}
