import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/database/connection';

const premiumFeatures = [
  {
    id: 'double_points',
    name: 'Double Points',
    description: 'Earn double points for 24 hours',
    cost: 300,
    category: 'gameplay',
    active: true,
  },
  {
    id: 'practice_mode',
    name: 'Practice Mode',
    description: 'Practice songs without affecting your official score',
    cost: 400,
    category: 'gameplay',
    active: true,
  },
  {
    id: 'replay_system',
    name: 'Replay System',
    description: 'Save and watch replays of your best performances',
    cost: 600,
    category: 'gameplay',
    active: true,
  },
  {
    id: 'advanced_stats',
    name: 'Advanced Statistics',
    description: 'Detailed analytics and performance tracking',
    cost: 800,
    category: 'gameplay',
    active: true,
  },
  {
    id: 'custom_theme',
    name: 'Custom Themes',
    description: 'Unlock exclusive visual themes and customization',
    cost: 500,
    category: 'cosmetic',
    active: true,
  },
  {
    id: 'exclusive_music',
    name: 'Exclusive Music Access',
    description: 'Full access to premium exclusive song library',
    cost: 750,
    category: 'exclusive',
    active: true,
  },
  {
    id: 'early_access',
    name: 'Early Access',
    description: 'Play new songs before official release',
    cost: 1000,
    category: 'early_access',
    active: true,
  },
  {
    id: 'music_upload',
    name: 'Music Upload',
    description: 'Upload your own music tracks (10 per month)',
    cost: 1500,
    category: 'creator',
    active: true,
  },
  {
    id: 'studio_access',
    name: 'Studio Access',
    description: 'Use the studio to create and submit music',
    cost: 2000,
    category: 'creator',
    active: true,
  },
];

export async function POST() {
  try {
    const { db } = await connectToDatabase();

    // Clear existing premium features
    await db.collection('premiumFeatures').deleteMany({});

    // Insert new premium features
    const result = await db.collection('premiumFeatures').insertMany(
      premiumFeatures.map(feature => ({
        ...feature,
        createdAt: new Date(),
        updatedAt: new Date(),
      }))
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
