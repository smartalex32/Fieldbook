import { lesson } from './lesson.js';

export const aead = lesson({
  id: 'authenticated-encryption',
  conceptFigures: { 'Use one scheme-defined interface': 'gcm-parts', 'Apply limits to each key and message': 'envelope-bytes', 'Keep the application acceptance contract explicit': 'fail-closed' },
  title: 'Authenticated encryption and associated data',
  summary: 'Check the protected reading and its routing information together before accepting the reading.',
  outcome: 'Choose confidential and public authenticated fields and explain a fail-closed open operation.',
  prerequisites: ['modes-and-nonces', 'message-authentication'],
  lab: 'authenticated-message',
  labPrompt: 'The lab opens with a sealed reading and a matching header. Note how many bytes are released. Then choose the header for station B and compare the result.',
  labModelNote: 'Each run generates a fresh non-extractable AES-GCM key and 12-byte IV. The 16-byte tag is part of the Web Crypto ciphertext output. The station record and headers are synthetic. Replay policy, persistence and key provisioning are outside the lab.',
  figureAfter: 'Bind the public envelope to the ciphertext',
  intuition: 'Think of a parcel with an address label and a security seal. The carrier must read the label, but not look inside. If anyone changes the label or opens the parcel, the seal shows it. Authenticated encryption gives a message a readable label, a hidden content and one seal for both.',
  concepts: [
    ['Bind the public envelope to the ciphertext', '**Authenticated encryption with associated data** (AEAD) hides a message and detects changes in one step. It takes a key, a nonce, the plaintext and some **additional authenticated data** (AAD). The AAD is information that must stay readable, such as the station name.\n\nThe result is the ciphertext and a tag. The receiver needs the same key, nonce and AAD. If any of them differs, or if the ciphertext was changed, the check fails.\n\nDo not act on the header before the check has passed. After that, the program still decides whether this station may report and whether the reading is new.'],
    ['Use one scheme-defined interface', 'AES-GCM uses AES in counter mode to hide the message. It then calculates a keyed checksum over the header and the ciphertext, and masks the result to form the tag. ChaCha20-Poly1305 does the same two jobs with a stream cipher and a different checksum. Both rely on their rule for nonces.\n\nUse the library function that checks and decrypts in one call. It returns the plaintext only when the tag fits. Check the size of an input before you process it. Tell operators that a check failed, but do not reveal internal details to the sender.'],
    ['Apply limits to each key and message', String.raw`A 96-bit IV and 128-bit tag are a profile, with additional per-key usage requirements in SP 800-38D and any governing protocol.

The 2007 final GCM specification limits plaintext to $2^{39}-256$ bits per invocation.

RFC 8439 limits ChaCha20-Poly1305 plaintext to $(2^{32}-1)\cdot64$ bytes because data uses counters 1 through $2^{32}-1$.

A deployed protocol or API may impose smaller limits. Shorten key lifetime before exceeding its total usage budget.`],
    ['Keep the application acceptance contract explicit', 'A protected record can be duplicated or withheld. Include the version and the type of the message in the AAD, so that one kind of message cannot be taken for another. If repeats matter, include the number as well. Decide that a reading is new in the same step that stores it.\n\nNever use a decryption failure as permission to try an unauthenticated processing path.'],
  ],
  examples: [
    ['Measure the envelope overhead', 'A 5-byte plaintext produces 5 ciphertext bytes and a 16-byte tag under the lab’s AES-GCM profile. Web Crypto returns 21 bytes together. Transporting the 12-byte IV adds 12 more bytes, for 33 bytes before routing or framing fields. A mismatched AAD produces rejection and zero released plaintext bytes.'],
    ['Check a published GCM example', 'NIST GCM-AES128 Example 1 uses public key feffe9928665731c6d6a8f9467308308, IV cafebabefacedbaddecaf888, empty plaintext and empty AAD. The ciphertext is empty and the tag is 3247184b3c4f69a44dbcd22887bbb418. Use these inputs only as a known-answer fixture.'],
  ],
  questions: [
    ['Can the routing station ID remain visible while a receiver detects a changed ID?', 'Yes. Include it as AAD, and make the receiver supply those same authenticated bytes to the open operation.'],
    ['Which extra check prevents one valid envelope from recording two observations?', 'Track the authenticated message identity or sequence durably and coordinate the state update with accepting the reading.'],
  ],
  check: ['The collector cannot verify the AEAD tag. What should reach its measurement parser?', ['No plaintext from that envelope', 'The portion before the authentication tag', 'The previous verified reading as a substitute'], 0, 'The authenticated open failed, so no plaintext from this record is eligible for processing.'],
  sourceKeys: ['gcm', 'gcmVector', 'chacha', 'webCrypto', 'boneh'],
});

