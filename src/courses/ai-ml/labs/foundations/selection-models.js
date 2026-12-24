import { mean, random } from './numeric.js';

export const trueAccuracy = 0.8;
const repeats = 120;
// The search on screen. Its winning scores stay close to the average over the repeats.
const shownRepeat = 363;

// Every candidate has the same true accuracy, so any difference between their scores is luck.
// Each has its own seed, which keeps its results in place when more candidates join.
function validationScore(candidate, cases, repeat) {
  const uniform = random(977 + candidate * 7919 + repeat * 104729);
  for (let warmup = 0; warmup < 4; warmup++) uniform();
  let correct = 0;
  for (let i = 0; i < cases; i++) correct += Number(uniform() < trueAccuracy);
  return correct / cases;
}

/** Scores equal candidates on one validation set and picks the highest, then repeats to find the average winner. */
export function winnerStudy(candidates, cases) {
  const round = repeat => Array.from({ length: candidates }, (_, i) => validationScore(i, cases, repeat));
  const scores = round(shownRepeat);
  const winner = scores.indexOf(Math.max(...scores));
  const searches = Array.from({ length: repeats }, (_, repeat) => round(repeat + 1));
  return {
    scores, winner,
    // The same winner scored once more, on cases that played no part in choosing it.
    fresh: validationScore(winner, cases, repeats + 1),
    averageWinner: mean(searches.map(found => Math.max(...found))),
    // Each repeat's winner scored again on cases that played no part in its search.
    averageFresh: mean(searches.map((found, repeat) => validationScore(found.indexOf(Math.max(...found)), cases, repeats + 2 + repeat))),
  };
}

/** Half-width of a split-conformal interval. Too few calibration residuals cannot support the coverage. */
export function conformalRadius(residuals, miss) {
  const rank = Math.ceil((residuals.length + 1) * (1 - miss) - 1e-9);
  return residuals.toSorted((a, b) => a - b)[rank - 1] ?? Infinity;
}

/** Accuracy on `draws` test sets of the same size, resampled with replacement. */
export function bootstrapAccuracies(correct, total, draws) {
  const uniform = random(5521);
  return Array.from({ length: draws }, () => {
    let hits = 0;
    for (let i = 0; i < total; i++) hits += Number(uniform() * total < correct);
    return hits / total;
  });
}
