import { authOptions } from '@/lib/auth';
import { getAdminUsersCollection } from '@/lib/database/collections';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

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

    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email') || session.user.email;

    const adminUsersCollection = await getAdminUsersCollection();
    const user = await adminUsersCollection.findOne({
      email,
      role: 'admin',
    });

    return NextResponse.json(
      createSuccessResponse({
        email,
        isAdmin: !!user,
      })
    );
  } catch (error) {
    handleServiceError(error, 'GET /api/admin/check-permission');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to check permissions'),
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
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

    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        createErrorResponse('MISSING_FIELDS', 'Email is required'),
        { status: 400 }
      );
    }

    const adminUsersCollection = await getAdminUsersCollection();
    const user = await adminUsersCollection.findOne({
      email,
      role: 'admin',
    });

    return NextResponse.json(
      createSuccessResponse({
        email,
        isAdmin: !!user,
      })
    );
  } catch (error) {
    handleServiceError(error, 'POST /api/admin/check-permission');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to check permissions'),
      { status: 500 }
    );
  }
}