export const derivation = lesson({
  id: 'key-derivation',
  labModelNote: 'Assumes that memory is the only limit and that a guesser has a machine like yours. Measure real settings on your own server.',
  labPrompt: 'Ten people log in at once, and each check needs 64 MiB. Raise the memory per check until the server runs out of room. Watch how the number of guesses a day falls at the same time.',
  lab: 'password-budget',
  conceptFigures: { 'Increase the cost of password guesses': 'memory-per-guess', 'Keep salt, info and additional secrets distinct': 'salted-records' },
  figureAfter: 'Extract and expand from keying material',
  title: 'Key derivation and password verification',
  summary: 'Make separate keys from shared secret material and see why checking a human password needs a different cost model.',
  outcome: 'Select an extract-and-expand KDF or a password hash and state what each input does.',
  prerequisites: ['message-authentication', 'randomness-and-entropy'],
  intuition: 'One master key should not open every door in a building. It is safer to cut a separate key for each door. Key derivation does this with a shared secret. Passwords are a different case. People choose guessable ones, so checking a password should cost enough to slow down someone who tries millions.',
  concepts: [
    ['Extract and expand from keying material', 'A **key derivation function** (KDF) turns one secret into the keys that a protocol needs. **HKDF** is a common one, built from HMAC. It works in two steps.\n\n1. **Extract** concentrates the input secret into one strong key. A salt can be mixed in.\n2. **Expand** stretches that key into as many bytes as needed. A label called **info** is mixed in, so that each purpose gets a different key.\n\nUse different labels for different purposes and directions. HKDF cannot add uncertainty that the input never had. A weak secret stays weak.'],
    ['Increase the cost of password guesses', 'People choose passwords that others can guess. A normal hash is so fast that somebody with a stolen list can try enormous numbers of guesses. A **password hash** is slow on purpose.\n\nA server does not store the password. It stores the result of the password hash, a separate salt for each account, and the settings that were used. The settings control the memory, the number of passes and how much runs in parallel.\n\n**Argon2id** is a password hash that needs a lot of memory for each guess. It is described in RFC 9106, an informational document. NIST SP 800-63B-4 requires a suitable salted password hash and recommends an approved one. The two documents answer different questions, so check which rules apply to you. Then choose settings by measuring the time and memory on your own server.'],
    ['Keep salt, info and additional secrets distinct', 'These three inputs are easy to confuse.\n\n- The **salt** is public and stored with the record.\n- The **info** label in HKDF names the purpose. It is usually public too.\n- A **pepper** is an extra secret that some systems add to every password. It must be kept somewhere else, and you need a plan for losing it.\n\nStore the version and the settings beside each password record. When you raise the cost later, create the new record after the person’s next successful login. Limiting the number of login attempts is a separate protection. It does not help once the list has been stolen.'],
  ],
  examples: [
    ['Check HKDF output length', 'HKDF-SHA-256 has a 32-byte hash output and a per-Expand maximum of 255 × 32 = 8,160 bytes. RFC 5869 Appendix A.1 exercises a shorter 42-byte output with explicit salt and info. Its first 16 bytes in hex are 3cb25f25faacd57a90434f64d0362f2a.'],
    ['Size password verification concurrency', 'An Argon2id configuration with 64 MiB of specified memory per invocation needs about 640 MiB for ten concurrent invocations, before other overhead. Profile actual peak usage and choose admission limits. RFC 9106’s memory-constrained example specifies 65,536 KiB total per invocation, three passes, four lanes, a 16-byte salt and 32-byte output.'],
  ],
  questions: [
    ['Why use different HKDF info labels for send and receive keys?', 'With the same input keying material, distinct context separates the output uses. Direction labels should be assigned consistently by both peers.'],
    ['If two accounts use the same password, what does a distinct salt accomplish?', 'It makes their verifier inputs different and prevents treating a precomputed result for one salt as the result for the other. A costly verifier and online controls still matter.'],
  ],
  check: ['Which facility is designed for a low-entropy human password verifier?', ['A single SHA-256 digest', 'One round of HKDF Expand', 'A salted, tuned password hashing scheme'], 2, 'A suitable password hash raises the cost of each guess and salts separate work across records.'],
  sourceKeys: ['hkdf', 'argon', 'passwords', 'hmac'],
});

