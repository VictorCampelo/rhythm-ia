import clientPromise from '@/lib/database/mongodb';
import { getToken } from 'next-auth/jwt';
import { NextRequest, NextResponse } from 'next/server';

export interface SubscriptionValidationResult {
  isValid: boolean;
  hasActiveSubscription: boolean;
  subscriptionType: string | null;
  subscriptionExpiry: Date | null;
  accessLevel: 'free' | 'premium' | 'premium_plus';
  error?: string;
}

// Validate subscription status for a user
export async function validateSubscription(
  userEmail: string
): Promise<SubscriptionValidationResult> {
  try {
    const client = await clientPromise;
    const db = client.db();

    const user = await db.collection('users').findOne({ email: userEmail });

    if (!user) {
      return {
        isValid: false,
        hasActiveSubscription: false,
        subscriptionType: null,
        subscriptionExpiry: null,
        accessLevel: 'free',
        error: 'User not found',
      };
    }

    const now = new Date();
    const subscriptionExpiry = user.subscriptionExpiry
      ? new Date(user.subscriptionExpiry)
      : null;
    const hasActiveSubscription =
      user.hasActiveSubscription &&
      subscriptionExpiry &&
      subscriptionExpiry > now;

    // Determine access level
    let accessLevel: 'free' | 'premium' | 'premium_plus' = 'free';
    if (hasActiveSubscription) {
      accessLevel = user.subscriptionType?.includes('plus')
        ? 'premium_plus'
        : 'premium';
    }

    return {
      isValid: true,
      hasActiveSubscription: !!hasActiveSubscription,
      subscriptionType: hasActiveSubscription ? user.subscriptionType : null,
      subscriptionExpiry: hasActiveSubscription ? subscriptionExpiry : null,
      accessLevel,
    };
  } catch (error) {
    console.error('Error validating subscription:', error);
    return {
      isValid: false,
      hasActiveSubscription: false,
      subscriptionType: null,
      subscriptionExpiry: null,
      accessLevel: 'free',
      error: 'Failed to validate subscription',
    };
  }
}

// Check if subscription is expired and update status
export async function checkAndUpdateExpiredSubscription(
  userEmail: string
): Promise<boolean> {
  try {
    const client = await clientPromise;
    const db = client.db();

    const result = await db.collection('users').updateOne(
      {
        email: userEmail,
        hasActiveSubscription: true,
        subscriptionExpiry: { $lt: new Date() },
      },
      {
        $set: {
          hasActiveSubscription: false,
          subscriptionStatus: 'expired',
          updatedAt: new Date(),
        },
      }
    );

    return result.modifiedCount > 0;
  } catch (error) {
    console.error('Error checking expired subscription:', error);
    return false;
  }
}

// Feature access levels mapping
const FEATURE_ACCESS_LEVELS: Record<
  string,
  'free' | 'premium' | 'premium_plus'
> = {
  // Free features
  STUDIO_BASIC: 'free',
  UPLOAD_BASIC: 'free',
  MUSIC_LIBRARY_BASIC: 'free',
  GAME_BASIC: 'free',
  COMMUNITY_BASIC: 'free',
  POINTS_BASIC: 'free',

  // Premium features
  STUDIO_ADVANCED: 'premium',
  UPLOAD_UNLIMITED: 'premium',
  MUSIC_LIBRARY_FULL: 'premium',
  MUSIC_PREMIUM_SONGS: 'premium',
  MUSIC_SEASONAL_CONTENT: 'premium',
  MUSIC_WEEKLY_CONTENT: 'premium',
  GAME_PRACTICE_MODE: 'premium',
  GAME_REPLAY_SYSTEM: 'premium',
  GAME_ADVANCED_STATS: 'premium',
  COMMUNITY_COMMENTS: 'premium',
  POINTS_DOUBLE: 'premium',

  // Premium Plus features
  STUDIO_CREATOR_TOOLS: 'premium_plus',
  UPLOAD_PRIORITY: 'premium_plus',
  MUSIC_EXCLUSIVE: 'premium_plus',
  MUSIC_EXCLUSIVE_SONGS: 'premium_plus',
  GAME_CREATOR_MODE: 'premium_plus',
  COMMUNITY_CREATOR_CONTENT: 'premium_plus',
  POINTS_BONUS: 'premium_plus',
};

// Check if user has access to a specific feature
export function hasFeatureAccess(
  userAccessLevel: 'free' | 'premium' | 'premium_plus',
  requiredFeature: string
): boolean {
  const requiredLevel =
    FEATURE_ACCESS_LEVELS[requiredFeature] || 'premium_plus';

  const levelHierarchy = {
    free: 0,
    premium: 1,
    premium_plus: 2,
  };

  return levelHierarchy[userAccessLevel] >= levelHierarchy[requiredLevel];
}

