/* Which place on the ruler each rule returns for a proposed position, in editor units. */
export const snapRules = { grid: 'Grid', guide: 'Guide', free: 'Free' };
export const gridStep = 10;
export const guideAt = 12;
export const guideReach = 5;
export function snap(rule, x) {
  if (rule === 'grid') return Math.round(x / gridStep) * gridStep;
  if (rule === 'guide') return Math.abs(x - guideAt) <= guideReach ? guideAt : x;
  return x;
}

/* Five runs of one test, one second apart. Ages are in seconds. The test expects “fresh”. */
export const freshLimit = 60;
export function clockRuns({ clock, firstRun, fixedAt }) {
  return [0, 1, 2, 3, 4].map(index => {
    const ranAt = firstRun + index;
    const age = clock === 'fixed' ? fixedAt : ranAt;
    return { ranAt, age, result: age <= freshLimit ? 'fresh' : 'stale' };
  });
}

/* What each kind of wrapper does with one requirement. Times run from 0 to 100 and only show the order. */
export const wrapperLanes = { app: 0, wrapper: 1, subject: 2 };
export function wrapperRun(caseId, pattern) {
  const [app, wrapper] = [0, 1];
  if (caseId === 'import') {
    if (pattern === 'Facade') {
      return { fits: true, spans: [], appCalls: 1, appGets: 'saved', messages: [
        { from: app, to: wrapper, at: 2, arrive: 8, label: 'import', kind: 'call' },
        ...[2, 3, 4].map((lane, index) => ({ from: wrapper, to: lane, at: 14 + index * 22, arrive: 19 + index * 24, kind: 'call' })),
        { from: wrapper, to: app, at: 80, arrive: 86, label: 'saved', kind: 'reply', side: 'left' },
      ] };
    }
    return { fits: false, spans: [], appCalls: 3, appGets: 'three separate answers', messages: ['decode', 'check', 'save'].flatMap((label, index) => [
      { from: app, to: wrapper, at: 2 + index * 30, arrive: 8 + index * 30, label, kind: 'call' },
      { from: wrapper, to: index + 2, at: 10 + index * 30, arrive: 15 + index * 32, kind: 'call' },
    ]) };
  }
  const messages = (ask, answer, result, failed = false, shift = 0) => [
    { from: app, to: wrapper, at: 4 + shift, arrive: 10 + shift, label: 'readC', kind: 'call' },
    { from: wrapper, to: 2, at: 16 + shift * 1.2, arrive: 22 + shift * 1.2, label: ask, kind: 'call', along: 0.35 },
    { from: 2, to: wrapper, at: 70, arrive: 76, label: answer, kind: failed ? 'fault' : 'reply', side: 'left', along: 0.35 },
    { from: wrapper, to: app, at: 86, arrive: 92, label: result, kind: failed || result === '183' ? 'fault' : 'reply', side: 'left' },
  ];
  if (caseId === 'legacy') {
    if (pattern === 'Adapter') return { fits: true, spans: [], appCalls: 1, appGets: '18.3 °C', messages: messages('readDeciC', '183', '18.3 °C') };
    if (pattern === 'Facade') return { fits: false, spans: [], appCalls: 1, appGets: '183, in tenths', messages: messages('readDeciC', '183', '183') };
    return { fits: false, spans: [], appCalls: 1, appGets: 'an error', messages: messages('readC', 'unknown', 'error', true) };
  }
  if (caseId === 'lazy') {
    if (pattern === 'Proxy') return { fits: true, spans: [{ lane: wrapper, from: 12, to: 44, label: 'opens', kind: 'work' }], appCalls: 1, appGets: '18.3 °C', messages: messages('', '18.3', '18.3 °C').map((message, index) => index === 1 ? { ...message, at: 46, arrive: 52 } : message) };
    return { fits: false, spans: [{ lane: wrapper, from: 0, to: 26, label: 'opens', kind: 'waste' }], appCalls: 1, appGets: '18.3 °C', messages: messages('', '18.3', '18.3 °C', false, 26) };
  }
  const timed = pattern === 'Decorator';
  return { fits: timed, spans: timed ? [{ lane: wrapper, from: 12, to: 80, kind: 'work', label: 'timer runs' }] : [], appCalls: 1, appGets: '18.3 °C', messages: messages('', '18.3', '18.3 °C') };
}

/* A read that fails `failures` times (5 ms each) and then works (8 ms), with the same pause before every retry. */
export const attemptTime = { fails: 5, works: 8 };
export function wrapperLog({ failures, pause, order }) {
  const attempts = [];
  let at = 0;
  for (let index = 0; index <= failures; index += 1) {
    const ok = index === failures;
    const to = at + (ok ? attemptTime.works : attemptTime.fails);
    attempts.push({ from: at, to, ok });
    at = to + (ok ? 0 : pause);
  }
  const log = order === 'outside' ? [{ from: 0, to: at }] : attempts.map(({ from, to }) => ({ from, to }));
  return { attempts, log, waited: at, logged: log.reduce((sum, { from, to }) => sum + to - from, 0) };
}

