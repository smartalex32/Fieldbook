// RISC-V Sv32 style address translation with a small fully associative TLB.
// Virtual address: VPN[1] (bits 31:22), VPN[0] (bits 21:12), offset (bits 11:0). Pages are 4 KiB.
// A leaf entry at the first level maps a 4 MiB megapage. Page-table entries are 4 bytes:
//   bit 0 V, bit 1 R, bit 2 W, bit 3 X, bits 31:10 physical page number (PPN).
// Assumptions: one address space, no accessed or dirty bits, no permission levels, faults stop the access.

export const pageBytes = 4096;
export const megapageBytes = 4 * 1024 * 1024;
export const entryBytes = 4;

const V = 1, R = 2, W = 4, X = 8;
export const flags = { V, R, W, X };

const entry = (ppn, bits) => ((ppn << 10) | bits) >>> 0;

/**
 * Build a physical memory holding page tables. The root table sits at physical page 0x80.
 * 'pages': root entry 0 points to a second-level table at page 0x81 that maps eight 4 KiB pages to scattered physical
 * pages, leaves page 8 unmapped and page 9 read-only.
 * 'mega': root entry 0 is a leaf that maps the whole first 4 MiB to physical megapage 5.
 */
export function buildFixture(mapping = 'pages') {
  const memory = new Map();
  const rootBase = 0x80 * pageBytes;
  const leafBase = 0x81 * pageBytes;
  if (mapping === 'mega') {
    memory.set(rootBase, entry(5 * 1024, V | R | W));
    return { memory, rootBase };
  }
  memory.set(rootBase, entry(0x81, V));
  for (let page = 0; page < 8; page++) memory.set(leafBase + page * entryBytes, entry(0x200 + page * 3, V | R | W));
  memory.set(leafBase + 9 * entryBytes, entry(0x300, V | R));
  return { memory, rootBase };
}

export function split(address) {
  return { vpn1: (address >>> 22) & 0x3ff, vpn0: (address >>> 12) & 0x3ff, offset: address & 0xfff };
}

export function createTlb(capacity) {
  return { capacity, entries: [], hits: 0, misses: 0 };
}

const tlbKey = (address, megapage) => (megapage ? 'M' + (address >>> 22) : 'P' + (address >>> 12));

function lookup(tlb, address) {
  const page = tlb.entries.findIndex((item) => item.key === tlbKey(address, false));
  const mega = tlb.entries.findIndex((item) => item.key === tlbKey(address, true));
  const index = page >= 0 ? page : mega;
  return index >= 0 ? { index, item: tlb.entries[index] } : null;
}

/**
 * Translate one access. The TLB is updated in place. Returns steps explaining each stage and totals for cost.
 * @param {number} address virtual byte address
 * @param {'read'|'write'} access
 */
