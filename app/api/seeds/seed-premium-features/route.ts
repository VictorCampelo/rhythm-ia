import { connectToDatabase } from '@/lib/database/connection';
import {
  STORE_ITEMS,
  STORE_ITEM_COST_BY_ID,
} from '@/lib/constants/economy';
import { NextResponse } from 'next/server';

const premiumFeatureMeta: Record<
  string,
  { name: string; description: string; category: string }
> = {
  double_points: {
    name: 'Double Points',
    description: 'Earn double points for 24 hours',
    category: 'gameplay',
  },
  practice_mode: {
    name: 'Practice Mode',
    description: 'Practice songs without affecting your official score',
    category: 'gameplay',
  },
  replay_system: {
    name: 'Replay System',
    description: 'Save and watch replays of your best performances',
    category: 'gameplay',
  },
  advanced_stats: {
    name: 'Advanced Statistics',
    description: 'Detailed analytics and performance tracking',
    category: 'gameplay',
  },
  custom_theme: {
    name: 'Custom Themes',
    description: 'Unlock exclusive visual themes and customization',
    category: 'cosmetic',
  },
  exclusive_music: {
    name: 'Exclusive Music Access',
    description: 'Full access to premium exclusive song library',
    category: 'exclusive',
  },
  early_access: {
    name: 'Early Access',
    description: 'Play new songs before official release',
    category: 'early_access',
  },
  music_upload: {
    name: 'Music Upload',
    description: 'Upload your own music tracks (10 per month)',
    category: 'creator',
  },
  studio_access: {
    name: 'Studio Access',
    description: 'Use the studio to create and submit music',
    category: 'creator',
  },
  ad_free: {
    name: 'Ad-free Experience',
    description: 'Remove all advertisements',
    category: 'gameplay',
  },
};

export async function POST() {
  try {
    const { db } = await connectToDatabase();

    // Clear existing premium features
    await db.collection('premiumFeatures').deleteMany({});

    const premiumFeatures = STORE_ITEMS.filter(item => item.cost > 0).map(
      item => {
        const meta = premiumFeatureMeta[item.id];
        const pointsCost = STORE_ITEM_COST_BY_ID[item.id] ?? item.cost;
        return {
          id: item.id,
          name: meta?.name ?? item.id,
          description: meta?.description ?? '',
          icon: 'Music',
          category: meta?.category ?? item.category,
          pointsCost,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
      }
    );

    // Insert new premium features
    const result = await db.collection('premiumFeatures').insertMany(
      premiumFeatures
    );

    return NextResponse.json({
      message: 'Premium features seeded successfully',
      insertedCount: result.insertedCount,
    });
  } catch (error) {
    console.error('Error seeding premium features:', error);
    return NextResponse.json(
      { error: 'Failed to seed premium features' },
      { status: 500 }
    );
  }
}