export const publicKey = lesson({
  id: 'public-key-cryptography',
  labModelNote: 'The curve y² = x³ + x + 6 modulo 11 has 13 elements, counting the zero. Real curves have more elements than anyone could ever visit.',
  labPrompt: 'Start at 5 steps and add one step at a time. Try to predict the next point. Then continue to 13 steps, where the walk arrives back at the zero that it started from.',
  lab: 'toy-curve-walk',
  conceptFigures: { 'Use public-key operations for a specific purpose': 'hybrid-seal', 'RSA arithmetic underlies several distinct schemes': 'rsa-toy', 'Elliptic curves supply a different group': 'toy-curve' },
  title: 'RSA, elliptic curves and public-key roles',
  summary: 'Separate creating a shared secret, keeping a message private and proving who signed it.',
  outcome: 'Choose a standard public-key scheme by role and identify its trust dependency.',
  prerequisites: ['finite-fields-and-hardness', 'authenticated-encryption'],
  intuition: 'Imagine handing out open padlocks. Anyone can snap one shut on a box, but only you have the key that opens it. A public key works a little like that. The same kind of key pair can also sign a message or agree on a secret, and these are different jobs with different rules.',
  figureAfter: 'Use public-key operations for a specific purpose',
  concepts: [
    ['RSA arithmetic underlies several distinct schemes', String.raw`RSA starts with two different primes and multiplies them: $n=pq$. The public exponent is $e$ and the private exponent $d$ satisfies $ed\equiv1\pmod{\operatorname{lcm}(p-1,q-1)}$. Here lcm is the least common multiple, the smallest number that both can divide. For 4 and 10 it is 20. The rule means that $d$ undoes what $e$ does.

The basic operation takes a message written as a whole number and raises it to an exponent modulo $n$. This alone is not safe. Equal messages would give equal results, and a guess could be checked with the public key.

Real schemes therefore add random bytes in a fixed pattern first. **Optimal Asymmetric Encryption Padding** (OAEP) is such a pattern for encryption, and the scheme is called RSA-OAEP. The **Probabilistic Signature Scheme** (PSS) is a different pattern for signing, called RSA-PSS.`],
    ['Elliptic curves supply a different group', 'An elliptic curve gives a set of points and a rule for adding two of them. Adding never leaves the set. Start with an agreed **base point** and add it to itself many times. The number of additions is the private key. The point where you stop is the public key.\n\nCounting forwards is quick, even for huge numbers. Finding the count from the final point is the elliptic-curve form of the discrete logarithm problem. For a large, well-chosen curve, nobody knows a practical way to do it.\n\nTwo uses are common. **Elliptic Curve Diffie–Hellman** (ECDH) lets two sides agree on a secret. **ECDSA** and **EdDSA** make signatures. A maintained library chooses the curve and checks incoming points for you.'],
    ['Use public-key operations for a specific purpose', 'Name the job first, then choose the scheme.\n\n- **Encrypt to a recipient** with their public key. Only their private key opens it.\n- **Agree on a secret.** Each side combines its own private key with the other side’s public key.\n- **Sign** with your private key. Anyone can check the signature with your public key.\n\nPublic-key operations are slow and handle only short inputs. A **hybrid** design uses them to protect a fresh symmetric key, and AEAD to protect the data. Use a separate key pair for each job.\n\nA service that opens encrypted requests may receive ones that an attacker chose. This is called a **chosen-ciphertext** setting. Use a reviewed scheme, and follow its rules for rejecting bad input.'],
  ],
  examples: [
    ['Check RSA arithmetic on a classroom-sized modulus', String.raw`Choose $p=5$, $q=11$, $n=55$, $e=3$, $d=7$. Then $ed=21\equiv1\pmod{20}$. With the message 2, the calculations are $2^3\bmod55=8$ and $8^7\bmod55=2$. A real RSA scheme specifies encoding, input processing, parameter sizes and authenticated key selection. Use an established RSA scheme through a maintained library for protection.`],
    ['Size an OAEP message', 'RFC 8017 gives a maximum of k − 2hLen − 2 bytes, with k the encoded modulus width and hLen the digest width. A 2,048-bit modulus and SHA-256 give 256 − 2 × 32 − 2 = 190 bytes. A large reading batch goes through the scheme’s symmetric payload layer.'],
  ],
  questions: [
    ['Which RSA scheme in RFC 8017 is designed for signing?', 'RSA-PSS. RSA-OAEP is an encryption scheme with a different encoding and purpose.'],
    ['Can a key be trusted because it is formatted as a valid curve point?', 'Valid encoding and group membership are mathematical checks. Identity requires a separate trust binding to the expected holder.'],
  ],
  check: ['A station must produce evidence that many collectors can verify without sharing its private key. Which operation fits?', ['A shared-key MAC among all collectors', 'A digital signature with a provisioned verification key', 'Encryption to each collector’s public key alone'], 1, 'A signature permits independent verification using the public key while private signing material stays with the station.'],
  sourceKeys: ['rsa', 'dh', 'signature', 'boneh'],
});

