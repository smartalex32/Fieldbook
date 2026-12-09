type NoticeResult = number | 'invalid';

function readDays(payload: unknown): number | null | undefined | 'invalid' {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return 'invalid';
  const days = 'noticeDays' in payload ? payload.noticeDays : undefined;
  if (days === undefined || days === null) return days;
  if (typeof days === 'number' && Number.isInteger(days) && days >= 0 && days <= 30) return days;
  return 'invalid';
}

export function divergentNoticeDays(payload: unknown): NoticeResult {
  const days = readDays(payload);
  return days || 7;
}

export function noticeDays(payload: unknown): NoticeResult {
  const days = readDays(payload);
  return days ?? 7;
}
