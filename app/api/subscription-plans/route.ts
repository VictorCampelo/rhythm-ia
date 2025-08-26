import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/database/connection';
import { SubscriptionPlan } from '@/lib/types/collections';

export async function GET() {
  try {
    const { db } = await connectToDatabase();
    const collection = db.collection<SubscriptionPlan>('subscriptionPlans');

    const plans = await collection
      .find({ isActive: true })
      .sort({ sortOrder: 1 })
      .toArray();

    // Convert MongoDB _id to string and remove it from response
    const formattedPlans = plans.map(plan => {
      const { _id, ...planWithoutId } = plan;
      return planWithoutId;
    });

    return NextResponse.json({
      plans: formattedPlans,
      total: formattedPlans.length,
    });
  } catch (error) {
    console.error('Error fetching subscription plans:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
}

export async function PUT() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
}

export async function DELETE() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
}

