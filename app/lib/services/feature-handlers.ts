import { Db } from 'mongodb';

export interface FeatureHandler {
  validate: (
    userEmail: string,
    db: Db
  ) => Promise<{ valid: boolean; error?: string }>;
  apply: (userEmail: string, db: Db) => Promise<void>;
  revoke: (userEmail: string, db: Db) => Promise<void>;
  getConfig: () => FeatureConfig;
}

export interface FeatureConfig {
  id: string;
  name: string;
  description: string;
  duration?: number; // Duration in milliseconds, undefined means permanent
  fields: Record<string, any>; // Fields to set when applying
}

// Base handler with common functionality
abstract class BaseFeatureHandler implements FeatureHandler {
  abstract getConfig(): FeatureConfig;

  async validate(
    userEmail: string,
    db: Db
  ): Promise<{ valid: boolean; error?: string }> {
    const user = await db.collection('users').findOne({ email: userEmail });
    if (!user) {
      return { valid: false, error: 'User not found' };
    }

    const config = this.getConfig();
    if (user.premiumFeatures?.includes(config.id)) {
      return { valid: false, error: 'Feature already owned' };
    }

    return { valid: true };
  }

  async apply(userEmail: string, db: Db): Promise<void> {
    const config = this.getConfig();
    const updateFields: Record<string, any> = {
      ...config.fields,
      updatedAt: new Date(),
    };

    if (config.duration) {
      updateFields[`${config.id}Expiry`] = new Date(
        Date.now() + config.duration
      );
    }

    await db
      .collection('users')
      .updateOne({ email: userEmail }, { $set: updateFields });
  }

  async revoke(userEmail: string, db: Db): Promise<void> {
    const config = this.getConfig();
    const unsetFields: Record<string, string> = {};

    Object.keys(config.fields).forEach(key => {
      unsetFields[key] = '';
    });

    if (config.duration) {
      unsetFields[`${config.id}Expiry`] = '';
    }

    await db.collection('users').updateOne(
      { email: userEmail },
      {
        $unset: unsetFields,
        $pull: { premiumFeatures: config.id } as any,
        $set: { updatedAt: new Date() },
      }
    );
  }
}

// Double Points Handler
class DoublePointsHandler extends BaseFeatureHandler {
  getConfig(): FeatureConfig {
    return {
      id: 'double_points',
      name: 'Double Points',
      description: 'Earn double points for 24 hours',
      duration: 24 * 60 * 60 * 1000, // 24 hours
      fields: {
        hasDoublePoints: true,
        doublePointsExpiry: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    };
  }
}

// Music Upload Handler
class MusicUploadHandler extends BaseFeatureHandler {
  getConfig(): FeatureConfig {
    return {
      id: 'music_upload',
      name: 'Music Upload',
      description: 'Upload your own music to the platform',
      fields: {
        canUploadMusic: true,
        uploadLimit: 10,
      },
    };
  }
}

// Studio Access Handler
class StudioAccessHandler extends BaseFeatureHandler {
  getConfig(): FeatureConfig {
    return {
      id: 'studio_access',
      name: 'Studio Access',
      description: 'Access to the rhythm creation studio',
      fields: {
        hasStudioAccess: true,
        studioUnlockedAt: new Date(),
      },
    };
  }
}

// Practice Mode Handler
class PracticeModeHandler extends BaseFeatureHandler {
  getConfig(): FeatureConfig {
    return {
      id: 'practice_mode',
      name: 'Practice Mode',
      description: 'Unlimited practice mode access',
      fields: {
        hasPracticeMode: true,
        practiceModeUnlockedAt: new Date(),
      },
    };
  }
}

// Exclusive Music Handler
class ExclusiveMusicHandler extends BaseFeatureHandler {
  getConfig(): FeatureConfig {
    return {
      id: 'exclusive_music',
      name: 'Exclusive Music',
      description: 'Access to exclusive music collection',
      fields: {
        hasExclusiveMusicAccess: true,
        exclusiveMusicUnlockedAt: new Date(),
      },
    };
  }
}

// Ad Free Handler
class AdFreeHandler extends BaseFeatureHandler {
  getConfig(): FeatureConfig {
    return {
      id: 'ad_free',
      name: 'Ad Free',
      description: 'Remove all advertisements',
      fields: {
        hasAdFree: true,
        adFreeUnlockedAt: new Date(),
      },
    };
  }
}

// Custom Theme Handler
class CustomThemeHandler extends BaseFeatureHandler {
  getConfig(): FeatureConfig {
    return {
      id: 'custom_theme',
      name: 'Custom Theme',
      description: 'Customize your game theme',
      fields: {
        hasCustomTheme: true,
        customThemeUnlockedAt: new Date(),
      },
    };
  }
}

// Early Access Handler
class EarlyAccessHandler extends BaseFeatureHandler {
  getConfig(): FeatureConfig {
    return {
      id: 'early_access',
      name: 'Early Access',
      description: 'Get early access to new features',
      fields: {
        hasEarlyAccess: true,
        earlyAccessUnlockedAt: new Date(),
      },
    };
  }
}

// Verified Creator Badge Handler
class VerifiedCreatorBadgeHandler extends BaseFeatureHandler {
  getConfig(): FeatureConfig {
    return {
      id: 'verified_creator_badge',
      name: 'Verified Creator Badge',
      description: 'Display a verified creator badge on your profile',
      fields: {
        hasVerifiedCreatorBadge: true,
        verifiedCreatorBadgeUnlockedAt: new Date(),
      },
    };
  }
}

// Advanced Analytics Handler
class AdvancedAnalyticsHandler extends BaseFeatureHandler {
  getConfig(): FeatureConfig {
    return {
      id: 'advanced_analytics',
      name: 'Advanced Analytics',
      description: 'Access detailed performance analytics',
      fields: {
        hasAdvancedAnalytics: true,
        advancedAnalyticsUnlockedAt: new Date(),
      },
    };
  }
}

// Music Purchase Handler (for individual music)
class MusicPurchaseHandler extends BaseFeatureHandler {
  private musicId: string;

