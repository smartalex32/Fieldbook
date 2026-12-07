// Half-open edges, in source-image pixels. Degenerate union has no meaningful IoU.
export function boxIou([ax0, ay0, ax1, ay1], [bx0, by0, bx1, by1]) {
  const width = Math.max(0, Math.min(ax1, bx1) - Math.max(ax0, bx0));
  const height = Math.max(0, Math.min(ay1, by1) - Math.max(ay0, by0));
  const intersection = width * height;
  const union = (ax1 - ax0) * (ay1 - ay0) + (bx1 - bx0) * (by1 - by0) - intersection;
  return union ? intersection / union : null;
}

export const referenceBoxes = [[0, 0, 4, 4], [6, 0, 10, 4]];
export const predictionBoxes = [
  { score: 0.95, box: [0, 0, 4, 4] },
  { score: 0.85, box: [0, 0, 3, 4] },
  { score: 0.70, box: [6, 0, 9, 4] },
  { score: 0.45, box: [2, 5, 5, 8] },
];

// One image and class. Stable sort preserves input order for ties.
export function rankDetections(predictions, truth, minimumIou) {
  const used = new Set();
  let truePositives = 0;
  let gain = 0;
  const points = [...predictions].sort((a, b) => b.score - a.score).map((prediction, rank) => {
    let best = null;
    let bestOverlap = -1;
    for (const [index, reference] of truth.entries()) {
      if (used.has(index)) continue;
      const overlap = boxIou(prediction.box, reference);
      if (overlap !== null && overlap >= minimumIou && overlap > bestOverlap) {
        best = index;
        bestOverlap = overlap;
      }
    }
    if (best !== null) {
      used.add(best);
      truePositives++;
      gain += truePositives / (rank + 1);
    }
    return {
      ...prediction, match: best, truePositives,
      precision: truePositives / (rank + 1),
      recall: truth.length ? truePositives / truth.length : null,
    };
  });

  return { points, ap: truth.length ? gain / truth.length : null };
}

export function operatingPoint(points, truthCount, confidence) {
  const selected = points.filter(point => point.score >= confidence);
  const truePositive = selected.at(-1)?.truePositives ?? 0;
  return {
    truePositive, falsePositive: selected.length - truePositive, falseNegative: truthCount - truePositive,
    precision: selected.length ? truePositive / selected.length : null,
    recall: truthCount ? truePositive / truthCount : null,
  };
}
