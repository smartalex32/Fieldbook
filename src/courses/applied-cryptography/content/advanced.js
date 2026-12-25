import { lesson } from './lesson.js';

export const keyManagement = lesson({
  id: 'key-management',
  labModelNote: 'One backup is made each day. Real plans also include the time that a restore test takes.',
  labPrompt: 'Version 4 takes over on day 11, and backups are kept for 14 days. Move the day forward and watch the old copies disappear. Then destroy version 3 on day 15 and count the backups that nobody can open.',
  lab: 'key-rotation',
  conceptFigures: { 'Inventory keys by purpose, owner and authority': 'key-card', 'Use a protected execution boundary': 'key-boundary', 'Plan routine rotation and suspected compromise separately': 'planned-or-leaked' },
  title: 'Key custody, rotation and recovery',
  summary: 'Plan what each key may do from generation to retirement.',
  outcome: 'Write a key lifecycle that accounts for rotation, compromise and recovery.',
  prerequisites: ['key-derivation', 'tls-and-forward-secrecy'],
  figureAfter: 'Move keys through explicit use states',
  intuition: 'When you change the lock on a storage room, you hand out new keys. You may still need the old key for a box that was locked last year. Throw it away too early and the box stays shut. Keep it for ever and it can be stolen. Managing keys means planning for both.',
  concepts: [
    ['Inventory keys by purpose, owner and authority', 'You cannot replace a key that you do not know about. Keep a list. For each key, record its version, its algorithm, what it may be used for, who is responsible, where it is stored, how much it may protect and when it must be replaced.\n\nSecret keys need a safe route to the places that use them. Public keys need a route that shows whose they are, such as a certificate or a trusted registry.\n\nA **key identifier** is only a label that helps a program find the key. Whether that key may be used for this job is a separate decision.'],
    ['Move keys through explicit use states', 'A key goes through stages. It is created in a protected place, and then it is activated for its job. At some point it stops protecting new data, but it may still open old data. In the end every copy is destroyed.\n\nThe planned time in use is called the **cryptoperiod**. Replacing a key at the end of it is called **rotation**.\n\nRotation changes only what happens from now on. Old data still depends on the old key until you protect it again or no longer need it.'],
    ['Use a protected execution boundary', 'A **key management service** (KMS) keeps keys and uses them on behalf of programs. The program sends data and gets a result back. It never sees the key. A **hardware security module** (HSM) is a dedicated device that does the same inside tamper-resistant hardware.\n\nThis protects the key from being copied. It does not stop a permitted program from asking for too much. So limit who may ask, for which purpose and in which environment, and record each use. Give the right to manage keys, to use them and to recover them to different people.\n\nFIPS 140-3 is a standard for testing such modules. A certificate applies to one exact version, used in the tested way.'],
    ['Plan routine rotation and suspected compromise separately', 'Routine rotation can keep the prior key read-only during a tested overlap.\n\nSuspected disclosure can require disabling use, replacing credentials, revoking trust, assessing what data was protected, re-encrypting when needed and preserving response evidence.\n\nStore recoverable key material under separate access and durable audit where authorised.\n\nTest restore with actual backups and key versions. Destroy only after checking dependencies and retention.'],
  ],
  examples: [['Trace two versions during restore', 'At cutover, version 4 protects new exports. A retained December copy still names version 3. Authorised archives can open it during overlap, while new writes cannot select version 3. Retest backup restore before retiring version 3. A compromise can require a faster containment path and an explicit disposition for those copies.']],
  questions: [
    ['Who may verify old signatures after a planned signing-key rollover?', 'A verifier can retain historical public keys with a time, key and policy context. The old private key can be retired from signing. Compromise changes what the verifier can infer about historical signatures.'],
    ['If an application role can request arbitrary decrypt operations, which boundary still needs work after moving keys into an HSM?', 'The operation authorisation boundary. Limit use by service identity, key purpose and data scope and record attributable audit events.'],
  ],
  check: ['A new key encrypts all new writes. An old backup still requires the old key. Which evidence should precede final destruction of the old key?', ['A copy of the new key ID in logs', 'A proved recovery path for retained backups or an approved disposition', 'A successful new encryption with no restore test'], 1, 'Retained data dependencies must be checked before removing the key required to recover them.'],
  sourceKeys: ['lifecycle', 'wrap', 'module'],
});

