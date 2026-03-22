import { NextRequest, NextResponse } from 'next/server';

interface RateLimitRecord {
  count: number;
  resetTime: number;
}

const rateLimitMap = new Map<string, RateLimitRecord>();

/**
 * Simple in-memory rate limiter per IP address.
 *
 * @param ip - The IP address to rate limit
 * @param limit - Maximum number of requests allowed in the window
 * @param windowMs - Time window in milliseconds
 * @returns { success: boolean, retryAfter?: number }
 */
export function isRateLimited(
  ip: string,
  limit: number = 60,
  windowMs: number = 60000
): { success: boolean; retryAfter?: number } {
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, {
      count: 1,
      resetTime: now + windowMs,
    });
    return { success: true };
  }

  record.count++;

  if (record.count > limit) {
    return {
      success: false,
      retryAfter: Math.ceil((record.resetTime - now) / 1000),
    };
  }

  return { success: true };
}

/**
 * Utility to create a 429 response.
 */
export function rateLimitResponse(retryAfter: number = 60) {
  return NextResponse.json(
    {
      error: 'TOO_MANY_REQUESTS',
      message: 'Many requests in a short time. Please wait a bit.',
      retryAfter,
    },
    {
      status: 429,
      headers: {
        'Retry-After': retryAfter.toString(),
      },
    }
  );
}

/**
 * Higher-level rate limit helper for Next.js API routes.
 *
 * @param request - The incoming NextRequest
 * @param limit - Max requests in window
 * @param windowMs - Time window in ms
 * @returns NextResponse if limited, null otherwise
 */
export async function rateLimit(
  request: NextRequest,
  limit: number = 60,
  windowMs: number = 60000
) {
  const ip = request.headers.get('x-forwarded-for') || '0.0.0.0';
  const { success, retryAfter } = isRateLimited(ip, limit, windowMs);

  if (!success) {
    return rateLimitResponse(retryAfter);
  }

  return null;
}

// Cleanup expired records periodically (every hour)
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [ip, record] of rateLimitMap.entries()) {
      if (now > record.resetTime) {
        rateLimitMap.delete(ip);
      }
    }
  }, 3600000);
}
