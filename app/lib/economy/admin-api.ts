import { authOptions } from '@/lib/auth';
import { createErrorResponse } from '@/lib/types/api-response';
import { checkAdminPermission } from '@/lib/utils/admin-permission';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

export async function requireAdminAccess() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return {
      errorResponse: NextResponse.json(
        createErrorResponse(
          'UNAUTHORIZED',
          'Please sign in to access this feature'
        ),
        { status: 401 }
      ),
    };
  }

  const isAdmin = await checkAdminPermission(session.user.email);
  if (!isAdmin) {
    return {
      errorResponse: NextResponse.json(
        createErrorResponse('FORBIDDEN', 'Only admins can access this feature'),
        { status: 403 }
      ),
    };
  }

  return {
    session,
  };
}

export async function readOptionalJsonBody(request: NextRequest) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export async function getRequestId(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const queryId = searchParams.get('id');
  if (queryId) {
    return queryId;
  }

  const body = await readOptionalJsonBody(request);
  if (body && typeof body.id === 'string') {
    return body.id;
  }

  return null;
}
