import { lesson } from './lesson.js';

export const properties = lesson({
  id: 'protection-properties',
  labModelNote: 'Whether a tag fits is given for each delivery here. Later lessons show how a tag is made and checked.',
  labPrompt: 'Deliver the new reading, then deliver the repeat. Switch off “Compare the number” and deliver the repeat again. Compare what each rule keeps out of the record.',
  lab: 'acceptance-gate',
  conceptFigures: { 'Describe the property first': 'four-goals', 'Read one byte without running code': 'byte-to-hex', 'Identify the secret and the operation': 'key-kinds', 'Write acceptance rules as well as crypto requirements': 'repeat-gate' },
  title: 'Protection goals and trust boundaries',
  summary: 'Decide who should read the data, what changes you must detect, who can create an accepted record and how to treat repeats.',
  outcome: 'Map each of four protection goals to evidence at a named trust boundary.',
  intuition: 'Think of a postcard and a sealed letter. The post office can deliver both, but anyone on the way can read the postcard. In this course a remote station sends a temperature, 294 K, to a collector. A relay passes it on. The relay should not read it, and the collector should notice a change, a fake or an old copy.',
  figureAfter: 'Place the boundary where plaintext exists',
  concepts: [
    ['Describe the property first', 'Start with what you want to protect, not with the name of a method. There are four common goals.\n\n- **Confidentiality** limits who can read the data. Data that anyone can read is called **plaintext**.\n- **Integrity** lets the receiver notice that protected bytes were changed.\n- **Origin authentication** shows that the bytes were made by someone who holds an approved key.\n- **Freshness** shows that a message is new. It was made for this exchange, or it has the right place in a numbered series.\n\nTwo other questions need other controls: whether the service is available, and whether the instrument measured correctly.'],
    ['Read one byte without running code', `A bit is 0 or 1 and a byte groups eight bits. Hexadecimal uses sixteen digits, 0–9 and A–F. Each hex digit represents four bits. For the byte 0100 0001, the two groups give 4 and 1, written **0x41**. The UTF-8 text encoding represents the letter A with that byte.

\`\`\`js
const message = new TextEncoder().encode('A');
const first = message[0].toString(16).padStart(2, '0');
console.log(message.length, first); // 1 41
\`\`\`

Read the three lines in order. Encode the letter as bytes, take the first byte and format it as two hexadecimal digits, then print the byte count and the formatted byte. You can use the shown output throughout the lesson.`],
    ['Identify the secret and the operation', 'An **algorithm** is a public recipe that works on bytes. A **key** is a value that selects one particular version of that recipe. Security rests on keeping the right key secret, not on hiding the recipe.\n\nIn a **symmetric** scheme, both sides use the same secret key. In a **public-key** scheme, the keys come in pairs. One value is public and can be handed out. The matching private value stays with its owner. What you gain depends on the scheme, and on how the receiver decides which key to trust.'],
    ['Place the boundary where plaintext exists', '**Encryption** turns readable plaintext into **ciphertext**, which looks like random bytes to anyone without the right key. The receiver decrypts it to get the plaintext back.\n\nMark every place where the plaintext is open. If a relay ends the protected connection and starts a new one, the relay can read the bytes in between. If the collector must check the origin even after the connection has ended, protect the record itself as well as the connection.\n\nWrite down your assumptions. Who can read stored or transmitted data? Who can send inputs? Which computers and keys must stay trustworthy?'],
    ['Write acceptance rules as well as crypto requirements', 'Decide exactly which bytes are covered and who is expected to send them. Before you store a reading, check that it has the agreed form, that this station may report, and that its number is higher than the last one accepted.\n\nA **signature** or an **authentication tag** is a short value that fits only one key and one set of bytes. It still fits when the same record arrives a second time. The receiver therefore has to remember what it has already accepted. That memory must survive a restart, and it must work when several programs receive records at once.'],
  ],
  examples: [['Trace one record', 'Station A issues sequence 12. The collector first confirms the protected bytes came from an approved key, then atomically records sequence 12 with the reading. An identical delivery of 12 has the same bytes and origin evidence. Existing sequence state makes the second delivery a repeat.']],
  questions: [
    ['Which protection is needed if the carrier may transport the record but must not see the reading?', 'Confidentiality from the station to the authorised recipient. Locate encryption before the carrier and plaintext recovery after the carrier.'],
    ['Can an authenticated reading establish instrument calibration?', 'It establishes evidence about bytes and an approved key. Calibration needs its own provenance, validity and measurement procedure.'],
  ],
  check: ['A receiver sees an authentic record twice. Which control determines whether the second delivery has already been applied?', ['Longer ciphertext', 'Durable sequence or message-ID state', 'A different public encoding'], 1, 'The receiver compares the authenticated identity and sequence to state committed with the first effect.'],
  takeaways: 'State the asset, boundary, trust assumption and evidence before choosing an algorithm.',
  sourceKeys: ['boneh', 'handbook', 'lifecycle'],
});

