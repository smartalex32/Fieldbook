import { lesson } from './lesson.js';
import { asvsSource, primary, ssdfSource } from './sources.js';

export const safeParsing = lesson({
  id: 'safe-parsing',
  title: 'Bound allocation and parse inert data',
  summary: 'Check sizes before allocating memory and keep the decoder within the limits the app can safely process.',
  prerequisites: ['input-contracts'],
  outcome: 'Reject invalid sizes and unsafe object reconstruction before allocation or domain updates.',
  intuition: 'A plausible batch count arrives at the boundary between the managed service and a decoder. The policy needs to stay valid through multiplication, allocation and decoding.',
  concepts: [
    ['Make allocation follow a checked invariant', 'Memory safety includes respecting allocation bounds and accessing only live objects. Prefer memory-safe language and library paths, including across native call boundaries. Inspect unchecked native interfaces and require bounds and lifetime contracts. Managed runtimes can still exhaust memory or accept invalid business values. Check counts, arithmetic, allocation budgets and the relationship to observed bytes before processing.'],
    ['Keep the interpretation of data under application control', '**Deserialisation** restores a structured representation from bytes. Use bounded parsing into inert data and a schema with application-owned types. Avoid general object deserialisers for data from an untrusted source. Review type selection, recursion, collection sizes and any framework callbacks. Construct domain objects only after validation and reject unknown shapes where the protocol requires a closed schema.'],
    ['Check arithmetic before narrowing', 'A fixed-width integer calculation may exceed the type’s range. A later comparison can operate on an already incorrect size. Use checked operations and explicit limits, and check before converting to a narrower representation. In JavaScript and TypeScript, validate that numeric integer inputs are safe integers and apply an application bound. Store integer identifiers as strings when their domain exceeds exact integer representation.'],
  ],
  examples: [{
    title: 'Compute a bounded size in Java',
    text: [
      'The example computes a required byte count. A caller compares it with the actual bounded byte count before decoding or allocating.',
      '',
      '```java',
      'static int expectedBytes(int samples) {',
      '  if (samples < 1 || samples > 32) {',
      '    throw new IllegalArgumentException("Unsupported sample count");',
      '  }',
      '  return Math.multiplyExact(samples, 4);',
      '}',
      '```',
      '',
      '32 samples × 4 bytes per sample gives 128 bytes. The range keeps this particular calculation well inside the Java int range. Checked multiplication makes the arithmetic assumption explicit if the policy is later extended.',
    ].join('\n'),
  }, {
    title: 'Refine a decoded count from unknown in TypeScript',
    text: [
      'Use this contract on a decoded number before computing the required size. The code accepts only application-range integers and still needs the observed byte check.',
      '',
      '```ts',
      'function isSampleCount(value: unknown): value is number {',
      '  return typeof value === "number" && Number.isSafeInteger(value)',
      '    && value >= 1 && value <= 32;',
      '}',
      '```',
      '',
      'The type predicate narrows the value for the compiler. The runtime comparisons enforce the measured-data contract.',
    ].join('\n'),
  }],
  practice: ['The wire decoder reads 64-bit counts and calls the Java helper above. Where should conversion take place?', 'First compare the original wide count with the policy range 1–32. Convert only after that check. Compute the expected byte count and compare it with measured length. This prevents early narrowing from discarding information the policy needs.'],
  check: ['What design best contains decoding risk at the data boundary?', ['Pass incoming type names to a general object loader.', 'Use data-only parsing with explicit types and bounded sizes.', 'Rely on a managed runtime to bound all resource use.'], 1, 'Data-only parsing and limits constrain interpretation and resource use. A managed runtime reduces some memory hazards while still requiring limits.'],
  sources: [asvsSource('encoding'), asvsSource('validation'), primary.math, ssdfSource('PW.5–PW.6')],
});

