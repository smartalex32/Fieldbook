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