export function translate(address, access, { memory, rootBase }, tlb) {
  const { vpn1, vpn0, offset } = split(address);
  const steps = [];
  const cached = lookup(tlb, address);
  if (cached) {
    tlb.hits += 1;
    tlb.entries.splice(cached.index, 1);
    tlb.entries.push(cached.item);
    const permitted = access === 'write' ? cached.item.permissions & W : cached.item.permissions & R;
    steps.push('TLB hit');
    if (!permitted) return { address, outcome: 'protection fault', steps: [...steps, 'Permission check fails'], tlbHit: true, walkReads: 0, vpn1, vpn0, offset };
    const physical = cached.item.megapage ? cached.item.base + (address & (megapageBytes - 1)) : cached.item.base + offset;
    return { address, physical, outcome: 'hit', steps, tlbHit: true, walkReads: 0, vpn1, vpn0, offset };
  }
  tlb.misses += 1;
  steps.push('TLB miss, walk the page table');
  let reads = 1;
  const rootAddress = rootBase + vpn1 * entryBytes;
  const first = memory.get(rootAddress) ?? 0;
  steps.push(`Read level-1 entry at 0x${rootAddress.toString(16)}`);
  if (!(first & V)) return { address, outcome: 'page fault', steps: [...steps, 'Level-1 entry is invalid'], tlbHit: false, walkReads: reads, vpn1, vpn0, offset };
  const leafFlags = first & (R | W | X);
  let leaf = first;
  let megapage = false;
  if (leafFlags) {
    megapage = true;
    steps.push('Level-1 entry is a leaf: a 4 MiB megapage');
  } else {
    const secondAddress = (first >>> 10) * pageBytes + vpn0 * entryBytes;
    leaf = memory.get(secondAddress) ?? 0;
    reads += 1;
    steps.push(`Read level-0 entry at 0x${secondAddress.toString(16)}`);
    if (!(leaf & V)) return { address, outcome: 'page fault', steps: [...steps, 'Level-0 entry is invalid'], tlbHit: false, walkReads: reads, vpn1, vpn0, offset };
  }
  const permissions = leaf & (R | W | X);
  if (access === 'write' ? !(permissions & W) : !(permissions & R)) {
    return { address, outcome: 'protection fault', steps: [...steps, 'Permission check fails'], tlbHit: false, walkReads: reads, vpn1, vpn0, offset };
  }
  const base = (leaf >>> 10) * pageBytes;
  if (tlb.capacity > 0) {
    if (tlb.entries.length === tlb.capacity) tlb.entries.shift();
    tlb.entries.push({ key: tlbKey(address, megapage), base, permissions, megapage });
    steps.push('Fill the TLB');
  }
  const physical = megapage ? base + (address & (megapageBytes - 1)) : base + offset;
  return { address, physical, outcome: 'walk', steps, tlbHit: false, walkReads: reads, vpn1, vpn0, offset };
}

export const patterns = {
  withinPage: { title: 'Walk through one page', make: () => Array.from({ length: 12 }, (_, i) => i * 256) },
  acrossPages: { title: 'One word in each of 4 pages, repeated', make: () => Array.from({ length: 12 }, (_, i) => (i % 4) * pageBytes + 8) },
  thrash: { title: 'Cycle through 6 pages', make: () => Array.from({ length: 18 }, (_, i) => (i % 6) * pageBytes + 16) },
  faults: { title: 'Valid, missing and read-only pages', make: () => [0x0, 0x1000, 8 * pageBytes, 9 * pageBytes, 0x0] },
};

/** Run a whole pattern. The write in the fault pattern targets the read-only page. */
export function runPattern(patternId, tlbEntries, mapping = 'pages') {
  const fixture = buildFixture(mapping);
  const tlb = createTlb(tlbEntries);
  const accesses = patterns[patternId].make().map((address) => {
    const write = patternId === 'faults' && address === 9 * pageBytes;
    return translate(address, write ? 'write' : 'read', fixture, tlb);
  });
  const total = accesses.length;
  const hits = accesses.filter((item) => item.tlbHit).length;
  const walkReads = accesses.reduce((sum, item) => sum + item.walkReads, 0);
  return { accesses, total, hits, hitRate: total ? hits / total : 0, walkReads, mapping };
}

/** The TLB entry that each access uses, with every translation kept in a fixed slot until it is evicted. */
export function tlbSlots({ accesses, mapping }, capacity) {
  let slots = Array(capacity).fill(null);
  let order = [];
  return accesses.map(({ outcome, tlbHit, vpn1, vpn0 }) => {
    const key = mapping === 'mega' ? vpn1 : vpn1 * 1024 + vpn0;
    let slot = slots.indexOf(key);
    let evicted = null;
    if (outcome === 'walk') {
      slot = slots.indexOf(null);
      if (slot < 0) { slot = order[0]; evicted = slots[slot]; }
      slots = slots.with(slot, key);
    }
    if (tlbHit || outcome === 'walk') order = [...order.filter(other => other !== slot), slot];
    return { slots, slot: slot < 0 ? null : slot, evicted };
  });
}
