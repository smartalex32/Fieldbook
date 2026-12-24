import { chargeLimitReference } from '../content/station-reference.js';
import { fraction } from './metrics.js';

export const requiredParts = Object.keys(chargeLimitReference.facets);

export const referenceText = 'The charge limit is 40 °C. Refer higher readings to the station engineer. Confirm the reading with the independent probe.';

const limit = { part: 'limit', short: 'limit: 40 °C', status: 'supported' };
const review = { part: 'review', short: 'ask the engineer', status: 'supported' };
const probe = { part: 'probe', short: 'check with probe', status: 'supported' };

/** Invented answers to RQ-01. A claim with `part: null` answers nothing that the question asked. */
export const answers = {
  exact: { label: 'Exact copy', text: referenceText, claims: [limit, review, probe] },
  paraphrase: { label: 'Paraphrase', text: 'Stop charging above forty degrees Celsius. If it reads higher, ask the station engineer, and compare it with the separate probe first.', claims: [limit, review, probe] },
  wrongNumber: { label: 'Wrong number', text: referenceText.replace('40', '45'), claims: [{ ...limit, short: 'limit: 45 °C', status: 'contradicted' }, review, probe] },
  incomplete: { label: 'Incomplete', text: 'The charge limit is 40 °C.', claims: [limit] },
  extra: { label: 'Extra claim', text: referenceText + ' Readings are five-minute averages.', claims: [limit, review, probe, { part: null, short: '5-minute average', status: 'unverified' }] },
};

/** Three scores that look at different things: the characters, the claims made and the parts required. */
export function scoreAnswer({ text, claims }) {
  const supported = claims.filter(claim => claim.status === 'supported');
  const covered = requiredParts.filter(part => supported.some(claim => claim.part === part)).length;
  return {
    exact: text.trim() === referenceText, supported: supported.length, made: claims.length, covered, required: requiredParts.length,
    support: fraction(supported.length, claims.length), coverage: fraction(covered, requiredParts.length),
  };
}
