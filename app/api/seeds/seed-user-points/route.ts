import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/database/connection';
import { withSeedAuth, withSecurity } from '@/lib/utils/api-utils';

export const POST = withSecurity(
  withSeedAuth(async (request: NextRequest) => {
    try {
      const email = 'toptoolshunter@gmail.com'; // Default diagnostic email or extract from body if needed

      const { db } = await connectToDatabase();
      const { amount = 5000 } = await request.json();

      // Update user stats with bonus points for testing
      await db.collection('userStats').updateOne(
        { userEmail: email },
        {
          $inc: { totalPoints: amount },
          $set: { updatedAt: new Date() },
        },
        { upsert: true }
      );

      // Also update the user record
      await db.collection('users').updateOne(
        { email: email },
        {
          $set: {
            bonusPointsAdded: true,
            bonusPointsAmount: amount,
            updatedAt: new Date(),
          },
        },
        { upsert: true }
      );

      return NextResponse.json({
        message: `Added ${amount} bonus points successfully`,
        pointsAdded: amount,
      });
    } catch (error) {
      console.error('Error adding bonus points:', error);
      return NextResponse.json(
        { error: 'Failed to add bonus points' },
        { status: 500 }
      );
    }
  })
);