export const envelopes = lesson({
  id: 'envelope-and-boundaries',
  labModelNote: 'Assumes 32-byte data keys, which take 40 bytes with the standard AES key wrap. The time to read and write is not included.',
  labPrompt: 'Start with a new wrapping key for 1,000 objects of 5 MB. Then choose new data keys and compare how many bytes must be written again.',
  lab: 'rewrap-cost',
  conceptFigures: { 'Place at-rest and in-transit controls': 'where-readable', 'Rotate the part required by the event': 'rewrap', 'Verify the release object and its policy': 'release-manifest' },
  title: 'Envelope encryption, transport and release provenance',
  summary: 'Choose separate protections for stored readings, the connections that carry them and the firmware you distribute.',
  outcome: 'Trace where plaintext and key material exist and explain which protection survives transmission.',
  prerequisites: ['key-management', 'digital-signatures'],
  figureAfter: 'Wrap the data key separately',
  intuition: 'A hotel keeps your valuables in a small safe, and the key to that safe in a key cabinet. To change the cabinet’s lock, the hotel does not have to touch the valuables. Envelope encryption works like this. One key protects the data, and a second key protects the first.',
  concepts: [
    ['Place at-rest and in-transit controls', 'Data needs protection in two situations: while it is stored, which is called **at rest**, and while it travels, which is called **in transit**.\n\nDisk encryption helps when somebody steals the disk. Once the disk is unlocked, every program with access sees plaintext. If you encrypt each record, only a program that may use the record’s key can read it. TLS protects data on its way between two endpoints and ends there.\n\nRemember the copies. Replicas, exports, search indexes, diagnostics and backups need the same care as the original.'],
    ['Wrap the data key separately', 'Envelope encryption uses one key to encrypt the data and another key to protect that data key. These are the data encryption key (DEK) and the key encryption key (KEK).\n\nStore the wrapped DEK alongside ciphertext, key version, nonce and format metadata, with required context bound or verified per profile.\n\nAn authorised reader unwraps the DEK and authenticates the ciphertext. Keep raw key access and plaintext processing within the chosen boundary.'],
    ['Rotate the part required by the event', 'Changing KEKs can allow rewrapping a DEK under new authority while preserving the existing payload ciphertext, as long as the DEK itself is still safe to use.\n\nChanging a DEK requires new payload encryption, with the scheme’s nonce policy.\n\nUse an atomic metadata update or versioned write for transitions. Keep enough key history to restore old copies without reactivating retired keys for new writes.'],
    ['Verify the release object and its policy', 'Make a release manifest identify exact bytes with a digest and bind expected product, revision and target through a signature or established provenance format.\n\nVerify the signer and policy before applying the artefact. A valid version can still be older than the minimum authorised version.\n\nRecord provenance, appropriate trust roots, the decisions used to admit releases and a policy for asynchronous mirrors.'],
  ],
  examples: [['Assign a layer to each station job', 'Use TLS for the station-to-gateway and gateway-to-collector channels. Use AEAD with a DEK and stored wrapped key for objects readable only by the analysis service. A signed firmware manifest keeps an independent identity check after a download from a mirror. Enforce the allowed version and device class during installation.']],
  questions: [
    ['What changes when rewrapping a DEK during routine KEK rotation?', 'The protected form of the DEK and its reference to the KEK version. The existing payload ciphertext can remain under the same eligible DEK.'],
    ['A firmware image and checksum match, but both arrived through a public mirror. Which evidence ties the image to the release authority?', 'A signature or provenance statement authenticated using the expected release trust policy and covering the digest and required context.'],
  ],
  check: ['Which protection can be checked after an artefact is copied from its original TLS session?', ['The original connection’s traffic-key state on the mirror', 'A valid signature over the artefact or its authenticated manifest', 'The original TLS handshake by reading the filename'], 1, 'Object-level evidence travels with the artefact and can be independently verified against the release policy.'],
  sourceKeys: ['lifecycle', 'wrap', 'gcm', 'signature', 'tls'],
});

