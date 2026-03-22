import { authOptions } from '@/lib/auth';
import { connectToDatabase } from '@/lib/database/connection';
import { getUserPremiumFeatures } from '@/lib/services/user-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { isRateLimited, rateLimitResponse } from '@/lib/utils/rate-limiter';
import { withSecurity } from '@/lib/utils/api-utils';
import { getServerSession } from 'next-auth/next';
import { NextRequest, NextResponse } from 'next/server';

interface StudioSubmission {
  title: string;
  artist: string;
  genre: string;
  duration: number;
  bpm: number;
  difficulty: 'easy' | 'medium' | 'hard';
  notesData: {
    easy: any[];
    medium: any[];
    hard: any[];
  };
  tags: string[];
  audioUrl?: string;
  coverArt?: string;
}

export const POST = withSecurity(async (request: NextRequest) => {
  try {
    const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
    const ratelimit = isRateLimited(ip, 5, 60000); // 5 submissions per minute
    if (!ratelimit.success) {
      return rateLimitResponse(ratelimit.retryAfter);
    }

    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Unauthorized'),
        { status: 401 }
      );
    }

    // Check if user has studio access
    const premiumFeatures = await getUserPremiumFeatures(session.user.email);
    if (!premiumFeatures.includes('studio_access')) {
      return NextResponse.json(
        createErrorResponse(
          'FORBIDDEN',
          'Studio access required. Purchase studio access in the store.'
        ),
        { status: 403 }
      );
    }

    const submissionData: StudioSubmission = await request.json();

    // Validate required fields
    const requiredFields = [
      'title',
      'artist',
      'genre',
      'duration',
      'bpm',
      'difficulty',
      'notesData',
    ];
    for (const field of requiredFields) {
      if (!submissionData[field as keyof StudioSubmission]) {
        return NextResponse.json(
          createErrorResponse(
            'BAD_REQUEST',
            `Missing required field: ${field}`
          ),
          { status: 400 }
        );
      }
    }

    // Validate notes data structure
    if (
      !submissionData.notesData.easy ||
      !submissionData.notesData.medium ||
      !submissionData.notesData.hard
    ) {
      return NextResponse.json(
        createErrorResponse('BAD_REQUEST', 'Invalid notes data structure'),
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();

    // Create submission document
    const submission = {
      ...submissionData,
      submittedBy: session.user.email,
      submittedAt: new Date(),
      status: 'pending_review',
      reviewNotes: null,
      reviewedBy: null,
      reviewedAt: null,
      isApproved: false,
      isPublished: false,
      submissionId: `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };

    // Insert into submissions collection
    await db.collection('musicSubmissions').insertOne(submission);

    // Update user's submission count
    await db.collection('users').updateOne(
      { email: session.user.email },
      {
        $inc: { submissionCount: 1 },
        $set: { lastSubmissionAt: new Date() },
      },
      { upsert: true }
    );

    return NextResponse.json(
      createSuccessResponse({
        submissionId: submission.submissionId,
        message: 'Music submitted successfully for review',
      })
    );
  } catch (error) {
    handleServiceError(error, 'Error submitting music');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to submit music'),
      { status: 500 }
    );
  }
});

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Unauthorized'),
        { status: 401 }
      );
    }

    const { db } = await connectToDatabase();

    // Get user's submissions
    const submissions = await db
      .collection('musicSubmissions')
      .find({ submittedBy: session.user.email })
      .sort({ submittedAt: -1 })
      .limit(50)
      .toArray();

    return NextResponse.json(
      createSuccessResponse({
        submissions: submissions.map(sub => ({
          submissionId: sub.submissionId,
          title: sub.title,
          artist: sub.artist,
          genre: sub.genre,
          difficulty: sub.difficulty,
          status: sub.status,
          submittedAt: sub.submittedAt,
          reviewNotes: sub.reviewNotes,
          isApproved: sub.isApproved,
          isPublished: sub.isPublished,
        })),
      })
    );
  } catch (error) {
    handleServiceError(error, 'Error fetching submissions');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to fetch submissions'),
      { status: 500 }
    );
  }
}
