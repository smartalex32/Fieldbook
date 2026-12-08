import { lesson } from './lesson.js';

export const properties = lesson({
  id: 'protection-properties',
  title: 'Protection goals and trust boundaries',
  summary: 'Decide who should read the data, what changes you must detect, who can create an accepted record and how to treat repeats.',
  outcome: 'Map each of four protection goals to evidence at a named trust boundary.',
  intuition: 'A remote station sends a temperature to a collector. A relay can forward it without needing to read it. An operator needs to distinguish a new reading from a delayed repeat.',
  figureAfter: 'Place the boundary where plaintext exists',
  concepts: [
    ['Describe the property first', '**Confidentiality** limits who can learn plaintext. **Integrity** gives a receiver evidence that protected bytes were unchanged. **Origin authentication** ties those bytes to possession of an approved key. **Freshness** gives evidence that an event was issued for a particular exchange or has an acceptable place in an ordered stream. Availability and the physical correctness of a measurement require separate controls.'],
    ['Read one byte without running code', `A bit is 0 or 1 and a byte groups eight bits. Hexadecimal uses sixteen digits, 0–9 and A–F. Each hex digit represents four bits. For the byte 0100 0001, the two groups give 4 and 1, written **0x41**. The UTF-8 text encoding represents the letter A with that byte.

\`\`\`js
const message = new TextEncoder().encode('A');
const first = message[0].toString(16).padStart(2, '0');
console.log(message.length, first); // 1 41
\`\`\`

Read the three lines in order. Encode the letter as bytes, take the first byte and format it as two hexadecimal digits, then print the byte count and the formatted byte. You can use the shown output throughout the lesson.`],
    ['Identify the secret and the operation', 'An algorithm specifies operations over bytes. A cryptographic key selects a particular instance of that operation. A symmetric scheme uses shared secret material. A public-key scheme uses a public value that can be distributed and a matching private value that the owner protects. The exact goals depend on the scheme and on how the verifier decides which key to trust.'],
    ['Place the boundary where plaintext exists', 'An encryption operation converts readable plaintext into ciphertext for the permitted recipient or recipients. If relays terminate a protected transport, those relays can read the bytes. If the station needs the collector to verify origin after transport ends, bind integrity and origin to the object itself. State assumptions about who can read stored and transmitted data, who can submit inputs and which endpoint or keys must remain trusted.'],
    ['Write acceptance rules as well as crypto requirements', 'Define the exact covered bytes and expected identity. Check the reading’s schema, allowed station and latest accepted sequence before recording it. One signature or authentication tag can remain valid across repeated deliveries. A durable replay decision must survive process restarts and concurrent consumers.'],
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
  title: 'Residues, inverses and modular powers',
  summary: 'Use remainders to follow a repeating number scale, undo multiplication when possible and calculate powers efficiently.',
  outcome: 'Find the GCD, an inverse when one exists, and a small modular power.',
  prerequisites: ['protection-properties'],
  intuition: 'On a 26-position dial, taking 29 steps lands at position 3. A keyed transformation on that dial needs a way to undo each operation.',
  lab: 'modular-arithmetic',
  labPrompt: 'Start with 7 and modulus 26. Change the dividend to 6 and compare the GCD and inverse. Return to 7 and increase the exponent from 5 to 6.',
  labModelNote: 'Operands are small public integers. The trace uses data-dependent arithmetic for teaching. Production cryptography uses maintained implementations.',
  concepts: [
    ['Congruence is equality of residues', String.raw`For a positive modulus $m$, write $a=q m+r$ with integer quotient $q$ and $0\le r<m$. The integer $r$ is the canonical residue. Two integers are congruent modulo $m$ when their difference is a multiple of $m$. Thus $-3\equiv23\pmod{26}$. Add or multiply residues and reduce the result to stay on the dial.`],
    ['Euclid preserves common divisors', String.raw`The **greatest common divisor** (GCD) is the largest positive integer dividing both inputs when at least one is nonzero. Any common divisor of $a$ and $m$ divides $a-qm$, and a common divisor of $m$ and $a-qm$ also divides $a$. So replace the pair with divisor and remainder until the remainder is zero. The last nonzero divisor is the GCD.`],
    ['Extended Euclid also tracks coefficients', String.raw`Each remainder is an integer combination of the original inputs. Track both coefficients as you subtract a quotient times the preceding row. The last nonzero row gives Bézout’s identity $xa+ym=\gcd(a,m)$. If the GCD is 1, $x\bmod m$ is an inverse of $a$. Any inverse would imply an integer combination equal to 1, so a larger GCD rules one out.`],
    ['Build powers from squared residues', String.raw`For a nonnegative integer exponent, square the base repeatedly and reduce after each multiplication. Express the exponent as a sum of powers of two and multiply the corresponding residues. The exponent 5 is $4+1$. Exponent zero returns the residue of 1. Modular division, when defined, multiplies by the divisor’s modular inverse.`],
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
  title: 'Primes, finite fields and hardness assumptions',
  summary: 'See when multiplying has an undo operation and separate that structure from the difficult problems public-key schemes rely on.',
  outcome: 'Determine when residue arithmetic yields a field and name two distinct hardness assumptions.',
  prerequisites: ['modular-arithmetic'],
  intuition: 'Modulo 7, multiplying by any nonzero value permutes the residues. Modulo 8, multiplying by 2 repeats values before it visits every position.',
  concepts: [
    ['A prime makes every nonzero residue invertible', String.raw`A prime $p>1$ has positive divisors 1 and $p$ only. Each nonzero residue modulo $p$ is coprime to it. Addition, subtraction, multiplication and division by nonzero elements therefore work in the finite field $\mathbb{F}_p$. For composite $m$, the residue ring can contain nonzero factors whose product is zero, such as $2\cdot4\equiv0\pmod 8$.`],
    ['A field can have prime-power size', 'This optional arithmetic enrichment explains a representation used inside AES. For the maintained-library path, focus on choosing the correct primitive, configuring it safely and verifying results with known inputs and defensive rejection cases. Field elements can also be represented by polynomials with coefficients in a smaller prime field. In the AES byte field, coefficients are bits, addition uses bitwise exclusive OR (XOR), which gives a 1 where two input bits differ, and multiplication reduces a polynomial product modulo a specified irreducible degree-eight polynomial. Irreducible means that the polynomial has no nontrivial polynomial factors over that coefficient field. This yields 256 elements with inverses for every nonzero byte.'],
    ['Distinguish primality, factoring and discrete logarithms', String.raw`Primality asks whether an integer is prime. Factoring asks for nontrivial factors of a composite. A primality result gives no general efficient factoring procedure. A **discrete logarithm** asks which exponent $a$ generated $y=g^a$ in a specified finite group. Raising to a known exponent uses repeated squaring. Recovering an exponent in a suitable large group is assumed hard. The assumption depends on the chosen group and available computation.`],
    ['State the security claim at scheme level', 'Factoring an RSA modulus exposes its usual private-key structure. RSA inversion, used in analysing RSA schemes, is a different problem and has no general known equivalence to factoring. Discrete-log and Diffie–Hellman assumptions likewise have distinct formulations. Raw key lengths are incomparable across families. Use an approved parameter set and a published security-strength estimate appropriate to the scheme.'],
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
  title: 'Classical ciphers as historical models',
  summary: 'Use letter swaps and rearrangements to learn how historical codes worked and why their protection is limited.',
  outcome: 'Encode and decode a Caesar shift and explain a limitation of each historical family.',
  prerequisites: ['modular-arithmetic'],
  intuition: 'A historical operator can carry a rule for moving letters without carrying a table of every message.',
  lab: 'caesar-shift',
  labPrompt: 'Set Shift to 3 and compare plaintext, shifted text and recovered text. Move to 25 and explain what happens at the alphabet boundary.',
  labModelNote: 'Fixed ASCII teaching phrase and a 26-symbol alphabet. The lab changes only the historical shift for this known message.',
  concepts: [
    ['Substitution maps each symbol', String.raw`A Caesar shift assigns $A=0$ through $Z=25$. For letter index $x$ and shift $k$, the encoded symbol has index $x+k\bmod26$. Subtract $k$ and reduce to recover it. The historical scheme has 26 possible shifts including zero and maps repeated letters to repeated symbols.`],
    ['Transposition changes position', 'A transposition rearranges positions and leaves each symbol unchanged. For a four-letter word, the permutation that reads positions 2, 1, 4, 3 turns STAR into TSRA. Apply this permutation twice to recover the input. A letter histogram is invariant under transposition.'],
    ['Varying substitutions changed the historical design', 'A Vigenère-style cipher selects shifts from successive letters of a repeating keyword. The same input symbol can then be replaced differently at different positions. These designs illustrate keys and reversible transformations, while small or repeated key schedules and retained structure fall far short of modern security goals.'],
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
  title: 'Entropy and secure random generation',
  summary: 'Distinguish a value that must be hard to guess from one that only has to be different each time.',
  outcome: 'Choose a randomness source or uniqueness mechanism for each input role.',
  prerequisites: ['protection-properties'],
  intuition: 'A clear-text message sequence can start at one and increase. A secret authentication key would be easy to predict if generated from the same counter.',
  figureAfter: 'Use a platform cryptographic generator',
  concepts: [
    ['Measure predictability of a source', String.raw`Entropy describes uncertainty under a source model. If all $2^n$ possible strings occur with equal probability, they supply $n$ bits of entropy. Min-entropy focuses on the most likely outcome: $H_{\min}=-\log_2(\max_x P[X=x])$ bits. This describes a best single guess under the stated distribution. The bit width of an encoded value supplies no guarantee about its actual distribution.`],
    ['Use a platform cryptographic generator', 'A cryptographically secure pseudorandom number generator (CSPRNG) draws on secret state seeded with adequate entropy. A deterministic random bit generator (DRBG) is the deterministic component that expands that state into pseudorandom output, with reseeding as required by its design. Use the platform’s generator for secret keys and randomness through maintained APIs. A timestamp or ordinary simulation PRNG supplies no dependable secret entropy.'],
    ['Classify public inputs separately', 'A nonce is a value with a use-once condition in a specified scope, often per key. A protocol can use a counter where it requires uniqueness and can guarantee allocation across writers, restarts, snapshots and retries. An initialisation vector (IV) is a mode input whose required property depends on the mode. A password salt helps separate independent verifier records. A salt and a nonce can be public.'],
    ['Include what a verifier or observer knows', 'Condition the uncertainty estimate on relevant observations. If an observer knows the boot timestamp with narrow precision, a long value calculated solely from that timestamp still has few plausible secret states. Keep test fixtures deterministic through explicit public inputs and keep live key generation on platform APIs.'],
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
  title: 'AES blocks and ChaCha20 streams',
  summary: 'Compare transforming one fixed-size block with making a stream of bytes to combine with the message.',
  outcome: 'Trace the input and output of AES and ChaCha20 and identify the missing message protection.',
  prerequisites: ['finite-fields-and-hardness', 'randomness-and-entropy'],
  intuition: 'A station emits short status messages and long batches. Both need a construction that protects variable-length data.',
  figureAfter: 'ChaCha20 generates keystream blocks',
  concepts: [
    ['AES is a keyed permutation of fixed-size blocks', 'The Advanced Encryption Standard (AES) transforms a 128-bit block reversibly under a key of 128, 192 or 256 bits. These variants use 10, 12 or 14 rounds respectively. Byte substitution uses the finite field described earlier, and row shifts and column mixing distribute byte influence before later rounds. Round keys are derived from the supplied key. A block cipher by itself gives an operation on one block. A mode specifies a larger message interface.'],
    ['ChaCha20 generates keystream blocks', 'The IETF ChaCha20 stream cipher uses a 256-bit key, 96-bit nonce and 32-bit block counter. Its core mixes words through addition modulo 2³², rotation and XOR. Each block supplies 64 bytes of keystream. XOR with plaintext produces ciphertext and applying the same keystream to ciphertext recovers plaintext. The IETF authenticated construction pairs ChaCha20 with Poly1305 and reserves counter zero for deriving the one-time authenticator key.'],
    ['Choose the protocol and its operating envelope', 'AES-GCM and ChaCha20-Poly1305 are authenticated constructions offered by established protocol libraries. Hardware acceleration, platform policy, interoperability and measured throughput all matter. A 256-bit AES key still encrypts 128-bit blocks. ChaCha20’s keystream chunks are generated from a counter, so their 64-byte size describes generation rather than a required plaintext length.'],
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
  title: 'Modes, IVs and nonce allocation',
  summary: 'Choose how to protect messages of different lengths and account for nonce use across each key’s lifetime.',
  outcome: 'Identify the mode-specific input property and specify how writers preserve it.',
  prerequisites: ['block-and-stream-ciphers'],
  intuition: 'Two stations share an encryption key. Both reboot and reset a local record counter to zero. The collector needs to know which part of the design prevents repeated inputs under that key.',
  concepts: [
    ['The mode defines the relationship between blocks', `| Mode | How it processes data | IV or counter property for encryption |
| --- | --- | --- |
| ECB | Encrypts blocks independently; equal blocks under one key yield equal output | No IV |
| CBC | Combines each input block with the previous ciphertext block before encryption | Unpredictable IV |
| CFB | Encrypts feedback state and uses output to protect the next segment | Unpredictable IV |
| OFB | Iterates the cipher output as a keystream | Unique IV per key |
| CTR | Encrypts distinct counter blocks to generate keystream | Counter blocks unique across messages under the key |
| GCM | Uses counter mode and a keyed authentication computation | IV uniqueness requirement under each key, subject to the selected construction and usage bounds |

ECB, CBC, CFB, OFB and CTR in SP 800-38A are confidentiality modes. For new general message protection, choose an authenticated scheme through a maintained protocol rather than adding ad hoc integrity.`],
    ['Reason about predictable plaintext', 'A security definition may give an observer control over some plaintexts and visibility into the resulting ciphertexts, then ask whether the observer can distinguish other protected inputs under the stated rules. This models ordinary services with known or user-influenced fields. Randomness or a nonce can help a suitable scheme prevent deterministic equality across messages, subject to its full input contract.'],
    ['Treat nonce allocation as key-scoped state', 'Bind each nonce domain to a key version. If a protocol provides disjoint writer ranges, allocate them durably, track exhaustion and recover safely after rollback. An established random-IV profile instead sets collision and operation budgets across all writers. Budget both data volume and calls under the relevant specification. A 96-bit GCM IV is a common interoperable profile and a 128-bit tag is the full GCM tag.'],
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
  title: 'Hashes, preimages and collisions',
  summary: 'Follow how a hash turns a message into a short digest and distinguish the three kinds of match a secure hash makes hard to find.',
  outcome: 'Choose the relevant hash property and compare exact byte encodings.',
  prerequisites: ['randomness-and-entropy'],
  intuition: 'A release artefact can be several megabytes. Its expected digest fits in one small manifest entry.',
  lab: 'hash-digest',
  labPrompt: 'Select abc, then abc with a final line feed. Compare UTF-8 byte counts, digest widths and the number of different digest positions.',
  labModelNote: 'Both fixture digests are calculated using Web Crypto SHA-256. Digest bit differences are observations from this pair and do not test cryptographic security.',
  concepts: [
    ['A digest identifies bytes through a fixed-size output', 'A cryptographic hash maps an allowed-length byte string to a digest. SHA-256 pads and processes the message in 512-bit blocks and returns a 256-bit digest. A hex digest uses 64 characters because each character encodes four bits. A different byte encoding or final line feed changes what is hashed. A digest checked against an independently trusted expected value provides integrity evidence.'],
    ['The starting information defines the problem', 'A **preimage** question supplies a digest and asks for an input producing it. A **second preimage** question supplies a particular input and asks for a different input with the same digest. A **collision** question asks for any two different inputs with the same digest. Collisions must exist because the possible input space for SHA-256 exceeds its digest space. The security property is the computational difficulty of finding one.'],
    ['Generic estimates depend on the search model', String.raw`For an ideal $n$-bit hash, a fixed-target preimage search takes work on the order of $2^n$ evaluations. Among $q$ independent-looking digest outputs there are $q(q-1)/2$ pairs. A collision becomes plausible around $2^{n/2}$ evaluations. These are classical generic estimates. Algorithm weaknesses, input distributions and construction details can change the effective security margin.`],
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
  title: 'Message authentication and HMAC',
  summary: 'Authenticate bytes with a shared key and keep a separate replay rule.',
  outcome: 'Choose a keyed message authentication check and identify who can produce tags.',
  prerequisites: ['hash-functions'],
  intuition: "The collector knows a reading’s bytes match the tag, but an earlier copy of those same bytes could have the same valid tag. Check who could have made the tag and whether the reading is new as separate decisions.",
  concepts: [
    ['A MAC uses a shared secret', 'A message authentication code (MAC) uses a shared secret key to make a short tag for specific message bytes. The receiver uses that same key to check whether the tag fits the bytes it received. All holders of the tagging key can create valid tags. This gives evidence scoped to that group and leaves message content readable unless a separate protection provides confidentiality.'],
    ['HMAC specifies inner and outer hashing', String.raw`HMAC normalises the key to $K_0$ at the hash’s block width, hashing a key longer than that width and zero-padding shorter material. It computes $H((K_0\oplus\mathrm{opad})\mathbin\Vert H((K_0\oplus\mathrm{ipad})\mathbin\Vert M))$ over message bytes $M$. The distinct fixed pads separate the inner and outer inputs. Use a library HMAC operation and its timing-resistant verification path. A bare hash of a secret joined to a message has a different security contract.`],
    ['Bind context and decide freshness', 'Authenticate version, object type, station ID, sequence and payload through an unambiguous representation, or use a standard envelope format with these fields covered. Separate credentials or derived keys by purpose. General tag guessing bounds depend on tag width and the number of attempts. Follow the profile’s tag length and usage limits. An old valid tag still verifies for the old valid bytes.'],
  ],
  examples: [['Read a published vector', 'RFC 4231 test case 1 uses key byte 0b repeated 20 times and ASCII message Hi There. Its HMAC-SHA-256 tag is b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff7. Both values are public test inputs.']],
  questions: [
    ['Two collectors share the station’s MAC key. Can a later auditor identify which of the three created a valid tag from the tag alone?', 'Any key holder could create it. Narrower attribution requires separate trust and signing arrangements.'],
    ['What fields help distinguish two messages carrying the same temperature?', 'Bind station ID and sequence or another application freshness identifier alongside the temperature and unit. Track that identity durably at the receiver.'],
  ],
  check: ['A party can update a message and the unkeyed digest next to it. Which change directly adds shared-key origin evidence?', ['A longer hex alphabet', 'A verified HMAC over the message and context', 'Compressing the message before hashing'], 1, 'A party without the MAC key should be unable to create a valid tag for new protected bytes.'],
  sourceKeys: ['hmac', 'hmacVectors', 'boneh'],
});
