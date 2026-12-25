export const memory = chunks => 16 + 6 * chunks;

/**
 * A worker walks along 14 chunks of 100 m at a steady speed. The engine wants the chunks from one behind to `ahead` in front.
 * A chunk takes `load` seconds to arrive, one at a time, and needs its memory from the start of the load.
 */
export function streamWorld({ ahead, load, order, speed = 25, chunks = 14, step = 0.5, start = 1.5 }) {
  const resident = new Set();
  const wantedAt = position => {
    const here = Math.floor(position / 100);
    return Array.from({ length: ahead + 2 }, (_, index) => here - 1 + index).filter(chunk => chunk >= 0 && chunk < chunks);
  };
  const first = start * 100;
  for (const chunk of wantedAt(first)) resident.add(chunk);
  let loading = null;
  const history = [];
  const end = (chunks - 0.5) * 100;
  for (let time = 0; first + speed * time <= end + 1e-9; time += step) {
    const position = first + speed * time;
    if (loading && time >= loading.ready - 1e-9) {
      resident.add(loading.chunk);
      loading = null;
    }
    const wanted = wantedAt(position);
    const missing = wanted.filter(chunk => !resident.has(chunk) && chunk !== loading?.chunk).sort((a, b) => a - b);
    const extra = [...resident].filter(chunk => !wanted.includes(chunk)).sort((a, b) => a - b);
    // Dropping first makes room before the load. Swapping keeps one old chunk until the new one is ready.
    const keep = order === 'swap' && (loading || missing.length) ? 1 : 0;
    extra.slice(0, extra.length - keep).forEach(chunk => resident.delete(chunk));
    if (!loading && missing.length) loading = { chunk: missing.find(chunk => chunk >= Math.floor(position / 100)) ?? missing[0], ready: time + load };
    const here = Math.floor(position / 100);
    history.push({ time, position, here, resident: [...resident].sort((a, b) => a - b), loading: loading?.chunk ?? null,
      memory: memory(resident.size + Number(Boolean(loading))), hole: !resident.has(here) });
  }
  return history;
}

/** Why a moment of streaming is over the limit: the wanted chunks alone need too much, or an old one still lies beside them. */
export function overLimit(moment, limit, ahead, chunks = 14) {
  if (moment.memory <= limit) return null;
  const old = moment.resident.filter(chunk => chunk < moment.here - 1 || chunk > Math.min(chunks - 1, moment.here + ahead)).length;
  const wanted = moment.memory - 6 * old;
  return wanted > limit ? { cause: 'wanted', memory: wanted } : { cause: 'old', memory: moment.memory };
}

/** Subsystems in dependency order. A required part that fails stops the start and undoes the earlier parts in reverse. */
export const parts = [
  { id: 'world', name: 'World rules', needs: [] },
  { id: 'files', name: 'Saved files', needs: ['world'] },
  { id: 'draw', name: 'Drawing', needs: ['files'] },
  { id: 'sound', name: 'Sound', needs: ['files'] },
];
/** `has` lists the parts that the device contains. Other parts are never started. */
export function startEngine({ missing, required, has = parts.map(({ id }) => id) }) {
  const steps = [];
  const running = [];
  for (const { id } of parts.filter(part => has.includes(part.id))) {
    if (id !== missing) {
      running.push(id);
      steps.push({ part: id, change: 'started', running: [...running] });
    } else if (required.includes(id)) {
      steps.push({ part: id, change: 'failed', running: [...running] });
      while (running.length) {
        const part = running.pop();
        steps.push({ part, change: 'stopped', running: [...running] });
      }
      return { ok: false, steps };
    } else steps.push({ part: id, change: 'skipped', running: [...running] });
  }
  // Orderly stop, last started first.
  const stopping = [...running].reverse().map((part, index) => ({ part, change: 'stopped', running: running.slice(0, running.length - index - 1) }));
  return { ok: true, steps: [...steps, ...stopping] };
}

/** Snapshots sent every `every` ms, with uneven delays. Returns when each one arrives. */
export function arrivals({ count, every, delay, jitter }) {
  const wobble = [0.1, 0.8, 0.3, 1, 0, 0.6, 0.2, 0.9, 0.4, 0.7];
  return Array.from({ length: count }, (_, index) => ({ sent: index * every, arrives: index * every + delay + jitter * wobble[index % wobble.length] }));
}
