import { scored } from './lesson.js';

export const contractsReview = {
  id: 'security-contracts-review',
  title: 'Read the station protection contract',
  questions: [
    scored('freshness', 'protection-properties', 'A signed value F/4 arrives twice after the receiver restarts. Which evidence distinguishes the repeat?',
      ['The signature algorithm', 'A stored, committed F/4 identity', 'The encoded length'], 1, 'The restart must preserve the application state used to admit a new effect.'),
    scored('inverse', 'modular-arithmetic', 'Using 26 = 2 × 11 + 4, 11 = 2 × 4 + 3 and 4 = 3 + 1, what inverse of 11 modulo 26 follows by substitution?',
      ['19', '7', '3'], 0, 'Substitute to get 1 = 3 × 26 − 7 × 11. The coefficient −7 is congruent to 19 modulo 26.'),
    scored('randomness', 'randomness-and-entropy', 'A nonce profile requires only uniqueness under each key. Which evidence supports a persisted counter allocation?',
      ['Each writer has a disjoint reserved range and cannot regain a used range after restore', 'Each writer uses one local clock at startup', 'The value is printed as 24 hex digits'], 0,
      'Distinct allocation and recovery semantics protect uniqueness across writers and time.'),
  ],
};

export const symmetricReview = {
  id: 'symmetric-primitives-review',
  title: 'Assess a symmetric protection design',
  questions: [
    scored('width', 'block-and-stream-ciphers', 'Which widths describe an AES-192 block and key?',
      ['128-bit block and 192-bit key', '192-bit block and 128-bit key', '192 bits for both'], 0, 'AES fixes the block width at 128 bits. The suffix describes the key width.'),
    scored('authenticity', 'message-authentication', 'A public report and its public digest are published together. A collector needs integrity evidence under a shared secret. Which check fits?',
      ['Compare the count of report characters', 'Verify HMAC over the versioned report and its context', 'Compare two copies of the same public digest'], 1, 'A verified MAC binds bytes and context to possession of the shared key.'),
    scored('collision', 'hash-functions', 'Which experiment searches for a collision?',
      ['Try to recover a fixed password from a fixed digest', 'Preserve the digest of one given report while replacing it', 'Find any two distinct reports with equal digests'], 2,
      'A collision allows both input choices to vary.'),
  ],
};

export const compositionReview = {
  id: 'safe-composition-review',
  title: 'Select primitives for a receiving service',
  questions: [
    scored('context', 'authenticated-encryption', 'An envelope must bind a visible header to a private payload. What should the receiver verify?',
      ['AEAD over the ciphertext and the exact header supplied as AAD', 'The payload hash with no secret or trusted reference', 'Header length only'], 0, 'AEAD authenticates the associated data and ciphertext in the same open operation.'),
    scored('separation', 'key-derivation', 'Two services derive distinct traffic key roles from the same agreed material. Which mechanism expresses that purpose?',
      ['Store the agreed secret as a password verifier', 'Use protocol-defined distinct HKDF info values', 'Reuse one output key for all directions'], 1,
      'Distinct context feeds role separation through the derivation contract.'),
    scored('scheme', 'public-key-cryptography', 'Which RSA scheme fits a signed update manifest?',
      ['RSA-OAEP', 'RSA-PSS', 'The bare public exponent operation'], 1, 'PSS is the RSA signature scheme. OAEP is designed to encrypt.'),
  ],
};

export const identityReview = {
  id: 'identity-and-channels-review',
  title: 'Check identity and channel assumptions',
  questions: [
    scored('authenticated-exchange', 'key-agreement', 'Two peers computed matching shared material. What evidence is missing before they attribute the exchanged shares?',
      ['Matching decimal output width', 'A transcript authentication check under an established trust policy', 'A different hash encoding'], 1, 'Agreement alone supplies no identity binding for the shares.'),
    scored('name', 'certificate-validation', 'The leaf SAN matches and the certificate is current. The chain terminates at an unknown self-signed issuer. What should the ordinary configured verifier do?',
      ['Reject the untrusted path', 'Trust the issuer because it is self-signed', 'Treat SAN validity as proof of path validity'], 0, 'A matching name and valid dates cannot establish local trust in the supplied chain.'),
    scored('termination', 'tls-and-forward-secrecy', 'A client uses HTTPS to a reverse proxy that sends an observation to a collector. Which connection does the client’s TLS handshake directly protect?',
      ['Client to the proxy', 'Proxy to the collector', 'Both connections automatically'], 0, 'The connection ends where the proxy decrypts. The upstream hop gets its own policy.'),
  ],
};