export const agreement = lesson({
  id: 'key-agreement',
  conceptFigures: { 'Separate agreement from identity': 'swapped-shares', 'Derive traffic keys and retire ephemeral secrets': 'derive-and-discard' },
  figureAfter: 'Two paths reach the same shared group element',
  intuition: 'Two people can agree on a secret in a crowded room, even when everyone hears each word. That sounds impossible, but the arithmetic is short enough to do by hand. The catch is that you may have agreed on it with the wrong person.',
  title: 'Diffie–Hellman and authenticated key agreement',
  summary: 'Follow two participants as they calculate the same secret and see what additional evidence identifies the other participant.',
  outcome: 'Compute a toy finite-field Diffie–Hellman result and distinguish agreement from authentication.',
  prerequisites: ['public-key-cryptography', 'key-derivation'],
  lab: 'toy-key-agreement',
  labPrompt: 'Begin with Alice 6 and Bob 15, where both reach 2. Change Bob’s exponent by one and see which values move. Then let someone in the middle swap the public values, and compare the secrets.',
  labModelNote: 'There are only 22 nonzero values, so anyone could try them all. Real groups are too large for that. The model has no key derivation and no check of identity.',
  concepts: [
    ['Two paths reach the same shared group element', String.raw`**Diffie–Hellman** is named after its inventors. Both sides know a modulus $p$ and a starting number $g$, called the generator. Alice keeps an exponent $a$ and sends $A=g^a\bmod p$. Bob keeps $b$ and sends $B=g^b\bmod p$.

Alice computes $B^a$ and Bob computes $A^b$, each modulo $p$. Both exponents multiply to $ab$, giving the same shared residue.

On an elliptic curve, use scalar multiplication of a group point with the corresponding roles.`],
    ['Separate agreement from identity', 'If both sides reach the same number, the arithmetic worked. It does not show who the other side is. Someone in the middle could agree on one secret with Alice and another with Bob.\n\nA real protocol therefore ties the exchanged values to an identity. One side signs them with a key that the other side already trusts, or both prove that they know a secret from earlier. The signature covers the **transcript**, the record of all messages exchanged so far.\n\nA maintained library also checks that incoming public values are valid members of the group.'],
    ['Derive traffic keys and retire ephemeral secrets', 'The shared number is raw material, not a finished key. A key derivation function mixes it with the transcript and makes one key for each direction and purpose.\n\n**Ephemeral** means short-lived. Both sides create new private values for one connection and erase them afterwards. A long-lived signing key can vouch for these short-lived values. It never becomes the secret that protects the traffic.'],
  ],
  examples: [['Cross-check the two paths', String.raw`Let $p=23$, $g=5$, $a=6$, and $b=15$. Compute $5^6\bmod23=8$ and $5^{15}\bmod23=19$. Then $19^6\bmod23=2$ and $8^{15}\bmod23=2$. These values illustrate exponent arithmetic only.`]],
  questions: [
    ['What evidence is missing when both sides report 2 in the educational model?', 'There is no trusted binding between a public share and its claimed peer. The model also lacks the KDF and transcript handling of a protocol.'],
    ['Which value should a real protocol transform through a KDF with its context?', 'The shared keying material returned by its key agreement operation, under the protocol-specific derivation rules.'],
  ],
  check: ['Which is the strongest evidence that a received ephemeral share came from the expected service?', ['Both shares use the same number of bytes', 'The share has a valid group representation', 'The handshake authenticates the share in a transcript using a trusted identity'], 2, 'Structure and group checks protect mathematical processing. Identity relies on the authenticated transcript and trusted key.'],
  sourceKeys: ['dh', 'boneh', 'hkdf', 'tls'],
});