export const modular = lesson({
  id: 'modular-arithmetic',
  conceptFigures: { 'Euclid preserves common divisors': 'euclid-squares', 'Extended Euclid also tracks coefficients': 'steps-to-one', 'Build powers from squared residues': 'square-and-multiply' },
  figureAfter: 'Congruence is equality of residues',
  title: 'Residues, inverses and modular powers',
  summary: 'Use remainders to follow a repeating number scale, undo multiplication when possible and calculate powers efficiently.',
  outcome: 'Find the GCD, an inverse when one exists, and a small modular power.',
  prerequisites: ['protection-properties'],
  intuition: 'A clock shows 3 when it is 15 hours after midnight, because it starts again after 12. Many cryptographic calculations count in the same way, on a dial with a fixed number of places. On a dial with 26 places, 29 steps end at place 3. To undo a step on such a dial, you need a matching step that brings you back.',
  lab: 'modular-arithmetic',
  labPrompt: 'Start with 7 and modulus 26. The jumps land on place 1 after 15 steps. Change the dividend to 6: the jumps never reach 1, the GCD is 2 and there is no inverse. Return to 7 and increase the exponent from 5 to 6.',
  labModelNote: 'Operands are small public integers. The trace uses data-dependent arithmetic for teaching. Production cryptography uses maintained implementations.',
  concepts: [
    ['Congruence is equality of residues', String.raw`The **modulus** $m$ is the number of places on the dial. Divide a whole number $a$ by it: $a=q m+r$, where $q$ counts the full laps and $0\le r<m$. The remainder $r$ is called the **residue**. It is the place where you stop. When it lies between 0 and $m-1$, it is the canonical residue.

Two integers are congruent modulo $m$ when their difference is a multiple of $m$. Thus $-3\equiv23\pmod{26}$. Add or multiply residues and reduce the result to stay on the dial.`],
    ['Euclid preserves common divisors', String.raw`The **greatest common divisor** (GCD) is the largest positive integer dividing both inputs when at least one is nonzero. Any common divisor of $a$ and $m$ divides $a-qm$, and a common divisor of $m$ and $a-qm$ also divides $a$.

So replace the pair with divisor and remainder until the remainder is zero. The last nonzero divisor is the GCD.`],
    ['Extended Euclid also tracks coefficients', String.raw`An **inverse** of 7 is the number that undoes multiplication by 7 on the dial. You can find it with the same divisions. Each remainder can be written as some number of $a$ plus some number of $m$.

Track both coefficients as you subtract a quotient times the preceding row. The last nonzero row gives Bézout’s identity $xa+ym=\gcd(a,m)$. If the GCD is 1, $x\bmod m$ is an inverse of $a$.

Any inverse would imply an integer combination equal to 1, so a larger GCD rules one out.`],
    ['Build powers from squared residues', String.raw`A power such as $7^5$ would need many multiplications if you took them one at a time. Instead, square the base repeatedly and reduce after each multiplication. Express the exponent as a sum of powers of two and multiply the corresponding residues.

The exponent 5 is $4+1$. Exponent zero returns the residue of 1. Modular division, when defined, multiplies by the divisor’s modular inverse.`],
  ],
  examples: [['Work both traces for 7 modulo 26', String.raw`Divide until the remainder is zero.

| Dividend | Calculation | Remainder |
| --- | --- | --- |
| 26 | 3 × 7 + 5 | 5 |
| 7 | 1 × 5 + 2 | 2 |
| 5 | 2 × 2 + 1 | 1 |
| 2 | 2 × 1 | 0 |

Now express the last nonzero remainder using the original inputs.

| Substitute | Result |
| --- | --- |
| Rearrange the row for 5 | $1=5-2\cdot2$ |
| Replace $2$ with $7-5$ | $1=5-2(7-5)=3\cdot5-2\cdot7$ |
| Replace $5$ with $26-3\cdot7$ | $1=3(26-3\cdot7)-2\cdot7=3\cdot26-11\cdot7$ |

The coefficient $-11$ reduces to 15 modulo 26. To check, multiply and reduce once: $7\cdot15=105=4\cdot26+1$. For the power, $7^2\equiv23$, $7^4\equiv9$, and $7^5\equiv9\cdot7\equiv11\pmod{26}$.`]],
  questions: [
    ['What is the inverse of 8 modulo 13, using the extended Euclidean algorithm?', 'The divisions give remainders 5, 3, 2 and 1. Substitute backwards to get 1 = 3 − 2 = 2 × 3 − 5 = 2 × 8 − 3 × 5 = 5 × 8 − 3 × 13. The coefficient of 8 gives the inverse, 5.'],
    ['How can you verify that 5 is the multiplicative inverse of 8 modulo 13?', 'Multiply and reduce: 8 × 5 = 40 = 3 × 13 + 1, so the remainder is 1.'],
    ['What is the inverse of 3 modulo 7?', '5, since 3 × 5 = 15 and 15 leaves remainder 1 on division by 7.'],
    ['Why is 6 not invertible modulo 26?', 'GCD(6, 26) is 2. Every integer combination of 6 and 26 is even, so no such combination equals 1.'],
  ],
  check: ['What is the canonical residue of −3 modulo 10?', ['−3', '3', '7'], 2, 'Adding one modulus gives 7, the representative in the interval from 0 through 9.'],
  takeaways: 'Normalise negative residues and check coprimality before dividing.',
  sourceKeys: ['boneh', 'handbook'],
});

