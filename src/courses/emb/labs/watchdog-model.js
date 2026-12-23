export const watchdogWindow = [70, 120];
export const watchdogHorizon = 400;

/**
 * Watchdog count after a good refresh at 0 ms.
 * A runaway loop runs the refresh instruction itself, every 20 ms.
 */
export function watchdogRun({ fault = 'none', refresher = 'timer', every = 90, windowed = true }) {
  const [earliest, latest] = watchdogWindow;
  const gap = fault === 'runaway' ? 20 : fault === 'valve' && refresher === 'supervisor' ? Infinity : every;
  const refreshes = [];
  for (let last = 0; last + Math.min(gap, latest) <= watchdogHorizon; last += gap) {
    if (gap > latest) return { refreshes, reset: { at: last + latest, reason: 'late' } };
    refreshes.push(last + gap);
    if (windowed && gap < earliest) return { refreshes, reset: { at: last + gap, reason: 'early' } };
  }
  return { refreshes, reset: null };
}