export const signatures = lesson({
  id: 'digital-signatures',
  labModelNote: 'Your browser creates two real ECDSA P-256 key pairs and checks real signatures. The number check is a plain comparison.',
  labPrompt: 'The untouched record A/7 is stored. Deliver the changed record, then the record with extra spaces, and compare why each one stops. Then set the last stored number to 7 and deliver the untouched record again.',
  lab: 'signature-decision',
  conceptFigures: { 'Define the signed representation': 'exact-bytes', 'Keep the decision larger than the signature': 'after-verification', 'Use the expected signature format in interoperation tests': 'signature-encodings' },
  figureAfter: 'Separate signing authority from verification',
  title: 'Digital signatures and exact-byte verification',
  summary: 'Check an exact sequence of bytes against a signature and decide whether the signer is one you trust for this job.',
  outcome: 'Explain what a verified signature establishes and test two independent negative cases.',
  prerequisites: ['public-key-cryptography', 'hash-functions'],
  intuition: 'A handwritten signature can be checked by anyone who knows it, and the letter can pass through many hands first. A digital signature does this for bytes. The station signs once. Months later, an auditor who never spoke to the station can still check the reading.',
  concepts: [
    ['Separate signing authority from verification', 'The signer uses a private key to make a signature for certain bytes. Anyone can check it with the matching public key. FIPS 186-5 specifies RSA, ECDSA and EdDSA signature algorithms.\n\nA verifier needs an independent binding between the expected signer and its approved public key. Anyone with that public key can verify the signature.'],
    ['Define the signed representation', 'Specify content type, version, exact encoding and signature format. A change in JSON whitespace, ordering or character encoding can change the bytes while preserving a parsed value.\n\nEither preserve and verify the transmitted bytes or use a standard rule for writing the value in exactly one way, which is called **canonicalisation**. Check the algorithm against policy and avoid accepting a key solely because it came with the untrusted object.'],
    ['Keep the decision larger than the signature', 'Successful verification supports byte integrity and possession of the approved signing key under the scheme’s assumptions. The verifier still decides whether the signer is authorised for this station, the sequence is fresh and the value has a valid unit and range.\n\nCompromised keys, delegated signing and time evidence affect attribution. A signature also leaves readable content visible.'],
    ['Use the expected signature format in interoperation tests', 'An ECDSA signature is a pair of numbers, r and s. The Web Crypto functions in a browser write them one after the other with a fixed width. Some other programs expect DER, a format that adds a type and a length to each number. Check the protocol encoding at producer and verifier boundaries.\n\nThe signing implementation owns the per-signature secret calculation. Retain the signed bytes for independent verification and avoid exporting private signing keys into application logs or metadata.'],
  ],
  examples: [['Reproduce the station fixture', 'The capstone signs one UTF-8 JSON string about station A/7 through Web Crypto ECDSA P-256 with SHA-256. Its independent checks verify the original with the assigned key, fail for a changed temperature under that key, and fail for the original bytes under another key. The same correct signature can verify on two deliveries of A/7. The application freshness gate still runs.']],
  questions: [
    ['The claimed signer sends a fresh public key with the signature. What should a verifier look up before trusting the result?', 'The authorised key for that expected signer and purpose in a separately trusted registry or certificate policy.'],
    ['A data loader parses and reserialises a signed JSON message before verifying. What can go wrong?', 'The encoding can change whitespace or field order, so the bytes passed to verification differ from the signed input. Preserve the exact bytes or follow the required canonicalisation standard.'],
  ],
  check: ['A signature verifies over station A/7. What additional evidence establishes that applying the observation is authorised?', ['The signature occupies a fixed number of bytes', 'The receiver’s station, key, schema and freshness policy admits it', 'The signature verifies again on a second pass'], 1, 'Verification establishes a cryptographic relationship. Authorisation and freshness are application decisions.'],
  sourceKeys: ['signature', 'webCrypto', 'boneh'],
});

