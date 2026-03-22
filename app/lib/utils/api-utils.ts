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
    return withValidation(schema, handler as any)(req, context);
  });
}

/**
 * Higher-order function to wrap API handlers with a secret key check for seed routes.
 * Requires the X-Seed-Key header to match ADMIN_SEED_KEY environment variable.
 */
export function withSeedAuth(
  handler: (req: NextRequest) => Promise<NextResponse>
) {
  return async (req: NextRequest) => {
    const seedKey = req.headers.get('x-seed-key');
    const expectedKey = process.env.ADMIN_SEED_KEY;

    // In production, we might want to be even stricter, but at minimum require the key
    if (!expectedKey || seedKey !== expectedKey) {
      console.warn(
        `Unauthorized seed attempt from IP: ${req.headers.get('x-forwarded-for') || 'unknown'}`
      );
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Invalid or missing seed key'),
        { status: 401 }
      );
    }

    return handler(req);
  };
}
/**
 * Higher-order function to wrap API handlers with perimeter security.
 * Enforces Same-Origin policy for mutation methods (POST, PUT, DELETE, PATCH)
 * and adds standard security/CORS headers to the response.
 */
export function withSecurity(
  handler: (...args: any[]) => Promise<NextResponse>
) {
  return async (...args: any[]) => {
    const req = args[0] as NextRequest;
    const origin = req.headers.get('origin');
    const referer = req.headers.get('referer');

    // In Next.js, NEXTAUTH_URL is typically the base URL of the app
    const allowedOrigin = process.env.NEXTAUTH_URL || 'http://localhost:3000';

    // Normalize allowed origin for comparison
    let originOnly: string;
    try {
      const allowedOriginUrl = new URL(allowedOrigin);
      originOnly = `${allowedOriginUrl.protocol}//${allowedOriginUrl.host}`;
    } catch {
      originOnly = allowedOrigin; // Fallback
    }

    const isMutation = ['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method);

    // 1. Same-Origin Check for sensitive methods
    if (isMutation) {
      const requestOrigin =
        origin || (referer ? new URL(referer).origin : null);

      // If we have an origin, it MUST match.
      // If we ONLY have referer, it MUST start with our origin.
      const isSameOrigin =
        requestOrigin && requestOrigin.startsWith(originOnly);

      if (!isSameOrigin) {
        console.warn(
          `[SECURITY] Blocked cross-origin/external ${req.method} request. Origin: ${origin}, Referer: ${referer}`
        );
        return NextResponse.json(
          createErrorResponse(
            'FORBIDDEN',
            'Action only allowed from official domain'
          ),
          { status: 403 }
        );
      }
    }

    // 2. Execute Handler with all original arguments (req, params, etc.)
    const response = await handler(...args);

    // 3. Apply Security & CORS Headers
    response.headers.set('Access-Control-Allow-Origin', originOnly);
    response.headers.set(
      'Access-Control-Allow-Methods',
      'GET, POST, PUT, DELETE, OPTIONS, PATCH'
    );
    response.headers.set(
      'Access-Control-Allow-Headers',
      'Content-Type, x-seed-key, x-requested-with, Authorization'
    );
    response.headers.set('Access-Control-Allow-Credentials', 'true');

    // Standard Security Best Practices
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('X-Frame-Options', 'DENY');
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

    return response;
  };
}
