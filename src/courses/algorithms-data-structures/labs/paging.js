/** Cache contents after each request. `farthest` knows the whole list. `lru` only knows the past. */
export function tracePaging(requests, slots, policy) {
  let cache = [];
  const used = {};
  let misses = 0;
  return requests.map((page, now) => {
    const hit = cache.includes(page);
    let evicted = null;
    if (!hit) {
      misses++;
      if (cache.length === slots) {
        const next = item => { const at = requests.indexOf(item, now + 1); return at < 0 ? Infinity : at; };
        evicted = policy === 'lru' ? cache.reduce((a, b) => used[b] < used[a] ? b : a) : cache.reduce((a, b) => next(b) > next(a) ? b : a);
        cache = cache.map(item => item === evicted ? page : item);
      } else cache = [...cache, page];
    }
    used[page] = now;
    return { page, hit, evicted, misses, cache: [...cache] };
  });
}

/** Fewest misses possible, by trying every eviction. */
export function fewestMisses(requests, slots) {
  const search = (now, cache) => {
    if (now === requests.length) return 0;
    const page = requests[now];
    if (cache.includes(page)) return search(now + 1, cache);
    if (cache.length < slots) return 1 + search(now + 1, [...cache, page]);
    return 1 + Math.min(...cache.map(out => search(now + 1, cache.map(item => item === out ? page : item))));
  };
  return search(0, []);
}

export const pageTraces = { lesson: ['A', 'B', 'C', 'A', 'B'], loop: ['A', 'B', 'C', 'A', 'B', 'C', 'A', 'B', 'C'], local: ['A', 'B', 'A', 'A', 'B', 'C', 'C', 'B', 'C'] };
