# Applied Cryptography course plan

## Audience and scope

Fieldbook ID `applied-cryptography`, Infrastructure & security, Foundations entry with applied and advanced units. The default audience is STEM practitioners who can read bytes, hex and small JavaScript examples and manipulate elementary algebra. Use international English and SI units where applicable. Count storage and wire sizes in bytes and cryptographic widths in bits. Follow the brief's default uninterrupted authoring process with a committed planning checkpoint. No sources were supplied by the commissioning brief. Educational arithmetic uses small public operands. Runnable protection uses platform cryptography on fixed synthetic inputs. Excluded by title: exploit construction, vulnerability replication, offensive automation.

Preparation: Security+ `objective-1-3` introduces control boundaries and key custody. Computer Networking `http-and-tls` provides transport and service identity context. Applied Engineering Mathematics `exponentials-and-logarithms` refreshes powers. Distributed Systems `delivery-and-idempotency` provides retry and durable state context. DevSecOps & CI/CD `release-artifacts` provides digest-addressed release context. These are useful preparation, with modular arithmetic and cryptographic terminology introduced in the course.

Learners will compute small congruences, inverses and toy shared values, choose primitives from a protection contract, distinguish byte-level authenticity from trust and freshness, trace verification in TLS and signed releases, and defend an operational key and migration plan. Estimate 405 minutes: 20 lessons at 15 minutes, six reviews at 10 minutes and a 45-minute capstone.

## Coverage map

