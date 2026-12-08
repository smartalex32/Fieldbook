import { lesson } from './lesson.js';
import { asvsSource, primary } from './sources.js';

export const peopleSessions = lesson({
  id: 'people-and-sessions',
  title: 'Authenticate people and manage sessions',
  summary: 'Check who is signing in and decide which actions a session can still allow after login, renewal or recovery.',
  prerequisites: ['browser-boundaries', 'private-data'],
  outcome: 'Write a session lifecycle for an approver who must authenticate again for a sensitive action.',
  intuition: 'A North Station approver signs in at noon and later reviews an export request. The service needs a reliable account identity and evidence that the session still meets the requirements for approval.',
  concepts: [
    ['Verify a claimant with appropriate factors', '**Authentication** (AuthN) verifies a claimed identity. Factors include something a person knows, has or is. Two passwords both represent knowledge. Multi-factor authentication (MFA) combines distinct factors. Prefer phishing-resistant methods for privileged workflows, and review enrolment, replacement and identity recovery as part of the same trust policy. Authentication establishes a subject. **Authorisation** (AuthZ) determines what actions that subject may take.'],
    ['Use a reviewed password verifier and protect recovery', 'For systems that accept passwords, screen against common or compromised choices, support password managers and long passwords, and rate-limit attempts. Store a unique salt and the output of a suitable work-factor password hashing scheme. Store any optional extra key under separate protection. NIST SP 800-63B-4 requires a password change when there is evidence of compromise and prohibits requiring routine periodic changes. Use reviewed framework or provider controls and avoid revealing account existence in login and recovery messages where appropriate.'],
    ['Give sessions an explicit end', 'An application session binds ongoing interactions to authenticated state. Use an unpredictable, opaque session identifier for a server-side session and rotate it on login and privilege changes. Scope cookies narrowly and apply Secure for HTTPS, HttpOnly to restrict script access, and a SameSite policy compatible with the sign-in flow. Use both idle and overall timeouts chosen for the workflow, invalidate server state on logout and revoke sessions on relevant account events. Request recent authentication for sensitive actions where policy requires it.'],
  ],
  examples: [{ title: 'Prove an export approval is attributable', text: 'The approver authenticates and receives a fresh application session. The approval workflow confirms recent authentication and checks current export authority on the resolved object. If the approver’s membership is suspended, invalidating sessions and rechecking current membership both help remove authority.' }],
  practice: ['The browser removed the session cookie, but the server still considers the identifier valid. What evidence should the logout test add?', 'Verify that the corresponding server session is invalidated and a subsequent use of that session is denied. Confirm cookie removal, and include revocation and time limits in the lifecycle review.'],
  check: ['Which change adds a distinct factor to a password-only workflow?', ['Require possession of a registered hardware security key.', 'Ask the user for a second memorised answer.', 'Ask for the same password on a confirmation screen.'], 0, 'The security key adds a possession factor to the knowledge factor. Two distinct memorised entries still represent knowledge.'],
  sources: [primary.authenticators, asvsSource('authentication'), asvsSource('sessions'), asvsSource('browser')],
});

