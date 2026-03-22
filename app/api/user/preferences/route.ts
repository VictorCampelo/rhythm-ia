import { getUsersCollection } from '@/lib/database/collections';
import { UserPreferences } from '@/lib/types/game-theme';
import { withAuth, withSecurity } from '@/lib/utils/api-utils';
import { NextResponse } from 'next/server';

export const GET = withSecurity(
  withAuth(async (_req, session) => {
    try {
      const usersCollection = await getUsersCollection();
      const user = await usersCollection.findOne({ email: session.user.email });

      if (!user) {
        return NextResponse.json(
          { success: false, error: 'User not found' },
          { status: 404 }
        );
      }

      const preferences: UserPreferences = user.preferences || {
        activeThemeId: 'DEFAULT',
        activeShapeId: 'DEFAULT',
      };

      return NextResponse.json({
        success: true,
        data: preferences,
      });
    } catch (error) {
      console.error('Error fetching user preferences:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch preferences' },
        { status: 500 }
      );
    }
  })
);

export const PATCH = withSecurity(
  withAuth(async (req, session) => {
    try {
      const body = await req.json();
      const updates: Partial<UserPreferences> = {};

      if (body.activeThemeId !== undefined) {
        updates.activeThemeId = body.activeThemeId;
      }

      if (body.activeShapeId !== undefined) {
        updates.activeShapeId = body.activeShapeId;
      }

      if (body.clickVolume !== undefined) {
        updates.clickVolume = body.clickVolume;
      }

      if (body.clickSoundType !== undefined) {
        updates.clickSoundType = body.clickSoundType;
      }

      const usersCollection = await getUsersCollection();
      const user = await usersCollection.findOne({ email: session.user.email });

      if (!user) {
        return NextResponse.json(
          { success: false, error: 'User not found' },
          { status: 404 }
        );
      }

      const currentPreferences: UserPreferences = user.preferences || {
        activeThemeId: 'DEFAULT',
        activeShapeId: 'DEFAULT',
      };

      const newPreferences = { ...currentPreferences, ...updates };

      await usersCollection.updateOne(
        { email: session.user.email },
        {
          $set: {
            preferences: newPreferences,
            updatedAt: new Date(),
          },
        }
      );

      return NextResponse.json({
        success: true,
        data: newPreferences,
      });
    } catch (error) {
      console.error('Error updating user preferences:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to update preferences' },
        { status: 500 }
      );
    }
  })
);