export const fields = lesson({
  id: 'finite-fields-and-hardness',
  labModelNote: 'The arrows are exact. Real schemes use the same rule on numbers with hundreds of digits.',
  labPrompt: 'Start with × 2 modulo 7, where every place is reached. Raise the number of places to 8 and see pairs of arrows meet. Then try × 3 on the same dial.',
  lab: 'multiply-map',
  conceptFigures: { 'A field can have prime-power size': 'aes-byte-field', 'Distinguish primality, factoring and discrete logarithms': 'powers-of-five', 'State the security claim at scheme level': 'strength-widths' },
  figureAfter: 'A prime makes every nonzero residue invertible',
  title: 'Primes, finite fields and hardness assumptions',
  summary: 'See when multiplying has an undo operation and separate that structure from the difficult problems public-key schemes rely on.',
  outcome: 'Determine when residue arithmetic yields a field and name two distinct hardness assumptions.',
  prerequisites: ['modular-arithmetic'],
  intuition: 'Some locks are easy to close and hard to open without the key. Public-key cryptography needs a calculation like that: quick in one direction and far too slow in the other. This lesson shows where such one-way calculations come from. It starts with doubling on two small dials.',
  concepts: [
    ['A prime makes every nonzero residue invertible', String.raw`A **prime** number $p$ can only be divided by 1 and itself. No smaller positive number shares a divisor larger than 1 with it, so every nonzero residue modulo $p$ has an inverse. Addition, subtraction, multiplication and division by nonzero elements therefore work without exceptions. A set of numbers with this property is called a **field**. This one has $p$ members and is written $\mathbb{F}_p$.

If $m$ is not prime, you can still add and multiply the residues from 0 to $m-1$. Such a set is called a **ring**. But two nonzero members can then have the product zero, such as $2\cdot4\equiv0\pmod 8$, and those members have no inverse.`],
    ['A field can have prime-power size', 'This part is optional. It explains a calculation used inside AES, the most widely used symmetric cipher. You can use a library well without it.\n\nField elements can also be represented by polynomials with coefficients in a smaller prime field. In the AES byte field, coefficients are bits, addition uses bitwise exclusive OR (XOR), which gives a 1 where two input bits differ, and multiplication reduces a polynomial product modulo a specified irreducible degree-eight polynomial.\n\nIrreducible means that the polynomial has no nontrivial polynomial factors over that coefficient field. This yields 256 elements with inverses for every nonzero byte.'],
    ['Distinguish primality, factoring and discrete logarithms', String.raw`Primality asks whether an integer is prime. Factoring asks which smaller numbers multiply to give a composite number. Knowing that a number is not prime does not tell you its factors.

A **group** is a set with one operation, such as multiplication. The result always stays in the set, and every step can be undone within the set. The nonzero residues modulo a prime form a group under multiplication. The members of a group are also called its elements. A finite group has a limited number of them.

A **discrete logarithm** asks which exponent $a$ gave $y=g^a$ in such a finite group. Raising to a known exponent uses repeated squaring. Recovering an exponent in a suitable large group is assumed hard. The assumption depends on the chosen group and available computation.`],
    ['State the security claim at scheme level', 'RSA is a public-key scheme built on the product of two large primes, and a later lesson shows it with small numbers. Anyone who can factor that product can work out the private key. RSA inversion, used in analysing RSA schemes, is a different problem and has no general known equivalence to factoring.\n\nDiscrete-log and Diffie–Hellman assumptions likewise have distinct formulations.\n\nRaw key lengths are incomparable across families. Use an approved parameter set and a published security-strength estimate appropriate to the scheme.'],
  ],
  examples: [['Optional enrichment: recognise two meanings of a byte product', `Read each bit as the coefficient of a power of x, from x⁷ at the left through x⁰ = 1 at the right.

| Hex | Bits | Polynomial |
| --- | --- | --- |
| 0x80 | 1000 0000 | x⁷ |
| 0x02 | 0000 0010 | x |
| 0x82 | 1000 0010 | x⁷ + x |

For addition, 0x80 XOR 0x02 = 0x82. The one bits occur in different columns, so both coefficients remain. For multiplication, x⁷ times x gives x⁸. Reduction by the AES polynomial x⁸ + x⁴ + x³ + x + 1 gives x⁴ + x³ + x + 1, or 0x1b. Multiplying those two byte values as integers modulo 256 would give zero.`]],
  questions: [
    ['Why does a composite modulus create division problems even for some nonzero residues?', 'Those residues share a factor with the modulus. Their products cannot yield 1 modulo the modulus, so they have no inverse.'],
    ['Does computing g to an exponent demonstrate that the corresponding large-group discrete logarithm is easy?', 'The computation answers the forward question using a known exponent. The inverse question starts with the public group element and asks for the exponent.'],
  ],
  check: ['Which arithmetic provides an inverse for every nonzero element?', ['Integer residue arithmetic modulo 26', 'Integer residue arithmetic modulo 7', 'Integer residue arithmetic modulo 256'], 1, '7 is prime, so every nonzero residue is coprime to 7. The other moduli have nonzero residues sharing a common factor with the modulus.'],
  sourceKeys: ['boneh', 'handbook', 'aes', 'lifecycle'],
});

