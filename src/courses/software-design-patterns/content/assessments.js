function check(id, lesson, prompt, choices, correct, explanation) {
  return { id, lessonId: 'pat-' + lesson, prompt, choices, correct, explanation };
}

export const lessonChecks = [
  check('hide-sort', 'coupling-cohesion-deep-modules', 'Three clients need the same newest observation. Which contract keeps tie-breaking local?', ['listAll()', 'latestFor(stationId)', 'sortBy(field, direction)'], 1, 'latestFor owns the selection policy. The other operations still make callers choose or apply the ordering rule.'),
  check('mutable-getter', 'coupling-cohesion-deep-modules', 'An index returns its private array and callers can reorder it. What repair preserves lookup ownership?', ['Mark the field private', 'Rename it internalReadings', 'Return a snapshot of immutable readings'], 2, 'A snapshot prevents callers from changing index state. Field visibility and naming do not protect a reference already handed out.'),
  check('empty-contract', 'solid-principles-tradeoffs', 'One archive throws when its contract promises an empty result. Which principle spots the regression?', ['Liskov Substitution', 'Open/Closed', 'Single Responsibility'], 0, 'A usable replacement keeps the existing client promise, including absence behaviour.'),
  check('split-roles', 'solid-principles-tradeoffs', 'A display never appends, and an importer never reads. Which change fits interface segregation?', ['Inject the same broad interface everywhere', 'Give the display a read contract and importer an append contract', 'Introduce a class per method on the archive'], 1, 'The two clients can depend on their actual capabilities. Splitting by method everywhere does not follow from this case.'),
  check('axis-of-change', 'composition-over-inheritance', 'New snap rules apply to both note and node geometry. Which design localises adding guide snapping?', ['Two new subclasses with separate snap overrides', 'A conditional in every shape method', 'A guide rule both shapes can delegate to'], 2, 'Delegation varies snapping separately from shape behaviour.'),
  check('structural-promise', 'composition-over-inheritance', 'A TypeScript value has the correct Snap signature but mutates its input against the contract. Is it substitutable?', ['No, contract behaviour matters beyond type compatibility', 'Yes, matching types establish the contract', 'Yes, if it declares implements'], 0, 'Structural compatibility establishes member shape. A replacement still has to preserve the promised behaviour.'),
  check('clock-seam', 'dependency-injection-ioc', 'Which arrangement tests the exact age threshold without waiting?', ['Sleep until the wall clock reaches it', 'Supply a fixed clock through the constructor', 'Use one global clock shared by all tests'], 1, 'An injected clock lets each test control the decision input explicitly and independently.'),
  check('inversion-hook', 'dependency-injection-ioc', 'An event loop calls the handler that startup registered. What does that illustrate?', ['Repository', 'Factory Method', 'Inversion of control'], 2, 'The event loop decides when the handler runs. Dependency injection addresses how the handler obtains collaborators.'),
  check('paired-products', 'creational-patterns-modern', 'One choice must produce a compatible reader and writer. Which pattern fits?', ['Abstract Factory', 'Prototype', 'Factory Method for a reader alone'], 0, 'The factory supplies a product family that shares a format contract.'),
  check('shared-config', 'creational-patterns-modern', 'Several jobs need one immutable configuration for the application lifetime. What keeps access explicit?', ['A globally accessible Singleton', 'Build it at startup and pass it to each job', 'Rebuild it whenever a field is read'], 1, 'One construction with injection provides shared lifetime without coupling callers to a global access path.'),
  check('version-units', 'structural-adapter-facade-proxy', 'A legacy read operation returns integer tenths. A service expects degrees Celsius. What fits?', ['Proxy', 'Facade', 'Adapter'], 2, 'The legacy method and units are translated into a new caller contract.'),
  check('first-use', 'structural-adapter-facade-proxy', 'A wrapper keeps the same interface and opens its target on first use. Which intent dominates?', ['Proxy', 'Adapter', 'Facade'], 0, 'The wrapper controls access and target creation while preserving the subject interface.'),
  check('measure-order', 'structural-decorator-composite', 'How should you assemble wrappers to time the entire retry sequence as one sample?', ['Retry above timing', 'Timing above retry', 'Timing each failed attempt only'], 1, 'The outer timer runs around the entire retry operation and observes both attempts.'),
  check('extrinsic-state', 'structural-decorator-composite', 'Which Flyweight field can editor placements share safely?', ['Current position', 'Selected flag', 'Immutable glyph path'], 2, 'Geometry shared by placements can be intrinsic. Position and selection need per-placement state.'),
  check('restore-before', 'behavioral-strategy-command', 'A position of 4 becomes 10 after a snapped move. Exact undo should restore which position?', ['4', 'Subtract the requested displacement from 10', 'Run the snap rule against 4'], 0, 'The previous recorded position is the undo target. The inverse of the raw request is insufficient after snapping.'),
  check('handle-drag', 'behavioral-strategy-command', 'A resize handle, a shape and an empty canvas receive first refusal in that order. Which pattern fits?', ['Observer', 'Chain of Responsibility', 'Memento'], 1, 'The request advances only until handled. An observer list would ordinarily notify subscribers rather than resolve first refusal.'),
  check('publish-order', 'behavioral-observer-state', 'A synchronous event handler reads the current connection mode. Where should publication occur?', ['Before updating the mode', 'Halfway through updating connection fields', 'After committing the transition'], 2, 'The event and the visible state should agree when a listener reads it.'),
  check('controlled-peer-flow', 'behavioral-observer-state', 'Inspector, canvas and toolbar coordinate selection but should avoid calling each other. What role could own their collaboration?', ['Mediator', 'Iterator', 'Template Method'], 0, 'A mediator coordinates peers through one interaction policy. Iterator and Template Method solve traversal and algorithm-skeleton problems.'),
  check('variant-update', 'functional-alternatives-adts', 'A third case is added to a closed TypeScript union. What should an exhaustive switch with a never check flag?', ['Only runtime JSON parsing errors', 'Every operation missing the new case', 'Nothing unless the old cases change'], 1, 'The unhandled variant remains in the default branch and cannot be assigned to never.'),
  check('grammar', 'functional-alternatives-adts', 'Users save a small tree of AND and leaf filters. Which approach gives persisted expressions a direct meaning?', ['Builder with a single boolean', 'A Visitor on rendered widgets', 'Interpreter over the filter grammar'], 2, 'The Interpreter evaluates the stored expression structure. A closure alone would need another representation for persistence.'),
  check('atomic-commit', 'enterprise-data-boundaries', 'Insert an observation and advance its latest pointer together. What provides atomicity in one relational database?', ['A database transaction enclosing both writes', 'A DTO shared by both repositories', 'Two independent transactions started from a Unit of Work'], 0, 'Both writes must be in one atomic transaction. Tracking changes or sharing a data shape alone cannot provide atomic commit.'),
  check('query-boundary', 'enterprise-data-boundaries', 'A status badge needs latest or absent. Which repository interface hides its storage mapping?', ['table(name) returning a generic row query', 'latestFor(stationId) returning a domain observation or absence', 'getSqlForLatest(stationId) returning a statement'], 1, 'Express the consumer operation and its result. The SQL and rows remain behind the data boundary.'),
  check('state-source', 'frontend-component-patterns', 'A filter hides the selected row. What avoids the list and details disagreeing?', ['Have both components store ID and synchronise by effects', 'Store the filtered list separately with the old ID', 'Change filter and selection in one owner’s transition'], 2, 'The reducer enforces the visibility invariant atomically and both views read the same state.'),
  check('view-model-command', 'frontend-component-patterns', 'A view binds to a formatted label and a refresh command. Where can their presentation behaviour be tested without rendering?', ['ViewModel', 'Raw DTO', 'Repository'], 0, 'A ViewModel holds display-ready data and commands. A DTO and repository are concerned with exchange and data access.'),
  check('one-rule-many-edits', 'code-smells-antipatterns', 'Every threshold change requires edits in three consumers. Which smell is most directly evidenced?', ['Feature Envy', 'Shotgun Surgery', 'Speculative Generality'], 1, 'One requirement produces edits in many places. The evidence does not establish misplaced data access or unused flexibility.'),
  check('idle-extension', 'code-smells-antipatterns', 'There are six empty hooks and no supported clients for them. What should you consider first?', ['Support hooks by adding subclasses', 'Wrap the hooks with a Proxy', 'Remove the unused hooks with behavioural tests'], 2, 'The hooks are speculative generality. Removing them can simplify the actual execution path after usage is checked.'),
  check('error-order', 'refactoring-toward-patterns', 'Unknown plus future used to return unsupported. A new version returns future. What does this show?', ['Observable behaviour changed', 'Only the number of branches changed', 'A new algorithm is automatically a refactor'], 0, 'The result changed for one input class. Preserve documented precedence and test the overlap.'),
  check('limited-evidence', 'refactoring-toward-patterns', 'Eight fixtures match after extraction. Which claim is supported?', ['The modules have lower total complexity', 'Those eight observable outcomes were preserved', 'Every possible input is unchanged'], 1, 'A finite fixture run establishes only its tested results. It does not measure complexity or prove equivalence for all inputs.'),
  check('duplicate-key', 'extensible-plugin-architectures', 'Two plug-ins claim the same format and version. How should the composition root respond?', ['Pick whichever registered last', 'Try both and use the first result', 'Reject the conflicting key before processing'], 2, 'One explicit version key must have stable interpretation independent of registration order.'),
  check('validation-contract', 'extensible-plugin-architectures', 'A trusted decoder yields a non-finite temperature. Which layer can enforce the common domain rule once?', ['Shared observation validator after decoding', 'Each chart that renders it', 'Format registry key lookup'], 0, 'Apply common rules to the candidate observation in one place. Per-format extraction and dispatch have different responsibilities.'),
  check('simplest-choice', 'selection-tradeoffs-adrs', 'Two closed variants need one new export operation. Which design starts with the fewest added contracts?', ['One visitor protocol plus a new accept method on each variant', 'One exhaustive export function', 'A run-time registry and a plug-in manifest'], 1, 'A function covers the closed cases without adding a protocol or runtime extension point.'),
  check('review-trigger', 'selection-tradeoffs-adrs', 'Which is a concrete reason to revisit the closed-variant decision?', ['A new engineering manager starts', 'The codebase passes an arbitrary file count', 'Independent extensions must add node kinds without a core release'], 2, 'An independently extensible variant set changes the core assumption on which the decision rested.'),
];

