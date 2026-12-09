const losses = [0, 4, 12];

// Percentiles use the first loss whose cumulative share reaches the target.
function summarize(probabilities) {
  function percentile(level) {
    let cumulative = 0;
    return losses.find((_, index) => {
      cumulative += probabilities[index];
      return cumulative >= level - 1e-12;
    });
  }
  return {
    mean: losses.reduce((mean, loss, index) => mean + loss * probabilities[index], 0),
    p10: percentile(0.10),
    p90: percentile(0.90),
    exceedance: probabilities[2], // 12 bench h is the only loss above 8 h.
  };
}

// A 32-bit linear congruential sequence for repeatable teaching simulations.
export function simulateOutages(seed, trials, severeProbability) {
  const exact = [0.8 - severeProbability, 0.2, severeProbability];
  const counts = [0, 0, 0];
  const firstDraws = [];
  let state = seed;
  for (let i = 0; i < trials; i++) {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    const u = state / 2 ** 32;
    const index = u < exact[0] ? 0 : u < 1 - severeProbability ? 1 : 2;
    counts[index]++;
    if (i < 8) firstDraws.push({ trial: i + 1, u, loss: losses[index] });
  }
  const observed = counts.map(count => count / trials);
  return {
    rows: losses.map((loss, i) => ({ loss, exact: exact[i], count: counts[i], observed: observed[i] })),
    firstDraws,
    model: summarize(exact),
    sample: summarize(observed),
  };
}
