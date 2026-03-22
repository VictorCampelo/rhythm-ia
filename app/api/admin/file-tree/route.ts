import { authOptions } from '@/lib/auth';
import { MusicConversionService } from '@/lib/services/music-conversion-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { checkAdminPermission } from '@/lib/utils/admin-permission';
import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';

export async function GET() {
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

    const isAdmin = await checkAdminPermission(session.user.email);
    if (!isAdmin) {
      return NextResponse.json(
        createErrorResponse('FORBIDDEN', 'Insufficient privileges'),
        { status: 403 }
      );
    }

    const fileTree = await MusicConversionService.getFileTree();

    return NextResponse.json(createSuccessResponse({ fileTree }));
  } catch (error) {
    console.error('Error in /api/admin/file-tree:', error);
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to fetch file tree'),
      { status: 500 }
    );
  }
}