export const history = lesson({
  id: 'classical-ciphers',
  conceptFigures: { 'Transposition changes position': ['transposition', 'letter-counts'], 'Varying substitutions changed the historical design': 'vigenere' },
  figureAfter: 'Substitution maps each symbol',
  title: 'Classical ciphers as historical models',
  summary: 'Use letter swaps and rearrangements to learn how historical codes worked and why their protection is limited.',
  outcome: 'Encode and decode a Caesar shift and explain a limitation of each historical family.',
  prerequisites: ['modular-arithmetic'],
  intuition: 'Children’s secret codes often replace each letter with one a few places further on. Armies once used the same idea. A courier could remember one small rule instead of carrying a table for every message. These codes are easy to understand, and just as easy to see through. That makes them a good place to learn what modern ciphers must hide.',
  lab: 'caesar-shift',
  labPrompt: 'Start at shift 3 and follow S to V. The readout shows that Z lands on C, because the alphabet starts again after Z. Then move the shift to 25 and see where S and Z land. Watch the letter counts: the bars move, but their pattern stays.',
  labModelNote: 'Fixed ASCII teaching phrase and a 26-symbol alphabet. The lab changes only the historical shift for this known message.',
  concepts: [
    ['Substitution maps each symbol', String.raw`In a **substitution**, each letter is replaced by another. A Caesar shift assigns $A=0$ through $Z=25$. For letter index $x$ and shift $k$, the encoded symbol has index $x+k\bmod26$. Subtract $k$ and reduce to recover it. The historical scheme has 26 possible shifts including zero and maps repeated letters to repeated symbols.`],
    ['Transposition changes position', 'A **transposition** moves letters to new places and leaves each letter unchanged. For a four-letter word, the rule that reads positions 2, 1, 4, 3 turns STAR into TSRA. Apply this rule twice to recover the input. The number of times each letter appears stays the same.'],
    ['Varying substitutions changed the historical design', 'A Vigenère-style cipher selects shifts from successive letters of a repeating keyword. The same input symbol can then be replaced differently at different positions. These designs illustrate keys and reversible transformations, while they leave far too many patterns in the coded text for modern use.'],
  ],
  examples: [['Encode and recover SENSOR', 'At shift 3, S (index 18) becomes V (index 21). The full result is VHQVRU. Subtract 3 on each letter to recover SENSOR. If the source letter were Z, 25 + 3 would reduce to 2, giving C.']],
  questions: [
    ['What feature is common to every output of a pure transposition?', 'The exact same count of each symbol as the input. Only their positions change.'],
    ['How many distinct outputs can a Caesar shift produce from the single letter A?', '26 outputs, one for each shift including the identity.'],
  ],
  check: ['What is the encoded result of Z with shift 3?', ['C', 'B', 'W'], 0, 'Z is index 25 and 28 modulo 26 is 2, which is C.'],
  sourceKeys: ['historical'],
});

