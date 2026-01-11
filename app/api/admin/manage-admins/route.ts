import { authOptions } from '@/lib/auth';
import { getAdminUsersCollection } from '@/lib/database/collections';
import { connectToDatabase } from '@/lib/database/connection';
import { AdminUserUpdate } from '@/lib/types/admin-user';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { checkAdminPermission } from '@/lib/utils/admin-permission';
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

    // Verificar se o usuário é admin
    const isAdmin = await checkAdminPermission(session.user.email);
    if (!isAdmin) {
      return NextResponse.json(
        createErrorResponse('FORBIDDEN', 'Only admins can access this feature'),
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const roleFilter = searchParams.get('role');
    const activeFilter = searchParams.get('active');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;

    const query: any = {};
    if (roleFilter) {
      query.role = roleFilter;
    }
    if (activeFilter) {
      query.isActive = activeFilter === 'true';
    }

    const adminUsersCollection = await getAdminUsersCollection();
    const [users, totalCount] = await Promise.all([
      adminUsersCollection
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .toArray(),
      adminUsersCollection.countDocuments(query),
    ]);

    return NextResponse.json(
      createSuccessResponse({
        users,
        pagination: {
          page,
          limit,
          total: totalCount,
          totalPages: Math.ceil(totalCount / limit),
        },
      })
    );
  } catch (error) {
    handleServiceError(error, 'GET /api/admin/manage-admins');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to fetch admin users'),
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

    // Verificar se o usuário é admin
    const isAdmin = await checkAdminPermission(session.user.email);
    if (!isAdmin) {
      return NextResponse.json(
        createErrorResponse('FORBIDDEN', 'Only admins can create admin users'),
        { status: 403 }
      );
    }

    const {
      email,
      name,
      role,
    }: { email: string; name?: string; role: string } = await request.json();

    if (!email || !role) {
      return NextResponse.json(
        createErrorResponse('MISSING_FIELDS', 'Email and role are required'),
        { status: 400 }
      );
    }

    if (!['admin', 'moderator', 'curator'].includes(role)) {
      return NextResponse.json(
        createErrorResponse(
          'INVALID_ROLE',
          'Role must be admin, moderator, or curator'
        ),
        { status: 400 }
      );
    }

    const adminUsersCollection = await getAdminUsersCollection();

    // Verificar se o usuário já existe
    const existingUser = await adminUsersCollection.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        createErrorResponse(
          'USER_EXISTS',
          'User is already registered as admin'
        ),
        { status: 409 }
      );
    }

    // Verificar se o usuário existe na coleção de usuários normais
    const { db } = await connectToDatabase();
    const userExists = await db.collection('users').findOne({ email });
    if (!userExists) {
      return NextResponse.json(
        createErrorResponse(
          'USER_NOT_FOUND',
          'User must be registered in the system before being made admin'
        ),
        { status: 404 }
      );
    }

    const newAdminUser = {
      email,
      name,
      role: role as 'admin' | 'moderator' | 'curator',
      permissions: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true,
      createdBy: session.user.email,
    };

    await adminUsersCollection.insertOne(newAdminUser);

    return NextResponse.json(
      createSuccessResponse({
        message: 'Admin user created successfully',
        user: newAdminUser,
      })
    );
  } catch (error) {
    handleServiceError(error, 'POST /api/admin/manage-admins');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to create admin user'),
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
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

    // Verificar se o usuário é admin
    const isAdmin = await checkAdminPermission(session.user.email);
    if (!isAdmin) {
      return NextResponse.json(
        createErrorResponse('FORBIDDEN', 'Only admins can update admin users'),
        { status: 403 }
      );
    }

    const { email, update }: { email: string; update: AdminUserUpdate } =
      await request.json();

    if (!email) {
      return NextResponse.json(
        createErrorResponse('MISSING_FIELDS', 'Email is required'),
        { status: 400 }
      );
    }

    const adminUsersCollection = await getAdminUsersCollection();

    // Verificar se o usuário admin existe
    const existingUser = await adminUsersCollection.findOne({ email });
    if (!existingUser) {
      return NextResponse.json(
        createErrorResponse('USER_NOT_FOUND', 'Admin user not found'),
        { status: 404 }
      );
    }

    const updateData: any = { ...update, updatedAt: new Date() };
    if (
      updateData.role &&
      !['admin', 'moderator', 'curator'].includes(updateData.role)
    ) {
      return NextResponse.json(
        createErrorResponse(
          'INVALID_ROLE',
          'Role must be admin, moderator, or curator'
        ),
        { status: 400 }
      );
    }

    await adminUsersCollection.updateOne({ email }, { $set: updateData });

    return NextResponse.json(
      createSuccessResponse({
        message: 'Admin user updated successfully',
        email,
        update: updateData,
      })
    );
  } catch (error) {
    handleServiceError(error, 'PUT /api/admin/manage-admins');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to update admin user'),
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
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

    // Verificar se o usuário é admin
    const isAdmin = await checkAdminPermission(session.user.email);
    if (!isAdmin) {
      return NextResponse.json(
        createErrorResponse('FORBIDDEN', 'Only admins can delete admin users'),
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json(
        createErrorResponse('MISSING_FIELDS', 'Email is required'),
        { status: 400 }
      );
    }

    const adminUsersCollection = await getAdminUsersCollection();

    // Verificar se o usuário admin existe
    const existingUser = await adminUsersCollection.findOne({ email });
    if (!existingUser) {
      return NextResponse.json(
        createErrorResponse('USER_NOT_FOUND', 'Admin user not found'),
        { status: 404 }
      );
    }

    await adminUsersCollection.deleteOne({ email });

    return NextResponse.json(
      createSuccessResponse({
        message: 'Admin user deleted successfully',
        email,
      })
    );
  } catch (error) {
    handleServiceError(error, 'DELETE /api/admin/manage-admins');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to delete admin user'),
      { status: 500 }
    );
  }
}
