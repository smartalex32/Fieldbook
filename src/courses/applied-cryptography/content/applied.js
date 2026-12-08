import { lesson } from './lesson.js';

export const aead = lesson({
  id: 'authenticated-encryption',
  title: 'Authenticated encryption and associated data',
  summary: 'Check the protected reading and its routing information together before accepting the reading.',
  outcome: 'Choose confidential and public authenticated fields and explain a fail-closed open operation.',
  prerequisites: ['modes-and-nonces', 'message-authentication'],
  lab: 'authenticated-message',
  labPrompt: 'Run the matched station header and record the verified plaintext length. Then choose the mismatched header and compare the verification result and released bytes.',
  labModelNote: 'Each run generates a fresh non-extractable AES-GCM key and 12-byte IV. The 16-byte tag is part of the Web Crypto ciphertext output. The station record and headers are synthetic. Replay policy, persistence and key provisioning are outside the lab.',
  figureAfter: 'Bind the public envelope to the ciphertext',
  intuition: 'A collector needs the station identifier for routing while the temperature stays confidential in transit across a storage relay.',
  concepts: [
    ['Bind the public envelope to the ciphertext', 'Authenticated encryption with associated data (AEAD) takes a key, nonce, plaintext and additional authenticated data (AAD). It returns ciphertext and an authentication tag. The receiver checks the same nonce and AAD under the correct key. AAD stays visible while its integrity is covered. The receiver treats the header as untrusted until verification and then applies application authorisation and replay rules.'],
    ['Use one scheme-defined interface', 'AES-GCM combines counter-mode encryption with a keyed polynomial hash in a binary field and a cipher-derived mask to form the tag. ChaCha20-Poly1305 combines a stream cipher and a one-time authenticator under an agreed layout. Both require their defined nonce policy. Validate size bounds before processing, and use an authenticated open operation that releases plaintext only on success. Keep failures observable to operators through bounded, sanitised status.'],
    ['Apply limits to each key and message', String.raw`A 96-bit IV and 128-bit tag are a profile, with additional per-key usage requirements in SP 800-38D and any governing protocol. The 2007 final GCM specification limits plaintext to $2^{39}-256$ bits per invocation. RFC 8439 limits ChaCha20-Poly1305 plaintext to $(2^{32}-1)\cdot64$ bytes because data uses counters 1 through $2^{32}-1$. A deployed protocol or API may impose smaller limits. Shorten key lifetime before exceeding its total usage budget.`],
    ['Keep the application acceptance contract explicit', 'A protected record can be duplicated or withheld. Bind protocol version and message type to prevent unintended reinterpretation, use unambiguous AAD encoding, authenticate the sequence when freshness matters, and tie the freshness decision to the write. Never use a decryption failure as permission to try an unauthenticated processing path.'],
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
  title: 'Key derivation and password verification',
  summary: 'Make separate keys from shared secret material and see why checking a human password needs a different cost model.',
  outcome: 'Select an extract-and-expand KDF or a password hash and state what each input does.',
  prerequisites: ['message-authentication', 'randomness-and-entropy'],
  intuition: 'A shared agreement value needs separate client and server traffic keys. A human password needs a verifier that is costly to test offline.',
  concepts: [
    ['Extract and expand from keying material', 'A key derivation function (KDF) turns input keying material into the keys a protocol needs. HMAC-based KDF (HKDF) first extracts a pseudorandom key using HMAC keyed by its salt. It then expands that key into output bytes bound to an optional context field, info. Supply distinct protocol-defined info labels for different uses, directions or contexts. HKDF preserves the limits of the underlying entropy model.'],
    ['Increase the cost of password guesses', 'Passwords follow a human distribution and can remain guessable after fast hashing. A password verifier stores a password hash made with a suitable scheme, a per-password salt and explicit parameters. A salt reduces reuse of work across records and separates identical password inputs. Memory cost, time cost and parallelism affect resource use and offline guessing cost. Argon2id is a memory-hard option described in Informational IRTF RFC 9106. NIST SP 800-63B-4 requires a suitable salted password hash and recommends an approved scheme in its scope. The RFC example and NIST approval answer different questions. Choose settings using measured latency, peak concurrency and applicable policy.'],
    ['Keep salt, info and additional secrets distinct', 'A password salt is routinely stored with the verifier. An additional secret sometimes called a pepper must stay in a separate controlled boundary and needs a workable recovery or reset plan. HKDF info binds output to context and is usually public. Record the verifier version, parameters and salt, check comparisons through the library and raise the work factor by rehashing after a successful verification under a controlled migration. Online rate limits protect a different boundary.'],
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
  title: 'RSA, elliptic curves and public-key roles',
  summary: 'Separate creating a shared secret, keeping a message private and proving who signed it.',
  outcome: 'Choose a standard public-key scheme by role and identify its trust dependency.',
  prerequisites: ['finite-fields-and-hardness', 'authenticated-encryption'],
  intuition: 'A station can share its public key widely while holding its private key locally. Different workflows need to establish a secret, prove origin or recover a protected key.',
  figureAfter: 'Use public-key operations for a specific purpose',
  concepts: [
    ['RSA arithmetic underlies several distinct schemes', String.raw`In the two-prime model let $n=pq$ for distinct primes. The public exponent is $e$ and the private exponent $d$ satisfies $ed\equiv1\pmod{\operatorname{lcm}(p-1,q-1)}$. RSA primitives raise an integer representative to an exponent modulo $n$. This is educational arithmetic. RSA-OAEP is an encryption scheme with a specified randomised encoding. RSA-PSS is a signature scheme with a separate encoding and verification procedure.`],
    ['Elliptic curves supply a different group', 'An elliptic-curve group uses points over a finite field and a group addition law with an identity element. Repeated addition computes the public point from a private scalar and a specified base point. The associated discrete logarithm problem asks for that scalar given the points. Elliptic Curve Diffie–Hellman (ECDH) establishes shared material. ECDSA and EdDSA make signatures. Named curves, representations, public input validation and operation rules are selected by the maintained scheme.'],
    ['Use public-key operations for a specific purpose', 'Public-key encryption uses the recipient’s authenticated public key and the recipient’s private recovery operation. Key agreement combines local private and peer public inputs. A signature uses a private signing key and a public verification key. In a hybrid encryption design, use the asymmetric scheme to establish or protect symmetric key material, then AEAD to protect data. Each role gets a distinct key and permissions appropriate to it. Security analysis of encryption can include **chosen-ciphertext** queries, modelling a service that receives untrusted encrypted requests. Follow the reviewed scheme’s input checks and rejection contract.'],
  ],
  examples: [
    ['Check RSA arithmetic on a classroom-sized modulus', String.raw`Choose $p=5$, $q=11$, $n=55$, $e=3$, $d=7$. Then $ed=21\equiv1\pmod{20}$. The educational representatives are $2^3\bmod55=8$ and $8^7\bmod55=2$. A real RSA scheme specifies encoding, input processing, parameter sizes and authenticated key selection. Use an established RSA scheme through a maintained library for protection.`],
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
  title: 'Diffie–Hellman and authenticated key agreement',
  summary: 'Follow two participants as they calculate the same secret and see what additional evidence identifies the other participant.',
  outcome: 'Compute a toy finite-field Diffie–Hellman result and distinguish agreement from authentication.',
  prerequisites: ['public-key-cryptography', 'key-derivation'],
  lab: 'toy-key-agreement',
  labPrompt: 'Begin with Alice 6 and Bob 15. Compare both shared residues. Change Bob’s exponent by one and identify which public value and shared results change.',
  labModelNote: 'The field has only 23 residues. Exponents and all intermediate values are public in this teaching model. It has no authentication, key derivation, peer input parsing or protocol traffic.',
  concepts: [
    ['Two paths reach the same shared group element', String.raw`With public modulus $p$ and generator $g$ of the chosen group, Alice keeps exponent $a$ and sends $A=g^a\bmod p$. Bob keeps $b$ and sends $B=g^b\bmod p$. Alice computes $B^a$ and Bob computes $A^b$, each modulo $p$. Both exponents multiply to $ab$, giving the same shared residue. On an elliptic curve, use scalar multiplication of a group point with the corresponding roles.`],
    ['Separate agreement from identity', 'Equal secrets are evidence of algebraic agreement for the inputs processed. Peer identity needs authentication bound to the exchanged shares and transcript, such as a signature checked under a trusted key or an established pre-shared secret. Follow the actual protocol’s group and public-key assurance rules. Use a maintained implementation for validation and key establishment.'],
    ['Derive traffic keys and retire ephemeral secrets', 'Protocol KDFs bind the shared material to a particular transcript, purpose and direction. Raw group results should not be used directly as traffic keys. Ephemeral means a private agreement input is generated for the intended short-lived exchange and discarded when it is no longer needed. A long-lived signing key can authenticate those ephemeral inputs without being used as the traffic secret.'],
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
  title: 'Digital signatures and exact-byte verification',
  summary: 'Check an exact sequence of bytes against a signature and decide whether the signer is one you trust for this job.',
  outcome: 'Explain what a verified signature establishes and test two independent negative cases.',
  prerequisites: ['public-key-cryptography', 'hash-functions'],
  intuition: 'A station’s reading is forwarded by several services before an auditor sees it. The original signature remains attached to the bytes.',
  concepts: [
    ['Separate signing authority from verification', 'Digital signing uses a private key. Verification checks a signature, message and public key against an agreed scheme. FIPS 186-5 specifies RSA, ECDSA and EdDSA signature algorithms. A verifier needs an independent binding between the expected signer and its approved public key. Anyone with that public key can verify the signature.'],
    ['Define the signed representation', 'Specify content type, version, exact encoding and signature format. A change in JSON whitespace, ordering or character encoding can change the bytes while preserving a parsed value. Either preserve and verify the transmitted bytes or use a canonicalisation specification in a standard format. Check the algorithm against policy and avoid accepting a key solely because it came with the untrusted object.'],
    ['Keep the decision larger than the signature', 'Successful verification supports byte integrity and possession of the approved signing key under the scheme’s assumptions. The verifier still decides whether the signer is authorised for this station, the sequence is fresh and the value has a valid unit and range. Compromised keys, delegated signing and time evidence affect attribution. A signature also leaves readable content visible.'],
    ['Use the expected signature format in interoperation tests', 'Web Crypto ECDSA represents the signature as fixed-width components placed consecutively. Some other interfaces expect an ASN.1 DER sequence. Check the protocol encoding at producer and verifier boundaries. The signing implementation owns the per-signature secret calculation. Retain the signed bytes for independent verification and avoid exporting private signing keys into application logs or metadata.'],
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
  title: 'Certificates, service identity and trust',
  summary: 'Evaluate path, name, validity and status as independent certificate gates.',
  outcome: 'Decide whether a synthetic service certificate is acceptable under the stated policy.',
  prerequisites: ['digital-signatures'],
  lab: 'certificate-checks',
  labPrompt: 'Start with the accepted certificate. Select a wrong DNS name, an expired leaf and unavailable status evidence. Compare the separate gate decisions.',
  labModelNote: 'Runs against structured, invented verifier facts with a fixed time, exact DNS-name matching and a required known-good status. Production TLS uses its maintained full path and identity validation rather than this teaching model.',
  intuition: 'You are connecting to collector.example.test. A certificate might come from a trusted issuer and still name another service. A successful connection needs both trust in the chain and the right identity.',
  concepts: [
    ['A path connects a leaf key to configured trust', 'A public key infrastructure (PKI) governs issuing, distributing and validating certificates. An issuer signs a certificate containing a subject public key, names and constraints. A client builds a candidate path through certificate authorities (CAs) and validates it against a configured trust anchor. A received self-signed root is not evidence of local trust by itself.'],
    ['Check identity separately from path validity', 'Path validation checks issuer signatures, validity intervals, CA constraints, critical extensions and policy inputs. Suitable usage can be limited by key usage or extended key usage. Service identity starts with the client’s expected reference identifier, usually an independently configured DNS name. Match it to a relevant subject alternative name (SAN) as specified in RFC 9525. A certificate for another name can have an otherwise valid path. Use the protocol’s IDNA and wildcard rules through the library.'],
    ['Apply time and status policy', 'The stated certificate validity interval runs from notBefore through notAfter, inclusive. Revocation can remove a certificate before its expiry. Evidence such as a signed certificate revocation list (CRL) or a validated status response needs the right issuer, scope and freshness. Unavailable or unknown evidence is distinct from confirmed good status. Which outcomes prevent use depends on the protocol, deployment and policy.'],
    ['Verify possession during the actual exchange', 'A certificate is public. The service proves possession of the corresponding private key through the authenticated handshake. Keep trust-store provenance, time source, certificate renewal and status policy under operational control, and use test identities and known negative cases to validate configuration.'],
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
  title: 'TLS 1.3, transcript authentication and forward secrecy',
  summary: 'Follow how a secure connection chooses settings, verifies its peer and creates keys for this connection.',
  outcome: 'Locate the key derivation and identity checks and identify what forward secrecy covers.',
  prerequisites: ['key-agreement', 'certificate-validation', 'authenticated-encryption'],
  intuition: 'A fleet connects to a collector over an observable network. Months later the server certificate key must be replaced after exposure.',
  figureAfter: 'Read a certificate-authenticated handshake',
  concepts: [
    ['Read a certificate-authenticated handshake', `The station opens an encrypted connection to its collector. A **round trip** goes from the station to the collector and back. A **pre-shared key (PSK)** is a secret both endpoints already hold before this handshake, for example through TLS resumption or separate provisioning. This first example uses a certificate and new temporary key shares.

| Role | Direction and messages | What the endpoints learn or check |
| --- | --- | --- |
| Agreement | Station → collector sends ClientHello with offers and a share. Collector → station sends ServerHello with its choice and share. | Both can derive handshake keys from the agreed choices and resulting secret. |
| Authentication | Collector → station sends encrypted parameters, certificate and CertificateVerify. | The station checks the certificate for the expected service and uses its public key to verify a signature tied to this handshake. |
| Transcript verification | Collector → station sends Finished. After checking it, station → collector sends its own Finished. | Each side checks a keyed value against its record of the handshake. The peers then exchange application records with derived traffic keys. |

For an optional transport refresher, see [HTTP requests and secure connections](#course/computer-networking/http-and-tls).`],
    ['Handshake keys protect the authentication exchange', 'TLS derives handshake protection through the HKDF-based key schedule after the hello messages. CertificateVerify binds the peer’s certificate key to the handshake. Finished uses a separate derived key to authenticate the transcript. A server can also request a client certificate when policy requires a station identity at the transport layer.'],
    ['Follow the record and application boundaries', 'After establishment, per-direction traffic keys protect records using AEAD. The record nonce combines a derived static IV and the padded per-direction sequence number, which is maintained for the corresponding key. The TLS 1.3 cipher suite names the record AEAD and associated hash. Supported groups and signature algorithms are negotiated separately. A reverse proxy decrypting the connection becomes a plaintext endpoint. An upstream TLS connection and object authentication each have their own boundary.'],
    ['Define forward secrecy with a compromise timeline', 'With suitable ephemeral asymmetric establishment and proper destruction of old secrets, later disclosure of a long-term authentication key alone does not reveal those past session keys. Endpoint memory exposure or retained traffic keys can change that outcome. PSK-only establishment lacks this property with respect to later disclosure of the PSK for that connection. PSK plus ephemeral agreement can add it for regular traffic. A traffic-key update alone does not heal disclosure of the current traffic secret.'],
    ['Give early data its own acceptance rule', 'TLS 1.3 can use a previous secret to send 0-RTT early data. That data lacks the same forward-secrecy and cross-connection replay guarantees as ordinary application data in the ephemeral handshake case. Keep operations that create effects or require replay protection off early data unless their complete application profile explicitly handles those risks. RFC 9846 is the July 2026 Standards Track TLS 1.3 specification and obsoletes RFC 8446.'],
    ['Version guidance for new and existing protocols', 'The July 2026 guidance in RFC 9852 requires TLS 1.3 support and makes it the default for new protocols using TLS. A non-default TLS 1.2 option is permitted where deployment needs warrant it. Datagram TLS (DTLS) is outside that requirement. For existing TLS 1.2 and DTLS 1.2 deployments, RFC 10015 prohibits static RSA key transport and both static and ephemeral finite-field Diffie–Hellman suites and discourages static elliptic-curve Diffie–Hellman. These are key exchange rules. Certificate signature algorithms have their own policy.'],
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
