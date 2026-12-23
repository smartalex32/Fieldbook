/** Three values a program might write when it wants to clear only `target`. */
export const clearingWrites = {
  mask: (flags, target) => target,
  and: (flags, target) => flags & ~target & 0xFF,
  or: (flags, target) => flags | target,
};

/** What an 8-bit flag register holds after one write. */
export function writeRegister({ flags, written, clearsOnOne }) {
  return clearsOnOne ? flags & ~written & 0xFF : written;
}
