// All values are durations in working days on the same calendar and under fixed scope.
export function pertEstimate(optimistic, mostLikely, pessimistic) {
  if (![optimistic, mostLikely, pessimistic].every(Number.isFinite)
      || optimistic < 0 || optimistic > mostLikely || mostLikely > pessimistic) {
    throw new RangeError('Expected finite working days with 0 ≤ optimistic ≤ most likely ≤ pessimistic.');
  }

  return {
    expected: (optimistic + 4 * mostLikely + pessimistic) / 6,
    spread: (pessimistic - optimistic) / 6,
  };
}
