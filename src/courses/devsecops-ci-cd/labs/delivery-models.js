/** Rules behind the labs. Days count from 0, clock times are minutes unless a name says otherwise. */

export const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

/** What a station does on one day when installing and switching on are separate steps. */
export function stationOn(today, { installed, switchedOn }) {
  const present = today >= installed;
  return { present, visible: present && today >= switchedOn };
}

/** Sends one level of 1.25 m through the commits that a check covers. Commit C changes the unit from cm to m. */
export function checkSnapshot({ snapshot, repaired }) {
  const commits = { source: ['A', 'B'], merged: ['A', 'B', 'C'], train: ['A', 'B', 'C', 'Q'] }[snapshot];
  const metres = commits.includes('C');
  const sent = metres ? 1.25 : 125;
  const result = repaired ? sent : sent / 100;
  return { commits, sent, unit: metres ? 'm' : 'cm', result, passes: result === 1.25 };
}

const readyHour = 12;
const operatorHour = 16;

/** One change is ready at noon on each working day. `days` are the operator's days, or null when installing is automatic. */
export function weekOfChanges(days) {
  return weekdays.map((_, ready) => {
    if (!days) return { ready, installedOn: ready, waitHours: 0 };
    const later = [...days, ...days.map(day => day + 7)].sort((a, b) => a - b).find(day => day >= ready);
    return { ready, installedOn: later, waitHours: (later - ready) * 24 + operatorHour - readyHour };
  });
}

export const testKinds = { unit: { from: 0, to: 0, seconds: 1 }, contract: { from: 1, to: 2, seconds: 10 }, whole: { from: 0, to: 3, seconds: 120 } };
export const faultPlaces = { conversion: 0, time: 1, screen: 3 };

/** A test notices a fault inside the parts that it covers. */
export function noticesFault(test, fault) {
  const place = faultPlaces[fault];
  return place >= testKinds[test].from && place <= testKinds[test].to;
}

export function smallestTestFor(fault) {
  return Object.keys(testKinds).filter(test => noticesFault(test, fault)).sort((a, b) => testKinds[a].seconds - testKinds[b].seconds)[0];
}

/** Copies of a released file that still exist on `day`. */
export function copiesOn(day, { jobDays, published, registryDays }) {
  return { job: day <= jobDays, registry: published && day <= registryDays };
}

const indexes = { c3: { amd64: 'a1', arm64: 'b2' }, e7: { amd64: 'd4', arm64: 'f5' } };

/** Image a machine receives. A moved tag leads to index e7, a digest always to c3. Tests were done on images of c3 only. */
export function pullImage({ by, moved, platform, armTested }) {
  const index = by === 'tag' && moved ? 'e7' : 'c3';
  const image = indexes[index][platform];
  return { index, image, tested: image === 'a1' || (image === 'b2' && armTested) };
}

export const deployMinutes = 6;
export const newerStart = 10;

/** Pipelines 41 (older) and 42 (newer) install in the same environment. */
export function deployQueue({ olderStart, oneAtATime, refuseOlder }) {
  let older = olderStart;
  let newer = newerStart;
  if (oneAtATime && Math.abs(older - newer) < deployMinutes) {
    if (older < newer) newer = older + deployMinutes;
    else older = newer + deployMinutes;
  }
  const refused = refuseOlder && older >= newer;
  const overlap = refused ? 0 : Math.max(0, deployMinutes - Math.abs(older - newer));
  return { older, newer, refused, overlap, final: refused || newer > older ? 42 : 41 };
}

export const credentialJobMinutes = 8;
export const copiedAtMinute = 5;

/** Minutes in which a copied credential still works. `lifetime` is Infinity for a fixed password. */
export function credentialUse(lifetime) {
  return { jobFinishes: lifetime >= credentialJobMinutes, misuseMinutes: Math.max(0, lifetime - copiedAtMinute) };
}

export const firstGitopsState = { record: 'B', running: 'B', paused: false, history: [{ event: 'start', running: 'B' }] };
const other = version => (version === 'A' ? 'B' : 'A');

/** One event at a station that follows a written record. */
export function gitopsStep(state, event) {
  const next = { ...state };
  if (event === 'hand') next.running = other(state.running);
  if (event === 'approve') next.record = other(state.record);
  if (event === 'pause') next.paused = !state.paused;
  if (event === 'check' && !state.paused) next.running = state.record;
  next.history = [...state.history, { event: event === 'pause' && state.paused ? 'resume' : event, running: next.running }].slice(-6);
  return next;
}

/** Reasons to hold candidate B. Each report is clean, finding, other (about another image) or missing. */
export function scanGate(reports) {
  return Object.entries(reports).filter(([, state]) => state !== 'clean').map(([report, state]) => ({ report, state }));
}

export const stationImages = [
  { id: 'A', stations: ['North'], parts: { compiler: '12', 'encoder-lib': '2.3', 'base-lib': '5.1' } },
  { id: 'B', stations: ['South', 'East'], parts: { compiler: '12', 'encoder-lib': '2.4', 'base-lib': '5.1' } },
  { id: 'C', stations: ['Weir'], parts: { compiler: '13', 'encoder-lib': '2.4', 'base-lib': '5.2' } },
];
/** Parts that each kind of list contains. The compiler is used for a build and never becomes part of an image. */
const buildOnly = ['compiler'];
export const listScopes = { build: ['compiler', 'encoder-lib'], image: ['encoder-lib', 'base-lib'] };

export function matchAdvisory({ part, version, scope }) {
  const affected = stationImages.filter(image => image.parts[part] === version);
  const covered = listScopes[scope].includes(part);
  return {
    covered, affected: affected.map(image => image.id), found: covered ? affected.map(image => image.id) : [],
    stations: covered && !buildOnly.includes(part) ? affected.flatMap(image => image.stations) : [],
  };
}

/** Checks of one provenance record in order. Only release-bot may speak for municipal-release. */
export function admissionChecks({ altered, digest, builder, signer }) {
  return [
    ['signature', !altered],
    ['digest', digest === 'b7e1'],
    ['type', true],
    ['source', true],
    ['builder', builder === 'municipal-release'],
    ['pair', builder === 'municipal-release' && signer === 'release-bot'],
  ].map(([id, ok]) => ({ id, ok }));
}

/** Total time, and every part that is as long as the longest one. */
export function leadTime(parts) {
  const total = Object.values(parts).reduce((sum, minutes) => sum + minutes, 0);
  const most = Math.max(...Object.values(parts));
  return { total, longest: Object.keys(parts).filter(name => parts[name] === most) };
}

export const releaseCount = 40;
export const releaseGaps = [6, 13, 21];

/** Releases looked at, either the latest ones or places spread over the whole quarter. */
export function sampleReleases(count, way) {
  const seen = Array.from({ length: count }, (_, index) => (way === 'latest' ? releaseCount - 1 - index : (24 + index * 17) % releaseCount));
  return { seen, gaps: seen.filter(place => releaseGaps.includes(place)).length };
}
