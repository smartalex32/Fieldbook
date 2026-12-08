export const waveModes = {
  AM: 'Amplitude modulation (AM)',
  FM: 'Frequency modulation (FM)',
  PM: 'Phase modulation (PM)',
  ASK: 'Amplitude-shift keying (ASK)',
  FSK: 'Frequency-shift keying (FSK)',
  BPSK: 'Binary phase-shift keying (BPSK)',
};

export const waveformBits = [0, 1, 1, 0];

// Time is in milliseconds. 4 kHz carrier, 0.5 kHz message; one ms per digital symbol.
export function waveforms({ mode, strength }) {
  return Array.from({ length: 481 }, (_, index) => {
    const timeMs = index / 120;
    const carrierPhase = 2 * Math.PI * 4 * timeMs;
    const messagePhase = Math.PI * timeMs;
    const message = Math.cos(messagePhase);
    const symbolIndex = Math.min(Math.floor(timeMs), waveformBits.length - 1);
    const bit = waveformBits[symbolIndex];
    const carrier = Math.cos(carrierPhase);
    let value;
    switch (mode) {
      case 'AM':
        value = (1 + strength * message) * carrier;
        break;
      case 'FM':
        // Integrated frequency deviation (2 kHz at full strength, divided by 0.5 kHz).
        value = Math.cos(carrierPhase + 4 * strength * Math.sin(messagePhase));
        break;
      case 'PM':
        value = Math.cos(carrierPhase + Math.PI * strength * message);
        break;
      case 'ASK':
        value = (bit ? 1 : 0.25) * carrier;
        break;
      case 'FSK': {
        const cycles = waveformBits.slice(0, symbolIndex).reduce((sum, previous) => sum + (previous ? 5 : 3), 0);
        value = Math.cos(2 * Math.PI * (cycles + (bit ? 5 : 3) * (timeMs - symbolIndex)));
        break;
      }
      case 'BPSK':
        value = (bit ? -1 : 1) * carrier;
        break;
      default:
        throw new RangeError('Unknown waveform mode');
    }
    return { timeMs, value, reference: mode.length === 2 ? message : 2 * bit - 1 };
  });
}

const sinc = (offset) => offset === 0 ? 1 : Math.sin(Math.PI * offset) / (Math.PI * offset);

// Combined matched raised-cosine pulse at a time offset in symbol periods.
export function raisedCosine(offset, rolloff) {
  if (Number.isInteger(offset)) return offset === 0 ? 1 : 0;
  const denominator = 1 - (2 * rolloff * offset) ** 2;
  if (Math.abs(denominator) < 1e-10) return Math.PI / 4 * sinc(offset);
  return sinc(offset) * Math.cos(Math.PI * rolloff * offset) / denominator;
}

const symbols = [1, 1, 1, -1, 1, -1, -1, -1, -1, 1, -1, 1, 1, -1, -1, 1, -1, 1, 1, -1, 1];

// Finite deterministic sequence, noiseless and with one echo exactly one symbol late.
export function eyeModel({ rolloff, echoGain, samplePhase }) {
  const sample = (time) => symbols.reduce((sum, symbol, index) => {
    const offset = time - index;
    return sum + symbol * (raisedCosine(offset, rolloff) + echoGain * raisedCosine(offset - 1, rolloff));
  }, 0);
  const traces = symbols.slice(4, 17).map((symbol, index) => {
    const centre = index + 4;
    return {
      symbol,
      decisionSample: sample(centre + samplePhase),
      points: Array.from({ length: 81 }, (_, step) => {
        const phase = step / 40 - 1;
        return [phase, sample(centre + phase)];
      }),
    };
  });
  const lowestPositive = Math.min(...traces.filter(trace => trace.symbol === 1).map(trace => trace.decisionSample));
  const highestNegative = Math.max(...traces.filter(trace => trace.symbol === -1).map(trace => trace.decisionSample));
  return { traces, lowestPositive, highestNegative, opening: lowestPositive - highestNegative };
}
