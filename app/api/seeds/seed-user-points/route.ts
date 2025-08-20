import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectToDatabase } from '@/lib/database/connection';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { db } = await connectToDatabase();
    const { amount = 5000 } = await request.json();

    // Update user stats with bonus points for testing
    await db.collection('userStats').updateOne(
      { userEmail: session.user.email },
      {
        $inc: { totalPoints: amount },
        $set: { updatedAt: new Date() },
      },
      { upsert: true }
    );

    // Also update the user record
    await db.collection('users').updateOne(
      { email: session.user.email },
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
}