Independently inspected on 2026-12-05 at chapter level: [Dan Boneh and Victor Shoup, *A Graduate Course in Applied Cryptography*, v0.6, January 2023](https://toc.cryptobook.us/) and [Alfred Menezes, Paul van Oorschot and Scott Vanstone, *Handbook of Applied Cryptography*, CRC Press, 1996, chapter inventory](https://cacr.uwaterloo.ca/hac/about/toc3.pdf). These establish scope. Modern algorithm and policy details use the primary sources below. Topic titles in the tables are paraphrased.

| Boneh and Shoup | Destination |
| --- | --- |
| 1 Introduction | `protection-properties` |
| 2 Encryption | `protection-properties`, `block-and-stream-ciphers` |
| 3 Stream ciphers | `block-and-stream-ciphers` |
| 4 Block ciphers | `block-and-stream-ciphers` |
| 5 Chosen-plaintext security | `modes-and-nonces`, conceptual security model |
| 6 Message integrity | `message-authentication` |
| 7 Universal hashing | `authenticated-encryption`, role in GCM; proofs deferred |
| 8 Collision-resistant hashing | `hash-functions`, `message-authentication` |
| 9 Authenticated encryption | `authenticated-encryption` |
| 10 Public-key tools | `public-key-cryptography`, `key-agreement` |
| 11 Public-key encryption | `public-key-cryptography`, `envelope-and-boundaries` |
| 12 Chosen-ciphertext security | `public-key-cryptography`, scheme requirement; exploit replication excluded |
| 13 Signatures | `digital-signatures` |
| 14 One-way-function signatures | `post-quantum-migration`, hash-based signature role; construction deferred |
| 15 Elliptic curves and pairings | `public-key-cryptography`, `key-agreement`; pairings deferred |
| 16 Number-theoretic attacks | `finite-fields-and-hardness`, hardness assumptions only |
| 17 Lattice-based PQC | `post-quantum-migration`, standard selection; lattice proofs deferred |
| 18 Identification and login | `key-derivation`, verifier focus |
| 19 Sigma protocols | Deferred, specialist proof systems |
| 20 Zero knowledge | Deferred, specialist proof systems |
| 21 Authenticated key exchange | `key-agreement`, `certificate-validation`, `tls-and-forward-secrecy` |
| 22 Threshold cryptography | Deferred, multiparty trust specialist track |
| 23 Secure multiparty computation | Deferred, specialist privacy protocols |
| A Number theory | `modular-arithmetic`, `finite-fields-and-hardness` |
| B Probability | `randomness-and-entropy`, `hash-functions` |
| C Complexity | `finite-fields-and-hardness`; formal reduction bounds deferred |
| D Probabilistic algorithms | `randomness-and-entropy`; general analysis deferred |

| Handbook chapter | Destination |
| --- | --- |
| 1 Overview and historical context | `protection-properties`, `classical-ciphers` |
| 2 Mathematics | `modular-arithmetic`, `finite-fields-and-hardness`, `randomness-and-entropy` |
| 3 Number-theoretic problems | `finite-fields-and-hardness`; computational techniques deferred |
| 4 Public-key parameters and prime generation | `finite-fields-and-hardness`, primality versus factoring; generation delegated to libraries |
| 5 Pseudorandom bits | `randomness-and-entropy`; historical generators deferred |
| 6 Stream ciphers | `block-and-stream-ciphers` |
| 7 Block ciphers | `block-and-stream-ciphers`, `modes-and-nonces`; legacy ciphers deferred |
| 8 Public-key encryption | `public-key-cryptography`, `envelope-and-boundaries` |
| 9 Hash functions and data integrity | `hash-functions`, `message-authentication` |
| 10 Identification and entity authentication | `key-derivation`, `certificate-validation`, `tls-and-forward-secrecy` |
| 11 Digital signatures | `digital-signatures` |
| 12 Key establishment | `key-agreement`, `tls-and-forward-secrecy` |
| 13 Key management | `certificate-validation`, `key-management`, `envelope-and-boundaries` |
| 14 Efficient implementation | `modular-arithmetic`, `implementation-assurance`; multiprecision optimisation deferred |
| 15 Patents and standards | Sources status register and `post-quantum-migration`; patents deferred |
| Appendix and back matter | The Handbook’s references and selected conference bibliography support the course source inventory; a historical bibliography is deferred. |

## Sequence and evidence

| Level and unit | Lesson and observable outcome | Requires | Media |
| --- | --- | --- | --- |
| Foundations / Security contracts | `protection-properties` map confidentiality, integrity, origin and freshness to a station reading | Bytes | Trust boundary figure |
| Same | `modular-arithmetic` find residues, Bézout coefficients, inverses and powers | Elementary algebra | Modular arithmetic lab |
| Same | `finite-fields-and-hardness` distinguish prime fields, binary extension fields and assumed hard problems | Modular arithmetic | Worked byte multiplication |
| Same | `classical-ciphers` reverse a historical shift and bound its key space | Modular arithmetic | Caesar shift lab |
| Same | `randomness-and-entropy` distinguish source entropy from deterministic expansion and nonce uniqueness | Protection properties | Generator flow figure |
| Foundations / Symmetric primitives | `block-and-stream-ciphers` compare AES block and ChaCha20 keystream interfaces | Finite fields, randomness | Block and stream figure |
| Same | `modes-and-nonces` select IV rules and account for restart and writer scope | Block and stream | Mode comparison in text |
| Same | `hash-functions` distinguish a digest, a preimage and a collision | Protection properties, randomness | SHA-256 digest lab |
| Same | `message-authentication` compare trusted digest and keyed verification, and identify replay scope | Hash functions | Worked HMAC vector |
| Applied / Safe composition | `authenticated-encryption` verify ciphertext and associated data before use | Modes, MAC | AEAD figure and lab |
| Same | `key-derivation` select extract/expand or password-hardening for the correct input | MAC, randomness | Derivation comparison in text |
| Same | `public-key-cryptography` distinguish RSA encryption/signature schemes and elliptic-curve roles | Finite fields, AEAD | Hybrid encryption figure |
| Applied / Identity and channels | `key-agreement` compute a toy DH shared value and locate authentication | Public-key roles, KDF | Toy DH lab |
| Same | `digital-signatures` verify exact station bytes against a separately trusted key | Public-key roles, hash functions | Copyable Web Crypto capstone fixture |
| Same | `certificate-validation` decide trust path, identity and applicable status independently | Digital signatures | Labelled certificate fixture lab |
| Same | `tls-and-forward-secrecy` trace an authenticated handshake and locate key compromise boundaries | Key agreement, certificates, AEAD | TLS handshake figure |
| Advanced / Key operations | `key-management` plan rotation, compromise response and HSM permissions | Key derivation, TLS | Key lifecycle figure |
| Same | `envelope-and-boundaries` choose at-rest, in-transit and artifact protection boundaries | Key management, digital signatures | Envelope figure |
| Advanced / Assurance and transition | `implementation-assurance` design interoperability, negative and leakage-resistance evidence | AEAD, key management | Review ledger example |
| Same | `post-quantum-migration` prioritise long-lived data, select roles and plan staged rollout | Key agreement, assurance | Size budget example |

The estimate allocates 300 minutes for lessons, 60 for unit reviews and 45 for the capstone. Each lesson has a scored checkpoint and revealable practice. Six unit reviews use small explainable closure questions, and the capstone combines a scored decision set with a self-reviewed artefact. The capstone signs one exact UTF-8 synthetic station record, verifies against a provisioned key, rejects a changed payload and wrong key, and documents freshness, key rotation, boundary and transition decisions. Its score measures the closed decisions only.

## Primary source inspection register

Inspected 2026-12-05. Sections identify the scope used. Primary standards are jurisdiction- and protocol-specific. Release status is distinct from external compliance and implementation validation.

| Document and status | Inspected portion and course claim |
| --- | --- |
| [NIST FIPS 197-upd1, Advanced Encryption Standard, 2023 editorial update, final](https://csrc.nist.gov/pubs/fips/197/final) | §§4–5 and Table 3, byte field, 128-bit blocks and 128/192/256-bit keys. |
| [NIST SP 800-38A, Block Cipher Modes, 2001 final](https://csrc.nist.gov/pubs/sp/800/38/a/final) | §§5.3, 6 and Appendix B, ECB, CBC, CFB, OFB, CTR and differing IV rules. |
| [NIST SP 800-38D, GCM and GMAC, 2007 final](https://csrc.nist.gov/pubs/sp/800/38/d/final) and [Rev. 1 second pre-draft call for comments, June 2026](https://csrc.nist.gov/pubs/sp/800/38/d/r1/2prd) | Final §§5.2, 7–8, Appendix B, AAD, failure, IV uniqueness and usage bounds. Revision work is preliminary. |
| [NIST GCM-AES examples](https://csrc.nist.gov/CSRC/media/Projects/Cryptographic-Standards-and-Guidelines/documents/examples/AES_GCM.pdf) | GCM-AES128 Example 1, empty plaintext and AAD vector. |
| [NIST FIPS 180-4, Secure Hash Standard, August 2015 final](https://csrc.nist.gov/pubs/fips/180-4/upd1/final) | §§5.1.1, 6.2, SHA-256 bytes, padding and digest. NIST announced revision. |
| [NIST FIPS 198-1, HMAC, 2008 final](https://csrc.nist.gov/pubs/fips/198-1/final) and [SP 800-224 initial public draft, 2024](https://csrc.nist.gov/pubs/sp/800/224/ipd) | FIPS §4 construction; CSRC records describe proposed withdrawal and draft successor. |
| [NIST SP 800-90A Rev. 1, Random Number Generation Using DRBGs, 2015 final](https://csrc.nist.gov/pubs/sp/800/90/a/r1/final) | §§8–9, entropy input and deterministic state, instantiation, reseeding and generation. |
| [NIST SP 800-63B-4, Authentication and Authenticator Management, 2025 final](https://pages.nist.gov/800-63-4/sp800-63b.html) | §3.1.1.2, salted password verifiers and tunable costs. |
| [NIST FIPS 186-5, Digital Signature Standard, 2023 final](https://csrc.nist.gov/pubs/fips/186-5/final) | §§5–7, RSA, ECDSA and EdDSA roles. |
| [NIST SP 800-56A Rev. 3, Pair-Wise Key Establishment Using Discrete Logarithm Cryptography, 2018 final](https://csrc.nist.gov/pubs/sp/800/56/a/r3/final) | §§5–6, key material, assurance and agreement; 2026 update decision recorded by CSRC. |
| [NIST SP 800-57 Part 1 Rev. 5, General Key Management, 2020 final](https://doi.org/10.6028/NIST.SP.800-57pt1r5) and [Rev. 6 initial public draft, December 2025](https://csrc.nist.gov/pubs/sp/800/57/pt1/r6/ipd) | Rev. 5 §§5.1–5.3, 7–8, usage, cryptoperiods and lifecycle. Rev. 6 status inspected separately. |
| [NIST SP 800-38F, Methods for Key Wrapping, 2012 final](https://csrc.nist.gov/pubs/sp/800/38/f/final) | §§3, 5–6, wrapping purpose and established methods. |
| [NIST FIPS 140-3, Security Requirements for Cryptographic Modules, 2019 final](https://csrc.nist.gov/pubs/fips/140-3/final) | Scope and applicability, module boundary versus system review. |
| [RFC 8439, ChaCha20 and Poly1305 for IETF Protocols, 2018 Informational](https://www.rfc-editor.org/rfc/rfc8439.html) | §§2.3–2.4, 2.8 and 4, widths, AEAD and nonce handling. Obsoletes RFC 7539. |
| [RFC 4231, HMAC-SHA Identifiers and Test Vectors, 2005 Standards Track](https://www.rfc-editor.org/rfc/rfc4231.html) | §4.2, HMAC-SHA-256 case 1. |
| [RFC 5869, HKDF, 2010 Informational](https://www.rfc-editor.org/rfc/rfc5869.html) | §§2–3, Appendix A.1, extract, expand, context and output limit. |
| [RFC 9106, Argon2 Memory-Hard Function, 2021 Informational (IRTF)](https://www.rfc-editor.org/rfc/rfc9106.html) | §§3.1 and 7.4, memory in KiB, benchmarkable profiles and Argon2id. |
| [RFC 8017, PKCS #1 v2.2, 2016 Informational](https://www.rfc-editor.org/rfc/rfc8017.html) | §§3, 5, 7.1, 8.1, RSA primitives, OAEP and PSS. |
| [RFC 5280, X.509 PKI Certificate and CRL Profile, 2008 Standards Track, since updated](https://www.rfc-editor.org/rfc/rfc5280.html) | §§4.1.2.5, 4.2, 5–6, paths, validity, constraints and revocation. |
| [RFC 9525, Service Identity in TLS, 2023 Standards Track](https://www.rfc-editor.org/rfc/rfc9525.html) | §§4, 6, SAN identity and matching; obsoletes RFC 6125. |
| [RFC 9846, TLS 1.3, July 2026 Standards Track](https://www.rfc-editor.org/rfc/rfc9846.html) | §§2, 4.5, 5.2–5.3, 7, 8 and Appendix F, handshake, authentication, traffic keys and early-data limits. Obsoletes RFC 8446. |
| [RFC 9852](https://www.rfc-editor.org/info/rfc9852/) and [RFC 10015](https://www.rfc-editor.org/info/rfc10015/), July 2026 | New protocols using TLS require TLS 1.3. Existing TLS 1.2 and DTLS 1.2 key exchange constraints have a separate scope. Verified on 5 December 2026. |
| [W3C Web Cryptography API, January 2017 Recommendation](https://www.w3.org/TR/2017/REC-WebCryptoAPI-20170126/) | §§10, 23, 27 and 30, random bytes, ECDSA, AES-GCM and SHA-256. |
| [NIST FIPS 203, ML-KEM, August 2024 final](https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.203.pdf) | §§3 and 8, Table 3, KEM roles and byte sizes. |
| [NIST FIPS 204, ML-DSA, August 2024 final](https://csrc.nist.gov/pubs/fips/204/final) and [FIPS 205, SLH-DSA, August 2024 final](https://csrc.nist.gov/pubs/fips/205/final) | FIPS 204 §5 and FIPS 205 §§9–10, public interfaces and distinct lattice/hash-based signature roles. |
| [NIST IR 8547, Transition to Post-Quantum Cryptography Standards, October 2026 final](https://csrc.nist.gov/pubs/ir/8547/final) | §§2–4 and Tables 2 and 4, quantum risk and staged transition. Final supersedes the 2024 draft. |
| [Lov K. Grover, A fast quantum mechanical algorithm for database search, STOC 1996](https://arxiv.org/abs/quant-ph/9605043) | Abstract, square-root scaling in the ideal search model. |
| [NIST CSWP 39-upd1, Considerations for Achieving Crypto Agility, June 2026 final update](https://csrc.nist.gov/pubs/cswp/39/upd1/considerations-for-achieving-crypto-agility/final) | §§3.2, 4–5, lifecycle planning, inventory, interoperability, policy and rollback considerations. |

Identified for future reading only on 2026-12-05: [NIST SP 800-227, Recommendations for Key-Encapsulation Mechanisms](https://csrc.nist.gov/pubs/sp/800/227/final), specialist integration guidance. No normative claim in this course depends on that record.

## Worked references and verification register

| Case | Expected evidence and assumptions | Verification method |
| --- | --- | --- |
| Modular arithmetic | For 7 mod 26, −11×7 + 3×26 = 1, inverse 15. For 6 mod 26 GCD is 2 and no inverse exists. For 7⁵ mod 26, residues 7² = 23, 7⁴ = 9 and result 11. | Step trace and boundary tests |
| Historical shift | ASCII uppercase SENSOR with shift 3 gives VHQVRU, then decodes to SENSOR. A 26-letter shift has 26 settings including identity. | Fixture and round-trip tests |
| Uniform entropy | 256 equiprobable outcomes give 8 bits. A most likely outcome with probability 1/2 gives 1 bit of min-entropy. | Hand calculation |
| Hash | UTF-8 `abc` has SHA-256 digest `ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad`. One hex character encodes four bits. | Runtime digest test |
| HMAC and HKDF | RFC 4231 §4.2 HMAC-SHA-256 case 1 and RFC 5869 Appendix A.1 42-byte output. HKDF output length bound is 255 digest widths per expand. | Independent platform vector checks |
| AEAD | AES-GCM uses a fresh 128-bit key, 96-bit IV and 128-bit tag for each lab run. In the lab 16 bytes of tag follow the ciphertext. Reject a mismatched station ID as AAD. For RFC 8439 ChaCha20-Poly1305, 32-bit block counter starting at 1 gives a message limit of 274,877,906,880 bytes. Treat GCM total-use bounds separately from single-call limits. | Platform round trip, rejection and length; NIST example tag `3247184b3c4f69a44dbcd22887bbb418` |
| Toy DH | p=23, g=5, a=6, b=15 produce A=8, B=19 and both shared residues 2. Educational only, using public small operands and no raw-secret use. | Fixed vector and bounded model agreement |
| Synthetic certificate | Independently vary path trust, validity, intended DNS SAN and status; reject on any applicable failed gate. These are asserted synthetic inputs, no X.509 parsing or trust-store access. | Case matrix and inclusive time boundary |
| Station signature | Fixed UTF-8 record, locally generated ECDSA P-256/SHA-256 keys. Expected accept for same record/key, reject for changed record or other key. No trust distribution from the fixture. | Execute published standalone example in Node |
| PQC size | FIPS 203 Table 3 gives ML-KEM-768 encapsulation key 1,184 bytes, KEM ciphertext 1,088 bytes, secret 32 bytes. Sum of the first two is 2,272 bytes before framing for a simplified bidirectional budget. | Arithmetic and source table check |

Review misconceptions: AES key length versus block width; IV uniqueness versus secrecy; preimage versus collision; salt versus secret; public key possession versus authenticated identity; valid signatures versus authorised fresh events; a TLS cipher suite versus handshake authentication; rotation versus recovery of historical reads; encrypting disks versus application plaintext; a KEM versus a signature; crypto agility versus unrestricted algorithm negotiation. Labs use native keyboard controls and visible values. Assessment feedback explains the underlying invariant. Browser registration, responsive verification and shared progress integration belong to the integration lead.

### Depth calibration

Radar's introduction has three concepts and two questions, names radio waves and echoes, and steps along the send–reflect–receive path. The echo-ranging lesson has three concepts and two questions, defines a pulse and round-trip time, and compares 30 km with 80 km. Pulse echo has four concepts and three questions, distinguishes resolution, bins and accuracy, and varies width, separation and repetition to see merging and folding. I/Q has three concepts and three questions, covers complex baseband, aliasing and observation windows and uses a worked comparison of FFT padding and resolution.

## Drawings and labs

Every lesson opens with an everyday comparison, has two to six drawings beside the concept they explain, and one lab. Captions are in `content/diagrams.js`, drawings in `figures/` and calculations in `labs/models.js`, `labs/toy-models.js` and `labs/crypto-fixtures.js`. Drawings show calculated values: AES from FIPS 197 Appendix C.1, the ChaCha20 keystream from RFC 8439 §2.4.2, SHA-256, HMAC and scrypt results from Node, and toy numbers that are labelled as toy sizes. Tests recompute them.

One colour has one meaning in every drawing: orange is readable or unchecked data, blue is protected data and the system’s own parts, violet is a key or secret, green is checked or recovered, red is refused, altered or lost, amber is a public input, rule or limit. `SecurityFigure.jsx` records this for all security courses.

| Lesson | Lab | Opens with |
| --- | --- | --- |
| `protection-properties` | `acceptance-gate`: deliver new, repeated and changed readings through two checks | Number 13 waiting, number 12 stored, both checks on |
| `modular-arithmetic` | `modular-arithmetic`: jumps around a dial and Euclid’s divisions | 7 modulo 26, exponent 5 |
| `finite-fields-and-hardness` | `multiply-map`: which places a multiplication reaches | × 2 modulo 7 |
| `classical-ciphers` | `caesar-shift`: a shift and its letter counts | SENSOR, shift 3 |
| `randomness-and-entropy` | `guess-the-value`: a loaded source and a guesser | Largest share 50%, one guess |
| `block-and-stream-ciphers` | `message-layout`: padded blocks beside a keystream | 17 bytes |
| `modes-and-nonces` | `mode-patterns`: two toy pictures in ECB, CBC and CTR | ECB |
| `hash-functions` | `hash-digest`: 256 real digest bits compared with abc | abc |
| `message-authentication` | `tag-check`: real HMAC tags on three deliveries | Untouched message |
| `authenticated-encryption` | `authenticated-message`: real AES-GCM with two headers | Matching header, already run |
| `key-derivation` | `password-budget`: server memory filled by password checks | 10 logins, 64 MiB, 1,024 MiB |
| `public-key-cryptography` | `toy-curve-walk`: steps on a 13-element curve | 5 steps |
| `key-agreement` | `toy-key-agreement`: shared value, and a person in the middle | 6 and 15, no swap |
| `digital-signatures` | `signature-decision`: real ECDSA, then the sequence rule | Untouched record, last number 6 |
| `certificate-validation` | `certificate-checks`: path, name, dates and status | Approved certificate |
| `tls-and-forward-secrecy` | `handshake-steps`: seven messages, keys held and what an observer sees | First message, right name |
| `key-management` | `key-rotation`: backups and the destruction of an old key | Day 11, destruction on day 26 |
| `envelope-and-boundaries` | `rewrap-cost`: bytes rewritten by each kind of new key | 1,000 objects of 5 MB, new wrapping key |
| `implementation-assurance` | `counter-restore`: numbers used again after a restore | 7 used, snapshot after 4 |
| `post-quantum-migration` | `migration-window`: years in which old records are exposed | 15 years secret, 4 to change, break in 2040 |

The break year in the last lab is an assumption that the learner sets, not a forecast.

## Implementation verification

The authored course has 20 lessons, 78 drawings, 20 interactive labs, 20 lesson checks, six unit assessments and a capstone with four scored decisions. Course definition tests resolve routes in a local catalog containing the existing prerequisites, verify prerequisite order and check the lesson to lab and assessment references. The pure tests cover every bounded toy DH exponent pairing, modular arithmetic across the slider domains, the full shift range and synthetic certificate outcomes including time boundaries.

Web Crypto checks reproduce SHA-256 and the NIST AES-GCM known answer, and a matched header releases 5 bytes while a mismatched header releases zero. Independent Node HMAC and HKDF checks reproduce the cited RFC fixtures. The published signature program runs directly and confirms the expected valid, changed-payload and wrong-key verdicts. On the modular lab’s Dividend control, Left Arrow from the initial 7 changes the expected GCD from 1 to 2 and the inverse from 15 to None.

The repository Node suite, typecheck and production build ran locally. A separate Vite compilation exercised the course and every lazy chunk before registry integration. Three PostgreSQL-dependent suites were skipped because dedicated test databases were not configured. Browser route, responsive, keyboard and reset execution are integration checks owned by the lead. The certificate lab consumes invented verifier facts, and the arithmetic labs expose small public values. Real certificate parsing, live TLS, distributed nonce persistence and production key provisioning are outside these models.
