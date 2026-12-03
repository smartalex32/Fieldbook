type Envelope = Readonly<{
  format: string;
  stationId: string;
  observedSecond: number;
  payload: string | Uint8Array;
}>;
type Observation = Readonly<{ stationId: string; observedSecond: number; temperatureC: number }>;
type DecodeResult =
  | { kind: 'accepted'; observation: Observation }
  | { kind: 'invalid' }
  | { kind: 'unsupported' };

type Decoder = (payload: Envelope['payload']) => number | undefined;
type Factory = () => Decoder;

export function assembleIngest(entries: Iterable<readonly [string, Factory]>) {
  const factories = new Map<string, Factory>();
  for (const [format, factory] of entries) {
    if (factories.has(format)) throw new Error('Duplicate decoder: ' + format);
    factories.set(format, factory);
  }
  return (input: Envelope): DecodeResult => {
    const factory = factories.get(input.format);
    if (!factory) return { kind: 'unsupported' };
    const temperatureC = factory()(input.payload);
    if (
      typeof temperatureC !== 'number' || !Number.isFinite(temperatureC)
      || !/^[A-Za-z][A-Za-z0-9-]*$/.test(input.stationId)
      || !Number.isSafeInteger(input.observedSecond) || input.observedSecond < 0
    ) return { kind: 'invalid' };
    return {
      kind: 'accepted',
      observation: { stationId: input.stationId, observedSecond: input.observedSecond, temperatureC },
    };
  };
}

function fromJson(payload: Envelope['payload']): number | undefined {
  if (typeof payload !== 'string') return undefined;
  let value: unknown;
  try {
    value = JSON.parse(payload);
  } catch {
    return undefined;
  }
  if (value === null || typeof value !== 'object' || !('celsius' in value)) return undefined;
  return typeof value.celsius === 'number' ? value.celsius : undefined;
}

function fromLegacyText(payload: Envelope['payload']): number | undefined {
  if (typeof payload !== 'string' || !/^-?\d+$/.test(payload)) return undefined;
  const tenths = Number(payload);
  return Number.isSafeInteger(tenths) ? tenths / 10 : undefined;
}

function fromBinary(payload: Envelope['payload']): number | undefined {
  if (!(payload instanceof Uint8Array) || payload.byteLength !== 2) return undefined;
  const view = new DataView(payload.buffer, payload.byteOffset, payload.byteLength);
  return view.getInt16(0, false) / 10;
}

// Startup wiring. Envelope fields are already typed at this API boundary.
// Decoders are trusted functions and malformed supported payloads return undefined.
export const ingest = assembleIngest([
  ['json/v1', () => fromJson],
  ['legacy/v1', () => fromLegacyText],
  ['binary/v1', () => fromBinary],
]);
