export const linspace = (start, end, count = 81) =>
  Array.from({ length: count }, (_, index) => start + (end - start) * index / (count - 1));
export const curve = (domain, fn) => linspace(...domain).map(x => [x, fn(x)]);
export const read = (value, unit, digits = 1) => value.toFixed(digits) + (unit ? ' ' + unit : '');
export const control = (id, name, initial, min, max, step, unit, digits = 0) =>
  ({ id, name, initial, min, max, step, unit, digits });
export const axis = (label, min, max, ticks = linspace(min, max, 5).map(value => Number(value.toFixed(2)))) =>
  ({ label, domain: [min, max], ticks });
export const series = (label, points, wrapAt) => ({ label, points, wrapAt });
export const radians = angle => angle * Math.PI / 180;
export const db = power => 10 * Math.log10(power);
export const power = decibels => 10 ** (decibels / 10);