export const randomness = lesson({
  id: 'randomness-and-entropy',
  labModelNote: 'The model knows the true chances. In practice you estimate them, and an estimate can be too hopeful.',
  labPrompt: 'The source opens with one value that comes up half of the time. Lower its share to 6.25% to make all 16 values equally likely. Compare the min-entropy and the chance of a right first guess.',
  lab: 'guess-the-value',
  conceptFigures: { 'Measure predictability of a source': 'even-and-loaded', 'Classify public inputs separately': 'input-roles', 'Include what a verifier or observer knows': 'timestamp-key' },
  title: 'Entropy and secure random generation',
  summary: 'Distinguish a value that must be hard to guess from one that only has to be different each time.',
  outcome: 'Choose a randomness source or uniqueness mechanism for each input role.',
  prerequisites: ['protection-properties'],
  intuition: 'A ticket machine hands out numbers in order: 41, 42, 43. No two people get the same number, but anyone can guess the next one. That is fine for a queue and useless for a password. Ask of each value whether it must only be different, or whether nobody may be able to guess it.',
  figureAfter: 'Use a platform cryptographic generator',
  concepts: [
    ['Measure predictability of a source', String.raw`**Entropy** measures how uncertain a result is before you see it. The unit is the bit. A fair coin gives 1 bit. If all $2^n$ strings of $n$ bits are equally likely, the source gives $n$ bits.

For secrets, the most likely result matters most, because a careful guesser tries it first. **Min-entropy** looks only at that result: $H_{\min}=-\log_2(\max_x P[X=x])$ bits. If the most likely value has a chance of one half, the min-entropy is 1 bit.

The length of a printed value says nothing about this. A long string can still have only a few likely values.`],
    ['Use a platform cryptographic generator', 'Operating systems and browsers include a **cryptographically secure pseudorandom number generator** (CSPRNG). It keeps a secret internal state that starts from events that are hard to predict. From that state it produces as many bytes as you need. Nobody who sees some of them should be able to work out the rest.\n\nStandards call the part that expands the state a **deterministic random bit generator** (DRBG). It is deterministic because the same state always gives the same output. This is why the state must stay secret and is refreshed from time to time, which is called reseeding.\n\nUse this generator for keys. An ordinary random function, made for simulations or games, is predictable. So is a timestamp.'],
    ['Classify public inputs separately', 'Some inputs do not have to be secret, but they have rules of their own.\n\n- A **nonce** is a number used once, usually once for each key. A counter can work if no two writers ever use the same value, even after a restart, a retry or a restored copy.\n- An **initialisation vector** (IV) is an extra input for some ways of encrypting. Whether it must be unpredictable or only different depends on the method.\n- A **salt** is a value stored beside a password record. It keeps equal passwords from looking equal.\n\nA salt and a nonce can be public.'],
    ['Include what a verifier or observer knows', 'Judge uncertainty from the point of view of someone who tries to guess. Suppose that a program calculates its key only from the time it started. It uses a **hash**, a fixed public calculation that turns any input into, for example, 256 bits. A later lesson explains hashes. If somebody knows the start time to the second, only a few values remain, however long the key looks.\n\nTests may use fixed values, so that they give the same result every time. Real keys must come from the platform generator.'],
  ],
  examples: [['Compare encoding width with uncertainty', 'A uniform byte has 256 equally likely outcomes and 8 bits of min-entropy. If one value occurs with probability 1/2, min-entropy is 1 bit even when each result is printed as two hex digits.']],
  questions: [
    ['A service generates a 256-bit hash of its millisecond start time to use as a key. What bounds the possible secret states?', 'The remaining plausible start times given what an observer knows. A fixed public hash cannot increase the uncertainty of the input.'],
    ['When can a counter satisfy a nonce requirement?', 'When the profile permits predictable nonces and the system can guarantee distinct values under each key across all encryptors and restarts.'],
  ],
  check: ['Which input normally needs both secrecy and unpredictability?', ['A displayed record sequence', 'An encoding version', 'A fresh symmetric key'], 2, 'Keys need sufficient secret entropy. Public sequence and version use their own contract rules.'],
  sourceKeys: ['handbook', 'random', 'webCrypto', 'lifecycle'],
});

