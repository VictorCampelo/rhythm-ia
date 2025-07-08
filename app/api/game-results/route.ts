import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { GameResultService } from "@/lib/services/game-result-service";
import { UserStatsService } from "@/lib/services/user-stats-service";
import { GameResult } from "@/lib/types/auth";
import { MusicService } from "@/lib/services/music-service";
import { getGameChallengesCollection } from "@/lib/database/collections";
import { validateGameResult } from "@/lib/game-processing/server-validator";
import crypto from "crypto";

const GAME_SECRET = process.env.GAME_SECRET_KEY || "default-secret-key-change-in-production";
const MAX_SCORE_VARIANCE = 0.15;
const MAX_ACCURACY_VARIANCE = 0.1;
const MIN_PLAY_TIME = 10000;
const MAX_REASONABLE_SCORE_PER_SECOND = 2000;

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

function decryptChallenge(encryptedChallenge: string): SecureGameChallenge | null {
  try {
    const parts = encryptedChallenge.split(':');
    if (parts.length !== 2) return null;

    const iv = Buffer.from(parts[0], 'hex');
    const encryptedData = parts[1];

    const decipher = crypto.createDecipheriv('aes-256-cbc', crypto.scryptSync(GAME_SECRET, 'salt', 32), iv);
    let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return JSON.parse(decrypted);
  } catch (error) {
    return null;
  }
}

function validateTimingConstraints(
  challenge: SecureGameChallenge,
  gameData: Omit<GameResult, "id" | "userId" | "createdAt">,
  submissionTime: number
): boolean {
  const playDuration = submissionTime - challenge.startTime;
  const minExpectedDuration = challenge.songDuration * 0.8;
  const maxExpectedDuration = challenge.songDuration * 1.5;

  if (playDuration < minExpectedDuration || playDuration > maxExpectedDuration) {
    console.warn(`Invalid play duration: ${playDuration}ms, expected: ${minExpectedDuration}-${maxExpectedDuration}ms`);
    return false;
  }

  if (playDuration < MIN_PLAY_TIME) {
    console.warn(`Play time too short: ${playDuration}ms`);
    return false;
  }

  const scorePerSecond = gameData.score / (playDuration / 1000);
  if (scorePerSecond > MAX_REASONABLE_SCORE_PER_SECOND) {
    console.warn(`Unrealistic score rate: ${scorePerSecond} points/second`);
    return false;
  }

  return true;
}

function validateScoreConstraints(
  challenge: SecureGameChallenge,
  gameData: Omit<GameResult, "id" | "userId" | "createdAt">
): boolean {
  const totalNotes = Object.values(gameData.notes).reduce((a, b) => a + b, 0);

  if (Math.abs(totalNotes - challenge.noteCount) > 2) {
    console.warn(`Note count mismatch: got ${totalNotes}, expected ${challenge.noteCount}`);
    return false;
  }

  const scoreVariance = Math.abs(gameData.score - challenge.expectedMinScore) / challenge.expectedMinScore;
  if (scoreVariance > MAX_SCORE_VARIANCE && gameData.score > challenge.expectedMaxScore) {
    console.warn(`Score too high: ${gameData.score}, max expected: ${challenge.expectedMaxScore}`);
    return false;
  }

  const accuracyVariance = Math.abs(gameData.accuracy - 100);
  if (gameData.accuracy > 100 || accuracyVariance > MAX_ACCURACY_VARIANCE * 100) {
    console.warn(`Invalid accuracy: ${gameData.accuracy}%`);
    return false;
  }

  const perfectRatio = gameData.notes.perfect / totalNotes;
  const goodRatio = gameData.notes.good / totalNotes;
  const okRatio = gameData.notes.ok / totalNotes;

  if (perfectRatio > 0.95 && gameData.accuracy < 98) {
    console.warn(`Inconsistent perfect ratio vs accuracy`);
    return false;
  }

  if (gameData.maxCombo > totalNotes) {
    console.warn(`Max combo exceeds total notes: ${gameData.maxCombo} > ${totalNotes}`);
    return false;
  }

  return true;
}

