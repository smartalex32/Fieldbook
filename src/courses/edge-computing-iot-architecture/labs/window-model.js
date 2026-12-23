// Readings of N07 grouped into 5-minute windows by the time they were measured.
// Minutes count from 13:00. Each reading takes 0.2 minutes to arrive, except the one from 13:24.
const levels = [560, 563, 568, 576, 592, 602, 611, 620, 629, 635, 640, 644, 646, 647, 648];
export const windowMinutes = 5;
export const readings = levels.map((mm, index) => ({ minute: 20 + index, mm, arrives: index === 4 ? 29.4 : 20.2 + index }));
export const latePolicies = { drop: 'Drop', correct: 'Correct', store: 'Store apart' };

const rate = group => group.length < 2 ? null : (group.at(-1).mm - group[0].mm) / (group.at(-1).minute - group[0].minute);
const byMinute = group => group.toSorted((a, b) => a.minute - b.minute);

/** What the gateway knows at `now`. `wait` is how far the watermark stays behind the newest reading. */
export function windowState({ now, wait, policy }) {
  if (!Number.isFinite(now) || !(wait >= 0) || !Object.hasOwn(latePolicies, policy)) throw new RangeError('Use a finite time, a wait of at least zero and a defined policy.');
  const arrived = readings.filter(reading => reading.arrives <= now).toSorted((a, b) => a.arrives - b.arrives);
  const watermarkAt = time => Math.max(...arrived.filter(reading => reading.arrives <= time).map(reading => reading.minute)) - wait;
  const watermark = arrived.length ? watermarkAt(now) : null;
  const windows = [20, 25, 30].map(from => {
    const to = from + windowMinutes;
    const closedAt = arrived.find(reading => reading.minute - wait >= to)?.arrives ?? null;
    const own = arrived.filter(reading => reading.minute >= from && reading.minute < to);
    const inTime = byMinute(own.filter(reading => closedAt === null || reading.arrives <= closedAt));
    const late = own.filter(reading => !inTime.includes(reading));
    const used = policy === 'correct' ? byMinute(own) : inTime;
    return { from, to, closedAt, late, used, revised: policy === 'correct' && late.length > 0, rate: closedAt === null ? null : rate(used), firstRate: closedAt === null ? null : rate(inTime) };
  });
  return { arrived, watermark, windows, late: windows.flatMap(entry => entry.late) };
}
