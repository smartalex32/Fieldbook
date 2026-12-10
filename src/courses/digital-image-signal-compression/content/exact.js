import { sources } from './sources.js';

export default [
  {
    id: 'why-keep-a-smaller-copy', title: 'Why keep a smaller copy?', intro: true, minutes: 5,
    summary: 'Decide what the receiver needs before choosing what to store.',
    concepts: [
      { title: 'Two copies have different jobs', text: 'A field station sends a camera preview to its operators and archives temperatures for later analysis. The preview should make equipment easy to recognise. The measurement archive has to preserve enough detail for someone to check why an alarm fired.' },
      { title: 'Write a promise to the decoder', text: 'A codec is a pair of rules for encoding and decoding a representation. Lossless compression promises to reconstruct exactly what was encoded. Lossy compression permits some change. Start by deciding what must match, who will read it and what an error would cost.' },
    ],
    questions: [], sources: [sources.brandeis, sources.stanford],
  },
  {
    id: 'sample-representation', title: 'Count what is actually stored', minutes: 16,
    summary: 'Compare bits per sample, stored size and overhead at one representation boundary.',
    prerequisites: ['why-keep-a-smaller-copy'],
    intuition: 'The camera sends a small thumbnail. Its sample values fit into 1,024 bytes. The file on disk is larger because it must also explain how to read them.',
    concepts: [
      { title: 'Choose the unit of reconstruction', text: 'A bit is a binary digit. An 8-bit unsigned sample represents one integer from 0 to 255. A grey pixel with one sample requires 8 bits, while a pixel with three 8-bit colour samples requires 24 bits before any header. An exact reconstruction guarantee may refer to pixel samples, metadata or the entire original file. Name the boundary explicitly.' },
      { title: 'Keep the ledger at the same boundary', text: 'Divide the stored bit count by the number of original samples for bits per sample. \\[R = B/N\\] Here \\(R\\) is the rate in bits per sample, \\(B\\) is stored bits including overhead and \\(N\\) is the number of original samples. Compare that with the original rate using the same sample count, channels and overhead policy. Overhead is everything stored besides the coded samples. A header is the block of fields at the start of a file that tells the decoder how to read it. Small records can grow after compression because headers, model tables and padding use a fixed number of bytes.' },
      { title: 'Find repeated structure', text: 'Redundancy means there is predictable information in the representation. A constant image repeats one value. A gradient changes but its neighbour differences are predictable. Both can be cheap to describe, even though counting distinct values alone makes the gradient look expensive.' },
    ],
    examples: [{ title: 'Account for a thumbnail', text: 'A 32 by 32 greyscale thumbnail has 1,024 samples. At 8 bits per sample it needs 8,192 bits. A 20-byte header and 310-byte payload make 330 bytes, or 2,640 bits. The stored rate is 2,640 / 1,024 = 2.58 bits per original sample.' }],
    questions: [{ prompt: 'An eight-sample record uses one byte per sample. Its compressed payload is two bytes and its header eight bytes. What is the stored rate?', answer: 'The total is 10 bytes or 80 bits. Dividing by eight samples gives 10 bits per sample, two more than the header-free raw representation.' }],
    equationNotation: { R: 'Rate in bits per original sample.', B: 'Total stored bits including the agreed overhead.', N: 'Number of original samples.' },
    knowledgeCheck: {
      id: 'stored-rate-check', title: 'Check the stored rate', questions: [{
        id: 'same-boundary', prompt: 'A 100-pixel greyscale frame uses a 20-byte decoded header and a 25-byte stored payload. If the stored header is eight bytes, what is the stored rate?',
        choices: ['2.00 bits/pixel', '2.64 bits/pixel', '3.60 bits/pixel'], correct: 1,
        explanation: 'The stored frame has 33 bytes, or 264 bits. Divide by 100 original pixels. The size of the decoded header is irrelevant to the stored rate.',
      }],
    },
    sources: [sources.brandeis, sources.stanford],
  },
  {
    id: 'entropy-and-prefix-codes', title: 'Give frequent symbols short codewords', minutes: 22, illustration: true,
    figureAfter: 'A prefix lets the decoder see where to stop',
    summary: 'Calculate sample entropy and trace a decodable Huffman code.',
    prerequisites: ['sample-representation'],
    concepts: [
      { title: 'Measure surprise after choosing a model', text: 'Predicting A correctly when A nearly always arrives tells you little. An unexpected D tells you more. For a probability model, \\(-\\log_2(p)\\) is the information in an outcome with probability \\(p\\), measured in bits. The entropy \\(H\\) in bits per symbol is its expected value, the average information per symbol under the model. Multiply each outcome’s information by its probability and add the products. Skip zero-probability symbols.' },
      { title: 'A prefix lets the decoder see where to stop', text: 'A codeword is the bit string stored for one symbol. A prefix code assigns codewords so that no complete codeword begins another codeword. The decoder can therefore stop as soon as the bits it has read match a codeword. Huffman coding builds such a code as a tree. Each symbol starts as a leaf, a node at the bottom of the tree, with its weight. The method merges the two least-weighted subtrees until only one remains. The parent weight is their sum. With weights A=4, B=2, C=1 and D=1, merge C and D into a weight-2 node. Merge that node with B, then join the result to A. Label each left and right edge 0 and 1. The path to each leaf is that symbol’s codeword. A canonical Huffman table specifies lengths and a tie ordering so both sides construct the same codes without transmitting the tree shape.' },
      { title: 'Expected length is a weighted average', text: 'Add the product of each symbol’s probability and its codeword length in bits. Huffman minimises expected length among binary prefix codes that encode one symbol at a time for the chosen probabilities. A measured file needs the table or a shared table contract, and correlations may require a richer model than independent samples.' },
    ],
    examples: [{ title: 'Use one consistent table', text: 'Suppose A, B, C and D occur with probabilities 1/2, 1/4, 1/8 and 1/8. The codes 0, 10, 110 and 111 yield 1.75 bits per symbol on average. The probability-weighted information is also 1.75 bits per symbol for this special distribution. The stream 011110 reads 0 | 111 | 10, so it represents A, D, B.' }],
    questions: [{ prompt: 'A four-symbol source has probabilities 1/2, 1/4, 1/8 and 1/8. How many bits does the given Huffman table use for C, A, B, A?', answer: 'The stream is 110 | 0 | 10 | 0. Add the four lengths, 3 + 1 + 2 + 1 = 7 bits. This excludes a header or table transfer.' }],
    equationNotation: { p: 'Probability of one symbol, dimensionless.', H: 'Entropy for the chosen source model, in bits per symbol.' },
    sources: [sources.stanford, sources.brandeis, sources.deflate],
  },
  {
    id: 'arithmetic-coding', title: 'Encode a sequence as a shrinking interval', minutes: 18,
    summary: 'Refine an interval using a shared symbol model and verify decoding.',
    prerequisites: ['entropy-and-prefix-codes'],
    concepts: [
      { title: 'Give a whole message one address', text: 'Arithmetic coding starts with the interval from 0 up to 1, excluding 1. Subdivide it in a fixed symbol order using probabilities as relative widths. Select the part for the first symbol and subdivide that part in the same proportions for the next symbol. A code value in the final interval identifies all choices once the decoder knows the order, model and stopping rule.' },
      { title: 'Repeated refinement explains the length', text: 'Each symbol multiplies the interval width by its model probability. Two symbols of probability 1/2 shrink the width to 1/4. A code must distinguish the final region, so rarer sequences usually need more precision. Working implementations emit bits as the interval settles, rescale bounded integer states and handle ambiguous boundaries with defined rounding. They do not rely on a single ordinary floating-point fraction for a large file.' },
      { title: 'The decoder must stop at the right symbol', text: 'After a prefix, an interval contains the intervals for every extension of that prefix. Supply a known count or model an end symbol. Probability adaptation can save bits when patterns change, but the encoder and decoder must update from the same already-decoded history.' },
    ],
    examples: [{ title: 'Trace AB with a fixed model', text: 'Set A to the lower three quarters and B to the upper quarter. The notation [a, b) means the values from a up to b, including a and excluding b. A gives [0, 0.75). The B region within it is [0.5625, 0.75). The value 0.625 belongs to A first and B second. With a declared count of two, decoding stops there.' }],
    questions: [{ prompt: 'Using A in the lower three quarters and B in the upper quarter, what is the interval after B then A?', answer: 'B leaves [0.75, 1), width 0.25. The lower three quarters of that interval extend from 0.75 to 0.75 + 0.75 × 0.25 = 0.9375, with the upper endpoint excluded.' }],
    knowledgeCheck: {
      id: 'arithmetic-stopping-check', title: 'Check the decoding contract', questions: [{
        id: 'stopping-rule', prompt: 'A code value lies in the interval for AB and in a narrower child interval for ABA. What tells the decoder when to finish?',
        choices: ['The midpoint of the first interval', 'The probability of the rarest symbol', 'A declared count or an end symbol'], correct: 2,
        explanation: 'A child interval stays within its parent. Both can contain the same code value, so the format supplies a separate stopping rule.',
      }],
    },
    sources: [sources.stanford, sources.brandeis],
  },
  {
    id: 'runs-and-dictionaries', title: 'Encode runs and repeated sequences', minutes: 21,
    summary: 'Compare run-length, dictionary and prefix coding on data with different structure.',
    prerequisites: ['sample-representation', 'entropy-and-prefix-codes'],
    concepts: [
      { title: 'Runs save bits when neighbours agree', text: 'Run-length encoding stores the value and length of each consecutive run. Four A values can be described as A repeated four times. Alternating values produce many one-item runs and the length fields can expand the stream. Some specialised codes use a quotient and remainder for small run lengths. Golomb codes are one family, and Rice codes use a power-of-two divisor. For a run value of 13 and divisor 4, the quotient is 3 and the remainder is 1. The two remainder bits are 01.' },
      { title: 'A dictionary spots repeated phrases', text: 'Lempel–Ziv 77 (LZ77) uses a recent window as an implicit dictionary. A back-reference gives the decoder a distance to move back and a length to copy. A design in the Lempel–Ziv 78 (LZ78) family adds phrases to a dictionary as the sequence is decoded. Both sides need identical update rules. Lempel–Ziv–Welch (LZW) is a related dictionary-building method.' },
      { title: 'Combine methods rather than comparing names', text: 'The DEFLATE format, used inside ZIP archives and Portable Network Graphics (PNG) images, uses LZ77-style length and distance pairs and Huffman coding to represent those tokens. An entropy coder is the final stage that turns symbols into bits using their probabilities, as Huffman and arithmetic coding do. It can work on symbols, flags, lengths or residuals. The input to the entropy coder depends on the representation chosen in earlier stages.' },
    ],
    lab: 'exact-coding', labPrompt: 'Compare Long runs and Skewed symbols against the 2-bit baseline. For Alternating pair, compare the run and back-reference payloads with the byte-packed input.',
    labModelNote: 'The lab uses an external four-symbol Huffman table and a bounded, explicitly priced reference format. Counts describe these teaching payloads.',
    questions: [{ prompt: 'With one byte for a run value and one byte for its count, which costs fewer bytes for AAAABBBB, literal bytes or run pairs?', answer: 'There are eight literal bytes. Two runs each cost two bytes, so the run representation costs four bytes before metadata.' }, { prompt: 'What does a length 4, distance 4 back-reference append after the decoder just produced ABCD?', answer: 'It starts four positions back and copies four symbols. The output expands to ABCDABCD.' }],
    knowledgeCheck: {
      id: 'runs-and-back-reference-check', title: 'Check which repeats a code can use', questions: [{
        id: 'alternating-source', prompt: 'Which exact representation can exploit the pattern in ABABABAB despite having eight separate runs?',
        choices: ['Eight one-symbol run pairs', 'Two literals and a copy from distance two', 'One literal and a copy from distance one'], correct: 1,
        explanation: 'The decoder starts with AB and repeatedly copies a symbol from two positions back, recreating the alternating sequence.',
      }],
    },
    sources: [sources.brandeis, sources.stanford, sources.deflate],
  },
  {
    id: 'predictive-residuals', title: 'Predict the next sample and send the difference', minutes: 19,
    summary: 'Reconstruct a sequence from its predictor state and signed residuals.',
    prerequisites: ['sample-representation', 'runs-and-dictionaries'],
    concepts: [
      { title: 'Send the part the receiver cannot guess', text: 'The residual is the observed sample minus its prediction. If consecutive samples are close, residuals spend more time near zero than absolute values do. This only helps storage if the next stage represents small or frequent residuals cheaply. A signed difference between two 8-bit samples can range from −255 to +255.' },
      { title: 'Start both ends from the same state', text: 'A previous-sample predictor needs the first sample, a defined initial state or a block restart. Then the decoder adds each signed residual to the same prediction. If loss is allowed and a residual is rounded, a closed-loop encoder copies the decoder. It computes future predictions from its own reconstruction. Otherwise the decoder follows a different trajectory and discrepancies can accumulate.' },
      { title: 'Restart points buy partial recovery', text: 'A block boundary with independent starting data limits how much output depends on an earlier error. It also lets a reader start near a requested sample. Shorter blocks provide more entry points at the price of additional state and weaker compression across boundaries.' },
    ],
    examples: [{ title: 'Pass a small temperature record', text: 'For recorded values [20, 22, 21, 23] °C, send 20 °C and residuals [+2, −1, +2] °C with the previous-sample predictor. The decoder accumulates them in order to reproduce the record. Reset the predictor before the next independent block.' }],
    questions: [{ prompt: 'A previous-sample decoder starts at 15 °C and receives residuals +3, −2 and −1 °C. What temperature does it reconstruct last?', answer: 'The successive values are 18, 16 and 15 °C. The last reconstructed temperature is 15 °C.' }],
    sources: [sources.brandeis, sources.stanford, sources.png],
  },
];
