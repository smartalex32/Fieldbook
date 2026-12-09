'use strict';

/** @param {unknown} payload */
function noticeDays(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return 'invalid';
  const days = 'noticeDays' in payload ? payload.noticeDays : undefined;
  if (days === undefined || days === null) return 7;
  if (typeof days === 'number' && Number.isInteger(days) && days >= 0 && days <= 30) return days;
  return 'invalid';
}

module.exports = { noticeDays };
