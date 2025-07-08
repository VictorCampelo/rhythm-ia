import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { getGameChallengesCollection } from "@/lib/database/collections";
import { MusicService } from "@/lib/services/music-service";
import crypto from "crypto";

const GAME_SECRET = process.env.GAME_SECRET_KEY || "default-secret-key-change-in-production";

interface SecureGameChallenge {
  songId: string;
  userId: string;
  startTime: number;
  noteCount: number;
  songDuration: number;
  difficulty: string;
  expectedMinScore: number;
  expectedMaxScore: number;
}

function encryptChallenge(challenge: SecureGameChallenge): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-cbc', crypto.scryptSync(GAME_SECRET, 'salt', 32), iv);
  let encrypted = cipher.update(JSON.stringify(challenge), 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
}

function calculateExpectedScores(noteCount: number, difficulty: string): { min: number; max: number } {
  const baseScorePerNote = 800;
  const difficultyMultiplier = difficulty === "mobile" ? 0.8 : 1.0;

  const minScore = Math.floor(noteCount * baseScorePerNote * 0.3 * difficultyMultiplier);
  const maxScore = Math.floor(noteCount * baseScorePerNote * 1.8 * difficultyMultiplier);

  return { min: minScore, max: maxScore };
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { songId, difficulty = "desktop", isUploaded } = await request.json();

    if (!songId) {
      return NextResponse.json({ error: "Song ID is required" }, { status: 400 });
    }

    let noteCount = 0;
    let songDuration = 180000;

    if (isUploaded) {
      // For uploaded songs, we don't have server-side note data yet.
      // We use estimated values for now. The final validation will be more robust.
      noteCount = 150; // Average estimate
      songDuration = 180000; // 3 minutes default
    } else {
      const music = await MusicService.getMusicById(songId);
      if (!music || !music.jsonUrl) {
        return NextResponse.json({ error: "Song not found" }, { status: 404 });
      }

      try {
        const requestUrl = new URL(request.url);
        const baseUrl = `${requestUrl.protocol}//${requestUrl.host}`;
        const fullJsonUrl = new URL(music.jsonUrl, baseUrl).toString();

        const response = await fetch(fullJsonUrl);
        if (!response.ok) {
          throw new Error(`Failed to fetch song data: ${response.status}`);
        }

        const noteData = await response.json();
        if (Array.isArray(noteData)) {
          noteCount = noteData.length;
        }

        songDuration = 180000;
      } catch (error) {
        console.error("Error fetching song data:", error);
        return NextResponse.json(
          { error: "Could not load song data" },
          { status: 500 }
        );
      }
    }

    const startTime = Date.now();
    const expectedScores = calculateExpectedScores(noteCount, difficulty);

    const challenge: SecureGameChallenge = {
      songId,
      userId: session.user.email,
      startTime,
      noteCount,
      songDuration,
      difficulty,
      expectedMinScore: expectedScores.min,
      expectedMaxScore: expectedScores.max,
    };

    const encryptedChallenge = encryptChallenge(challenge);
    const challengeId = crypto.randomUUID();

    const challenges = await getGameChallengesCollection();

    await challenges.deleteMany({
      userId: session.user.email,
      songId,
      used: false,
      createdAt: { $lt: new Date(Date.now() - 300000) }
    });

    await challenges.insertOne({
      token: encryptedChallenge,
      userId: session.user.email,
      songId,
      used: false,
      createdAt: new Date(),
      expires: new Date(Date.now() + 600000),
    });

    return NextResponse.json({
      challengeToken: encryptedChallenge,
      challengeId,
      expiresIn: 600000,
      songMetadata: {
        noteCount,
        songDuration,
        difficulty,
        expectedScoreRange: expectedScores,
      },
    });
  } catch (error) {
    console.error("Error creating game challenge:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
