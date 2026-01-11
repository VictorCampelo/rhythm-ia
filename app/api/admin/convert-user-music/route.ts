import { authOptions } from '@/lib/auth';
import { MusicConversionService } from '@/lib/services/music-conversion-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { checkAdminPermission } from '@/lib/utils/admin-permission';
import { handleServiceError } from '@/lib/utils/error-handler';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    // Verificar se o usuário está autenticado e é administrador
    if (!session?.user?.email) {
      return NextResponse.json(
        createErrorResponse(
          'UNAUTHORIZED',
          'Please sign in to access this feature'
        ),
        { status: 401 }
      );
    }

    // Verificar permissões de administrador
    const isAdmin = await checkAdminPermission(session.user.email);

    if (!isAdmin) {
      return NextResponse.json(
        createErrorResponse(
          'FORBIDDEN',
          'Insufficient privileges to convert music'
        ),
        { status: 403 }
      );
    }

    const { songId, addToSeasonId, moderationNotes, conversionReason } =
      await request.json();

    if (!songId) {
      return NextResponse.json(
        createErrorResponse('MISSING_FIELDS', 'songId is required'),
        { status: 400 }
      );
    }

    // Converter a música usando o serviço
    const result = await MusicConversionService.convertUserMusicToSystemMusic(
      session.user.email,
      songId,
      addToSeasonId,
      moderationNotes,
      conversionReason || 'admin_approval'
    );

    if (result.success) {
      return NextResponse.json(
        createSuccessResponse({
          ...result,
          message:
            result.message || 'Music successfully converted to system music',
        })
      );
    } else {
      return NextResponse.json(
        createErrorResponse(
          'CONVERSION_FAILED',
          result.message || 'Failed to convert music'
        ),
        { status: 400 }
      );
    }
  } catch (error) {
    handleServiceError(error, 'POST /api/admin/convert-user-music');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to convert user music'),
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        createErrorResponse(
          'UNAUTHORIZED',
          'Please sign in to access this feature'
        ),
        { status: 401 }
      );
    }

    // Verificar permissões de administrador
    const isAdmin = await checkAdminPermission(session.user.email);

    if (!isAdmin) {
      return NextResponse.json(
        createErrorResponse(
          'FORBIDDEN',
          'Insufficient privileges to view eligible music'
        ),
        { status: 403 }
      );
    }

    // Obter músicas elegíveis para conversão
    const eligibleMusics = await MusicConversionService.getEligibleUserMusics(
      {}
    );

    return NextResponse.json(
      createSuccessResponse({
        musics: eligibleMusics,
        total: eligibleMusics.length,
      })
    );
  } catch (error) {
    handleServiceError(error, 'GET /api/admin/convert-user-music');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to fetch eligible music'),
      { status: 500 }
    );
  }
}
