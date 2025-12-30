import { connectToDatabase } from '@/lib/database/connection';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { SubscriptionPlan } from '@/lib/types/collections';
import { handleServiceError } from '@/lib/utils/error-handler';
import { NextResponse } from 'next/server';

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

    return NextResponse.json(
      createSuccessResponse({
        plans: formattedPlans,
        total: formattedPlans.length,
      })
    );
  } catch (error) {
    handleServiceError(error, 'Error fetching subscription plans');
    return NextResponse.json(
      createErrorResponse(
        'INTERNAL_ERROR',
        'Failed to fetch subscription plans'
      ),
      { status: 500 }
    );
  }
}

export async function POST() {
  return NextResponse.json(
    createErrorResponse('METHOD_NOT_ALLOWED', 'Method not allowed'),
    { status: 405 }
  );
}

export async function PUT() {
  return NextResponse.json(
    createErrorResponse('METHOD_NOT_ALLOWED', 'Method not allowed'),
    { status: 405 }
  );
}

export async function DELETE() {
  return NextResponse.json(
    createErrorResponse('METHOD_NOT_ALLOWED', 'Method not allowed'),
    { status: 405 }
  );
}