// Middleware wrapper for protected routes
export function withSubscriptionValidation(
  requiredLevel: 'free' | 'premium' | 'premium_plus' = 'premium'
) {
  return async function middleware(request: NextRequest) {
    try {
      const token = await getToken({ req: request });

      if (!token?.email) {
        return NextResponse.json(
          { error: 'Unauthorized', code: 'UNAUTHORIZED' },
          { status: 401 }
        );
      }

      // Check and update expired subscriptions
      await checkAndUpdateExpiredSubscription(token.email as string);

      // Validate subscription
      const validation = await validateSubscription(token.email as string);

      if (!validation.isValid) {
        return NextResponse.json(
          { error: validation.error, code: 'VALIDATION_FAILED' },
          { status: 500 }
        );
      }

      const levelHierarchy = {
        free: 0,
        premium: 1,
        premium_plus: 2,
      };

      if (
        levelHierarchy[validation.accessLevel] < levelHierarchy[requiredLevel]
      ) {
        return NextResponse.json(
          {
            error: `This feature requires ${requiredLevel} subscription`,
            code: 'INSUFFICIENT_ACCESS',
            currentLevel: validation.accessLevel,
            requiredLevel,
          },
          { status: 403 }
        );
      }

      // Add subscription info to headers for downstream use
      const response = NextResponse.next();
      response.headers.set(
        'x-subscription-type',
        validation.subscriptionType || 'none'
      );
      response.headers.set('x-access-level', validation.accessLevel);

      return response;
    } catch (error) {
      console.error('Subscription validation middleware error:', error);
      return NextResponse.json(
        { error: 'Internal server error', code: 'INTERNAL_ERROR' },
        { status: 500 }
      );
    }
  };
}

// Helper to create API route handler with subscription check
export function createProtectedHandler<T>(
  handler: (
    request: NextRequest,
    subscriptionInfo: SubscriptionValidationResult
  ) => Promise<NextResponse<T>>,
  requiredLevel: 'free' | 'premium' | 'premium_plus' = 'premium'
) {
  return async function protectedHandler(
    request: NextRequest
  ): Promise<NextResponse> {
    try {
      const token = await getToken({ req: request });

      if (!token?.email) {
        return NextResponse.json(
          { error: 'Unauthorized', code: 'UNAUTHORIZED' },
          { status: 401 }
        );
      }

      // Check and update expired subscriptions
      await checkAndUpdateExpiredSubscription(token.email as string);

      // Validate subscription
      const validation = await validateSubscription(token.email as string);

      if (!validation.isValid) {
        return NextResponse.json(
          { error: validation.error, code: 'VALIDATION_FAILED' },
          { status: 500 }
        );
      }

      const levelHierarchy = {
        free: 0,
        premium: 1,
        premium_plus: 2,
      };

      if (
        levelHierarchy[validation.accessLevel] < levelHierarchy[requiredLevel]
      ) {
        return NextResponse.json(
          {
            error: `This feature requires ${requiredLevel} subscription`,
            code: 'INSUFFICIENT_ACCESS',
            currentLevel: validation.accessLevel,
            requiredLevel,
          },
          { status: 403 }
        );
      }

      return handler(request, validation);
    } catch (error) {
      console.error('Protected handler error:', error);
      return NextResponse.json(
        { error: 'Internal server error', code: 'INTERNAL_ERROR' },
        { status: 500 }
      );
    }
  };
}

// Rate limiting for purchase attempts
const purchaseAttempts = new Map<
  string,
  { count: number; resetTime: number }
>();

export function checkPurchaseRateLimit(
  userEmail: string,
  maxAttempts: number = 10,
  windowMs: number = 60000
): { allowed: boolean; remainingAttempts: number; resetTime: number } {
  const now = Date.now();
  const userAttempts = purchaseAttempts.get(userEmail);

  if (!userAttempts || now > userAttempts.resetTime) {
    purchaseAttempts.set(userEmail, {
      count: 1,
      resetTime: now + windowMs,
    });
    return {
      allowed: true,
      remainingAttempts: maxAttempts - 1,
      resetTime: now + windowMs,
    };
  }

  if (userAttempts.count >= maxAttempts) {
    return {
      allowed: false,
      remainingAttempts: 0,
      resetTime: userAttempts.resetTime,
    };
  }

  userAttempts.count++;
  return {
    allowed: true,
    remainingAttempts: maxAttempts - userAttempts.count,
    resetTime: userAttempts.resetTime,
  };
}

// Fraud detection - check for unusual purchase patterns
export async function checkFraudIndicators(
  userEmail: string,
  purchaseAmount: number
): Promise<{ suspicious: boolean; reasons: string[] }> {
  const reasons: string[] = [];

  try {
    const client = await clientPromise;
    const db = client.db();

    // Check recent purchase frequency
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const recentPurchases = await db.collection('purchases').countDocuments({
      userEmail,
      purchasedAt: { $gte: oneHourAgo },
    });

    if (recentPurchases >= 5) {
      reasons.push('High purchase frequency in last hour');
    }

    // Check for large point purchases
    if (purchaseAmount > 5000) {
      reasons.push('Large purchase amount');
    }

    // Check account age
    const user = await db.collection('users').findOne({ email: userEmail });
    if (user?.createdAt) {
      const accountAge = Date.now() - new Date(user.createdAt).getTime();
      const oneDayMs = 24 * 60 * 60 * 1000;
      if (accountAge < oneDayMs && purchaseAmount > 1000) {
        reasons.push('New account with large purchase');
      }
    }

    return {
      suspicious: reasons.length > 0,
      reasons,
    };
  } catch (error) {
    console.error('Error checking fraud indicators:', error);
    return { suspicious: false, reasons: [] };
  }
}