export const ciphers = lesson({
  id: 'block-and-stream-ciphers',
  labModelNote: 'Padding follows the common PKCS #7 rule, which always adds between 1 and 16 bytes.',
  labPrompt: 'Start with the 17-byte reading. The last padded block is almost empty, while the stream cuts off exactly at the end. Set the length to 16 and see that padding still adds a whole block.',
  lab: 'message-layout',
  conceptFigures: { 'AES is a keyed permutation of fixed-size blocks': ['aes-block', 'aes-avalanche'] },
  title: 'AES blocks and ChaCha20 streams',
  summary: 'Compare transforming one fixed-size block with making a stream of bytes to combine with the message.',
  outcome: 'Trace the input and output of AES and ChaCha20 and identify the missing message protection.',
  prerequisites: ['finite-fields-and-hardness', 'randomness-and-entropy'],
  intuition: 'There are two ways to hide a line of text. You can put it into boxes of a fixed size and scramble each box. Or you can write a line of random-looking letters underneath and combine the two, letter by letter. AES works like the first and ChaCha20 like the second.',
  figureAfter: 'ChaCha20 generates keystream blocks',
  concepts: [
    ['AES is a keyed permutation of fixed-size blocks', 'The **Advanced Encryption Standard** (AES) scrambles a block of 128 bits, which is 16 bytes. The key has 128, 192 or 256 bits. With the same key, the block can be unscrambled again. This is why AES is called a **keyed permutation**: each key pairs every possible input block with exactly one output block.\n\nAES repeats a few simple steps in 10, 12 or 14 rounds, depending on the key length. In each round it replaces each byte, shifts the rows, mixes the columns and combines the block with a part of the key. The last round leaves out the mixing. After a few rounds, every input bit affects the whole block.\n\nAES by itself handles one block. A **mode** is the rule for using it on a longer message.'],
    ['ChaCha20 generates keystream blocks', 'ChaCha20 is a **stream cipher**. It produces a long run of random-looking bytes, the **keystream**, from a 256-bit key, a 96-bit nonce and a counter. Each counter value gives 64 bytes.\n\nThe keystream is combined with the message by **XOR** (exclusive or). XOR compares two bits and gives 1 when they differ. Applying the same keystream a second time brings the plaintext back.\n\nChaCha20 is normally used together with Poly1305, which adds a tag for detecting changes. In that pairing, the block with counter 0 is reserved for the tag.'],
    ['Choose the protocol and its operating envelope', 'AES-GCM and ChaCha20-Poly1305 both hide a message and detect changes to it. Established libraries offer them ready to use. Hardware acceleration, platform policy, interoperability and measured throughput all matter.\n\nA 256-bit AES key still encrypts 128-bit blocks. ChaCha20’s keystream chunks are generated from a counter, so their 64-byte size describes generation rather than a required plaintext length.'],
  ],
  examples: [['Account for one short reading', 'A 17-byte plaintext needs 17 bytes of ChaCha20 keystream, drawn from one generated block. AES alone supplies a 16-byte permutation. A counter-based mode can also use a prefix of the final keystream block. Real message protection also needs authentication.']],
  questions: [
    ['Does AES-256 process 32-byte blocks?', 'AES always processes 16-byte blocks. AES-256 names the 32-byte key.'],
    ['What does the ChaCha20 nonce select along with the key and counter?', 'It selects the keystream for this invocation. The same values select the same bytes, so the per-key nonce rule matters.'],
  ],
  check: ['A design specifies only the AES block operation. Which part is still missing for an arbitrary message?', ['A defined message construction with an authentication rule', 'A larger alphabet for the output', 'A rule to make the AES block size equal to the message'], 0, 'A mode and an authentication contract define message-length handling, public inputs and receiver acceptance.'],
  sourceKeys: ['aes', 'chacha', 'gcm'],
});