export const assurance = lesson({
  id: 'implementation-assurance',
  labModelNote: 'The reservation is stored outside the machine that is restored. If it were part of the snapshot, it would be turned back as well.',
  labPrompt: 'The writer has used numbers 1 to 7 and is restored to the snapshot after 4. Count the repeated numbers. Then turn on “Reserve numbers in advance” and compare where the writer continues.',
  lab: 'counter-restore',
  conceptFigures: { 'Review state across failure and concurrency': 'restored-counter', 'Use implementations designed to limit side channels': 'comparison-time', 'Protect observability and measure evidence limits': 'clean-log' },
  figureAfter: 'Test the construction and the caller',
  title: 'Implementation assurance and side-channel defence',
  summary: 'Check what the cryptographic library promises, how it rejects bad input and whether the app handles secrets safely.',
  outcome: 'Write an assurance plan linking tests to security properties and residual limits.',
  prerequisites: ['authenticated-encryption', 'key-management', 'envelope-and-boundaries'],
  intuition: 'A smoke alarm that beeps when you press the test button is not yet proven to notice smoke. Cryptographic code is similar. It can seal and open its own messages perfectly and still be wrong. You need tests from outside, tests of failure, and a look at what the program gives away while it works.',
  concepts: [
    ['Test the construction and the caller', 'Use maintained libraries and approved settings. A **known-answer test** gives the library an input whose correct result was published by someone else. It checks the exact inputs, algorithm variant and output encoding.\n\nAn independent interoperability check verifies that two implementations agree about encoding and parameters.\n\nTest what must be refused as well: wrong key, altered test record, unexpected context, stale identity and unsupported version. Confirm that reject paths leave no unauthorised durable effect.'],
    ['Review state across failure and concurrency', 'A design can be right until a server restarts. After a restart, a restored copy, a retry or a second writer, a number may be used twice or an old message accepted as new.\n\nExercise allocation, key rollover, stale replicas and recovery as operations that can be interrupted. Test a crash after durable write but before acknowledgement and inspect whether a retry adds another observation. Keep version data and integrity checks with the committed state.'],
    ['Use implementations designed to limit side channels', 'A **side channel** reveals information through observations such as time, cache behaviour, power or electromagnetic emissions. Good implementations therefore do the same work whatever the secret is.\n\nUse vetted constant-time comparisons for fixed-size secret-dependent values.\n\nRestrict co-tenancy and physical access according to the threat model. Blinding and other mitigations belong inside reviewed implementations and depend on the operation and platform.'],
    ['Protect observability and measure evidence limits', 'Record key IDs, operation outcomes, version and correlation identifiers within policy. Keep secret keys, plaintext and sensitive internal error detail outside routine logs.\n\nMeasure under the actual runtime and document build configuration and hardware. A functional pass demonstrates specified behaviour on the tested cases. Timing or leakage evidence and validated module scope require their own review.\n\nCrypto design has interacting requirements for encodings, random state and failure behaviour. Local success is insufficient evidence for a custom production scheme.'],
  ],
  examples: [['Report what an assurance result covers', 'The verification ledger shows one accepted signed record, one altered fixture rejected and one repeat recognised through durable sequence state. A restart test demonstrates that the accepted event still appears once. A published standard defines the algorithm. Cryptographic Algorithm Validation Program (CAVP) evidence shows that an algorithm implementation passed prescribed tests. Check the Cryptographic Module Validation Program (CMVP) record for the exact module version, operational environment and approved mode you deploy. Application evidence still needs to show correct use, authorisation and recovery.']],
  questions: [
    ['Why is a locally round-tripping encrypt/decrypt implementation weak interoperability evidence?', 'The same implementation can make the same mistake at both ends. Use an independent known-answer vector or verify compatibility with a different implementation of the profile.'],
    ['Why separate secrecy of a key from timing resistance of a verification path?', 'Keys can remain unexported while outputs or runtime observations still correlate with sensitive intermediate operations. The latter calls for implementation and environment controls.'],
  ],
  check: ['Which additional test targets nonce state assumptions after infrastructure rollback?', ['Compare the digest display colours', 'Measure certificate file size before deploy', 'Restore a snapshot in a test environment and verify that write allocation cannot repeat under the same key'], 2, 'Restoration can return counters or leases to earlier state. A test of that path checks a requirement beyond a normal round trip.'],
  sourceKeys: ['module', 'algorithmValidation', 'moduleRecords', 'lifecycle', 'gcm', 'tls', 'agility'],
});

