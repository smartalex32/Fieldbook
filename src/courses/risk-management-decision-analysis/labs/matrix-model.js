// Two invented risks. A is rare and severe. B sits in the middle cell of the matrix, whose bands
// run from 1% to 10% per shift and from 1 h to 10 h of lost bench time.
export const severe = { likelihoodRank: 1, severityRank: 3, chance: 0.005, hours: 24 };
export const middle = { likelihoodRank: 2, severityRank: 2 };

/** Scores from rank codes beside the average loss from the estimates. Only the third severity code can be changed. */
export function compareRisks(topSeverityCode, chance, hours) {
  const codes = [1, 2, topSeverityCode];
  const scores = { a: severe.likelihoodRank * codes[severe.severityRank - 1], b: middle.likelihoodRank * codes[middle.severityRank - 1] };
  const losses = { a: severe.chance * severe.hours, b: chance * hours };
  return { scores, losses, byScore: larger(scores), byLoss: larger(losses) };
}

function larger({ a, b }) {
  if (Math.abs(a - b) < 1e-9) return 'tie';
  return a > b ? 'A' : 'B';
}
