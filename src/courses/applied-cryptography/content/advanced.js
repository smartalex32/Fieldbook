import { lesson } from './lesson.js';

export const keyManagement = lesson({
  id: 'key-management',
  title: 'Key custody, rotation and recovery',
  summary: 'Plan what each key may do from generation to retirement.',
  outcome: 'Write a key lifecycle that accounts for rotation, compromise and recovery.',
  prerequisites: ['key-derivation', 'tls-and-forward-secrecy'],
  figureAfter: 'Move keys through explicit use states',
  intuition: 'The collector starts writing new exports with a new key. An authorised restore still needs the older key for earlier copies. Track which keys can write new data and which are available only to recover old data.',
  concepts: [
    ['Inventory keys by purpose, owner and authority', 'Record each key’s version, algorithm, intended operations, owner, cryptographic boundary, distribution route, usage budget and retirement conditions. Establish secure symmetric-key distribution using a maintained agreement, wrapping or provisioning mechanism. Distribute public keys through authenticated registries or certificate infrastructure. A key identifier helps routing. The trust policy decides whether the identified key is authorised for this operation.'],
    ['Move keys through explicit use states', 'Generate in the approved boundary, activate for defined operations, stop applying new protection when the key reaches its cryptoperiod or usage limit, and retain recipient use only as the recovery policy requires. Retire, revoke when appropriate and destroy key copies under accountable procedures. Rotation changes the key used for new protection. Existing data can still depend on an old key until rewrapped, re-encrypted or expired.'],
    ['Use a protected execution boundary', 'A key management service (KMS) exposes controlled key operations, policy and audit. A hardware security module (HSM) protects keys and performs sensitive operations inside a dedicated boundary. Limit callers by identity, purpose, environment and operation. Separate administration, use and recovery permissions. Managed or non-exportable storage can protect raw key material while an authorised client still requests operations, so monitor operation use as well as key export. FIPS 140-3 validation applies to a specific module and scope.'],
    ['Plan routine rotation and suspected compromise separately', 'Routine rotation can keep the prior key read-only during a tested overlap. Suspected disclosure can require disabling use, replacing credentials, revoking trust, assessing what data was protected, re-encrypting when needed and preserving response evidence. Store recoverable key material under separate access and durable audit where authorised. Test restore with actual backups and key versions. Destroy only after checking dependencies and retention.'],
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
  title: 'Envelope encryption, transport and release provenance',
  summary: 'Choose separate protections for stored readings, the connections that carry them and the firmware you distribute.',
  outcome: 'Trace where plaintext and key material exist and explain which protection survives transmission.',
  prerequisites: ['key-management', 'digital-signatures'],
  figureAfter: 'Wrap the data key separately',
  intuition: 'The project stores readings in a managed bucket, receives them over TLS, and publishes signed firmware for field stations.',
  concepts: [
    ['Place at-rest and in-transit controls', 'Disk and volume encryption protect data below the application. A service with access to the unlocked volume can still encounter plaintext. Object or record encryption can move the decrypt boundary to a controlled application principal. TLS protects a specific transport connection between endpoints. Inventory replicas, exports, search indexes, diagnostics and backups so protection follows the data lifecycle.'],
    ['Wrap the data key separately', 'Envelope encryption uses one key to encrypt the data and another key to protect that data key. These are the data encryption key (DEK) and the key encryption key (KEK). Store the wrapped DEK alongside ciphertext, key version, nonce and format metadata, with required context bound or verified per profile. An authorised reader unwraps the DEK and authenticates the ciphertext. Keep raw key access and plaintext processing within the chosen boundary.'],
    ['Rotate the part required by the event', 'Changing KEKs can allow rewrapping a DEK under new authority while preserving the existing payload ciphertext, if the DEK and payload protection remain appropriate. Changing a DEK requires new payload encryption, with the scheme’s nonce policy. Use an atomic metadata update or versioned write for transitions. Keep enough key history to restore old copies without reactivating retired keys for new writes.'],
    ['Verify the release object and its policy', 'Make a release manifest identify exact bytes with a digest and bind expected product, revision and target through a signature or established provenance format. Verify the signer and policy before applying the artefact. A valid version can still be older than the minimum authorised version. Record provenance, appropriate trust roots, the decisions used to admit releases and a policy for asynchronous mirrors.'],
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
  title: 'Implementation assurance and side-channel defence',
  summary: 'Check what the cryptographic library promises, how it rejects bad input and whether the app handles secrets safely.',
  outcome: 'Write an assurance plan linking tests to security properties and residual limits.',
  prerequisites: ['authenticated-encryption', 'key-management', 'envelope-and-boundaries'],
  intuition: 'A library passes a known-answer check. The application still has to survive a restart, keep key material out of diagnostics and apply the correct reject path.',
  concepts: [
    ['Test the construction and the caller', 'Use maintained cryptographic libraries and approved protocol profiles. A known-answer vector checks the exact inputs, algorithm variant and output encoding. An independent interoperability check verifies that two implementations agree about encoding and parameters. Consumer rejection cases should include wrong key, altered test record, unexpected context, stale identity and unsupported version. Confirm that reject paths leave no unauthorised durable effect.'],
    ['Review state across failure and concurrency', 'Process restarts, VM restoration, retry and multiple writers can invalidate nonce and freshness assumptions. Exercise allocation, key rollover, stale replicas and recovery as operations that can be interrupted. Test a crash after durable write but before acknowledgement and inspect whether a retry adds another observation. Keep version data and integrity checks with the committed state.'],
    ['Use implementations designed to limit side channels', 'A side channel reveals information through observations such as time, cache behaviour, power or electromagnetic emissions. Keep secret-dependent branches or memory access out of operation paths where the selected implementation provides the relevant protection. Use vetted constant-time comparisons for fixed-size secret-dependent values. Restrict co-tenancy and physical access according to the threat model. Blinding and other mitigations belong inside reviewed implementations and depend on the operation and platform.'],
    ['Protect observability and measure evidence limits', 'Record key IDs, operation outcomes, version and correlation identifiers within policy. Keep secret keys, plaintext and sensitive internal error detail outside routine logs. Measure under the actual runtime and document build configuration and hardware. A functional pass demonstrates specified behaviour on the tested cases. Timing or leakage evidence and validated module scope require their own review. Crypto design has interacting requirements for encodings, random state and failure behaviour. Local success is insufficient evidence for a custom production scheme.'],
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
  title: 'Quantum risk and cryptographic migration',
  summary: 'Start with data that must stay protected longest and test what a change of cryptographic scheme would cost.',
  outcome: 'Choose post-quantum roles and write an inventory, rollout and rollback plan.',
  prerequisites: ['key-agreement', 'digital-signatures', 'implementation-assurance'],
  intuition: 'Station records may stay sensitive for decades, and firmware signatures need to remain verifiable on devices with limited memory and slow updates.',
  concepts: [
    ['The effect depends on the primitive and threat horizon', 'A sufficiently capable fault-tolerant quantum computer running Shor’s algorithm would threaten the factoring and discrete-logarithm problems behind RSA, finite-field DH and ECC. Generic quantum search has a different effect on symmetric keys and hashes. Grover’s search provides a theoretical quadratic speedup for an ideal search, while practical resource costs and each property’s security model still matter. Use the applicable transition guidance instead of applying one strength conversion to every primitive.'],
    ['Choose a key establishment or signature standard by role', 'FIPS 203 specifies ML-KEM, a module-lattice key-encapsulation mechanism. An encapsulator takes the recipient’s encapsulation key and produces a shared secret plus a KEM ciphertext. The recipient uses its decapsulation key and the KEM ciphertext to obtain the secret. An authenticated protocol binds identity and turns the secret into traffic keys. FIPS 204 specifies the lattice-based ML-DSA signature scheme and FIPS 205 the stateless hash-based SLH-DSA signature scheme.'],
    ['Inventory protection lifetime and deployment dependencies', 'Collect algorithm and protocol versions, key owners, protected-data lifetime, dependent vendors, update paths and old verifiers. Captured encrypted traffic has future confidentiality exposure when the classical establishment scheme can later be solved. A firmware signing migration additionally needs a trustworthy update and verification route on installed devices. Under NIST IR 8547 final, NIST plans deprecation of quantum-vulnerable public-key cryptography after 2030 and disallowance under its standards and guidelines after 2035. Specified high-priority federal systems have earlier targets, including quantum-resistant key establishment by December 31, 2030. SP 800-131A Rev. 2 is final and distinguishes applying new protection from legacy processing. Rev. 3 was an initial public draft on the date of review. Apply the policy for your system and record the transition basis.'],
    ['Roll out with interoperable, policy-bound agility', 'Crypto agility is the ability to replace algorithms and parameters while maintaining security and operations. Introduce read or verify support before switching writers, test approved hybrid protocols where required, and measure bytes, handshake failures, CPU and memory. A hybrid combines established components in a specified way with policy covering negotiation. Maintain an explicit version and key allowlist, telemetry and a rollback window which cannot weaken a required minimum.'],
  ],
  examples: [['Budget the encapsulation exchange', 'FIPS 203 Table 3 lists an ML-KEM-768 encapsulation key of 1,184 bytes, a KEM ciphertext of 1,088 bytes and a shared secret of 32 bytes. If a design sends one key and one KEM ciphertext, these two public values total 2,272 bytes before framing, signatures or any classical hybrid component. The shared-secret bytes stay local. Compare with the transport and fragmentation budget.']],
  questions: [
    ['Which migration reduces the exposure of future captured sessions protecting long-lived secrets?', 'Prioritise quantum-resistant key establishment for new sessions under an approved profile. Earlier captured classical sessions retain their original exposure. Firmware signatures have their own migration.'],
    ['Why should the rollback plan name a minimum approved profile?', 'Compatibility fallback can otherwise reintroduce older protection after the system has committed to a stronger minimum. Record constraints and test fail-closed cases.'],
  ],
  check: ['Which pair assigns the two PQC standards to the correct roles?', ['ML-KEM for shared-secret establishment and ML-DSA for signing', 'ML-KEM for disk records and ML-DSA for key wrapping', 'SLH-DSA for key agreement and ML-KEM for signatures'], 0, 'A KEM establishes shared key material. ML-DSA and SLH-DSA provide digital signatures.'],
  sourceKeys: ['kem', 'latticeSignature', 'hashSignature', 'migration', 'agility', 'grover', 'boneh'],
});
