// The 16 cases of the split example. R-17 and I-4 both appear in one shared safety procedure.
const families = [['R-17', 6, 'safety procedure'], ['I-4', 4, 'safety procedure'], ['T-08', 6, 'T-08 manual']];

export const splitCases = families.flatMap(([family, count, source]) =>
  Array.from({ length: count }, (_, index) => ({ id: family + '/' + (index + 1), family, source })));

export const related = (a, b) => a.id !== b.id && a.source === b.source;

// Small repeatable generator, so that each shuffle number always deals the same cases.
export function randomSource(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

function shuffled(items, random) {
  const left = [...items];
  return items.map(() => left.splice(Math.floor(random() * left.length), 1)[0]);
}

/** Holds out six cases by chance, the I-4 family, or every case that shares no source with development. */
export function makeSplit(rule, draw = 1) {
  const held = rule === 'shuffle' ? new Set(shuffled(splitCases, randomSource(draw * 97)).slice(0, 6))
    : new Set(splitCases.filter(item => item.family === (rule === 'family' ? 'I-4' : 'T-08')));
  const holdout = splitCases.filter(item => held.has(item));
  const development = splitCases.filter(item => !held.has(item));
  return { development, holdout, leaked: holdout.filter(item => development.some(other => related(item, other))) };
}