export const objectAuthorisation = lesson({
  id: 'object-authorisation',
  title: 'Decide access to the actual object',
  summary: 'Check the actual record and the verified user’s permissions before allowing an action.',
  prerequisites: ['people-and-sessions', 'atomic-state'],
  outcome: 'Compute view, acknowledgement and export approval decisions for two station tenants.',
  intuition: 'A request names a North Station alert. The service checks the real alert and the verified user\'s role and station before deciding. It also checks whether this person is allowed to approve this particular request.',
  concepts: [
    ['Express the business rule as a matrix', '**Role-based access control** (RBAC) groups permissions into roles. Cedar Watch viewers read, operators also acknowledge, and approvers can decide exports. **Attribute-based access control** (ABAC) evaluates properties of the subject, object, operation and potentially environment. The example adds active tenant membership and, for approval, a different requester ID. Roles and attributes can contribute to a single decision.'],
    ['Resolve authority and object on the server', 'Start with the identity the server has verified. Look up that person’s current membership in the system’s own records. Find the actual requested record and check which organisation owns it. Apply the decision to each view, mutation, export and list. Filter lists and pagination at the data boundary. A request-supplied identifier is a selector. Hiding controls and making an identifier opaque can improve usability and reduce accidental discovery, while server-side checks still determine authority.'],
    ['Define what a failed or missing decision means', 'Unsupported actions, unavailable membership and unknown objects cannot create permission. Preserve role and tenant predicates in downstream processing, queues and caches. Use a tenant key and any necessary subject dimensions in private cache keys. Tie changes in membership to a revocation and cache-invalidation policy. Approval must be by an authorised principal other than the recorded requester, even if the requester holds the approver role.'],
  ],
  lab: 'access-matrix',
  labPrompt: 'Select each North approver for North’s alert and inspect the Approve export row. Then change the target to the South alert or mark the membership suspended, and compare the matrix.',
  labModelNote: 'Each fixture principal has one server-known role and tenant. The model evaluates a snapshot. Verify authentication and object resolution in the actual service.',
  examples: [{ title: 'Compute the first failed condition', text: 'Morgan is an active North approver and the requester of the North export. Tenant matches and the role permits approval, but actor separation fails. Riley, also an active North approver, may approve that export. Both are denied on the South object under the fixture’s one-membership policy.' }],
  practice: ['A role permits cross-team incident support, but the support agent should see only specifically assigned alerts for one hour. How might the policy express this?', 'Give the support role the read capability and require current assignment to the resolved alert and a valid time window as attributes. Record the grant and expiry on the server, default to deny if data is missing, and check list and direct reads consistently.'],
  check: ['What should an alert service use when deciding if a signed-in operator may acknowledge?', ['The presence of a visible acknowledgement button.', 'The tenant claimed in the browser’s request.', 'Current membership, role permission and the resolved alert tenant.'], 2, 'The policy combines authoritative subject and object facts at the enforcing service.'],
  sources: [primary.attributes, primary.principles, asvsSource('authorisation')],
});

export const delegationIdentity = lesson({
  id: 'delegation-and-service-identity',
  title: 'Separate delegated access, sign-in and workload identity',
  summary: 'Distinguish credentials that prove sign-in, grant limited access or identify a running service.',
  prerequisites: ['object-authorisation', 'people-and-sessions'],
  outcome: 'Identify which service should accept each token or credential and under which policy.',
  intuition: 'A browser signs an operator in, an integration reads scoped data, and a worker sends an approved export. The review needs three separate trust decisions.',
  concepts: [
    ['Give each token a specific purpose', 'OAuth 2.0 is a framework for delegated access. A client uses an access token at a resource server under an agreed audience and scope. OpenID Connect (OIDC) adds a sign-in protocol and an ID token for the client to verify the user authentication event. An ID token belongs to the receiving sign-in client. A resource server expects its access-token profile and still checks each object.'],
    ['Validate by profile with maintained libraries', 'Use reviewed OAuth and OIDC libraries and require exact registered redirect destinations for the dashboard. For an interactive code flow use Proof Key for Code Exchange (PKCE), and apply the library’s state and nonce checks as appropriate to the profile. A JSON Web Token (JWT) is one of several formats for carrying claims in access tokens. For signed JWTs, verify the signature under trusted configuration, allowed algorithms, issuer, audience, time validity and token type as required by the relevant profile. Use trusted key distribution and a defined key rotation policy. A signed token’s readable claims may still expose data.'],
    ['Authenticate services in their own right', 'A **workload identity** identifies the running service or job. Give the export worker short-lived, audience-scoped credentials or use mutual Transport Layer Security (mTLS) with verified peer identities. Limit the worker to its queue and approved export destination. A user’s historical approval is preserved in the job record. The worker uses its own credential and verifies the current job scope and approval against policy.'],
  ],
  illustration: true,
  figureAfter: 'Give each token a specific purpose',
  applications: 'Review [TLS and forward secrecy](#course/applied-cryptography/tls-and-forward-secrecy) for channel and certificate guarantees.',
  examples: [{ title: 'Follow the audience', text: 'The dashboard sign-in client validates an ID token from its configured provider. The readings API accepts a token intended for that API and checks the requested scope and resolved tenant. The export worker authenticates to its queue and consumes approved jobs under workload-specific policy.' }],
  practice: ['An integration offers a correctly signed ID token to the readings API. What should a reviewer check?', 'The readings API should expect its defined access token with the correct issuer, audience, lifetime and permission profile. The OpenID Provider issued the ID token to the sign-in client as an authentication assertion. The API still checks tenant and object scope after accepting a valid credential.'],
  check: ['What evidence does the readings API require before it returns South readings?', ['A valid API access token and current authorisation on South readings.', 'A dashboard ID token and a trusted network address.', 'A valid token signature and an alert identifier.'], 0, 'The credential must apply to the resource server and the policy must grant permission for this object.'],
  sources: [primary.oauth, primary.oidc, primary.jwt, asvsSource('tokens'), asvsSource('delegation'), asvsSource('transport')],
});
