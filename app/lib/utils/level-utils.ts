export function calculateLevel(totalScore: number) {
  // New formula: totalScore = 25000 * (level - 1)^2
  // (level - 1)^2 = totalScore / 25000
  // level - 1 = sqrt(totalScore / 25000)
  // level = sqrt(totalScore / 25000) + 1

  if (totalScore <= 0) return 1;
  const level = Math.floor(Math.sqrt(totalScore / 25000) + 1);
  return Math.max(1, level);
}

export function getExpForLevel(level: number) {
  if (level <= 1) return 0;
  return Math.floor(25000 * Math.pow(level - 1, 2));
}

export function getLevelProgress(totalScore: number) {
  const currentLevel = calculateLevel(totalScore);
  const currentLevelExp = getExpForLevel(currentLevel);
  const nextLevelExp = getExpForLevel(currentLevel + 1);

  const needed = nextLevelExp - currentLevelExp;
  const currentStr = totalScore - currentLevelExp;

  return {
    level: currentLevel,
    currentExp: totalScore,
    currentLevelExp,
    nextLevelExp,
    percentage: Math.min(100, Math.max(0, (currentStr / needed) * 100)),
    remaining: nextLevelExp - totalScore,
  };
}
