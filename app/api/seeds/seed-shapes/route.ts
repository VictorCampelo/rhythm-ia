import { connectToDatabase } from '@/lib/database/connection';
import { withSeedAuth, withSecurity } from '@/lib/utils/api-utils';
import { NextResponse } from 'next/server';

export const POST = withSecurity(
  withSeedAuth(async () => {
    try {
      const { db } = await connectToDatabase();

      const shapePacks = [
        {
          id: 'SHAPE_HEARTS',
          name: 'Heart Shapes',
          description: 'Lovely heart-shaped notes',
          icon: '💖',
          category: 'cosmetic',
          pointsCost: 3000,
          isActive: true,
          isConsumable: false,
          isComingSoon: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'SHAPE_STARS',
          name: 'Star Shapes',
          description: 'Shining star-shaped notes',
          icon: '⭐',
          category: 'cosmetic',
          pointsCost: 5000,
          isActive: true,
          isConsumable: false,
          isComingSoon: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'SHAPE_GEMS',
          name: 'Gem Shapes',
          description: 'Precious gem-shaped notes',
          icon: '💎',
          category: 'cosmetic',
          pointsCost: 7500,
          isActive: true,
          isConsumable: false,
          isComingSoon: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'SHAPE_MUSICAL',
          name: 'Musical Note Shapes',
          description: 'Musical note-shaped notes',
          icon: '🎵',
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
        id: { $in: shapePacks.map(s => s.id) },
      });

      await db.collection('premiumFeatures').insertMany(shapePacks);

      return NextResponse.json({
        success: true,
        message: `Seeded ${shapePacks.length} shape packs successfully`,
        shapePacks: shapePacks.map(s => ({
          id: s.id,
          name: s.name,
          cost: s.pointsCost,
        })),
      });
    } catch (error) {
      console.error('Error seeding shape packs:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to seed shape packs' },
        { status: 500 }
      );
    }
  })
);