export const certificates = lesson({
  id: 'certificate-validation',
  conceptFigures: { 'Check identity separately from path validity': 'name-match', 'Apply time and status policy': 'validity-window', 'Verify possession during the actual exchange': 'prove-possession' },
  figureAfter: 'A path connects a leaf key to configured trust',
  title: 'Certificates, service identity and trust',
  summary: 'Evaluate path, name, validity and status as independent certificate gates.',
  outcome: 'Decide whether a synthetic service certificate is acceptable under the stated policy.',
  prerequisites: ['digital-signatures'],
  lab: 'certificate-checks',
  labPrompt: 'Start with the accepted certificate. Select the wrong DNS name, the expired certificate and the unavailable status in turn. Each time, find the one check that fails.',
  labModelNote: 'Runs against structured, invented verifier facts with a fixed time, exact DNS-name matching and a required known-good status. Production TLS uses its maintained full path and identity validation rather than this teaching model.',
  intuition: 'At a border, an officer looks at who issued your passport, whether it is still valid, and whether the photo is of you. A perfect passport of another person does not help. A program checks a certificate in the same way before it sends data to a service.',
  concepts: [
    ['A path connects a leaf key to configured trust', 'A **certificate** is a signed statement that a public key belongs to a certain name. An organisation that issues certificates is a **certificate authority** (CA). The whole system of issuing and checking them is called a **public key infrastructure** (PKI).\n\nYour device comes with a list of authorities that it trusts. Each entry is a **trust anchor**. The service sends its own certificate, the **leaf**, and usually the certificates in between. Your device builds a path from the leaf up to one of its trust anchors and checks each signature on the way.\n\nAn anchor can sign its own certificate. If such a certificate simply arrives over the network, it proves nothing. It must already be on your list.'],
    ['Check identity separately from path validity', 'A valid path shows that the certificate is genuine. It does not show that this is the service you wanted.\n\nYour program must know the expected name in advance, usually a DNS name such as collector.example.test. It compares this name with the certificate’s **subject alternative name** (SAN) field, as RFC 9525 describes. A certificate can also limit what its key may be used for.\n\nPath checks include signatures, dates, limits on authorities and critical extensions. Names with wildcards or international letters have their own rules. Leave all of these to the library.'],
    ['Apply time and status policy', 'A certificate is valid from its notBefore time to its notAfter time, including both ends.\n\nIt can also be **revoked**, which means withdrawn early, for example after its key was stolen. A **certificate revocation list** (CRL) or a signed status response reports this. Such a report must come from the right source and must be recent.\n\n“We could not find out” is not the same as “good”. Your policy decides whether an unknown status blocks the connection.'],
    ['Verify possession during the actual exchange', 'A certificate is public. The service proves possession of the corresponding private key through the authenticated handshake.\n\nKeep trust-store provenance, time source, certificate renewal and status policy under operational control, and use test identities and known negative cases to validate configuration.'],
  ],
  examples: [['Accept a name only under its own evidence', 'The fixture expects collector.example.test on 5 December at 12:00 UTC. A path to an approved anchor and a current validity interval are both satisfactory, but the SAN dashboard.example.test cannot satisfy the reference identifier. The client rejects it before handing data to that service.']],
  questions: [
    ['A certificate contains the correct SAN but its issuer path does not reach a configured anchor. Does the name match suffice?', 'No. The name answered the identity-string check. There is no trusted issuer path under the configured policy.'],
    ['What does expiry tell you about elapsed time versus compromise?', 'It states when assurance from that certificate stops under the validator’s time check. Revocation status addresses invalidation before that date under the applicable policy.'],
  ],
  check: ['A certificate has valid dates and a trusted path, but only dashboard.example.test in its SAN. The client expects collector.example.test. What is the outcome?', ['Reject the service identity mismatch', 'Accept because the path is trusted', 'Accept after ignoring the SAN'], 0, 'The reference identifier must match a permitted presented identity even when the path is valid.'],
  sourceKeys: ['path', 'names', 'tls'],
});

