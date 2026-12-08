export default [
  {
    id: 'objective-1-1',
    title: 'How security controls work together',
    summary: 'Connect security goals to controls you can observe and test. Compare control categories and purposes, and explain how access decisions fit into layered protection.',
    concepts: [
      {
        title: 'Three things a service must protect',
        text: 'Consider a clinic scheduling system. Confidentiality keeps appointment details available only to people allowed to see them. Integrity keeps records accurate and protects them against unauthorised changes. Availability lets authorised people use the service when they need it. Together these goals form the confidentiality, integrity, and availability (CIA) triad.\n\nA database can protect confidentiality and still fail the clinic if the team cannot restore appointments after an outage. Defense in depth uses independent layers so one failure leaves other protections in place. Access checks, alerts for unusual exports, and isolated backups cover different failures. Two checks that rely on the same administrator account can still fail together.',
      },
      {
        title: 'Identity, permission, and evidence',
        text: 'Authentication, authorization, and accounting (AAA) answer three questions. Authentication verifies a claimed identity. Authorization decides what that identity may do, such as viewing a schedule without editing it. Accounting records what happened, such as the identity, action, time, and result. Separate named accounts make records more useful than a shared shift login.\n\nNon-repudiation is assurance that a party cannot credibly deny a specific action. A digital signature can link a particular document to a signing key, and verified identity, control of the key, reliable timestamps, and protected records strengthen the evidence. An ordinary activity log can help reconstruct an event. Its evidentiary value depends on who could use the account or alter the record.',
      },
      {
        title: 'Trust a decision for a specific request',
        text: 'Zero Trust treats every access decision as a decision about a resource and a request. Being inside the office network grants no automatic trust. A service considers evidence such as the requesting identity, device security, and current conditions before allowing access. Short-lived access and reevaluation allow a service to respond when those conditions change.\n\nLeast privilege means granting only the actions, resources, and duration needed for the task. A scheduling analyst can receive time-limited permission to read one report without inheriting permission to export the whole database. The same rule applies to automated services and administrators.',
      },
      {
        title: 'Group controls by how they are implemented',
        text: 'A technical or logical control uses software or hardware logic to enforce something, as an access rule does. A managerial or administrative control sets direction or responsibility, as a written policy or exception approval does. A physical or environmental control protects space or equipment, as a locked rack, cooling system, or water sensor does. An operational control is carried out through routine work, such as reviewing alerts or rehearsing a restore.\n\nAn access programme can contain elements from all four categories. The rule for issuing badges is administrative, issuing and recovering badges is operational, the locked door is physical, and the electronic rule that accepts a badge for one room is technical.',
      },
      {
        title: 'Group controls by what they accomplish',
        text: 'A preventive control blocks an unwanted event, as a locked door blocks entry. A deterrent control discourages an attempt, as a visible monitoring notice does. A detective control reveals an event, as a door alarm does. A corrective control limits the effect or restores a safe state, as disabling a lost badge or restoring a damaged record does.\n\nA directive control tells people what they must do, as a visitor escort policy does. A compensating control provides alternative protection when the intended control cannot be used. For example, a legacy cabinet without a badge reader can sit behind a staffed, access-controlled room with entry logs. The owner should check whether the alternative addresses the same risk and set a review date. One measure can have several purposes depending on its use.',
      },
    ],
    questions: [
      { prompt: 'A clinic\'s schedule is accurate and restricted to the right staff, but a storage failure keeps it offline for two hours. Which security goal failed?', answer: 'Availability. The authorised staff could not access the schedule during the outage.' },
      { prompt: 'A clinic\'s schedule is accurate and restricted to the right staff, but a storage failure keeps it offline for two hours. What evidence would show that a backup helps the clinic recover?', answer: 'Run a restore under realistic conditions and check that staff can access the service within the recovery time objective with sufficiently recent appointment data.' },
      { prompt: 'In AAA, which step does signing in as a specific scheduler illustrate?', answer: 'Authentication establishes the scheduler\'s identity.' },
      { prompt: 'In AAA, which step does blocking a signed-in scheduler\'s bulk export illustrate?', answer: 'Authorization decides whether the scheduler may perform the requested action.' },
      { prompt: 'In AAA, which step does recording the bulk export attempt illustrate?', answer: 'Accounting records who attempted the action, when it happened, and its outcome.' },
      { prompt: 'A technician needs to review one switch configuration this afternoon. What would access look like under Zero Trust and least privilege?', answer: 'Verify the technician, the device, and the request under current policy. Grant read-only access to the specific switch for the required time, record its use, and expire the access after the task.' },
      { prompt: 'A room has a locked door, an entry alarm, a sign describing monitoring, and an escort policy. How do their purposes differ?', answer: 'The lock prevents entry, the alarm detects opening, the sign deters attempts, and the escort policy directs behaviour. Recovering a lost badge by revoking it is corrective. These measures work together even when one fails.' },
    ],
    sources: [
      { label: 'NIST — SP 800-53 Rev. 5, Security and Privacy Controls, AC, AU, CP, IA, and PE families', url: 'https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final' },
      { label: 'NIST — SP 800-207, Zero Trust Architecture, §2.1', url: 'https://doi.org/10.6028/NIST.SP.800-207' },
    ],
    terms: [
      { term: 'Defense in depth', aliases: ['Defence in depth'], definition: 'The use of several protective layers to limit the consequences when any one layer fails.' },
      { term: 'Confidentiality, integrity, and availability', aliases: ['CIA triad'], definition: 'Three security goals covering access to information, protection against improper changes, and reliable access for authorised users.' },
      { term: 'Authentication, authorization, and accounting', aliases: ['AAA'], definition: 'Functions that verify identity, determine allowed actions, and record activity for review.' },
      { term: 'Non-repudiation', aliases: [], definition: 'Assurance from verifiable evidence that a party cannot credibly deny a particular action or communication.' },
      { term: 'Zero Trust', aliases: [], definition: 'An approach to access that evaluates requests for specific resources using current evidence without granting implicit trust based on location or ownership.' },
      { term: 'Least privilege', aliases: [], definition: 'Granting only the permissions and access duration needed for a task.' },
      { term: 'Compensating control', aliases: [], definition: 'An alternative safeguard that provides comparable protection when the intended safeguard cannot be applied.' },
    ],
  },
  {
    id: 'objective-1-2',
    title: 'Make and recover from a secure change',
    summary: 'Follow a change from proposal and review through release and verification. Decide how to keep access controlled and preserve a recovery path during a service change.',
    concepts: [
      {
        title: 'Give the change an owner and a decision',
        text: 'Suppose a library moves its catalogue to a new application version. Change management is the documented process for proposing, approving, applying, and reviewing that change. The owner takes responsibility for the result and names the people who will implement and verify it. Stakeholders are people affected by the change, such as library staff, the network team, and the help desk.\n\nA change advisory board (CAB) reviews significant changes, coordinates conflicts, and may approve or recommend approval according to local policy. The approval record names who authorised the scope, conditions, and schedule. Standard operating procedures (SOPs) specify routine steps and required records. Emergency changes still need an accountable decision and a later review, even when the approval path is shorter.',
      },
      {
        title: 'Predict the impact and test the assumptions',
        text: 'Impact analysis asks what could fail, who would notice, and what the consequences would be. Trace dependencies, the services a system needs and the systems that rely on it. A legacy application, an older system that still serves a business purpose, may rely on a driver or protocol that the new version drops. Identify those dependencies before approving the change.\n\nUse a representative test environment and record test results for normal functions, security controls, and recovery. For the catalogue, test searching as a patron, editing as a librarian, denial of unauthorised editing, and access to existing records after restoring a backup. Recording what was tested and what differed from production helps reviewers judge how much confidence the results deserve.',
      },
      {
        title: 'Set a window and a recovery trigger',
        text: 'A maintenance window is the agreed time for work that could disrupt a service. Downtime is the part of that window during which users cannot use the service. A service restart cycles a background process and may affect other applications that share it. An application restart reloads a specific program, which can still interrupt users or discard active sessions. Confirm the scope and verify that each affected dependency recovers.\n\nA backout plan restores a known working state. Set a trigger and a latest safe decision time using tested recovery duration. Fail forward means repairing or replacing the new state while moving ahead. If a conversion changes records and the old version cannot read them, a forward repair may preserve new work better than reinstalling the older application. Agree on success checks and a time limit for either recovery path.',
      },
      {
        title: 'Control access during and after release',
        text: 'An allow list names permitted items and blocks others by default. A deny list names blocked items and permits others unless another rule applies. Moving the catalogue to a new address may require changing a firewall rule, a technical control that restricts network traffic. Test allowed and denied paths, record any temporary exception, and give it an expiry and an owner.\n\nRestricted activities define what operators may do during the window. For example, suspend unrelated access changes and restrict deployment permissions to named staff. After release, verify service health, access rules, and the removal of temporary permissions before closing the change.',
      },
      {
        title: 'Leave a record that matches the system',
        text: 'Update diagrams to show the actual service path, boundaries, and dependencies. Update policies and procedures when responsibilities, rules, or operating steps change. A stale diagram can direct an incident responder to a service that is no longer in the path.\n\nVersion control tracks revisions, authorship, and differences for files such as configuration and procedures. Tie the approved revision, deployed revision, observed results, and any follow-up to the change record. Reverting a version-controlled file can restore a setting. Data changes and external dependencies need their own recovery steps.',
      },
    ],
    questions: [
      { prompt: 'The board sees a passing login test for the new catalogue but no results for the older book-scanning service. What information should the owner bring before release?', answer: 'Show how the scanning service depends on the catalogue and test a representative checkout and return, including denied access and recovery. Record results, likely impact, and any test limitations so approvers can judge the risk to staff and patrons.' },
      { prompt: 'The window ends at 02:00. A rehearsed backout takes 25 minutes and verification takes 10 minutes. Assuming those steps are sequential and there is no buffer, when is the latest safe decision time?', answer: 'Subtract 35 minutes from 02:00 to get 01:25. In practice the owner can schedule the trigger earlier to allow for uncertainty and notify affected staff when the decision is made.' },
      { prompt: 'A release converted catalogue records and accepted new checkouts. The older version cannot read the converted records. How should the team weigh backout against fail forward?', answer: 'Determine whether the tested backout can preserve new checkouts and restore the old format within the recovery target. A verified forward repair may preserve the current records more safely. Use the agreed decision authority and verify data integrity whichever path is chosen.' },
      { prompt: 'A temporary rule allowed a deployment service to reach the catalogue. The catalogue now works. What closes the security work?', answer: 'Remove or expire the temporary rule and verify the service still works and unwanted paths are denied. Record the final configuration revision and test evidence. Update the diagrams and procedures so operations staff can reproduce or recover the approved setup.' },
    ],
    sources: [
      { label: 'NIST — SP 800-128, Security-Focused Configuration Management, §3.3', url: 'https://csrc.nist.gov/pubs/sp/800/128/upd1/final' },
      { label: 'NIST — SP 800-53 Rev. 5, Configuration Change Control and Impact Analyses, CM-3 and CM-4', url: 'https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final' },
    ],
    terms: [
      { term: 'Change advisory board', aliases: ['CAB'], definition: 'A group that reviews proposed changes and provides recommendations or approvals according to organisational policy.' },
      { term: 'Standard operating procedure', aliases: ['SOP', 'SOPs'], definition: 'A documented set of steps and responsibilities for carrying out a recurring operation.' },
      { term: 'Backout plan', aliases: [], definition: 'A plan for restoring a known working state if a change cannot safely proceed.' },
      { term: 'Fail forward', aliases: [], definition: 'Recovering by correcting the new state or deploying a forward fix after a change fails.' },
      { term: 'Maintenance window', aliases: [], definition: 'An agreed interval during which work that could interrupt a service may take place.' },
      { term: 'Version control', aliases: [], definition: 'A system for recording and comparing file revisions and their history.' },
    ],
  },
  {
    id: 'objective-1-3',
    markdown: true,
    title: 'Choose cryptography for the job',
    summary: 'Choose protections for stored data, network traffic, and proof of origin. Follow keys and certificates from creation through recovery or revocation.',
    concepts: [
      {
        title: 'Match each goal to the evidence that supports it',
        text: `Start with the question you need answered, then choose the mechanism and the evidence. Four goals are easy to confuse because one tool often serves more than one.

| Goal | Question | Mechanism | Evidence to check | What it does not show |
| --- | --- | --- | --- | --- |
| Confidentiality | Can only the intended parties read it? | Encryption with a key only they hold | Algorithm and mode, who holds the key, where plaintext appears | Who sent it, or whether it changed |
| Integrity | Did the bytes change? | A hash compared with a trusted digest, or an authenticated mode | The digest matches one received over a trusted channel | Who produced the bytes |
| Origin | Who made or approved it? | A digital signature verified with a public key | The signature verifies over the exact bytes with the signer’s public key | Whether that signer may sign this kind of item |
| Trust | Should we accept this signer for this purpose? | A certificate chain checked against a trust policy | A chain to a trusted root, matching name, dates, permitted use, revocation status and the organisation’s list of approved signers | Anything about the content itself |

Read the table by column. A signature gives origin and integrity evidence, but trust is a separate decision made by the verifier. The sections below explain each mechanism, and the worked case after them applies the last two rows.`,
      },
      {
        title: 'Algorithms, keys, and security strength',
        text: 'Encryption transforms readable plaintext into ciphertext that requires the appropriate key to read. An algorithm specifies the transformation. A mode defines how a block encryption algorithm is used over a message, including how the blocks are handled. A key is the value that selects how the algorithm transforms data. Symmetric encryption uses a shared secret key for encryption and decryption. The Advanced Encryption Standard (AES) is one example. Asymmetric cryptography uses a public key that can be shared and a mathematically related private key that the owner protects. Depending on the algorithm, a pair can support encryption, digital signatures, or agreement on shared key material.\n\nWith an ideal symmetric algorithm and a uniformly chosen key, there are $K = 2^n$ possible keys, where $K$ counts the possible values and $n$ is key length in bits. Increasing the length from 128 to 256 bits multiplies the possibilities by $2^{128}$. To compare different algorithms, use their estimated security strength, measured in bits of work against the best relevant attacks. Raw key lengths across algorithm families describe different operations.',
      },
      {
        title: 'Place storage encryption at the right boundary',
        text: 'Full-disk encryption covers the disk data beneath the operating system or applications, with exceptions for any required unencrypted boot material. Partition encryption covers a defined disk region. Volume encryption covers a logical storage unit that can span regions or disks. These layers help when hardware is lost while locked. A running system can still read unlocked data on behalf of an authorised process.\n\nFile encryption travels with an individual file if the file remains encrypted when copied. Database encryption can cover database files and backups, depending on the product. Record encryption protects selected rows or fields and can keep them encrypted until an application with the appropriate key requests those values. Choose layers by asking where plaintext can appear, which users and processes can get keys, and what copies, backups, or logs exist.',
      },
      {
        title: 'Protect communication while it moves',
        text: 'A protocol specifies how systems exchange messages. Transport Layer Security (TLS) protects a communication channel. In a typical certificate-authenticated TLS 1.3 connection, the handshake lets the client check the server identity and the parties agree on shared key material. Key exchange is the process of establishing shared key material. Ephemeral key agreement uses temporary key pairs to derive fresh material while keeping the private values local. Symmetric authenticated encryption then protects the traffic against disclosure and undetected change.\n\nCheck where the channel terminates. If a gateway decrypts traffic for inspection, its connection to the application and the handling of plaintext at the gateway need their own controls. Storage encryption addresses a separate path, such as someone obtaining a copy of the application database.',
      },
      {
        title: 'Check certificates and their trust chain',
        text: 'A public key infrastructure (PKI) uses rules, systems, and people to manage keys and certificates. A certificate binds a public key to a name or another identifier. A certificate authority (CA) issues a signed certificate after checks required by its policy. A root of trust, or trust anchor in this context, is the starting authority already trusted by the verifier. The verifier checks signatures along the chain, matches the service name, and checks dates and applicable certificate restrictions.\n\nA self-signed certificate is signed with its own matching private key. It can be trusted through separate configuration, as with many root CA certificates. A third-party certificate is issued by an outside organisation, and client trust still depends on the chain and validation policy. To generate a certificate signing request (CSR), prepare the public key and requested identity information and sign the request with the matching private key. Keep the private key under the requester’s control. A wildcard certificate such as one for \\*.example.test can cover one leftmost label, such as mail.example.test. The base name example.test and deeper names such as archive.mail.example.test need their own matching entries.',
      },
      {
        title: 'Plan for key loss and certificate revocation',
        text: 'Revocation marks a certificate as invalid before its expiry, for example after its private key is exposed. A certificate revocation list (CRL) is a signed list of revoked certificates from an issuer or designated signer. Online Certificate Status Protocol (OCSP) provides signed status for a particular certificate. Both have freshness limits and depend on client behaviour. When a service key is exposed, replace it, deploy the new certificate, and request revocation of the old one.\n\nKey escrow places a copy of key material with an authorised custodian under a recovery policy. Escrow can recover encrypted records when a key is lost. It creates another copy to safeguard, so require tightly controlled approvals and audit recovery. A hardware security module (HSM) performs and protects key operations inside a dedicated boundary. A key management service (KMS) centralises key creation, permissions, rotation, and audit. Test authorised recovery separately from routine key use and protect private signing keys from shared recovery practices that would weaken attribution.',
      },
      {
        title: 'Separate hashes, signatures, salts, and masking',
        text: 'A cryptographic hash algorithm, such as Secure Hash Algorithm 256 (SHA-256), produces a fixed-length digest from input. A mismatch against a trusted digest reveals change. A digital signature uses a private signing key and is checked with the matching public key. It provides evidence of origin and integrity when the public key is trusted. Readable signed content remains visible unless separately encrypted.\n\nA salt is a per-password value stored with the password verifier. A suitable password hashing scheme combines the salt and password and uses a tunable work cost, so identical passwords give different stored values and guessing work cannot be reused as easily across accounts. Obfuscation makes information harder to read, such as displaying only a reference number’s last four characters. Masking the screen helps with casual exposure. Keep the underlying data protected with access controls and encryption where needed.',
      },
    ],
    examples: [
      {
        title: 'A valid signature from a signer outside the policy',
        text: `The patching team downloads \`station-agent-2.4.pkg\` and a signature file. Policy says that production packages must be signed by an identity on the approved release-signer list, which contains only \`Release Signing Service\`. Check each row in turn.

| Check | Evidence | Result |
| --- | --- | --- |
| Integrity | The package digest equals the digest that was signed | Pass |
| Mathematical validity | The signature verifies over the package bytes with the public key in the attached certificate | Pass |
| Chain | The certificate chains to a root the operating system already trusts | Pass |
| Signer policy | The certificate names \`Vendor Test Signing\`, which is not on the approved release-signer list | **Fail** |

The first three rows are about the package and the key. They establish that the holder of that key signed these exact bytes. The fourth row asks a different question: is this signer allowed to approve production releases for this organisation? It is not, so the missing trust fact is authority for this purpose, not a flaw in the mathematics. Hold the package and request one signed by the approved identity. Do not add \`Vendor Test Signing\` to the allow-list just to clear the check, because that turns a test key into a production authority.`,
      },
    ],
    questions: [
      { prompt: 'A stolen laptop was powered off. Its disk was encrypted, but a separate report copy was stored on an unprotected share. Which protection applies to each copy?', answer: 'Full-disk encryption protects the locked laptop copy. The share needs its own controls. File-level encryption can follow the report across copies if it stays encrypted, and share permissions should limit who can retrieve it.' },
      { prompt: 'A certificate includes only \\*.example.test. It works for atlas.example.test. Why would a proper client still reject an otherwise valid certificate for api.atlas.example.test?', answer: 'The wildcard matches one leftmost label. The requested name has two labels before example.test, so the certificate does not match that service identity. Give the service a certificate covering its actual name.' },
      { prompt: 'A service private key was exposed while its certificate still has six months left. What must the service do to restore trust?', answer: 'Replace the exposed key pair, obtain and deploy a certificate for the new public key, and request revocation of the exposed certificate.' },
      { prompt: 'How does a certificate revocation list inform clients about a revoked certificate?', answer: 'A CRL is a signed list of revoked certificates. Client policy and list freshness determine when a verifier acts on it.' },
      { prompt: 'How does OCSP inform a client about a particular certificate?', answer: 'It provides a signed certificate status response. Client policy and response freshness govern whether the verifier can rely on it.' },
      { prompt: 'A supplier provides a signed invoice, a plain file hash, and an encrypted copy. Which artefact addresses which question?', answer: 'The hash can reveal that bytes changed if the expected digest came from a trusted channel. The signature links the exact invoice to a signing key that the verifier must associate with the supplier. Encryption protects readability against parties without the appropriate key.' },
      { prompt: 'By what factor does a uniform 256-bit key space exceed a uniform 128-bit key space?', answer: 'Divide $2^{256}$ by $2^{128}$, giving $2^{128}$ times as many possible keys.' },
      { prompt: 'What determines practical protection beyond the size of the key space?', answer: 'The algorithm, mode and implementation matter, as do secure key generation and key management.' },
      { prompt: 'An installer ships with a signature file and the public key to verify it in the same download folder. The signature verifies. What trust fact is still missing?', answer: 'Verification shows a match between the bytes, signature and supplied public key. The key holder could be a different party from the download publisher. Use an independent trust source, such as a verified certificate with a matching identity or a key obtained through an approved channel, and check that policy permits that signer.' },
      { prompt: 'Why can two accounts with the same password have different stored verifiers?', answer: 'A salt unique to each account changes the input to the password hashing scheme.' },
      { prompt: 'Why use a password hashing scheme with a tunable work cost?', answer: 'The work factor makes each password guess more expensive. A file hash designed for speed offers no comparable tunable cost.' },
    ],
    sources: [
      { label: 'NIST — SP 800-57 Part 1 Rev. 5, Recommendation for Key Management, §§4–8', url: 'https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final' },
      { label: 'NIST — SP 800-111, Storage Encryption Technologies for End User Devices, §§3–5', url: 'https://csrc.nist.gov/pubs/sp/800/111/final' },
      { label: 'IETF — RFC 8446, The Transport Layer Security Protocol Version 1.3, §§1–4', url: 'https://www.rfc-editor.org/rfc/rfc8446' },
      { label: 'IETF — RFC 5280, Internet X.509 Certificate and Certificate Revocation List Profile, §§3–6', url: 'https://www.rfc-editor.org/rfc/rfc5280' },
      { label: 'IETF — RFC 6960, Online Certificate Status Protocol, §§2–4', url: 'https://www.rfc-editor.org/rfc/rfc6960' },
      { label: 'IETF — RFC 2986, Certification Request Syntax Specification, §4', url: 'https://www.rfc-editor.org/rfc/rfc2986' },
      { label: 'IETF — RFC 9525, Service Identity in TLS, §6.3', url: 'https://www.rfc-editor.org/rfc/rfc9525' },
      { label: 'NIST — FIPS 197, Advanced Encryption Standard', url: 'https://csrc.nist.gov/pubs/fips/197/final' },
      { label: 'NIST — FIPS 186-5, Digital Signature Standard', url: 'https://csrc.nist.gov/pubs/fips/186-5/final' },
      { label: 'NIST — FIPS 180-4, Secure Hash Standard', url: 'https://csrc.nist.gov/pubs/fips/180-4/upd1/final' },
      { label: 'NIST — SP 800-63B-4, Authentication and Authenticator Management, §3.1.1.2', url: 'https://pages.nist.gov/800-63-4/sp800-63b.html' },
    ],
    terms: [
      { term: 'Symmetric encryption', aliases: [], definition: 'Encryption that uses a shared secret key to encrypt and decrypt data.' },
      { term: 'Asymmetric cryptography', aliases: ['Public key cryptography'], definition: 'Cryptography that uses a mathematically related public key and private key.' },
      { term: 'Public key infrastructure', aliases: ['PKI'], definition: 'The people, policies, and systems that issue and manage certificates and their associated keys.' },
      { term: 'Certificate authority', aliases: ['CA'], definition: 'An entity that issues signed certificates binding public keys to names or other identifiers.' },
      { term: 'Certificate signing request', aliases: ['CSR'], definition: 'A signed request for a certificate that includes a public key and requested identity information.' },
      { term: 'Certificate revocation list', aliases: ['CRL', 'CRLs'], definition: 'A signed publication listing certificates that have been revoked.' },
      { term: 'Online Certificate Status Protocol', aliases: ['OCSP'], definition: 'A protocol for obtaining signed information about the revocation status of an individual certificate.' },
      { term: 'Key escrow', aliases: [], definition: 'Custody of key material under an authorised recovery policy.' },
      { term: 'Transport Layer Security', aliases: ['TLS'], definition: 'A protocol for securing communications and authenticating the communicating peers according to its configuration.' },
      { term: 'Cryptographic hash', aliases: ['Digest'], definition: 'A fixed-length result computed from data using a function designed to resist finding a matching input or a pair of colliding inputs.' },
      { term: 'Digital signature', aliases: [], definition: 'A value created with a private key and verified with the corresponding public key to check the integrity and origin of signed data.' },
      { term: 'Password salt', aliases: ['Salting'], definition: 'A per-password value combined with the password during hashing to impede reuse of guessing work across stored verifiers.' },
    ],
  },
];