export const modes = lesson({
  id: 'modes-and-nonces',
  labModelNote: 'This is a toy cipher with one-byte blocks and an 8-bit key, so that single pixels show. Real blocks have 16 bytes. The effect of the modes is the same.',
  labPrompt: 'The lab opens in ECB mode, where the thermometer still shows. Switch to CTR and see it disappear. Then turn on “Reuse the numbers” and look for the places where two sealed pictures are equal.',
  lab: 'mode-patterns',
  conceptFigures: { 'Reason about predictable plaintext': 'same-keystream', 'Treat nonce allocation as key-scoped state': 'nonce-ranges' },
  figureAfter: 'The mode defines the relationship between blocks',
  title: 'Modes, IVs and nonce allocation',
  summary: 'Choose how to protect messages of different lengths and account for nonce use across each key’s lifetime.',
  outcome: 'Identify the mode-specific input property and specify how writers preserve it.',
  prerequisites: ['block-and-stream-ciphers'],
  intuition: 'Two people number their raffle tickets from 1. Each of them never repeats a number, but together they hand out every number twice. The same can happen to two stations that share a key and count from zero. This lesson shows why a repeated number is a problem and how to prevent it.',
  concepts: [
    ['The mode defines the relationship between blocks', `| Mode | How it processes data | IV or counter property for encryption |
| --- | --- | --- |
| ECB | Encrypts blocks independently; equal blocks under one key yield equal output | No IV |
| CBC | Combines each input block with the previous ciphertext block before encryption | Unpredictable IV |
| CFB | Encrypts feedback state and uses output to protect the next segment | Unpredictable IV |
| OFB | Iterates the cipher output as a keystream | Unique IV per key |
| CTR | Encrypts distinct counter blocks to generate keystream | Counter blocks unique across messages under the key |
| GCM | Uses counter mode and a keyed authentication computation | IV uniqueness requirement under each key, subject to the selected construction and usage bounds |

The names are Electronic Codebook (ECB), Cipher Block Chaining (CBC), Cipher Feedback (CFB), Output Feedback (OFB), Counter (CTR) and Galois/Counter Mode (GCM). The first five hide the message but do not detect changes. They are defined in SP 800-38A. For new general message protection, choose a scheme that also detects changes, through a maintained library, instead of adding your own check.`],
    ['Reason about predictable plaintext', 'Assume that an outsider knows or can influence part of your messages. Many messages start with the same header, and some fields come from users. A good scheme still hides everything else.\n\nOne simple test is to ask whether two equal messages look equal after sealing. If they do, the outsider learns something without the key. A random value or a nonce makes the results differ, as long as the rules for that value are kept.'],
    ['Treat nonce allocation as key-scoped state', 'Keep a record of the nonces used with each key. If several writers share a key, give each one its own range. Store that decision durably, notice when a range runs out, and make sure that a restored backup does not bring back an old counter.\n\nAnother allowed method is to draw the IV at random. Then you limit how many messages one key may protect, counted over all writers, so that a repeat stays very unlikely.\n\nCount messages and total bytes, because a standard may limit both. In GCM, a 96-bit IV is common and the full tag has 128 bits.'],
  ],
  examples: [
    ['Budget draws with a bound', String.raw`For $q$ independent uniform draws of $n$ bits, the probability of any repeated value is at most $q(q-1)/2^{n+1}$. With $q=2^{16}$ and $n=96$, the bound is less than $2^{-65}$. This models pair collisions only. A deployment still needs the limits of the selected construction, aggregate usage and entropy assumptions.`],
    ['Allocate an encryption budget per key', 'For the random-IV construction in final SP 800-38D §8.3, at most 2³² encryptions are allowed across instances under one key. Four writers each limited to 2²⁸ encryptions consume 2³⁰ in aggregate. Track the total durably and stop or rotate before the applicable ceiling. An application profile may impose a lower invocation limit or a separate data limit. Opening a record uses its existing IV.'],
  ],
  questions: [
    ['Two replicas use CTR and count from zero under the same key. Which design obligation needs attention first?', 'Counter blocks need to be distinct across both replicas and messages. Give replicas distinct keys or use a protocol that allocates disjoint counter ranges and survives restart.'],
    ['Why does an unpredictable CBC IV requirement differ from a permitted counter-based GCM IV profile?', 'CBC needs unpredictability at encryption time. A permitted GCM deterministic construction relies on per-key IV uniqueness with the specified allocation and usage bounds.'],
  ],
  check: ['Which case should a GCM nonce allocation review cover?', ['Only one process during its first second', 'All encryption invocations across writers using the same key, including restore and restart', 'Only decryptions of an old archive'], 1, 'The IV allocation requirement applies across encryption invocations under the key. A restore can resurrect stale allocation state.'],
  sourceKeys: ['modes', 'gcm', 'chacha', 'boneh'],
});

export const hashes = lesson({
  id: 'hash-functions',
  conceptFigures: { 'The starting information defines the problem': 'hash-targets', 'Generic estimates depend on the search model': 'birthday-curve' },
  figureAfter: 'A digest identifies bytes through a fixed-size output',
  title: 'Hashes, preimages and collisions',
  summary: 'Follow how a hash turns a message into a short digest and distinguish the three kinds of match a secure hash makes hard to find.',
  outcome: 'Choose the relevant hash property and compare exact byte encodings.',
  prerequisites: ['randomness-and-entropy'],
  intuition: 'A fingerprint is small, but it can tell two people apart. A hash does the same for a file. It turns any number of bytes into one short value. If a single byte of the file changes, the value looks completely different.',
  lab: 'hash-digest',
  labPrompt: 'Look at the digest of abc. Then choose abc with a final line feed, which adds one invisible byte. Compare how many squares of the digest change.',
  labModelNote: 'Your browser calculates the real SHA-256 digests. About half of the bits change in this pair, which is typical. One pair does not prove that a hash is secure.',
  concepts: [
    ['A digest identifies bytes through a fixed-size output', 'A **cryptographic hash** turns a message of almost any length into a short value of fixed length, called a **digest**. SHA-256 pads and processes the message in 512-bit blocks and returns a 256-bit digest.\n\nA hex digest uses 64 characters because each character encodes four bits. A different byte encoding or final line feed changes what is hashed.\n\nA digest checked against an independently trusted expected value provides integrity evidence.'],
    ['The starting information defines the problem', 'A **preimage** question supplies a digest and asks for an input producing it.\n\nA **second preimage** question supplies a particular input and asks for a different input with the same digest.\n\nA **collision** question asks for any two different inputs with the same digest.\n\nCollisions must exist because the possible input space for SHA-256 exceeds its digest space. The security property is the computational difficulty of finding one.'],
    ['Generic estimates depend on the search model', String.raw`For an ideal $n$-bit hash, a fixed-target preimage search takes work on the order of $2^n$ evaluations.

Among $q$ independent-looking digest outputs there are $q(q-1)/2$ pairs. A collision becomes plausible around $2^{n/2}$ evaluations.

These are classical generic estimates. Algorithm weaknesses, input distributions and construction details can change the effective security margin.`],
  ],
  examples: [['Check a known answer', 'The three UTF-8 bytes 61 62 63 encode abc. SHA-256 is ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad. A final line feed adds byte 0a and changes the input to four bytes while the digest stays 32 bytes.']],
  questions: [
    ['A verifier has one trusted original object and wants a different object with its digest. What property is relevant?', 'Second preimage resistance, because the starting object is fixed.'],
    ['An ideal 160-bit hash has what generic classical collision work scale?', 'About 2⁸⁰ evaluations on the birthday scale. Its fixed-target estimate is of order 2¹⁶⁰.'],
  ],
  check: ['Which evidence adds origin to a publicly downloadable digest?', ['Writing it in uppercase hex', 'Publishing the same digest on the same untrusted channel', 'Authenticating the digest and its context with a trusted key'], 2, 'The receiver needs an independently established basis for authenticating the expected digest.'],
  sourceKeys: ['sha', 'boneh', 'webCrypto'],
});