export const atomicState = lesson({
  id: 'atomic-state',
  title: 'Preserve invariants under races and retries',
  summary: 'Tie the rule for a permitted state change to the operation that actually commits it.',
  prerequisites: ['safe-parsing', 'threats-and-design'],
  outcome: 'Predict the result when two operators act on the same pending alert version.',
  intuition: 'Two operators both load a pending alert at version 4. If their updates arrive together, only one should succeed. Make the check and the change one operation at the place that owns the alert.',
  concepts: [
    ['Put the condition at the write boundary', 'A **race condition** lets timing or ordering affect correctness. A time-of-check/time-of-use gap appears when a valid check no longer describes the resource used later. An atomic change checks the tenant, alert ID, pending state and expected version together with the write. Treat the number of changed rows as part of the operation’s result. Use the data store’s documented locking and isolation guarantees to guard additional rules across rows.'],
    ['Separate retries from new work', '**Idempotency** means repeating a specific operation leaves its intended effect unchanged beyond the first application. Where an API promises repeatable delivery, bind a durable request key to tenant, actor, action and intent. Decide what replay returns, keep keys within a defined lifetime and handle concurrent replays using storage constraints. A stale version check prevents a second acknowledgement effect here. Returning the original response requires durable replay state.'],
    ['Carry authority through asynchronous state', 'For exports, record who requested and who approved. Make approval a transition on one versioned export and check distinct actor identities at the write boundary. Enforce the condition again before asynchronous consumption if the release policy depends on current authority or approval. Arrange durable event publication with the corresponding commit, and make a receiving worker tolerant of duplicate delivery.'],
  ],
  examples: [{ title: 'Predict a serialised outcome', text: 'The stored version starts at 4. A request sees pending version 4, so its guarded update commits and advances the version to 5. A second request with version 4 sees a stale version. A second request with version 5 sees a current version but an already acknowledged state. In both cases there is one transition.' }],
  lab: 'acknowledgement-state',
  labPrompt: 'Swap the first operator and observe who is recorded. Let the second operator use the updated version and compare the rejection reason.',
  labModelNote: 'Each transition is atomic in this model. Real database contention, isolation and retry behaviour need concurrent integration tests.',
  practice: ['An application checks two distinct approvers in memory and later writes a record assembled from a refreshed queue item. What invariant should storage protect?', 'The approval record must refer to the current job version and original request, and the approver must still differ from the requester. Perform the check against the authoritative state as part of the transition and record the approved version used by the worker.'],
  check: ['Both operators saw pending version 4. The first committed version 5. Which update should the second request perform?', ['Acknowledge again using the originally observed version.', 'Refresh the version and record an additional acknowledgement.', 'Leave state unchanged because the original version is stale.'], 2, 'The stored version differs, so the atomic guard rejects the second write. Even a refreshed request sees an already acknowledged state.'],
  sources: [asvsSource('validation'), asvsSource('design'), ssdfSource('PW.5')],
});

export const privateData = lesson({
  id: 'private-data',
  title: 'Limit data exposure in responses and records',
  summary: 'Choose the few fields each audience needs and leave enough information to investigate failures.',
  prerequisites: ['atomic-state', 'files-and-egress'],
  outcome: 'Design the public error and the protected audit event for a failed request.',
  intuition: 'A rejected export still needs investigation. A detailed exception and a full request body would make diagnosis convenient while creating another copy of protected data.',
  concepts: [
    ['Minimise what each surface receives', 'Classify readings, account metadata, secrets and incident records. Use explicit response fields, avoid secrets in addresses and logs, and set browser, proxy and service cache behaviour for sensitive responses. Apply authenticated transport, encryption at rest where policy requires it, and separately authorised key operations. These protect distinct parts of the data’s life cycle. Trace backups, analytics copies, export storage and retention as well as the primary store.'],
    ['Make errors useful at the right boundary', 'Return a stable outcome and a correlation reference when it helps support. Keep stack traces and internal explanations within authorised diagnostics. If revealing object existence is sensitive, use a consistent outward response and review other side channels such as response timing. Preserve a richer internal category through an access-controlled path. If a critical audit step must succeed before an export, define how to hold or decline the export during an audit outage.'],
    ['Design an event with a purpose', 'A security event can record time, application revision, action, opaque request reference, tenant or actor identifiers as permitted, outcome and a controlled reason. Structured fields limit interpretation errors in log pipelines. Keep identifiers scoped to the operational need. Access controls, tamper detection, retention limits and tests for dropped events support the trustworthiness of the record. Never log raw credentials or raw session tokens.'],
  ],
  examples: [{ title: 'Keep one reference and two views', text: 'The client receives “Export unavailable” and reference R-17. Security operations can find R-17 with action export.create, outcome denied and reason approval_required, along with a scoped actor reference. The record excludes the report contents and raw credentials. A user’s receipt and the protected record serve separate purposes.' }],
  practice: ['Operations requests a copy of every uploaded report in the central log to debug a parser. What evidence can preserve the debugging purpose with less exposure?', 'Record the validated format name, bounded byte count, parser version, decision and correlation reference. If policy permits retaining a sample, isolate its access and expire it on schedule, independently of the central log.'],
  check: ['What belongs in a routine denial event for investigating policy behaviour?', ['The user’s current session token and the denied response.', 'The event time, action, outcome and scoped correlation reference.', 'An entire request and stack trace for every denial.'], 1, 'The selected fields permit correlation with limited disclosure. Access, retention and alerting are separate controls on the event path.'],
  sources: [asvsSource('crypto'), asvsSource('transport'), asvsSource('data'), asvsSource('design'), asvsSource('logging')],
});
