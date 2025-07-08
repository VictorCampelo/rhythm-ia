import { GameResult } from "../shared/auth";
import { ClickablePoint } from "../shared/types";
import { GameState, defaultSettings } from "../game-state";

export function validateGameResult(
  clientResult: Omit<GameResult, "id" | "userId" | "createdAt" | "playedAt">,
  noteData: any[],
  challengeToken: string
): boolean {

  const tempGameState = new GameState(
    noteData,
    clientResult.difficulty === "mobile",
    challengeToken,
    defaultSettings
  );
  const serverPoints = tempGameState.getPoints();

  let serverScore = 0;
  let serverCombo = 0;
  let serverMaxCombo = 0;
  let serverTotalHits = 0;
  let serverTotalAttempts = 0;

  const hitStats = { ...clientResult.notes };

  for (const point of serverPoints) {
    let outcome: string | null = null;
    if (hitStats.perfect > 0) { outcome = 'perfect'; hitStats.perfect--; }
    else if (hitStats.good > 0) { outcome = 'good'; hitStats.good--; }
    else if (hitStats.ok > 0) { outcome = 'ok'; hitStats.ok--; }
    else if (hitStats.early > 0) { outcome = 'early'; hitStats.early--; }
    else if (hitStats.miss > 0) { outcome = 'miss'; hitStats.miss--; }

    serverTotalAttempts++;
    if (outcome && outcome !== 'miss' && outcome !== 'early') {
      serverTotalHits++;
    }

    if (outcome === 'miss' || outcome === 'early' || !outcome) {
      serverCombo = 0;
      continue;
    }

    serverCombo++;
    if (serverCombo > serverMaxCombo) {
      serverMaxCombo = serverCombo;
    }

    let basePoints = 0;
    if (outcome === 'perfect') basePoints = 1000;
    else if (outcome === 'good') basePoints = 600;
    else if (outcome === 'ok') basePoints = 300;

    const comboMultiplier = 1 + Math.floor(serverCombo / 3) * 0.2;
    serverScore += Math.floor(basePoints * comboMultiplier);
  }

  const serverAccuracy = serverTotalAttempts > 0 ? (serverTotalHits / serverTotalAttempts) * 100 : 100;

  const scoreMargin = 10; // Allow small discrepancies
  const accuracyMargin = 1;

  if (Math.abs(clientResult.score - serverScore) > scoreMargin) {
    console.warn(`Score mismatch: client=${clientResult.score}, server=${serverScore}`);
    return false;
  }
  if (Math.abs(clientResult.accuracy - serverAccuracy) > accuracyMargin) {
    console.warn(`Accuracy mismatch: client=${clientResult.accuracy}, server=${serverAccuracy}`);
    return false;
  }
  if (clientResult.maxCombo !== serverMaxCombo) {
    console.warn(`Max combo mismatch: client=${clientResult.maxCombo}, server=${serverMaxCombo}`);
    return false;
  }

  return true;
}
