import { connectToDatabase } from '@/lib/database/connection';
import { withSeedAuth, withSecurity } from '@/lib/utils/api-utils';
import { NextResponse } from 'next/server';

export const POST = withSecurity(
  withSeedAuth(async () => {
    try {
      const { db } = await connectToDatabase();

      const colorPacks = [
        {
          id: 'COLOR_NEON',
          name: 'Neon Colors',
          description: 'Vibrant neon note colors',
          icon: '�',
          category: 'cosmetic',
          pointsCost: 5000,
          isActive: true,
          isConsumable: false,
          isComingSoon: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'COLOR_CYBER',
          name: 'Cyber Colors',
          description: 'Futuristic cyber note colors',
          icon: '🌌',
          category: 'cosmetic',
          pointsCost: 7500,
          isActive: true,
          isConsumable: false,
          isComingSoon: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'COLOR_SUNSET',
          name: 'Sunset Colors',
          description: 'Warm sunset note colors',
          icon: '🌅',
          category: 'cosmetic',
          pointsCost: 5000,
          isActive: true,
          isConsumable: false,
          isComingSoon: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'COLOR_OCEAN',
          name: 'Ocean Colors',
          description: 'Deep ocean note colors',
          icon: '🌊',
          category: 'cosmetic',
          pointsCost: 7500,
          isActive: true,
          isConsumable: false,
          isComingSoon: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'COLOR_ROYAL',
          name: 'Royal Gold Colors',
          description: 'Luxurious gold note colors',
          icon: '👑',
          category: 'cosmetic',
          pointsCost: 10000,
          isActive: true,
          isConsumable: false,
          isComingSoon: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      await db.collection('premiumFeatures').deleteMany({
        id: { $in: colorPacks.map(t => t.id) },
      });

      await db.collection('premiumFeatures').insertMany(colorPacks);

      return NextResponse.json({
        success: true,
        message: `Seeded ${colorPacks.length} color packs successfully`,
        colorPacks: colorPacks.map(t => ({
          id: t.id,
          name: t.name,
          cost: t.pointsCost,
        })),
      });
    } catch (error) {
      console.error('Error seeding color packs:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to seed color packs' },
        { status: 500 }
      );
    }
  })
);