export const operationsReview = {
  id: 'key-operations-review',
  title: 'Review key operations and data placement',
  questions: [
    scored('permissions', 'key-management', 'An HSM retains a signing key but every service account can request signing. Which action addresses the main remaining exposure?',
      ['Restrict signing operations to the approved release identities', 'Expose the private key only during releases', 'Remove logging for all signing requests'], 0,
      'Control the authority to use the private operation even when the raw key stays in protected hardware.'),
    scored('rewrap', 'envelope-and-boundaries', 'A routine KEK replacement leaves the existing DEK within its profile and lifetime. Which change can preserve the large payload ciphertext?',
      ['Rewrap the DEK under the new KEK and update the versioned metadata', 'Encrypt the payload using the public key ID', 'Use the KMS response as the new file digest'], 0, 'Rewrapping replaces the protected DEK representation. The payload stays under the existing authorised DEK.'),
    scored('boundary', 'envelope-and-boundaries', 'An unauthorised application role can read an unlocked mounted volume. Which control can give the protected record a narrower decrypt boundary?',
      ['More frequent DNS rotation', 'Keeping the same role on the unlocked filesystem', 'Object encryption with key operations limited to an intended principal'], 2, 'Record-level encryption can move access to plaintext into a separately authorised operation.'),
  ],
};

export const transitionReview = {
  id: 'assurance-and-transition-review',
  title: 'Choose verification and transition evidence',
  questions: [
    scored('negative', 'implementation-assurance', 'Which check tests agreement with an independent specification result?',
      ['Repeat a round trip in the same process', 'Run the profile on a second machine with the same library', 'Run a published known-answer vector with explicit bytes and parameters'], 2, 'A known-answer vector sets an independent expectation for representation and behaviour.'),
    scored('priority', 'post-quantum-migration', 'Which inventory entry is a high priority when planning for captured traffic to remain confidential for decades?',
      ['An archive of public digest labels', 'A long-lived secret channel using classical key establishment', 'A service’s table formatting library'], 1,
      'Recorded sessions that depend on quantum-vulnerable key establishment can expose long-lived plaintext in the future.'),
    scored('rollback', 'post-quantum-migration', 'What makes a migration rollback safe after introducing an enforced minimum profile?',
      ['Accept any client-chosen suite', 'Erase the previous read capability', 'Preserve the minimum and restore only an eligible profile'], 2,
      'A rollback path needs both interoperability and a maintained security floor.'),
  ],
};