export const unitReviews = [
  {
    id: 'pat-design-principles-review',
    title: 'Review contracts and composition',
    description: 'OpenSky needs a consistent latest reading while the editor gains independent drawing and snapping rules.',
    questions: [
      check('empty-order', 'solid-principles-tradeoffs', 'A replacement index handles time ties but throws for an empty station. What should be covered before deployment?', ['Only tie cases because they drove the new index', 'The same latest and absence contract against both indexes', 'A check that both indexes use the same internal list'], 1, 'The deep module hides representation. Behavioural replacement requires both normal and empty results.'),
      check('rules-and-kinds', 'composition-over-inheritance', 'Add a third snap rule while keeping notes and nodes independent. Where does the new behaviour belong?', ['In its own callable rule injected into movable shapes', 'In two new subclasses of the base shape', 'In a type check in every drag handler'], 0, 'Delegation makes the rule independent of shape classes.'),
    ],
  },
  {
    id: 'pat-construction-review',
    title: 'Review construction and lifetime',
    description: 'Two jobs share one station connection, but each has a different output format.',
    questions: [
      check('factory-lifetime', 'creational-patterns-modern', 'The reader and writer must agree on version. The connection closes when both jobs stop. What fits?', ['Global Singleton for everything', 'Each job builds and closes its own connection and reader', 'A format family factory and a root-owned shared connection'], 2, 'The format factory pairs products while central ownership controls connection lifetime.'),
      check('deterministic-instance', 'dependency-injection-ioc', 'Configuration is immutable and one test must use a different clock. How should construction work?', ['Pass the shared configuration and the chosen clock at assembly', 'Look both up from a static singleton inside each operation', 'Set a global testing flag around the test'], 0, 'The composition root controls lifetime and the test can assemble a local graph.'),
    ],
  },
  {
    id: 'pat-collaboration-review',
    title: 'Review wrappers and interactions',
    description: 'Trace one migrated sensor call and one reversible editor edit.',
    questions: [
      check('two-intents', 'structural-adapter-facade-proxy', 'You need a degrees Celsius read contract plus optional timing. What can vary independently?', ['One Proxy for all current and future conversions', 'The Adapter maps the legacy contract and a Decorator adds timing', 'A Facade selected by the caller for each conversion'], 1, 'Translate units once at the legacy boundary and layer timing around the stable read contract.'),
      check('undo-trace', 'behavioral-strategy-command', 'The user undoes a move and adds a resize. What happens to the old move in a linear history?', ['Redo remains available as before', 'The move is undone again when the editor closes', 'The new edit drops the redo branch'], 2, 'Redo represents the abandoned future of the previous state. A successful new command starts a new linear future.'),
    ],
  },
  {
    id: 'pat-boundaries-review',
    title: 'Review state across boundaries',
    description: 'After accepting a packet, the UI shows the latest state with one controller for a filter and detail pane.',
    questions: [
      check('typed-record', 'enterprise-data-boundaries', 'A wire timestamp is a string and persistence uses an integer. Where should domain validation and each encoding conversion live?', ['Validate the domain value and map at the corresponding boundaries', 'Use the persistence row directly in the chart', 'Store all representations as separate domain truths'], 0, 'Keep one meaning for the timestamp with explicit mapping for each boundary.'),
      check('state-derived', 'frontend-component-patterns', 'A new site filter affects the picker and the detail panel. What should the presentation contract expose?', ['One provider per field with separate selection copies', 'One transition with derived visible rows and shared selection', 'A list whose filter is hidden from the detail panel'], 1, 'The owner updates state once and both presentation components consume the same result.'),
    ],
  },
  {
    id: 'pat-refactoring-review',
    title: 'Review change evidence',
    description: 'The same age rule appears across three views and the clock is hard to substitute.',
    questions: [
      check('first-edit', 'code-smells-antipatterns', 'What is the smallest justified refactor after confirming that all three views share the rule?', ['Migrate all views to a new runtime plug-in system', 'Delete two views and update the oldest threshold', 'Extract one policy and route the views through it'], 2, 'Consolidate the verified shared rule. Introduce only the seam needed to test and evolve it.'),
      check('regression-check', 'refactoring-toward-patterns', 'Which case guards error precedence when moving selection to a lookup table?', ['Unknown channel with a future observation', 'A successful read of a known channel only', 'The order of keys inside the table'], 0, 'The overlapping invalid conditions reveal whether validation order changed.'),
    ],
  },
  {
    id: 'pat-selection-review',
    title: 'Review plug-in decisions',
    description: 'The fixed input set is becoming independently extensible while the editor’s shape kinds stay closed.',
    questions: [
      check('plugin-seam', 'extensible-plugin-architectures', 'An external team can supply a trusted decoder at startup. What keeps the ingestion policy stable?', ['Edit the ingestion switch for each extension', 'Inject a versioned registry of factories behind the decode contract', 'Let the chart detect payload encodings'], 1, 'Startup owns registration and factories while policy consumes one validated output shape.'),
      check('reject-visitor', 'selection-tradeoffs-adrs', 'Why can the editor omit Visitor for its closed node set?', ['Visitor cannot represent an output operation', 'Runtime loading solves the same immediate requirement at lower cost', 'An exhaustive function adds the needed operation with less machinery'], 2, 'Both approaches can add an operation. The function preserves exhaustiveness without an accept/visit protocol.'),
    ],
  },
];

