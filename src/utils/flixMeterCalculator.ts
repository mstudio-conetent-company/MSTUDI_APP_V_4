/**
 * FlixMeter Score Calculation Engine
 * Calculates a weighted average user rating score (Bayesian average) to prevent review manipulation.
 *
 * Formula:
 * Weighted Rating (WR) = (v / (v + m)) * R + (m / (v + m)) * C
 *
 * Where:
 * - R = Average user rating for the movie
 * - v = Number of votes/ratings for the movie
 * - m = Minimum votes required to be listed (default: 10 votes)
 * - C = Mean vote across the entire catalog (default: 7.0 / 10)
 */

export interface UserRating {
  userId: string;
  rating: number; // 1 to 10
  timestamp?: string;
}

export interface FlixMeterResult {
  rawAverage: number;
  weightedScore: number; // Out of 10
  percentageScore: number; // Out of 100%
  totalVotes: number;
  distribution: {
    [star: number]: number;
  };
  verdict: "Masterpiece" | "Super Hit" | "Fresh" | "Average" | "Rotten";
}

export function calculateFlixMeterScore(
  ratings: UserRating[],
  minVotesThreshold: number = 10,
  globalCatalogMean: number = 7.0
): FlixMeterResult {
  if (!ratings || ratings.length === 0) {
    return {
      rawAverage: 0,
      weightedScore: 0,
      percentageScore: 0,
      totalVotes: 0,
      distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0 },
      verdict: "Average"
    };
  }

  const totalVotes = ratings.length;
  const sumRatings = ratings.reduce((acc, r) => acc + Math.min(10, Math.max(1, r.rating)), 0);
  const rawAverage = sumRatings / totalVotes;

  // Distribution breakdown calculation
  const distribution: { [key: number]: number } = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0 };
  ratings.forEach(r => {
    const rounded = Math.round(Math.min(10, Math.max(1, r.rating)));
    distribution[rounded] = (distribution[rounded] || 0) + 1;
  });

  // Bayesian Weighted Rating Formula
  const v = totalVotes;
  const m = minVotesThreshold;
  const R = rawAverage;
  const C = globalCatalogMean;

  const weightedScoreRaw = (v / (v + m)) * R + (m / (v + m)) * C;
  const weightedScore = parseFloat(weightedScoreRaw.toFixed(1));
  const percentageScore = Math.round((weightedScore / 10) * 100);

  let verdict: FlixMeterResult["verdict"] = "Average";
  if (weightedScore >= 8.5) verdict = "Masterpiece";
  else if (weightedScore >= 7.5) verdict = "Super Hit";
  else if (weightedScore >= 6.0) verdict = "Fresh";
  else if (weightedScore >= 4.5) verdict = "Average";
  else verdict = "Rotten";

  return {
    rawAverage: parseFloat(rawAverage.toFixed(1)),
    weightedScore,
    percentageScore,
    totalVotes,
    distribution,
    verdict
  };
}
