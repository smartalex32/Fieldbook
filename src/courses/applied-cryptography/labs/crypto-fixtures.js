import { bitDifferences } from './models.js';

const utf8 = new TextEncoder();
const hashBaseline = 'abc';

export const hashCases = [
  { id: 'abc', label: 'abc', input: hashBaseline },
  { id: 'line-feed', label: 'abc + line feed', input: 'abc\n' },
  { id: 'unicode', label: 'abc + é', input: 'abcé' },
  { id: 'empty', label: 'Empty input', input: '' },
];

function hex(bytes) {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function compareDigest(input, subtle = globalThis.crypto.subtle) {
  const bytes = utf8.encode(input);
  const [digest, baseline] = await Promise.all([
    subtle.digest('SHA-256', bytes),
    subtle.digest('SHA-256', utf8.encode(hashBaseline)),
  ]);
  const output = new Uint8Array(digest);
  return {
    inputHex: hex(bytes),
    inputBytes: bytes.length,
    digestHex: hex(output),
    digestBits: output.length * 8,
    difference: bitDifferences(output, new Uint8Array(baseline)),
  };
}

export const messagePlaintext = '294 K';
export const stationAad = 'reading.v1|station=A|sequence=7';

export async function sealStationMessage(provider = globalThis.crypto) {
  const { subtle } = provider;
  const key = await subtle.generateKey({ name: 'AES-GCM', length: 128 }, false, ['encrypt', 'decrypt']);
  const iv = provider.getRandomValues(new Uint8Array(12));
  const params = { name: 'AES-GCM', iv, tagLength: 128 };
  const sealed = await subtle.encrypt({ ...params, additionalData: utf8.encode(stationAad) }, key, utf8.encode(messagePlaintext));
  const overhead = { ivBytes: iv.length, sealedBytes: sealed.byteLength };
  return async function verify(receivedAad) {
    try {
      const opened = await subtle.decrypt({ ...params, additionalData: utf8.encode(receivedAad) }, key, sealed);
      return { ...overhead, accepted: true, releasedBytes: opened.byteLength, reading: new TextDecoder().decode(opened) };
    } catch (error) {
      if (error.name !== 'OperationError') throw error;
      return { ...overhead, accepted: false, releasedBytes: 0, reading: null };
    }
  };
}

/** Messages used by the tag lab. The key is an invented teaching value. */
export const tagMessages = { sent: 'A|7|294 K', changed: 'A|7|295 K', old: 'A|6|293 K' };

/** First four bytes of the HMAC-SHA-256 tag of each message. */
export async function shortTags(subtle = globalThis.crypto.subtle) {
  const key = await subtle.importKey('raw', utf8.encode('example-key'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const tags = await Promise.all(Object.values(tagMessages).map(text => subtle.sign('HMAC', key, utf8.encode(text))));
  return Object.fromEntries(Object.keys(tagMessages).map((name, index) => [name, hex(new Uint8Array(tags[index], 0, 4)).match(/../g)]));
}

export const signedRecords = {
  untouched: '{"station":"A","sequence":7,"kelvin":294}',
  changed: '{"station":"A","sequence":7,"kelvin":394}',
  spaces: '{"station": "A", "sequence": 7, "kelvin": 294}',
};

/** Checks each delivery under the registered key of station A. `stranger` has the right bytes, signed by another key. */
export async function verifyDeliveries(subtle = globalThis.crypto.subtle) {
  const algorithm = { name: 'ECDSA', namedCurve: 'P-256' };
  const scheme = { name: 'ECDSA', hash: 'SHA-256' };
  const [station, stranger] = await Promise.all([0, 1].map(() => subtle.generateKey(algorithm, false, ['sign', 'verify'])));
  const original = utf8.encode(signedRecords.untouched);
  const [signature, otherSignature] = await Promise.all([station, stranger].map(pair => subtle.sign(scheme, pair.privateKey, original)));
  const check = (used, text) => subtle.verify(scheme, station.publicKey, used, utf8.encode(text));
  const [untouched, changed, spaces, foreign] = await Promise.all([
    check(signature, signedRecords.untouched), check(signature, signedRecords.changed), check(signature, signedRecords.spaces), check(otherSignature, signedRecords.untouched),
  ]);
  return { untouched, changed, spaces, stranger: foreign };
}
