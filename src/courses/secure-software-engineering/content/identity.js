import { lesson } from './lesson.js';
import { asvsSource, primary } from './sources.js';

export const peopleSessions = lesson({
  id: 'people-and-sessions',
  labModelNote: 'The times are an example, not a recommendation. Choose limits that fit the work and the risk.',
  labPrompt: 'The approver works in short bursts. Lower the idle limit until the session ends in the longest pause. Set it back to 105 minutes. Now let the approver sign out at 14:00 and clear only the cookie. Does a copied session still work? Compare with ending it on the server.',
  lab: 'session-clock',
  conceptFigures: { 'Verify a claimant with appropriate factors': 'factors', 'Use a reviewed password verifier and protect recovery': 'recovery-door' },
  figureAfter: 'Give sessions an explicit end',
  title: 'Authenticate people and manage sessions',
  summary: 'Check who is signing in and decide which actions a session can still allow after login, renewal or recovery.',
  prerequisites: ['browser-boundaries', 'private-data'],
  outcome: 'Write a session lifecycle for an approver who must authenticate again for a sensitive action.',
  intuition: 'At a hotel you show your passport once and get a key card. The card opens your door until the day you leave. If you lose it, the desk can cancel it. Signing in to a website works in the same way: one careful check, then a pass that must end at some point.',
  concepts: [
    ['Verify a claimant with appropriate factors', '**Authentication** (AuthN) checks who someone is. **Authorisation** (AuthZ) decides what this person may do.\n\nThere are three kinds of proof, called **factors**: something you know, something you have and something you are. Two passwords are both things you know, so they count as one kind. **Multi-factor authentication** (MFA) uses at least two different kinds.\n\nFor powerful accounts, prefer methods that also resist **phishing**, where a fake page asks for your login. A hardware security key does this, because it only answers the real site.\n\nThink of the whole life of a login: adding a device, replacing it and getting back in after losing it.'],
    ['Use a reviewed password verifier and protect recovery', 'If you accept passwords, let people use long ones and password managers. Refuse passwords that are common or known to have leaked, and slow down repeated attempts.\n\nNever store the password itself. Store a random **salt** and the result of a password hash that is slow on purpose. An additional secret key, if you use one, belongs in a different place.\n\nNIST SP 800-63B-4 requires a change when there is evidence that a password was exposed. It forbids asking for a new password at fixed intervals.\n\n“Forgot your password?” is a second way in. Protect it as well as the first. Where it matters, do not reveal whether an account exists.'],
    ['Give sessions an explicit end', 'After login, the browser holds a **session identifier**, a long random value. The server keeps the rest. Give out a new identifier at login and whenever the user’s rights change.\n\nThe identifier usually travels in a cookie. Three settings protect it. **Secure** sends it only over HTTPS. **HttpOnly** hides it from scripts. **SameSite** limits when it is sent from other sites.\n\nA session needs two limits: one for a time without activity and one for its total length. When someone signs out, end the session on the server too. End it also when an account is blocked. For sensitive steps, such as an approval, the policy can ask for a new login.'],
  ],
  examples: [{ title: 'Prove an export approval is attributable', text: 'The approver authenticates and receives a fresh application session. The approval workflow confirms recent authentication and checks current export authority on the resolved object. If the approver’s membership is suspended, invalidating sessions and rechecking current membership both help remove authority.' }],
  practice: ['The browser removed the session cookie, but the server still considers the identifier valid. What evidence should the logout test add?', 'Verify that the corresponding server session is invalidated and a subsequent use of that session is denied. Confirm cookie removal, and include revocation and time limits in the lifecycle review.'],
  check: ['Which change adds a distinct factor to a password-only workflow?', ['Require possession of a registered hardware security key.', 'Ask the user for a second memorised answer.', 'Ask for the same password on a confirmation screen.'], 0, 'The security key adds a possession factor to the knowledge factor. Two distinct memorised entries still represent knowledge.'],
  sources: [primary.authenticators, asvsSource('authentication'), asvsSource('sessions'), asvsSource('browser')],
});

