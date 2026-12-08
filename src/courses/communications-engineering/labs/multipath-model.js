export const toneCount = 8;

function forwardDft(samples) {
  return Array.from({ length: toneCount }, (_, tone) => samples.reduce(([i, q], value, index) => {
    const angle = -2 * Math.PI * tone * index / toneCount;
    return [i + value * Math.cos(angle), q + value * Math.sin(angle)];
  }, [0, 0]));
}

function prefixBlock(samples, prefix) {
  return prefix === 0 ? samples : [...samples.slice(-prefix), ...samples];
}

// Unit impulses at index 7 in the preceding block and index 0 in the current block.
// The latter is the inverse DFT of eight unit tones using 1/N inverse normalisation.
export function multipathTrial({ delaySamples, echoGain, prefixSamples }) {
  const preceding = prefixBlock([0, 0, 0, 0, 0, 0, 0, 1], prefixSamples);
  const current = [1, 0, 0, 0, 0, 0, 0, 0];
  const sent = [...preceding, ...prefixBlock(current, prefixSamples)];
  const windowStart = preceding.length + prefixSamples;
  const received = current.map((value, index) => value + echoGain * sent[windowStart + index - delaySamples]);
  const circular = current.map((value, index) => value + echoGain * current[(index - delaySamples + toneCount) % toneCount]);
  const residual = received.map((value, index) => value - circular[index]);
  const actualTones = forwardDft(received);
  const referenceTones = forwardDft(circular);
  const maxResidual = Math.max(...residual.map(Math.abs));
  return { received, circular, residual, actualTones, referenceTones, maxResidual, usefulFraction: toneCount / (toneCount + prefixSamples) };
}