function validateSequentialIntegrity(gameData: Omit<GameResult, "id" | "userId" | "createdAt">): boolean {
  const { perfect, good, ok, early, miss } = gameData.notes;
  const totalHits = perfect + good + ok;
  const totalAttempts = perfect + good + ok + early + miss;

  const calculatedAccuracy = totalAttempts > 0 ? (totalHits / totalAttempts) * 100 : 100;
  const accuracyDiff = Math.abs(calculatedAccuracy - gameData.accuracy);

  if (accuracyDiff > 1) {
    console.warn(`Accuracy calculation mismatch: ${calculatedAccuracy} vs ${gameData.accuracy}`);
    return false;
  }

  if (gameData.maxCombo > totalHits) {
    console.warn(`Max combo exceeds total hits: ${gameData.maxCombo} > ${totalHits}`);
    return false;
  }

  const baseScore = perfect * 1000 + good * 600 + ok * 300;
  if (gameData.score > baseScore * 2) {
    console.warn(`Score too high compared to base calculation: ${gameData.score} > ${baseScore * 2}`);
    return false;
  }

  return true;
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const gameData: Omit<GameResult, "id" | "userId" | "createdAt"> = body;
    const submissionTime = Date.now();

    if (!gameData.challengeToken) {
      return NextResponse.json(
        { error: "Missing challenge token" },
        { status: 400 }
      );
    }

    const challenge = decryptChallenge(gameData.challengeToken);
    if (!challenge) {
      return NextResponse.json(
        { error: "Invalid challenge token" },
        { status: 400 }
      );
    }

    if (challenge.userId !== session.user.email) {
      return NextResponse.json(
        { error: "Challenge token user mismatch" },
        { status: 400 }
      );
    }

    if (challenge.songId !== gameData.songId) {
      return NextResponse.json(
        { error: "Challenge token song mismatch" },
        { status: 400 }
      );
    }

    if (!validateSequentialIntegrity(gameData)) {
      return NextResponse.json(
        { error: "Game data integrity validation failed" },
        { status: 400 }
      );
    }

    if (!validateTimingConstraints(challenge, gameData, submissionTime)) {
      return NextResponse.json(
        { error: "Timing validation failed" },
        { status: 400 }
      );
    }

    if (!validateScoreConstraints(challenge, gameData)) {
      return NextResponse.json(
        { error: "Score validation failed" },
        { status: 400 }
      );
    }

    if (!gameData.songId.startsWith("uploaded-")) {
      const music = await MusicService.getMusicById(gameData.songId);
      if (!music || !music.jsonUrl) {
        return NextResponse.json(
          { error: "Invalid song data" },
          { status: 400 },
        );
      }

      try {
        const challenges = await getGameChallengesCollection();
        const dbChallenge = await challenges.findOne({
          token: gameData.challengeToken,
          userId: session.user.email,
          songId: gameData.songId,
          used: false,
        });

        if (!dbChallenge) {
          return NextResponse.json(
            { error: "Challenge token not found or already used" },
            { status: 400 }
          );
        }

        const requestUrl = new URL(request.url);
        const baseUrl = `${requestUrl.protocol}//${requestUrl.host}`;
        const fullJsonUrl = new URL(music.jsonUrl, baseUrl).toString();

        const response = await fetch(fullJsonUrl);

        if (!response.ok) {
          console.error(
            `Failed to fetch note data for validation from ${fullJsonUrl}. Status: ${response.status}`
          );
          return NextResponse.json(
            { error: "Could not retrieve song data for validation" },
            { status: 500 }
          );
        }

        const noteData = await response.json();

        if (!Array.isArray(noteData)) {
          return NextResponse.json(
            { error: "Invalid note data format" },
            { status: 400 }
          );
        }

        if (!validateGameResult(gameData, noteData, dbChallenge.token)) {
          return NextResponse.json(
            { error: "Server-side game result validation failed" },
            { status: 400 }
          );
        }

        await challenges.updateOne(
          { _id: dbChallenge._id },
          { $set: { used: true, completedAt: new Date() } }
        );
      } catch (e) {
        console.error(`Could not validate song ${gameData.songId}`, e);
        return NextResponse.json(
          { error: "Could not validate game result" },
          { status: 500 },
        );
      }
    }

    const savedResult = await GameResultService.saveGameResult({
      userId: session.user.email,
      ...gameData,
    });

    await UserStatsService.updateStats(session.user.email, savedResult);

    return NextResponse.json({
      ...savedResult,
      challengeToken: undefined,
    });
  } catch (error) {
    console.error("Error saving game result:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "history";
    const limit = parseInt(searchParams.get("limit") || "5");
    const page = parseInt(searchParams.get("page") || "1");

    if (type === "best") {
      const results = await GameResultService.getUserBestScores(
        session.user.email
      );
      return NextResponse.json({ results, total: results.length });
    } else {
      const paginatedResults = await GameResultService.getUserGameHistory(
        session.user.email,
        limit,
        page
      );
      return NextResponse.json(paginatedResults);
    }
  } catch (error) {
    console.error("Error fetching game results:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