export const objectAuthorisation = lesson({
  id: 'object-authorisation',
  conceptFigures: { 'Resolve authority and object on the server': 'server-looks-up', 'Define what a failed or missing decision means': 'cache-key' },
  figureAfter: 'Express the business rule as a matrix',
  title: 'Decide access to the actual object',
  summary: 'Check the actual record and the verified user’s permissions before allowing an action.',
  prerequisites: ['people-and-sessions', 'atomic-state'],
  outcome: 'Compute view, acknowledgement and export approval decisions for two station tenants.',
  intuition: 'A key card may open the hotel’s front door, the gym and one room. That you are a guest does not open every room. In the same way, “this user is signed in” does not answer “may this user approve this export?”.',
  concepts: [
    ['Express the business rule as a matrix', '**Role-based access control** (RBAC) collects rights in roles. In Cedar Watch a viewer reads, an operator also acknowledges, and an approver decides about exports.\n\n**Attribute-based access control** (ABAC) also looks at properties: of the person, the object, the action and sometimes the situation. Our example uses two of them. The person must have active membership in the tenant that owns the object. And the person who approves must not be the one who asked.\n\nThe two methods work together in one decision.'],
    ['Resolve authority and object on the server', 'Start with the identity that the server verified. Look up the person’s current membership in your own records. Load the real object and see who owns it. Then decide.\n\nAn identifier in a request only says which object is meant. It proves nothing. Hiding a button or using long random identifiers helps to avoid mistakes, but someone can still send the request.\n\nApply the decision everywhere: to single objects, changes, exports and lists. For a list, filter in the database query, so that page numbers and totals do not give away what was left out.'],
    ['Define what a failed or missing decision means', 'If the action is unknown, the membership cannot be read or the object does not exist, the answer is no.\n\nThe decision must also survive later steps. A **cache** keeps answers for quick reuse. If its key does not include the tenant, one tenant can receive the other’s data. Queues and background jobs need the same care. When a membership ends, remove the stored answers as well.\n\nAn approval must come from an authorised person other than the one who asked. This holds even if the person who asked has the approver role.'],
  ],
  lab: 'access-matrix',
  labPrompt: 'Morgan asked for the North export and tries to approve it. Choose Riley and compare. Then change the target to the South alert, or mark the membership as suspended, and see at which gate the request stops.',
  labModelNote: 'Every person has one role and one tenant here. A real service must first verify the login and find the real object.',
  examples: [{ title: 'Compute the first failed condition', text: 'Morgan is an active North approver and the requester of the North export. Tenant matches and the role permits approval, but actor separation fails. Riley, also an active North approver, may approve that export. Both are denied on the South object under the fixture’s one-membership policy.' }],
  practice: ['A role permits cross-team incident support, but the support agent should see only specifically assigned alerts for one hour. How might the policy express this?', 'Give the support role the read capability and require current assignment to the resolved alert and a valid time window as attributes. Record the grant and expiry on the server, default to deny if data is missing, and check list and direct reads consistently.'],
  check: ['What should an alert service use when deciding if a signed-in operator may acknowledge?', ['The presence of a visible acknowledgement button.', 'The tenant claimed in the browser’s request.', 'Current membership, role permission and the resolved alert tenant.'], 2, 'The policy combines authoritative subject and object facts at the enforcing service.'],
  sources: [primary.attributes, primary.principles, asvsSource('authorisation')],
});

export const delegationIdentity = lesson({
  id: 'delegation-and-service-identity',
  labModelNote: 'Tokens and names are invented. A real service leaves these checks to a maintained library.',
  labPrompt: 'The access token opens the North reading. Present the ID token to the same service and see which check stops it, although its signature is good. Then ask for the South reading with the access token.',
  lab: 'token-desk',
  conceptFigures: { 'Validate by profile with maintained libraries': 'token-checks', 'Authenticate services in their own right': 'worker-identity' },
  title: 'Separate delegated access, sign-in and workload identity',
  summary: 'Distinguish credentials that prove sign-in, grant limited access or identify a running service.',
  prerequisites: ['object-authorisation', 'people-and-sessions'],
  outcome: 'Identify which service should accept each token or credential and under which policy.',
  intuition: 'A concert ticket, a staff badge and a parcel slip are three pieces of paper. Each works at one desk only. The person at the parcel desk does not accept your concert ticket, even if it is genuine. Digital tokens need the same care: genuine is not enough, it must also be meant for you.',
  concepts: [
    ['Give each token a specific purpose', 'A **token** is a piece of data that a service accepts as proof.\n\n**OAuth 2.0** lets you give a program limited access without giving it your password. The program receives an **access token** and shows it to the service that holds the data. The token names the service it is meant for, the **audience**, and what it allows, the **scope**.\n\n**OpenID Connect** (OIDC) adds sign-in. The program that signs you in receives an **ID token**, which says who you are and when you logged in. It is meant for that program only.\n\nThe readings service therefore expects an access token. After accepting it, the service still checks each object.'],
    ['Validate by profile with maintained libraries', 'A **JSON Web Token** (JWT) is a common format for tokens. It has readable fields, called **claims**, and usually a signature. Anyone who holds the token can read the claims, so keep private details out of it.\n\nThe service checks the signature with a key it already trusts and accepts only the algorithms it expects. It checks who issued the token, for whom, for how long, and what type it is. Leave this work to a maintained library, and plan how keys are replaced.\n\nIn the login itself, the provider sends the browser back to a fixed, registered address. **Proof Key for Code Exchange** (PKCE) makes sure that only the program that started the login can finish it. The values **state** and **nonce** tie the answer to this one attempt.'],
    ['Authenticate services in their own right', 'Programs need an identity too. A **workload identity** belongs to a running service or job, not to a person.\n\nGive the export worker credentials that expire soon and are meant for one service. Another way is **mutual TLS** (mTLS), in which both sides of a connection show a certificate.\n\nThe worker may read its queue and send to the approved archive, nothing more. The job record says who approved the export. The worker does not borrow that person’s login. It uses its own identity and checks that the job is still approved.'],
  ],
  figureAfter: 'Give each token a specific purpose',
  applications: 'Review [TLS and forward secrecy](#course/applied-cryptography/tls-and-forward-secrecy) for channel and certificate guarantees.',
  examples: [{ title: 'Follow the audience', text: 'The dashboard sign-in client validates an ID token from its configured provider. The readings API accepts a token intended for that API and checks the requested scope and resolved tenant. The export worker authenticates to its queue and consumes approved jobs under workload-specific policy.' }],
  practice: ['An integration offers a correctly signed ID token to the readings API. What should a reviewer check?', 'The readings API should expect its defined access token with the correct issuer, audience, lifetime and permission profile. The OpenID Provider issued the ID token to the sign-in client as an authentication assertion. The API still checks tenant and object scope after accepting a valid credential.'],
  check: ['What evidence does the readings API require before it returns South readings?', ['A valid API access token and current authorisation on South readings.', 'A dashboard ID token and a trusted network address.', 'A valid token signature and an alert identifier.'], 0, 'The credential must apply to the resource server and the policy must grant permission for this object.'],
  sources: [primary.oauth, primary.oidc, primary.jwt, asvsSource('tokens'), asvsSource('delegation'), asvsSource('transport')],
});
