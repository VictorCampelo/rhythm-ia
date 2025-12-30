import { PremiumService } from '@/lib/services/premium-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const features = await PremiumService.getAllPremiumFeatures();
    return NextResponse.json(createSuccessResponse(features));
  } catch (error) {
    handleServiceError(error, 'Error fetching premium features');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Internal server error'),
      { status: 500 }
    );
  }
}
