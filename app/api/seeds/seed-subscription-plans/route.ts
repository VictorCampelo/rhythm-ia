import { authOptions } from '@/lib/auth';
import { SUBSCRIPTION_PLANS } from '@/lib/config/subscription';
import { connectToDatabase } from '@/lib/database/connection';
import { SubscriptionPlan } from '@/lib/types/collections';
import { getServerSession } from 'next-auth/next';
import { NextResponse } from 'next/server';

export async function POST() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { db } = await connectToDatabase();
    const collection = db.collection<SubscriptionPlan>('subscriptionPlans');

    const subscriptionPlans: Omit<SubscriptionPlan, '_id'>[] =
      SUBSCRIPTION_PLANS.map(plan => ({
        id: plan.id,
        name: plan.id,
        description: plan.id,
        price: plan.price,
        originalPrice: plan.originalPrice,
        discount: plan.discount,
        interval: plan.interval as 'monthly' | 'yearly',
        popular: !!plan.popular,
        bestValue: !!plan.bestValue,
        features: plan.features.map(f => ({
          name: f.name,
          description: f.name,
          icon: f.icon,
        })),
        benefits: [],
        stripeProductId: '',
        stripePriceId: '',
        isActive: true,
        sortOrder: plan.interval === 'yearly' ? 2 : 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      }));

    // Clear existing plans
    await collection.deleteMany({});

    // Insert new plans
    const result = await collection.insertMany(subscriptionPlans);

    return NextResponse.json({
      message: 'Subscription plans seeded successfully',
      insertedCount: result.insertedCount,
      plans: subscriptionPlans.map(p => ({ id: p.id, name: p.name })),
    });
  } catch (error) {
    console.error('Error seeding subscription plans:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
