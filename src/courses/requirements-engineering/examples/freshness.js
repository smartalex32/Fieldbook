// This deterministic model uses nonnegative integer milliseconds from one replay clock.
const maxCurrentAgeMs = 120_000;

export function classifyFreshness(acquiredAtMs, evaluatedAtMs) {
  if (!Number.isSafeInteger(acquiredAtMs) || !Number.isSafeInteger(evaluatedAtMs)
      || acquiredAtMs < 0 || evaluatedAtMs < acquiredAtMs) {
    return 'Unknown';
  }

  const ageMs = evaluatedAtMs - acquiredAtMs;
  return ageMs <= maxCurrentAgeMs ? 'Current' : 'Stale';
}
