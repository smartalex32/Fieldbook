export const toneCount = 8;

function forwardDft(samples) {
  return Array.from({ length: toneCount }, (_, tone) => samples.reduce(([i, q], value, index) => {
    const angle = -2 * Math.PI * tone * index / toneCount;
    return [i + value * Math.cos(angle), q + value * Math.sin(angle)];
  }, [0, 0]));
}

function guardBlock(samples, length, mode) {
  if (length === 0) return samples;
  const guard = mode === 'zeros' ? Array(length).fill(0) : samples.slice(-length);
  return [...guard, ...samples];
}

// The current block has a nonzero tail so a cyclic copy and a silent guard differ.
export function multipathTrial({ delaySamples, echoGain, prefixSamples, guard = 'cyclic' }) {
  const preceding = guardBlock([0, 0, 0, 0, 0, 0, 0, 1], prefixSamples, guard);
  const current = [1, 0, 0, 0, 0, 0, 0, 0.5];
  const sent = [...preceding, ...guardBlock(current, prefixSamples, guard)];
  const windowStart = preceding.length + prefixSamples;
  const received = current.map((value, index) => value + echoGain * sent[windowStart + index - delaySamples]);
  const circular = current.map((value, index) => value + echoGain * current[(index - delaySamples + toneCount) % toneCount]);
  const residual = received.map((value, index) => value - circular[index]);
  const sentTones = forwardDft(current);
  const relativeTones = samples => forwardDft(samples).map(([i, q], index) => {
    const [a, b] = sentTones[index];
    const energy = a * a + b * b;
    return [(i * a + q * b) / energy, (q * a - i * b) / energy];
  });
  const actualTones = relativeTones(received);
  const referenceTones = relativeTones(circular);
  const maxResidual = Math.max(...residual.map(Math.abs));
  return { received, circular, residual, actualTones, referenceTones, maxResidual, usefulFraction: toneCount / (toneCount + prefixSamples) };
}

/** Direct path plus one echo at one tone. Angles are in degrees, and a later echo turns clockwise. */
export function toneGain({ tone, delaySamples, echoGain }) {
  const degrees = -360 * tone * delaySamples / toneCount;
  const angle = degrees * Math.PI / 180;
  return { degrees, size: Math.hypot(1 + echoGain * Math.cos(angle), echoGain * Math.sin(angle)) };
}
