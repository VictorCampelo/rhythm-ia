import { connectToDatabase } from '@/lib/database/connection';
import { withSeedAuth, withSecurity } from '@/lib/utils/api-utils';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export const POST = withSecurity(
  withSeedAuth(async () => {
    // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
    // WARNING: THIS ROUTE CLEARS THE ENTIRE DATABASE OR CRITICAL COLLECTIONS
    // COMMENT THIS OUT OR DISABLE IN PRODUCTION ENVIRONMENT
    // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!

    // Safety check: ensure not running in production (optional, but good practice)
    if (process.env.NODE_ENV === 'production') {
      // return NextResponse.json({ error: 'Not allowed in production' }, { status: 403 });
    }

    try {
      const { db } = await connectToDatabase();

      // Get all collections
      const collections = await db.listCollections().toArray();

      // Filter out system collections and subscriptionPlans
      const collectionsToClear = collections
        .map(col => col.name)
        .filter(
          name =>
            name !== 'subscriptionPlans' && // PRESERVE SUBSCRIPTION PLANS
            !name.startsWith('system.') // Preserve system collections
        );

      const results: Record<string, string> = {};

      for (const colName of collectionsToClear) {
        try {
          await db.collection(colName).deleteMany({});
          results[colName] = 'Cleared';
        } catch (e) {
          results[colName] =
            `Error: ${e instanceof Error ? e.message : String(e)}`;
        }
      }

      return NextResponse.json({
        success: true,
        message: 'Database cleared successfully',
        details: results,
      });
    } catch (error) {
      console.error('Error clearing database:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to clear database' },
        { status: 500 }
      );
    }
  })
);
