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
