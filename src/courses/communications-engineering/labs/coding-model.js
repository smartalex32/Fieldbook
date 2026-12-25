const dataPositions = [3, 5, 6, 7];
const checks = [1, 2, 4];

function parity(word, mask) {
  return word.reduce((value, bit, index) => (index + 1) & mask ? value ^ bit : value, 0);
}

export function encodeHamming(data) {
  const word = Array(7).fill(0);
  dataPositions.forEach((position, index) => { word[position - 1] = data[index]; });
  checks.forEach(mask => { word[mask - 1] = parity(word, mask); });
  return word;
}

export function decodeHamming(word) {
  const syndrome = checks.reduce((sum, mask) => sum + mask * parity(word, mask), 0);
  const corrected = word.map((bit, index) => index + 1 === syndrome ? bit ^ 1 : bit);
  return { syndrome, payload: dataPositions.map(position => corrected[position - 1]) };
}

// Bit positions are one-based on the transmission. Bursts stop at the frame boundary.
export function burstTrial({ startBit, burstLength, interleaved }) {
  const data = [[1, 0, 1, 1], [0, 1, 0, 1]];
  const words = data.map(encodeHamming);
  const order = Array.from({ length: 14 }, (_, index) => interleaved
    ? [index % 2, Math.floor(index / 2)]
    : [Math.floor(index / 7), index % 7]);
  const receivedWords = words.map(word => [...word]);
  const transmitted = order.map(([block, bit]) => words[block][bit]);
  const received = order.map(([block, bit], index) => {
    if (index + 1 >= startBit && index + 1 < startBit + burstLength) {
      receivedWords[block][bit] ^= 1;
    }
    return receivedWords[block][bit];
  });
  const results = receivedWords.map((word, index) => {
    const decoded = decodeHamming(word);
    const payloadErrors = decoded.payload.filter((bit, position) => bit !== data[index][position]).length;
    return { ...decoded, payloadErrors };
  });
  return { transmitted, received, results };
}

/** Remainder of a word divided by a binary generator, as bits. Both are arrays with the highest power first. */
export function crcRemainder(word, generator = [1, 0, 1, 1]) {
  const rest = [...word];
  for (let at = 0; at + generator.length <= rest.length; at++) {
    if (rest[at]) generator.forEach((bit, k) => { rest[at + k] ^= bit; });
  }
  return rest.slice(1 - generator.length);
}

/** Adds the check bits that make the remainder zero. */
export const crcEncode = data => [...data, ...crcRemainder([...data, 0, 0, 0])];

/** One step of the course encoder. It remembers one bit and emits two. */
export const trellisOutput = (state, input) => [input, input ^ state];

export function convolve(data) {
  let state = 0;
  return data.map(input => { const pair = trellisOutput(state, input); state = input; return pair; });
}

/** Viterbi decoder that starts in state 0 and ends in state 0. Costs count disagreeing bits. */
export function viterbi(received) {
  let costs = [0, Infinity];
  const steps = received.map(pair => {
    const branches = [0, 1].flatMap(from => [0, 1].map(input => {
      const output = trellisOutput(from, input);
      const added = Number(output[0] !== pair[0]) + Number(output[1] !== pair[1]);
      return { from, to: input, output, added, total: costs[from] + added };
    }));
    const kept = [0, 1].map(to => branches.filter(branch => branch.to === to).reduce((best, next) => next.total < best.total ? next : best));
    const tied = [0, 1].map(to => { const [a, b] = branches.filter(branch => branch.to === to); return Number.isFinite(a.total) && a.total === b.total; });
    costs = kept.map(branch => branch.total);
    return { branches, kept, tied, costs };
  });
  const path = [];
  for (let k = steps.length - 1, state = 0; k >= 0; k--) { const branch = steps[k].kept[state]; path.unshift(branch); state = branch.from; }
  // Every tie along the winning path offers another message with the same cost.
  const unique = path.every((branch, k) => !steps[k].tied[branch.to]);
  return { steps, path, data: path.map(branch => branch.to), cost: costs[0], unique };
}
