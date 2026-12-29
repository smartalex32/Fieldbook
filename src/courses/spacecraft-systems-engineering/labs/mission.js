import { LARKSPUR, LARKSPUR_MASS_ITEMS, massBudget } from './models.js';

export const PIXEL_M = 60;
export const SPARE = { name: 'Spare avionics and power path', massKg: 1.4, maturity: 'modified', powerW: 4 };

/** One direction on level ground near nadir. The control spans 0 to 0.012 degrees. */
export function pointingOffset(angleDeg) {
  const metres = LARKSPUR.altitudeKm * 1000 * Math.tan(angleDeg * Math.PI / 180);
  return { metres, pixels: metres / PIXEL_M };
}

/** Only the instrument changes. Its separate electronics retain their own allowance. */
export function missionMass({
  massKg = 16, maturity = 'new', allocationKg = LARKSPUR.allocationKg, reservePercent = 10, spare = false,
} = {}) {
  const [instrument, ...fixedItems] = LARKSPUR_MASS_ITEMS;
  const items = [{ ...instrument, massKg, maturity }, ...fixedItems];
  if (spare) items.push(SPARE);
  const result = massBudget({ items, allocationKg, requiredMarginFraction: reservePercent / 100 });
  return {
    ...result,
    policyLimitKg: allocationKg - result.requiredMarginKg,
    headroomKg: result.marginKg - result.requiredMarginKg,
  };
}
