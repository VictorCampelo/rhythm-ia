import { NextResponse } from "next/server";
import { MusicService } from "@/lib/services/music-service";
import { getMusicsCollection } from "@/lib/database/collections";

export async function GET() {
  try {
    const musicsCollection = await getMusicsCollection();

    const result = await musicsCollection.updateMany(
      { seasonId: { $exists: false } },
      { $set: { seasonId: "season-1", updatedAt: new Date() } }
    );

    return NextResponse.json({
      message: 'Music seasons updated successfully!',
      updatedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error('Update failed:', error);
    return NextResponse.json(
      { message: 'Failed to update music seasons.' },
      { status: 500 },
    );
  }
}