export const capstone = {
  id: 'signed-station-capstone',
  title: 'Protect and verify a station reading',
  description: 'Build a verification ledger for a synthetic reading. The score covers decisions about that case. Use the criteria to review your project evidence.',
  task: `A remote station A sends collector.example.test a reading over TLS through a gateway. The collector stores it for authorised analysts and can process repeated deliveries. A release team separately signs new firmware for the station. Produce an annotated protection diagram, acceptance ledger, key inventory, recovery test plan and migration decision.

### Step 1. Reproduce the exact-byte signature fixture

Save the code as \`station-signature.mjs\` and execute it with Node 24 or later. The keys are generated locally for a synthetic run. Assume independent provisioning of the verifier’s approved key. The fixture does not implement provisioning, durable replay state or the gateway. Keep the same bytes at both ends and record the expected results.

\`\`\`js
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';

const { subtle } = webcrypto;
const keyParams = { name: 'ECDSA', namedCurve: 'P-256' };
const signatureParams = { name: 'ECDSA', hash: 'SHA-256' };
const provisioned = await subtle.generateKey(keyParams, false, ['sign', 'verify']);
const other = await subtle.generateKey(keyParams, false, ['sign', 'verify']);
const encode = text => new TextEncoder().encode(text);
const original = encode('{"type":"reading.v1","station":"A","sequence":7,"kelvins":294}');
const changed = encode('{"type":"reading.v1","station":"A","sequence":7,"kelvins":295}');
const signature = await subtle.sign(signatureParams, provisioned.privateKey, original);

const intact = await subtle.verify(signatureParams, provisioned.publicKey, signature, original);
const altered = await subtle.verify(signatureParams, provisioned.publicKey, signature, changed);
const wrongKey = await subtle.verify(signatureParams, other.publicKey, signature, original);
assert.deepEqual([intact, altered, wrongKey], [true, false, false]);
console.log({ intact, altered, wrongKey });
\`\`\`

### Step 2. Complete an acceptance ledger

Assume A/6 is the last committed sequence and that authorised records must advance by one. Evaluate in order: the signed original A/7, a byte-identical retry A/7 after the first result was stored but its acknowledgement was lost, the changed fixture A/7, and the original A/7 checked with the unrelated key. Record input, cryptographic verdict, application disposition and final durable sequence for each. Explain which checks precede effects and how commitment and replay state would share a durable boundary.

### Step 3. Defend the trust and protection boundaries

Draw the two TLS hops. Given fixture identities are gateway.example.test on the station-facing hop and collector.example.test on the upstream hop. Place the gateway’s plaintext boundary, signing authority for readings and firmware, and the collector’s object storage boundary. Show how an approved envelope scheme protects records at rest. Include a certificate-name or status rejection and a mismatched-AAD rejection from the two labs. Distinguish outcomes observed in the labs from deployment assumptions in the diagram.

### Step 4. Plan replacement and migration

List the signing keys, public verification keys, DEK and KEK with owner, version, intended usage, rotation trigger and recovery path. Show how version 2 starts signing or protecting new data while older artefacts or backups remain readable or verifiable under policy. For the recovery test plan, use backup object B/1 with payload key DEK-a1 wrapped by KEK-v1. After cutover, new protection uses KEK-v2. An approved restore role may use retained KEK-v1 to recover B/1 while KEK-v1 stays ineligible for new wrapping. State expected results for approved restore, unauthorised restore and rollback below the security floor. Include an alternative response to compromise. For a 15-year confidentiality requirement, prioritise an applicable post-quantum key-establishment migration and identify the separate firmware signing dependency. Compare the ML-KEM-768 teaching size budget with your assumed link limit and state which uncounted protocol bytes still need measurement.`,
  criteria: [
    'The recorded fixture verdicts are true, false, false, and the key is provisioned independently of the object.',
    'The ledger admits the first original once, classifies the identical retry, rejects the changed bytes and wrong key, and leaves final sequence 7.',
    'Both TLS hops name the expected peer, and object authenticity, authorised decrypt and freshness remain explicit at the collector.',
    'The inventory distinguishes signing, verification, payload encryption and wrapping roles, and specifies verifiable rollback and retained-backup recovery tests with expected results.',
    'The post-quantum decision distinguishes KEM and signature roles, identifies a dependency and states which measurements remain necessary.',
  ],
  questions: [
    scored('duplicate', 'digital-signatures', 'After A/7 is durably stored, what happens to its intact retry under the same signature and key?',
      ['The signature succeeds and application state recognises the repeat', 'The signature fails because its bytes were seen before', 'Both deliveries must create effects'], 0,
      'The cryptographic input is identical. The application recognises repeat delivery using the durable sequence policy.'),
    scored('header', 'authenticated-encryption', 'The object reader supplies a different station header as AAD. Which result is expected?',
      ['Recover plaintext and attach a note', 'Reject without releasing plaintext', 'Verify with a key from that header before checking policy'], 1,
      'Authenticated opening binds the supplied AAD to the protected ciphertext.'),
    scored('store', 'key-management', 'The archive retains one backup with a wrapped version-1 key reference. What should the rollover exercise verify?',
      ['Version 1 can still be selected for every new write', 'The backup can be opened with an arbitrary new key', 'Approved restore can access the needed old key while new protection uses version 2'], 2,
      'The restore depends on retained key versions and policy. Cutover determines the key for new protection.'),
    scored('migration', 'post-quantum-migration', 'Which deployment work reduces exposure for newly recorded sessions that carry long-lived secrets?',
      ['Pilot approved quantum-resistant key establishment under explicit negotiation policy', 'Only replace the firmware signature scheme', 'Change the display of SHA-256 digests'], 0,
      'Key establishment determines the secrecy of the session keys. Earlier classical session recordings keep their original exposure. Firmware signatures protect a different boundary.'),
  ],
};