export const quantum = lesson({
  id: 'post-quantum-migration',
  labModelNote: 'The year of the break is your assumption, not a forecast. The model assumes that all traffic is recorded.',
  labPrompt: 'The records must stay secret for 15 years and the change takes 4 years. Read how long data would be exposed if the old scheme broke in 2040. Then shorten the change to 1 year and compare.',
  lab: 'migration-window',
  conceptFigures: { 'The effect depends on the primitive and threat horizon': 'recorded-now', 'Choose a key establishment or signature standard by role': 'two-roles', 'Inventory protection lifetime and deployment dependencies': 'transition-dates', 'Roll out with interoperable, policy-bound agility': 'read-before-write' },
  figureAfter: 'Choose a key establishment or signature standard by role',
  title: 'Quantum risk and cryptographic migration',
  summary: 'Start with data that must stay protected longest and test what a change of cryptographic scheme would cost.',
  outcome: 'Choose post-quantum roles and write an inventory, rollout and rollback plan.',
  prerequisites: ['key-agreement', 'digital-signatures', 'implementation-assurance'],
  intuition: 'Someone could copy a locked box today and wait for better tools. If the contents will still matter in twenty years, today’s lock has to hold that long. A large quantum computer would be such a tool for much of today’s public-key cryptography. Nobody knows when one will exist, so plan from how long your data must stay secret.',
  concepts: [
    ['The effect depends on the primitive and threat horizon', 'A quantum computer calculates in a different way from today’s machines. A large and reliable one could run **Shor’s algorithm**. This would solve the factoring and discrete-logarithm problems behind RSA, Diffie–Hellman and elliptic curves.\n\nSymmetric ciphers and hashes are affected much less. **Grover’s search** could in theory speed up a search for a key, but only by a square root, and running it would be very costly.\n\nDo not apply one rule of thumb to everything. Follow the transition guidance for each kind of algorithm.'],
    ['Choose a key establishment or signature standard by role', 'New standards replace the old public-key schemes, one for each job. They are called **post-quantum** because they are designed to resist quantum computers. FIPS 203 specifies ML-KEM, a **key-encapsulation mechanism** (KEM). A KEM lets two sides share a secret.\n\nAn encapsulator takes the recipient’s encapsulation key and produces a shared secret plus a KEM ciphertext. The recipient uses its decapsulation key and the KEM ciphertext to obtain the secret. An authenticated protocol binds identity and turns the secret into traffic keys.\n\nFIPS 204 specifies the lattice-based ML-DSA signature scheme and FIPS 205 the stateless hash-based SLH-DSA signature scheme.'],
    ['Inventory protection lifetime and deployment dependencies', 'Collect algorithm and protocol versions, key owners, protected-data lifetime, dependent vendors, update paths and old verifiers.\n\nCaptured encrypted traffic has future confidentiality exposure when the classical establishment scheme can later be solved. A firmware signing migration additionally needs a trustworthy update and verification route on installed devices.\n\nUnder NIST IR 8547 final, NIST plans deprecation of quantum-vulnerable public-key cryptography after 2030 and disallowance under its standards and guidelines after 2035. Specified high-priority federal systems have earlier targets, including quantum-resistant key establishment by December 31, 2030.\n\nSP 800-131A Rev. 2 is final and distinguishes applying new protection from legacy processing. Rev. 3 was an initial public draft on the date of review. Apply the policy for your system and record the transition basis.'],
    ['Roll out with interoperable, policy-bound agility', 'Crypto agility is the ability to replace algorithms and parameters while maintaining security and operations.\n\nIntroduce read or verify support before switching writers, test approved hybrid protocols where required, and measure bytes, handshake failures, CPU and memory.\n\nA hybrid combines established components in a specified way with policy covering negotiation.\n\nMaintain an explicit version and key allowlist, telemetry and a rollback window which cannot weaken a required minimum.'],
  ],
  examples: [['Budget the encapsulation exchange', 'FIPS 203 Table 3 lists an ML-KEM-768 encapsulation key of 1,184 bytes, a KEM ciphertext of 1,088 bytes and a shared secret of 32 bytes. If a design sends one key and one KEM ciphertext, these two public values total 2,272 bytes before framing, signatures or any classical hybrid component. The shared-secret bytes stay local. Compare with the transport and fragmentation budget.']],
  questions: [
    ['Which migration reduces the exposure of future captured sessions protecting long-lived secrets?', 'Prioritise quantum-resistant key establishment for new sessions under an approved profile. Earlier captured classical sessions retain their original exposure. Firmware signatures have their own migration.'],
    ['Why should the rollback plan name a minimum approved profile?', 'Compatibility fallback can otherwise reintroduce older protection after the system has committed to a stronger minimum. Record constraints and test fail-closed cases.'],
  ],
  check: ['Which pair assigns the two PQC standards to the correct roles?', ['ML-KEM for shared-secret establishment and ML-DSA for signing', 'ML-KEM for disk records and ML-DSA for key wrapping', 'SLH-DSA for key agreement and ML-KEM for signatures'], 0, 'A KEM establishes shared key material. ML-DSA and SLH-DSA provide digital signatures.'],
  sourceKeys: ['kem', 'latticeSignature', 'hashSignature', 'migration', 'agility', 'grover', 'boneh'],
});
