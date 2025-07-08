import { NextRequest, NextResponse } from 'next/server'
import { GameResultService } from '@/lib/services/game-result-service'

export async function GET(
  request: NextRequest,
  { params }: { params: { userId: string } },
) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '10')
    const page = parseInt(searchParams.get('page') || '1')

    const userId = decodeURIComponent(params.userId)
    const paginatedResults = await GameResultService.getUserGameHistory(
      userId,
      limit,
      page,
    )

    return NextResponse.json(paginatedResults)
  } catch (error) {
    console.error('Error fetching user game history:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}