/* A connection hears Open, Cancel and late answers. Each event is [time, kind, attempt]. */
export const connectionStories = {
  open: { name: 'Open, then success', events: [[6, 'open', 1], [52, 'success', 1]] },
  cancel: { name: 'Open, cancel, late success', events: [[6, 'open', 1], [32, 'cancel'], [64, 'success', 1]] },
  again: { name: 'Open, cancel, open again', events: [[6, 'open', 1], [23, 'cancel'], [40, 'open', 2], [57, 'success', 1], [70, 'success', 2]] },
};
export function connectionRun({ story, checkAttempt, saveFirst }) {
  const log = [];
  let mode = 'idle';
  let attempt = 0;
  let real = 'idle';
  for (const [at, kind, number] of connectionStories[story].events) {
    const before = mode;
    // A late answer belongs to an attempt that is over.
    const late = kind === 'success' && (real !== 'connecting' || number !== attempt);
    if (kind === 'open') { mode = 'connecting'; attempt = number; real = 'connecting'; }
    if (kind === 'cancel') { mode = 'idle'; real = 'idle'; }
    if (kind === 'success') {
      if (!late) real = 'ready';
      if (!late || !checkAttempt) mode = 'ready';
    }
    const changed = mode !== before;
    // News leaves 4 units after the event and reaches the badge 6 units later. The badge asks at once. Saving late means saving after that.
    log.push({ at, kind, number, late, changed, mode, real, savedAt: changed ? at + (saveFirst ? 1 : 14) : null, toldAt: changed ? at + 4 : null, badge: changed ? saveFirst ? mode : before : null });
  }
  return log;
}
export function connectionAt(log, now) {
  const mode = log.filter(({ savedAt }) => savedAt !== null && savedAt <= now).at(-1)?.mode ?? 'idle';
  const badge = log.filter(({ toldAt }) => toldAt !== null && toldAt + 6 <= now).at(-1)?.badge ?? 'idle';
  const real = log.filter(({ at }) => at <= now).at(-1)?.real ?? 'idle';
  return { mode, badge, real };
}
/** Cuts one saved or shown mode into parts that were true and parts that were not. Only “ready” can claim too much. */
export function connectionParts(log, { mode, from, to }) {
  const cuts = [from, ...log.map(({ at }) => at).filter(at => mode === 'ready' && at > from && at < to), to];
  return cuts.slice(1).map((end, index) => ({ from: cuts[index], to: end, wrong: mode === 'ready' && connectionAt(log, cuts[index]).real !== 'ready' }));
}

/* One reading is saved to history and, if it is newer, the latest pointer moves to it. */
export const firstHistory = [100, 110];
export function commitFrames({ mode, fails, second }) {
  const latest = Math.max(...firstHistory);
  const newer = second > latest;
  const together = mode === 'together';
  const frame = (step, history, pointer, pending = false) => ({ step, history, pointer, pending });
  const inserted = [...firstHistory, second].sort((a, b) => a - b);
  const frames = [frame('Reading arrives', firstHistory, latest), together ? frame('First write', firstHistory, latest, true) : frame('First write', inserted, latest)];
  if (!newer) return [...frames, frame('Compare times', together ? firstHistory : inserted, latest, together), frame('Finished', inserted, latest)];
  if (fails) return [...frames, frame('Second write fails', together ? firstHistory : inserted, latest), frame('Finished', together ? firstHistory : inserted, latest)];
  return [...frames, together ? frame('Second write', firstHistory, latest, true) : frame('Second write', inserted, second), frame('Finished', inserted, second)];
}
export const framesAgree = ({ history, pointer }) => Math.max(...history) === pointer;

/* Packets for the registry lab. The decoding itself is done by the course example. */
export const packetChoices = {
  json: { name: 'JSON, 18.3', format: 'json/v1', payload: '{"celsius":18.3}', shown: 'celsius: 18.3' },
  legacy: { name: 'Old text, 183', format: 'legacy/v1', payload: '183', shown: '“183”' },
  binary: { name: 'Two bytes, 0 and 183', format: 'binary/v1', payload: Uint8Array.of(0, 183), shown: '[0, 183]' },
  negative: { name: 'Two bytes, 255 and 136', format: 'binary/v1', payload: Uint8Array.of(255, 136), shown: '[255, 136]' },
  short: { name: 'One byte only', format: 'binary/v1', payload: Uint8Array.of(183), shown: '[183]' },
  next: { name: 'A new version, binary/v2', format: 'binary/v2', payload: Uint8Array.of(0, 183), shown: '[0, 183]' },
  early: { name: 'Text with a time of −1', format: 'legacy/v1', payload: '183', second: -1, shown: '“183”' },
};
export function packetTrace(choice, registered, ingest) {
  const { format, payload, second = 100 } = packetChoices[choice];
  const found = registered.includes(format);
  const answer = found ? ingest({ format, stationId: 'Hill', observedSecond: second, payload }) : { kind: 'unsupported' };
  // Decoding with a valid envelope shows whether the payload or the envelope was at fault.
  const decoded = found ? ingest({ format, stationId: 'Hill', observedSecond: 100, payload }).observation?.temperatureC ?? null : null;
  return { found, decoded, kind: answer.kind, second };
}

/* A picker and a detail panel, with one shared selection or a copy in each. */
export function selectionCopies(state, action, selectStation) {
  const picker = selectStation(state, action);
  const detail = action.type === 'select' ? picker.selectedId : state.detailId;
  return { ...picker, detailId: state.shared ? picker.selectedId : detail, shared: state.shared };
}
