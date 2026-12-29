// A flood-season batch with two known delivery times, measured from capture.
export function deliveryBatch(late) {
  const hours = Array.from({ length: 10 }, (_, i) => (i < 10 - late ? 5 : 10));
  const timely = hours.filter(h => h <= 6).length;
  return { hours, timely, percentage: (100 * timely) / hours.length };
}

export function bufferedMbit(minute, failure = 4) {
  return Math.max(0, Math.min(9, minute) - failure) * 60;
}

export function activityLoad(offset) {
  const watts = Array.from(
    { length: 16 },
    (_, minute) => 180 + (minute < 6 ? 120 : 0) + (minute >= offset && minute < offset + 6 ? 90 : 0),
  );
  return { watts, overlap: watts.filter(w => w > 360).length, peak: Math.max(...watts) };
}

export function temperature(count, valid = true) {
  return valid ? (count - 2000) / 50 : null;
}

// The agency stores revision B even if the first acknowledgement goes missing.
export function deliveryHistory(received, next) {
  const sends = received && next === 'B' ? ['B'] : ['B', next];
  return { sends, stored: new Set(sends).size };
}

export function modeCheck(safe, elapsed) {
  const limit = safe ? 25 : 32;
  const wait = Math.max(0, 10 - elapsed);
  return { limit, wait, reading: wait ? 'Pending' : 27 > limit ? 'Caution' : 'Clear' };
}

export function recoveryHold(charge, passes, approved) {
  const missing = [];
  if (charge < 80) missing.push(`${80 - charge} more percentage point${charge === 79 ? '' : 's'} of charge`);
  if (passes < 2) missing.push(passes ? 'one more good pass' : 'two consecutive good passes');
  if (!approved) missing.push('approval');
  return missing.length ? missing : null;
}

export function guardCheck(plan, station, age) {
  const ready = [plan, station, age !== null && age <= 2];
  return { ready, eligible: ready.every(Boolean) };
}

export function riverSurvey(minutes) {
  const data = minutes * 6;
  return {
    data,
    covered: Math.min(minutes, 4),
    reading: data > 24 ? 'Too large' : minutes < 4 ? 'Partial reach' : 'Fits and covers',
  };
}
