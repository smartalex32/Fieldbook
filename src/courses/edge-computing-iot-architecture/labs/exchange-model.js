// Radio work of a sleeping node for one message. Times are rounded teaching values in seconds.
export const sendSeconds = 0.4;
export const listenSeconds = 0.6;
export const answerSeconds = 0.3;
export const keepAliveSeconds = 60;
const firstWait = 2;
export const maxTries = 5;
export const modes = { once: 'No receipt', receipt: 'With receipt', connection: 'Open connection' };

/**
 * One reading whose first `lost` tries never arrive. Without a receipt the node sends once.
 * Otherwise it repeats after 2 s and doubles the wait each time, up to four repeats.
 */
export function exchange({ mode, lost }) {
  if (!Object.hasOwn(modes, mode) || !Number.isInteger(lost) || lost < 0 || lost > maxTries) throw new RangeError('Choose a defined mode and 0 to 5 lost tries.');
  if (mode === 'once') {
    return { tries: [{ at: 0, arrives: lost === 0, wait: null }], delivered: lost === 0, knows: false, radioSeconds: sendSeconds, finish: sendSeconds };
  }
  const tries = [];
  let at = 0;
  for (let index = 0; index <= Math.min(lost, maxTries - 1); index += 1) {
    const wait = firstWait * 2 ** index;
    tries.push({ at, arrives: index === lost, wait });
    at += wait;
  }
  const delivered = lost < maxTries;
  const failed = delivered ? lost : maxTries;
  return {
    tries, delivered, knows: true,
    radioSeconds: failed * (sendSeconds + listenSeconds) + (delivered ? sendSeconds + answerSeconds : 0),
    finish: delivered ? tries.at(-1).at + sendSeconds + answerSeconds : at,
  };
}

/** Radio time in one hour. An open connection also needs a sign of life in every minute without a reading. */
export function radioPerHour({ mode, lost, readingsPerHour }) {
  const keepAlives = mode === 'connection' ? Math.max(0, 3600 / keepAliveSeconds - readingsPerHour) : 0;
  return { readings: readingsPerHour * exchange({ mode, lost }).radioSeconds, keepAlives: keepAlives * (sendSeconds + answerSeconds) };
}
