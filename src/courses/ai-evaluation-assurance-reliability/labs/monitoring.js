import { randomSource } from './splits.js';

export const faultDay = 10;
export const lastDay = 30;
export const dailyRequests = 40;

const random = randomSource(8);
const draw = rate => Array.from({ length: dailyRequests }, () => random() < rate).filter(Boolean).length;
/** One row per day. `unsupported` is known the same day. `wrong` is known only after a review. */
export const days = Array.from({ length: lastDay }, (_, index) => {
  const day = index + 1;
  const faulty = day >= faultDay;
  return { day, unsupported: draw(faulty ? 0.24 : 0.07), wrong: draw(faulty ? 0.2 : 0.05) };
});

/** First alarm of the early signal and of the reviewed outcomes, for an alert line in percent and a review delay in days. */
export function monitor(line, delay) {
  const over = count => count / dailyRequests * 100 > line;
  const early = days.find(row => row.day >= faultDay && over(row.unsupported))?.day ?? null;
  const reviewed = days.find(row => row.day >= faultDay && over(row.wrong));
  const late = reviewed && reviewed.day + delay <= lastDay ? reviewed.day + delay : null;
  const falseAlarms = days.filter(row => row.day < faultDay && over(row.unsupported)).length;
  const falseReviews = days.filter(row => row.day < faultDay && over(row.wrong)).length;
  // Days on which each signal stands above the line. A reviewed result counts on the day it arrives.
  const rings = days.filter(row => over(row.unsupported)).map(row => row.day);
  const reviewRings = days.filter(row => over(row.wrong) && row.day + delay <= lastDay).map(row => ({ day: row.day + delay, normal: row.day < faultDay }));
  const wrongBefore = alarm => days.filter(row => row.day >= faultDay && row.day <= (alarm ?? lastDay)).reduce((sum, row) => sum + row.wrong, 0);
  return { early, late, falseAlarms, falseReviews, rings, reviewRings, wrongEarly: wrongBefore(early), wrongLate: wrongBefore(late) };
}