export const capstone = {
  id: 'pat-extensible-telemetry-editor',
  title: 'Capstone · Extend telemetry and build reversible edits',
  description: 'The scored questions diagnose reasoning about selected cases. Use the project criteria to review your implementation and evidence.',
  task: `OpenSky accepts civil weather readings. The editor lets an operator mark observations on a diagram. Start with the legacy TypeScript sketch and a shape with x=4. Use Java or TypeScript for your result. The Sources page has runnable examples.

\`\`\`ts
function decode(format: string, body: string) {
  if (format === "json/v1") return JSON.parse(body).celsius;
  if (format === "legacy/v1") return Number(body) / 10;
  return undefined;
}
function move(x: number, dx: number) {
  return Math.round((x + dx) / 10) * 10;
}
\`\`\`

1. Characterise the two known encodings and the snapped move. Record malformed-input policy as an intentional contract decision. Bring station ID and observed time in through the envelope.
2. Refactor decoder selection and add binary/v1 without changing the ingestion policy. Inject the registry. Treat signed big-endian 16-bit values as tenths of a degree Celsius. Run equivalent packets for Hill at second 100: JSON celsius=18.3, text 183 and bytes [0, 183]. Include negative, malformed, unsupported and duplicate-key cases.
3. Implement move, undo and redo. Use a command record and before/after values or snapshots. Demonstrate x=4 → 10 → 4 → 10 for move(+9), undo and redo. Undo again, then move(+16) to reach 20 and demonstrate that redo is unavailable.
4. Draw one dependency view and one object interaction trace. Write a short Architecture Decision Record covering a simpler alternative, a pattern you rejected, the specific extension constraint and the trigger that would make you revisit the choice.`,
  criteria: [
    'Equivalent fixtures yield the same normalised observation, and errors are distinguishable from successful readings.',
    'Adding a format changes assembly and its new decoder without changing ingestion policy.',
    'Tests cover exact undo, exact redo and branch invalidation with observable positions.',
    'The dependency view distinguishes startup assembly from runtime calls and labels the owner of state.',
    'The decision record names an invariant, evidence and a rejected alternative with a concrete reason.',
  ],
  questions: [
    check('capstone-input', 'extensible-plugin-architectures', 'What should a binary/v2 envelope produce when only binary/v1 is registered?', ['Unsupported', 'Use v1 and hope the layouts agree', 'Choose any decoder yielding a number'], 0, 'The format/version is part of the wire contract and has no implicit fallback here.'),
    check('capstone-output', 'structural-adapter-facade-proxy', 'A supported packet encodes −120 tenths. What does a successful unit adapter deliver?', ['−120 °C', '−12 °C', '12 °C'], 1, 'Divide the signed value by ten, preserving sign.'),
    check('capstone-composition', 'dependency-injection-ioc', 'Who should create the registry and supply it to the ingestion policy?', ['The validator each time it checks a field', 'The chart on first render', 'The composition root'], 2, 'Startup assembles the graph so ingestion does not know its concrete decoder factories.'),
    check('capstone-redo', 'behavioral-strategy-command', 'After undo, a new resize succeeds. What should redo do in linear history?', ['Remain unavailable', 'Replay the original move', 'Reapply the resize'], 0, 'A new successful edit clears the old redo branch.'),
    check('capstone-failure', 'enterprise-data-boundaries', 'An accepted observation and its latest pointer must commit together. Where does the transaction belong?', ['Inside each chart query', 'Around the two writes in the application operation', 'Around only the decoder call'], 1, 'The use case owns the atomic write boundary and the adapter executes it.'),
    check('capstone-type', 'functional-alternatives-adts', 'A new invalid-packet variant is added to a closed result. What will help find callers that need an explicit case?', ['A default handler accepting all results', 'An untyped string field', 'An exhaustive variant switch'], 2, 'Exhaustiveness detects an unhandled variant when the type set changes.'),
    check('capstone-test', 'refactoring-toward-patterns', 'Which test helps distinguish a refactor from an intentional policy change?', ['Run previous fixtures against each stage and record changed results separately', 'Check that the final stage uses fewer lines', 'Update old expected outcomes to match every stage'], 0, 'Stable fixtures check observable behaviour. Changing intent merits a separate decision and expectation.'),
    check('capstone-trigger', 'selection-tradeoffs-adrs', 'What constraint could justify replacing the decoder registry with direct dispatch?', ['A new plug-in team needs to deploy independently', 'Formats become fixed and always ship with the ingestion code', 'Another explicit format version is required'], 1, 'A closed, co-deployed format set weakens the independent extension argument. A switch can be simpler if the tests and ownership still hold.'),
  ],
};
