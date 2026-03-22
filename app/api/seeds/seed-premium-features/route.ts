import { STORE_ITEM_COST_BY_ID } from '@/lib/constants/economy';
import { connectToDatabase } from '@/lib/database/connection';
import { PremiumFeature } from '@/lib/types/collections';
import { withSeedAuth, withSecurity } from '@/lib/utils/api-utils';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const premiumFeatureMeta: Record<
  string,
  {
    name: string;
    description: string;
    category: string;
    isConsumable?: boolean;
    usageLimit?: number;
    isComingSoon?: boolean;
    icon: string;
  }
> = {
  custom_theme: {
    name: 'Custom Theme',
    description: 'Exclusive visual customization options',
    category: 'cosmetic',
    isComingSoon: true,
    icon: 'Palette',
  },
  visualizer_editor: {
    name: 'Visualizer Editor',
    description: 'Create custom visualizers for your plays',
    category: 'cosmetic',
    isComingSoon: true,
    icon: 'Wand2',
  },
};

export const POST = withSecurity(
  withSeedAuth(async () => {
    try {
      const { db } = await connectToDatabase();
      const collection = db.collection<PremiumFeature>('premiumFeatures');

      // Delete existing to ensure clean state with new flags
      await collection.deleteMany({});

      const features = Object.entries(premiumFeatureMeta).map(([id, meta]) => ({
        id,
        name: meta.name,
        description: meta.description,
        icon: meta.icon,
        category: meta.category as any,
        pointsCost: STORE_ITEM_COST_BY_ID[id] || 0,
        isActive: true,
        isConsumable: meta.isConsumable || false,
        usageLimit: meta.usageLimit || (meta.isConsumable ? 1 : undefined),
        isComingSoon: meta.isComingSoon || false,
        createdAt: new Date(),
        updatedAt: new Date(),
      }));

      if (features.length > 0) {
        await collection.insertMany(features);
      }

      return NextResponse.json({
        success: true,
        message: 'Premium features seeded successfully',
        count: features.length,
        features: features.map(f => ({
          id: f.id,
          isConsumable: f.isConsumable,
          isComingSoon: f.isComingSoon,
        })),
      });
    } catch (error) {
      console.error('Error seeding premium features:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to seed premium features' },
        { status: 500 }
      );
    }
  })
);
