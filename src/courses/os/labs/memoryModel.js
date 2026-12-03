// 16-bit virtual addresses, 4 KiB pages, and a fully associative 4-entry LRU TLB.
const pageSize = 4096;
const tlbSize = 4;

export function initialMemory(forked = false) {
  const frames = [2, 4, 6, 7];
  return {
    forked,
    parent: forked ? frames : [],
    pages: [
      ...frames.map(frame => ({ frame, kind: 'anonymous', dirty: false, cow: forked })),
      { frame: null, kind: 'demand-zero', dirty: false, cow: false },
      { frame: null, kind: 'cold file', dirty: false, cow: false },
    ],
    tlb: [],
    nextFrame: 9,
    accesses: 0,
    hits: 0,
    last: null,
  };
}

export function parseAddress(input) {
  const trimmed = input.trim();
  if (!/^(?:0x)?[\da-f]{1,4}$/i.test(trimmed)) return null;
  return Number.parseInt(trimmed, 16);
}

export function accessMemory(memory, address, write = false) {
  if (!Number.isInteger(address) || address < 0 || address > 0xffff) {
    return { ...memory, last: { error: 'Enter a virtual address from 0000 to FFFF in hexadecimal.' } };
  }
  const vpn = Math.floor(address / pageSize);
  const offset = address % pageSize;
  const page = memory.pages[vpn];
  if (!page) return { ...memory, last: { vpn, offset, error: 'This virtual page is unmapped. The model rejects the access.' } };

  const copy = write && page.cow;
  const absent = page.frame === null;
  const hit = memory.tlb.includes(vpn);
  const frame = absent || copy ? memory.nextFrame : page.frame;
  const fault = copy ? 'Minor · copy-on-write'
    : absent ? (page.kind === 'cold file' ? 'Major · file read' : 'Minor · demand-zero') : 'None';
  return {
    ...memory,
    pages: memory.pages.map((entry, index) => index === vpn
      ? { ...entry, frame, dirty: entry.dirty || write, cow: entry.cow && !copy } : entry),
    tlb: [vpn, ...memory.tlb.filter(entry => entry !== vpn)].slice(0, tlbSize),
    nextFrame: memory.nextFrame + Number(absent || copy),
    accesses: memory.accesses + 1,
    hits: memory.hits + Number(hit),
    last: { vpn, offset, physical: frame * pageSize + offset, hit, fault },
  };
}

// Times in ns. The serial estimate excludes all faults and caches except the TLB.
export function effectiveAccessTime(hitRate, levels, lookup = 1, memory = 100) {
  return lookup + memory + (1 - hitRate) * levels * memory;
}
