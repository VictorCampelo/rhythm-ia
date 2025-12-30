import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { connectToDatabase } from '@/lib/database/connection';
import { SubscriptionPlan } from '@/lib/types/collections';

export async function POST() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { db } = await connectToDatabase();
    const collection = db.collection<SubscriptionPlan>('subscriptionPlans');

    const subscriptionPlans: Omit<SubscriptionPlan, '_id'>[] = [
      {
        id: 'premium_monthly',
        name: 'premiumMonthly',
        description: 'premiumMonthly',
        price: 2990,
        interval: 'monthly',
        popular: false,
        bestValue: false,
        features: [
          {
            name: 'Premium Songs',
            description: 'Access to exclusive music library',
            icon: 'Music',
          },
          {
            name: 'Studio Access',
            description: 'Create and submit your own music',
            icon: 'Mic',
          },
          {
            name: 'Advanced Stats',
            description: 'Detailed analytics and tracking',
            icon: 'BarChart3',
          },
          {
            name: 'Practice Mode',
            description: 'Practice without affecting scores',
            icon: 'Target',
          },
          {
            name: 'Custom Themes',
            description: 'Exclusive visual customization',
            icon: 'Palette',
          },
          {
            name: 'Early Access',
            description: 'Play new songs first',
            icon: 'Rocket',
          },
        ],
        benefits: [
          'Unlock all premium features',
          'Access to exclusive content',
          'Priority support',
          'Monthly billing',
        ],
        stripeProductId: 'prod_premium_monthly',
        stripePriceId: 'price_premium_monthly',
        isActive: true,
        sortOrder: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'premium_yearly',
        name: 'premiumYearly',
        description: 'premiumYearly',
        price: 23920,
        originalPrice: 29900,
        discount: 20,
        interval: 'yearly',
        popular: true,
        bestValue: false,
        features: [
          {
            name: 'Premium Songs',
            description: 'Access to exclusive music library',
            icon: 'Music',
          },
          {
            name: 'Studio Access',
            description: 'Create and submit your own music',
            icon: 'Mic',
          },
          {
            name: 'Advanced Stats',
            description: 'Detailed analytics and tracking',
            icon: 'BarChart3',
          },
          {
            name: 'Practice Mode',
            description: 'Practice without affecting scores',
            icon: 'Target',
          },
          {
            name: 'Custom Themes',
            description: 'Exclusive visual customization',
            icon: 'Palette',
          },
          {
            name: 'Early Access',
            description: 'Play new songs first',
            icon: 'Rocket',
          },
        ],
        benefits: [
          'Unlock all premium features',
          'Access to exclusive content',
          'Priority support',
          '20% discount',
          'Annual billing',
        ],
        stripeProductId: 'prod_premium_yearly',
        stripePriceId: 'price_premium_yearly',
        isActive: true,
        sortOrder: 2,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'premium_plus_monthly',
        name: 'premiumPlusMonthly',
        description: 'premiumPlusMonthly',
        price: 4990,
        interval: 'monthly',
        popular: false,
        bestValue: false,
        features: [
          {
            name: 'Premium Songs',
            description: 'Access to exclusive music library',
            icon: 'Music',
          },
          {
            name: 'Studio Access',
            description: 'Create and submit your own music',
            icon: 'Mic',
          },
          {
            name: 'Advanced Stats',
            description: 'Detailed analytics and tracking',
            icon: 'BarChart3',
          },
          {
            name: 'Practice Mode',
            description: 'Practice without affecting scores',
            icon: 'Target',
          },
          {
            name: 'Custom Themes',
            description: 'Exclusive visual customization',
            icon: 'Palette',
          },
          {
            name: 'Early Access',
            description: 'Play new songs first',
            icon: 'Rocket',
          },
          {
            name: 'Music Upload',
            description: 'Upload 20 tracks per month',
            icon: 'Upload',
          },
          {
            name: 'Creator Tools',
            description: 'Advanced creation features',
            icon: 'Sparkles',
          },
        ],
        benefits: [
          'Everything in Premium',
          'Creator tools access',
          'Music upload (20/month)',
          'Advanced analytics',
          'Monthly billing',
        ],
        stripeProductId: 'prod_premium_plus_monthly',
        stripePriceId: 'price_premium_plus_monthly',
        isActive: true,
        sortOrder: 3,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'premium_plus_yearly',
        name: 'premiumPlusYearly',
        description: 'premiumPlusYearly',
        price: 37420,
        originalPrice: 49900,
        discount: 25,
        interval: 'yearly',
        popular: false,
        bestValue: true,
        features: [
          {
            name: 'Premium Songs',
            description: 'Access to exclusive music library',
            icon: 'Music',
          },
          {
            name: 'Studio Access',
            description: 'Create and submit your own music',
            icon: 'Mic',
          },
          {
            name: 'Advanced Stats',
            description: 'Detailed analytics and tracking',
            icon: 'BarChart3',
          },
          {
            name: 'Practice Mode',
            description: 'Practice without affecting scores',
            icon: 'Target',
          },
          {
            name: 'Custom Themes',
            description: 'Exclusive visual customization',
            icon: 'Palette',
          },
          {
            name: 'Early Access',
            description: 'Play new songs first',
            icon: 'Rocket',
          },
          {
            name: 'Music Upload',
            description: 'Upload 20 tracks per month',
            icon: 'Upload',
          },
          {
            name: 'Creator Tools',
            description: 'Advanced creation features',
            icon: 'Sparkles',
          },
        ],
        benefits: [
          'Everything in Premium',
          'Creator tools access',
          'Music upload (20/month)',
          'Advanced analytics',
          '25% discount',
          'Annual billing',
        ],
        stripeProductId: 'prod_premium_plus_yearly',
        stripePriceId: 'price_premium_plus_yearly',
        isActive: true,
        sortOrder: 4,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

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
