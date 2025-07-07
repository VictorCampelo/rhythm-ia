import { GameResult } from "@/lib/types/auth";
import { ClickablePoint } from "@/lib/shared/types";

const HASH_VERSION = "1";

function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return hash.toString(16);
}

export function createResultHasher() {
  let runningHash = "";

  function update(part: string) {
    runningHash = simpleHash(runningHash + part);
  }

  function getFinalHash() {
    return `${HASH_VERSION}:${runningHash}`;
  }

  return { update, getFinalHash };
}

export function generateServerHash(
  gameResult: Omit<GameResult, "id" | "userId" | "createdAt" | "playedAt">,
  points: ClickablePoint[]
): string {
  const hasher = createResultHasher();

  const sortedPoints = [...points].sort((a, b) => a.time - b.time);

  let p = gameResult.notes.perfect;
  let g = gameResult.notes.good;
  let o = gameResult.notes.ok;
  let m = gameResult.notes.miss;
  let e = gameResult.notes.early;

  for (const point of sortedPoints) {
    let outcome = "miss";
    if (p > 0) {
      outcome = "perfect";
      p--;
    } else if (g > 0) {
      outcome = "good";
      g--;
    } else if (o > 0) {
      outcome = "ok";
      o--;
    } else if (e > 0) {
      outcome = "early";
      e--;
    } else {
      m--;
    }
    hasher.update(`${point.id}-${outcome}`);
  }

  hasher.update(`score:${gameResult.score}`);
  hasher.update(`maxCombo:${gameResult.maxCombo}`);

  return hasher.getFinalHash();
}
