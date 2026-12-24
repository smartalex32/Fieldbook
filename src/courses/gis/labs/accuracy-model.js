/**
 * Area of a class from a stratified check. `mapped` is the mapped area of the class inside `total`, both in km².
 * `confirmed` is the share of checked class points that are right. `missed` is the share of checked points
 * in the rest of the map that belong to the class after all.
 */
export function areaEstimate({ mapped, total, confirmed, missed }) {
  const found = mapped * confirmed;
  const overlooked = (total - mapped) * missed;
  const area = found + overlooked;
  return { found, overlooked, falseAlarm: mapped - found, area, users: confirmed, producers: area > 0 ? found / area : null };
}