  constructor(musicId: string) {
    super();
    this.musicId = musicId;
  }

  getConfig(): FeatureConfig {
    return {
      id: `music_${this.musicId}`,
      name: 'Music Purchase',
      description: `Purchase of music: ${this.musicId}`,
      fields: {},
    };
  }

  async validate(
    userEmail: string,
    db: Db
  ): Promise<{ valid: boolean; error?: string }> {
    const user = await db.collection('users').findOne({ email: userEmail });
    if (!user) {
      return { valid: false, error: 'User not found' };
    }

    if (user.ownedMusic?.includes(this.musicId)) {
      return { valid: false, error: 'Music already owned' };
    }

    return { valid: true };
  }

  async apply(userEmail: string, db: Db): Promise<void> {
    await db.collection('users').updateOne(
      { email: userEmail },
      {
        $addToSet: { ownedMusic: this.musicId },
        $set: { updatedAt: new Date() },
      }
    );
  }

  async revoke(userEmail: string, db: Db): Promise<void> {
    await db.collection('users').updateOne(
      { email: userEmail },
      {
        $pull: { ownedMusic: this.musicId } as any,
        $set: { updatedAt: new Date() },
      }
    );
  }
}

// Feature Handler Registry
export const featureHandlers: Record<string, FeatureHandler> = {
  double_points: new DoublePointsHandler(),
  music_upload: new MusicUploadHandler(),
  studio_access: new StudioAccessHandler(),
  practice_mode: new PracticeModeHandler(),
  exclusive_music: new ExclusiveMusicHandler(),
  ad_free: new AdFreeHandler(),
  custom_theme: new CustomThemeHandler(),
  early_access: new EarlyAccessHandler(),
  verified_creator_badge: new VerifiedCreatorBadgeHandler(),
  advanced_analytics: new AdvancedAnalyticsHandler(),
};

// Factory function to get handler for any feature
export function getFeatureHandler(featureId: string): FeatureHandler | null {
  // Check if it's a registered feature
  if (featureHandlers[featureId]) {
    return featureHandlers[featureId];
  }

  // Check if it's a music purchase
  if (featureId.startsWith('music_')) {
    const musicId = featureId.replace('music_', '');
    return new MusicPurchaseHandler(musicId);
  }

  return null;
}

// Subscription feature sets
export const SUBSCRIPTION_FEATURE_SETS = {
  premium: [
    'exclusive_music',
    'practice_mode',
    'custom_theme',
    'double_points',
    'early_access',
    'ad_free',
  ],
  premium_plus: [
    'exclusive_music',
    'practice_mode',
    'custom_theme',
    'double_points',
    'early_access',
    'ad_free',
    'music_upload',
    'studio_access',
    'verified_creator_badge',
    'advanced_analytics',
  ],
} as const;

// Apply all features for a subscription
export async function applySubscriptionFeatures(
  userEmail: string,
  planId: string,
  db: Db
): Promise<void> {
  const isPremiumPlus = planId.includes('plus');
  const featureSet = isPremiumPlus
    ? SUBSCRIPTION_FEATURE_SETS.premium_plus
    : SUBSCRIPTION_FEATURE_SETS.premium;

  const updateFields: Record<string, any> = {
    updatedAt: new Date(),
  };

  for (const featureId of featureSet) {
    const handler = featureHandlers[featureId];
    if (handler) {
      const config = handler.getConfig();
      Object.assign(updateFields, config.fields);
    }
  }

  // Set upload limits based on plan
  updateFields.canUploadMusic = isPremiumPlus;
  updateFields.hasStudioAccess = isPremiumPlus;
  updateFields.uploadLimit = isPremiumPlus ? 50 : 10;
  updateFields.hasPracticeMode = true;
  updateFields.hasExclusiveMusicAccess = true;
  updateFields.hasAdFree = true;

  await db.collection('users').updateOne(
    { email: userEmail },
    {
      $addToSet: {
        premiumFeatures: { $each: featureSet },
      },
      $set: updateFields,
    }
  );
}

// Revoke all subscription features
export async function revokeSubscriptionFeatures(
  userEmail: string,
  db: Db
): Promise<void> {
  const allFeatures = [
    ...SUBSCRIPTION_FEATURE_SETS.premium,
    ...SUBSCRIPTION_FEATURE_SETS.premium_plus,
  ];

  await db.collection('users').updateOne(
    { email: userEmail },
    {
      $pull: {
        premiumFeatures: { $in: allFeatures },
      } as any,
      $set: {
        canUploadMusic: false,
        hasStudioAccess: false,
        uploadLimit: 0,
        hasPracticeMode: false,
        hasExclusiveMusicAccess: false,
        hasAdFree: false,
        hasCustomTheme: false,
        hasEarlyAccess: false,
        hasVerifiedCreatorBadge: false,
        hasAdvancedAnalytics: false,
        updatedAt: new Date(),
      },
    }
  );
}