export const tls = lesson({
  id: 'tls-and-forward-secrecy',
  labModelNote: 'Shows one common handshake with a certificate for the collector. Real messages carry more fields, and some of these messages travel together.',
  labPrompt: 'Step through the messages. After each one, look at which keys each side holds and what someone on the network can still read. Then choose the certificate for the wrong name and find the step where the station stops.',
  lab: 'handshake-steps',
  conceptFigures: { 'Handshake keys protect the authentication exchange': 'key-schedule', 'Follow the record and application boundaries': ['record-nonce', 'two-channels'], 'Define forward secrecy with a compromise timeline': 'forward-secrecy', 'Give early data its own acceptance rule': 'early-data' },
  title: 'TLS 1.3, transcript authentication and forward secrecy',
  summary: 'Follow how a secure connection chooses settings, verifies its peer and creates keys for this connection.',
  outcome: 'Locate the key derivation and identity checks and identify what forward secrecy covers.',
  prerequisites: ['key-agreement', 'certificate-validation', 'authenticated-encryption'],
  intuition: 'When you open a shop’s website, your browser and the shop first exchange a few short messages. In that moment they choose their settings, check the shop’s identity and create keys that exist only for this visit. This is the TLS handshake. Later, even if the shop’s long-term key is stolen, your old visit should stay private.',
  figureAfter: 'Read a certificate-authenticated handshake',
  concepts: [
    ['Read a certificate-authenticated handshake', `**Transport Layer Security** (TLS) protects a connection between two programs. The station opens such a connection to its collector. A **round trip** goes from the station to the collector and back. A **pre-shared key (PSK)** is a secret both endpoints already hold before this handshake, for example through TLS resumption or separate provisioning. This first example uses a certificate and new temporary key shares.

| Role | Direction and messages | What the endpoints learn or check |
| --- | --- | --- |
| Agreement | Station → collector sends ClientHello with offers and a share. Collector → station sends ServerHello with its choice and share. | Both can derive handshake keys from the agreed choices and resulting secret. |
| Authentication | Collector → station sends encrypted parameters, certificate and CertificateVerify. | The station checks the certificate for the expected service and uses its public key to verify a signature tied to this handshake. |
| Transcript verification | Collector → station sends Finished. After checking it, station → collector sends its own Finished. | Each side checks a keyed value against its record of the handshake. The two sides then exchange application data under new traffic keys. |

For an optional transport refresher, see [HTTP requests and secure connections](#course/computer-networking/http-and-tls).`],
    ['Handshake keys protect the authentication exchange', 'After the two hello messages, both sides can calculate the same secret. TLS runs it through HKDF, which you met in the lesson on key derivation, and gets **handshake keys**. From here on, the rest of the handshake is encrypted.\n\nTwo messages then do different jobs. **CertificateVerify** is a signature that shows the collector holds the private key for its certificate. **Finished** is a keyed check over the whole transcript. It shows that both sides saw the same messages.\n\nThe collector can also ask the station for a certificate, if the station’s identity must be checked at this level.'],
    ['Follow the record and application boundaries', 'After the handshake, data travels in **records**. Each direction has its own key, and AEAD protects each record. The nonce combines a fixed value with the number of the record, so it never repeats under one key.\n\nA TLS 1.3 **cipher suite** names only the record protection and the hash. The method for key agreement and the type of signature are chosen separately.\n\nA gateway that ends the TLS connection sees the plaintext. The connection from there to the next server is a new one, with its own keys and checks.'],
    ['Define forward secrecy with a compromise timeline', '**Forward secrecy** means that a later theft of a long-term key does not open earlier connections. It needs temporary key shares for each connection, and both sides must erase the old secrets.\n\nIt has limits. If a traffic key was copied while it was in use, or kept in a log, that connection can be opened. A connection that relies only on a pre-shared key does not have this property. Adding temporary shares to the pre-shared key can provide it for normal traffic.\n\nUpdating a traffic key does not help if someone already holds the current one, because they can calculate the next.'],
    ['Give early data its own acceptance rule', 'A station that has connected before can send data in its very first message, using a secret from last time. This is **early data**, also called 0-RTT because it waits for zero round trips.\n\nEarly data is encrypted, with a key made from that earlier secret. It is still weaker than normal traffic in two ways. If the earlier secret leaks later, a recording of the early data can be opened. And somebody can copy the early message and send it again on another connection, where it may be accepted a second time.\n\nUse early data only for requests that may safely happen twice, such as reading a value. Send anything that changes a record after the handshake, unless the application has its own tested protection against repeats.\n\nRFC 9846 is the July 2026 Standards Track TLS 1.3 specification and obsoletes RFC 8446.'],
    ['Version guidance for new and existing protocols', 'The July 2026 guidance in RFC 9852 requires TLS 1.3 support and makes it the default for new protocols using TLS. A non-default TLS 1.2 option is permitted where deployment needs warrant it. Datagram TLS (DTLS) is outside that requirement.\n\nFor existing TLS 1.2 and DTLS 1.2 deployments, RFC 10015 prohibits static RSA key transport and both static and ephemeral finite-field Diffie–Hellman suites and discourages static elliptic-curve Diffie–Hellman. These are key exchange rules. Certificate signature algorithms have their own policy.'],
  ],
  examples: [['Understand the compromise boundary', 'A long-term signing key exposed in December does not by itself reveal the symmetric key of a November full ephemeral session whose secrets were erased. A diagnostics archive containing the November traffic key would change the conclusion. Replace the exposed signing identity and check affected peers as a separate response.']],
  questions: [
    ['In a TLS handshake, the peers exchange key shares and the collector\'s Finished message verifies. What has the client established from Finished?', 'The peers derived handshake keys, and Finished verified the received handshake transcript under a derived key. It does not establish that the server certificate names the expected service.'],
    ['In a TLS handshake, the collector\'s Finished verifies but the certificate names a different service. What should the station do with the connection?', 'Reject the connection before sending a reading. The peer has not authenticated the service identity that the client expected.'],
    ['What are the different roles of CertificateVerify and Finished?', 'CertificateVerify proves possession of the certificate private key and binds it to the handshake. Finished verifies the transcript under a key from the handshake key schedule.'],
    ['A gateway terminates HTTPS and forwards to a collector. Where must a policy that protects data in transit be checked?', 'At both connections, with their own trust and TLS configuration, and at the gateway where the plaintext becomes available.'],
  ],
  check: ['What should a system do with an early-data request that would create a new durable measurement and has no independent replay policy?', ['Treat a ticket as durable deduplication', 'Retry the write as early data on every reconnect', 'Wait for the regular handshake before issuing the write'], 2, 'Regular traffic protects TLS records against cross-connection replay. A valid reissued application request still needs the collector’s durable admission policy.'],
  sourceKeys: ['tls', 'tlsBcp', 'tlsNew', 'tlsLegacy', 'names', 'path', 'hkdf'],
});
