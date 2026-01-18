import { authOptions } from '@/lib/auth';
import { createErrorResponse } from '@/lib/types/api-response';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';
import { ZodSchema } from 'zod';

export type SessionUser = {
  id: string;
  email: string;
  name?: string;
  image?: string;
};

export interface ApiContext {
  user: SessionUser;
}

export interface OptionalApiContext {
  user?: SessionUser;
}

/**
 * Higher-order function to wrap API handlers with authentication.
 */
export function withAuth(
  handler: (req: NextRequest, context: ApiContext) => Promise<NextResponse>
) {
  return async (req: NextRequest) => {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || !session?.user?.email) {
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Authentication required'),
        { status: 401 }
      );
    }

    return handler(req, { user: session.user as SessionUser });
  };
}

/**
 * Higher-order function to wrap API handlers with optional authentication.
 */
export function withOptionalAuth(
  handler: (
    req: NextRequest,
    context: OptionalApiContext
  ) => Promise<NextResponse>
) {
  return async (req: NextRequest) => {
    const session = await getServerSession(authOptions);
    const context: OptionalApiContext = session?.user?.id
      ? { user: session.user as SessionUser }
      : {};
    return handler(req, context);
  };
}

/**
 * Higher-order function to wrap API handlers with Zod validation.
 */
export function withValidation<T>(
  schema: ZodSchema<T>,
  handler: (
    req: NextRequest,
    data: T,
    context: OptionalApiContext
  ) => Promise<NextResponse>
) {
  return async (req: NextRequest, context: OptionalApiContext = {}) => {
    try {
      let data: any;
      const contentType = req.headers.get('content-type') || '';

      if (contentType.includes('application/json')) {
        data = await req.json();
      } else if (contentType.includes('multipart/form-data')) {
        const formData = await req.formData();
        data = Object.fromEntries(formData.entries());
      } else {
        data = {};
      }

      const result = schema.safeParse(data);
      if (!result.success) {
        return NextResponse.json(
          createErrorResponse(
            'VALIDATION_ERROR',
            result.error.issues[0].message
          ),
          { status: 400 }
        );
      }

      return handler(req, result.data, context);
    } catch (error) {
      console.error('Validation wrapper error:', error);
      return NextResponse.json(
        createErrorResponse('INVALID_REQUEST', 'Failed to parse request body'),
        { status: 400 }
      );
    }
  };
}

/**
 * Combined wrapper for authenticated and validated handlers.
 */
export function withAuthAndValidation<T>(
  schema: ZodSchema<T>,
  handler: (
    req: NextRequest,
    data: T,
    context: ApiContext
  ) => Promise<NextResponse>
) {
  return withAuth(async (req, context) => {
    if (!context.user?.id || !context.user?.email) {
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Authentication required'),
        { status: 401 }
      );
    }
    return withValidation(schema, handler)(req, context);
  });
}