export const macs = lesson({
  id: 'message-authentication',
  labModelNote: 'Your browser calculates real HMAC-SHA-256 tags with an invented key. Only the first four bytes are shown.',
  labPrompt: 'The untouched message is accepted. Change the reading on the way and compare the two tags. Then choose “Old copy” and explain why the tag still fits.',
  lab: 'tag-check',
  conceptFigures: { 'HMAC specifies inner and outer hashing': 'hmac-nesting', 'Bind context and decide freshness': 'covered-fields' },
  figureAfter: 'A MAC uses a shared secret',
  title: 'Message authentication and HMAC',
  summary: 'Authenticate bytes with a shared key and keep a separate replay rule.',
  outcome: 'Choose a keyed message authentication check and identify who can produce tags.',
  prerequisites: ['hash-functions'],
  intuition: 'In old letters, a wax seal showed who had closed the envelope. A message tag does this for bytes. Only someone with the right key can make one that fits. An old letter still carries a perfect seal, though, so you must also check that it is not the same letter again.',
  concepts: [
    ['A MAC uses a shared secret', 'A **message authentication code** (MAC) is a short tag that is calculated from a message and a shared secret key. The receiver calculates the tag again with the same key. If the two tags match, the bytes were not changed on the way.\n\nEveryone who holds the key can make valid tags. So a tag shows that the message came from someone in that group, but not from whom. The message itself stays readable unless you also encrypt it.'],
    ['HMAC specifies inner and outer hashing', String.raw`**HMAC** builds a MAC from an ordinary hash $H$. It first brings the key to the block size of the hash and calls the result $K_0$. A long key is hashed, and a short key is filled up with zeros.

It computes $H((K_0\oplus\mathrm{opad})\mathbin\Vert H((K_0\oplus\mathrm{ipad})\mathbin\Vert M))$ over message bytes $M$.

The distinct fixed pads separate the inner and outer inputs. Use a library HMAC operation and its timing-resistant verification path. A bare hash of a secret joined to a message has a different security contract.`],
    ['Bind context and decide freshness', 'Authenticate version, object type, station ID, sequence and payload in a form that can be read in only one way, or use a standard envelope format with these fields covered.\n\nSeparate credentials or derived keys by purpose. General tag guessing bounds depend on tag width and the number of attempts. Follow the profile’s tag length and usage limits.\n\nAn old valid tag still verifies for the old valid bytes.'],
  ],
  examples: [['Read a published vector', 'RFC 4231 test case 1 uses key byte 0b repeated 20 times and ASCII message Hi There. Its HMAC-SHA-256 tag is b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff7. Both values are public test inputs.']],
  questions: [
    ['Two collectors share the station’s MAC key. Can a later auditor identify which of the three created a valid tag from the tag alone?', 'Any key holder could create it. Narrower attribution requires separate trust and signing arrangements.'],
    ['What fields help distinguish two messages carrying the same temperature?', 'Bind station ID and sequence or another application freshness identifier alongside the temperature and unit. Track that identity durably at the receiver.'],
  ],
  check: ['A party can update a message and the unkeyed digest next to it. Which change directly adds shared-key origin evidence?', ['A longer hex alphabet', 'A verified HMAC over the message and context', 'Compressing the message before hashing'], 1, 'A party without the MAC key should be unable to create a valid tag for new protected bytes.'],
  sourceKeys: ['hmac', 'hmacVectors', 'boneh'],
});
