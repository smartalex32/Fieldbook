// Pure models for the labs about outages, clocks and uploads. All numbers are synthetic.
import { ntpOffset, outagePlan, spoolClasses } from './models.js';

const urgentRate = spoolClasses.alert.rate + spoolClasses.reading.rate;

/** Which hours of the outage the spool holds, has lost or has sent. `after` counts seconds since the link returned. */
export function spoolContents(settings, { hour = settings.outageHours, after = 0 } = {}) {
  const plan = outagePlan({ ...settings, outageHours: Math.min(hour, settings.outageHours) });
  const { service, stored, retainedWindows: windows } = plan;
  const imageRate = spoolClasses.image.rate;
  const spanBytes = (window, rate) => window ? (window[1] - window[0]) * 3600 * rate : 0;
  let urgentUntil = windows.reading?.[0] ?? 0;
  let imageUntil = windows.image?.[0] ?? 0;
  if (after > 0 && settings.order === 'fifo') {
    // New records queue behind the outage records, so the whole link serves the outage records first.
    const sent = service * after;
    const readingsAlone = spanBytes([urgentUntil, Math.max(urgentUntil, imageUntil)], urgentRate);
    const until = sent <= readingsAlone ? urgentUntil + sent / urgentRate / 3600 : Math.max(urgentUntil, imageUntil) + (sent - readingsAlone) / plan.totalRate / 3600;
    urgentUntil = until;
    imageUntil = Math.max(imageUntil, until);
  } else if (after > 0) {
    const urgentBytes = stored.alert + stored.reading;
    const speed = Math.max(0, service - urgentRate);
    const sent = speed * after;
    urgentUntil += Math.min(urgentBytes, sent) / urgentRate / 3600;
    imageUntil += Math.max(0, sent - urgentBytes) / imageRate / 3600;
  }
  const strip = (window, until) => window && { from: window[0], to: window[1], sent: Math.min(window[1], until) };
  const backlog = after <= 0 ? plan.storedBytes : Math.max(0, Math.min(plan.capacity, plan.storedBytes - plan.spare * after));
  return { urgent: strip(windows.reading, urgentUntil), image: strip(windows.image, imageUntil), backlog, lostBytes: plan.lostBytes, plan };
}

export const contactCount = 8;

/** Store level around contacts that come at a steady rhythm. New data arrive between contacts. */
export function contactPlan({ backlogMb, contactMinutes, setupMinutes, rateKBps, arrivalMb }) {
  if (![backlogMb, contactMinutes, setupMinutes, rateKBps, arrivalMb].every(value => Number.isFinite(value) && value >= 0)) throw new RangeError('Use finite, nonnegative inputs for the contact plan.');
  const payloadMinutes = Math.max(0, contactMinutes - setupMinutes);
  const perContactMb = payloadMinutes * 60 * rateKBps / 1000;
  let level = backlogMb;
  const contacts = Array.from({ length: contactCount }, (_, index) => {
    const before = level + (index ? arrivalMb : 0);
    level = Math.max(0, before - perContactMb);
    return { before, after: level };
  });
  const cleared = contacts.findIndex(contact => contact.after < 1e-9);
  return { payloadMinutes, perContactMb, contacts, clearedAt: cleared < 0 ? null : cleared + 1, shrinks: perContactMb > arrivalMb };
}

export const serverPause = 0.2;

/** One NTP question and answer. `ahead` is server time minus gateway time in seconds. */
export function clockExchange({ ahead, out, back }) {
  if (!Number.isFinite(ahead) || !(out >= 0) || !(back >= 0)) throw new RangeError('Use a finite offset and nonnegative delays.');
  const t1 = 0;
  const t2 = out + ahead;
  const t3 = t2 + serverPause;
  const t4 = out + serverPause + back;
  const { offset, delay } = ntpOffset({ t1, t2, t3, t4 });
  return { t1, t2, t3, t4, offset, delay, error: offset - ahead };
}

export const uploadFates = { arrives: 'Arrives', lost: 'Is lost', silent: 'Receipt is lost' };
export const uploadBlocks = Array.from({ length: 10 }, (_, index) => [801 + index * 10, 810 + index * 10]);

/** Replays sends of ten blocks. After the last new block, the gateway repeats the first unconfirmed one. */
export function uploadState(fates) {
  const stored = new Set();
  const confirmed = new Set();
  let sent = 0;
  let repeats = 0;
  let last = null;
  const upcoming = () => sent < uploadBlocks.length ? sent : uploadBlocks.findIndex((_, index) => !confirmed.has(index));
  for (const fate of fates) {
    if (!Object.hasOwn(uploadFates, fate)) throw new RangeError('Choose a defined upload result.');
    const block = upcoming();
    if (block < 0) break;
    const repeated = fate !== 'lost' && stored.has(block);
    if (sent < uploadBlocks.length) sent += 1;
    if (repeated) repeats += 1;
    if (fate !== 'lost') stored.add(block);
    if (fate === 'arrives') confirmed.add(block);
    last = { block, fate, repeated };
  }
  const gap = uploadBlocks.findIndex((_, index) => !stored.has(index));
  const next = upcoming();
  return { stored, confirmed, sent, repeats, last, next: next < 0 ? null : next, cursor: gap < 0 ? 900 : 800 + gap * 10 };
}
