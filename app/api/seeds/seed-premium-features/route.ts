import { STORE_ITEM_COST_BY_ID } from '@/lib/constants/economy';
import { connectToDatabase } from '@/lib/database/connection';
import { PremiumFeature } from '@/lib/types/collections';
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
  practice_mode: {
    name: 'Practice Mode',
    description: 'Practice songs without affecting your official score',
    category: 'gameplay',
    icon: 'Target',
  },
  replay_system: {
    name: 'Replay System',
    description: 'Watch replays of your best performances',
    category: 'gameplay',
    icon: 'Repeat',
  },
  advanced_stats: {
    name: 'Advanced Stats',
    description: 'Detailed analytics and performance tracking',
    category: 'gameplay',
    icon: 'BarChart3',
  },
  custom_theme: {
    name: 'Custom Theme',
    description: 'Exclusive visual customization options',
    category: 'cosmetic',
    icon: 'Palette',
  },
  exclusive_music: {
    name: 'Exclusive Music',
    description: 'Access to premium, exclusive music tracks',
    category: 'exclusive',
    icon: 'Music',
  },
  early_access: {
    name: 'Early Access',
    description: 'Play new songs before they are released to everyone',
    category: 'early_access',
    icon: 'Rocket',
  },
  music_upload: {
    name: 'Music Upload',
    description: 'Upload your own music tracks to the game',
    category: 'creator',
    isConsumable: true,
    usageLimit: 1,
    icon: 'Upload',
  },
  studio_access: {
    name: 'Studio Access',
    description: 'Create and map your own musical compositions',
    category: 'creator',
    isConsumable: true,
    usageLimit: 1,
    icon: 'Mic',
  },
  // New Blocked / Coming Soon features
  multiplayer_beta: {
    name: 'Multiplayer Beta',
    description: 'Compete against other players in real-time',
    category: 'gameplay',
    isComingSoon: true,
    icon: 'Users',
  },
  tournaments: {
    name: 'Tournaments',
    description: 'Weekly tournaments with verified prizes',
    category: 'gameplay',
    isComingSoon: true,
    icon: 'Trophy',
  },
  clan_system: {
    name: 'Rhythm Clans',
    description: 'Join a clan and compete for dominance',
    category: 'gameplay',
    isComingSoon: true,
    icon: 'Shield',
  },
  visualizer_editor: {
    name: 'Visualizer Editor',
    description: 'Create custom visualizers for your plays',
    category: 'cosmetic',
    isComingSoon: true,
    icon: 'Wand2',
  },
};

export async function GET() {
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
}
