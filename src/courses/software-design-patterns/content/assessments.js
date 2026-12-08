function check(id, lesson, prompt, choices, correct, explanation) {
  return { id, lessonId: 'pat-' + lesson, prompt, choices, correct, explanation };
}

export const lessonChecks = [
  check('hide-sort', 'coupling-cohesion-deep-modules', 'Three clients need the same newest observation. Which contract keeps tie-breaking local?', ['sortBy(field, direction)', 'latestFor(stationId)', 'listAll()'], 1, 'latestFor chooses the latest reading, including what to do when two times tie. With the other calls, each screen still applies part of that rule.'),
  check('mutable-getter', 'coupling-cohesion-deep-modules', 'The archive returns its own array, so a caller can rearrange it. How can the archive protect both the list and the readings?', ['Return a copy with read-only readings', 'Mark the array field final and return the array', 'Copy the list and share the editable readings'], 0, 'A copy containing read-only readings protects both the list order and the readings. Making a field final still lets callers edit an array they receive.'),
  check('empty-contract', 'solid-principles-tradeoffs', 'One archive throws when its contract promises an empty result. Which principle spots the regression?', ['Open/Closed', 'Liskov Substitution', 'Single Responsibility'], 1, 'A replacement must keep the promise that a station with no records has an empty result.'),
  check('split-roles', 'solid-principles-tradeoffs', 'A display never appends, and an importer never reads. Which change fits interface segregation?', ['Introduce a class per method on the archive', 'Inject the same broad interface everywhere', 'Give the display a read contract and importer an append contract'], 2, 'The display needs to read and the importer needs to append. Give each the operations it actually uses.'),
  check('axis-of-change', 'composition-over-inheritance', 'Notes and rectangles both need a rule that snaps to a guide. How can you add that rule in one place?', ['A guide rule both shapes can delegate to', 'Two new subclasses with separate snap overrides', 'A conditional in every shape method'], 0, 'Both shapes can ask one rule where to land. Add a new snap rule in one place.'),
  check('structural-promise', 'composition-over-inheritance', 'A TypeScript snap function accepts and returns a number. Its contract promises the nearest multiple of 10. It returns 13 for an input of 13. Can it replace the grid rule?', ['Yes, because it accepts and returns a number', 'Yes, if it is assigned to a variable of type Snap', 'No, because it breaks the grid rule’s promise'], 2, 'The type says the function accepts and returns a number. The grid rule also promises how it chooses that number.'),
  check('clock-seam', 'dependency-injection-ioc', 'Which arrangement tests the exact age threshold without waiting?', ['Wrap the wall clock in a private object', 'Supply a fixed clock through the constructor', 'Replace the process-wide clock during each test'], 1, 'A fixed clock lets a test choose the exact time, including the second when the answer changes.'),
  check('inversion-hook', 'dependency-injection-ioc', 'An event loop calls the handler that startup registered. What does that illustrate?', ['Factory Method', 'Repository', 'Inversion of control'], 2, 'Your code supplies the handler. The event loop decides when it runs.'),
  check('paired-products', 'creational-patterns-modern', 'One choice must produce a compatible reader and writer. Which pattern fits?', ['Factory Method for a reader alone', 'Abstract Factory', 'Prototype'], 1, 'Choose the factory once. It makes a reader and a writer for the same format.'),
  check('shared-config', 'creational-patterns-modern', 'Several jobs need the same read-only settings. How can each job get them when it starts?', ['A globally accessible Singleton', 'Build it at startup and pass it to each job', 'Rebuild it whenever a field is read'], 1, 'Startup makes one read-only object and passes it to each job. A test can pass its own settings.'),
  check('version-units', 'structural-adapter-facade-proxy', 'An old sensor returns 183. A service needs 18.3 °C. Which wrapper can convert the result?', ['Facade', 'Proxy', 'Adapter'], 2, 'The adapter gives callers the method and units they expect. It can divide the old result by ten.'),
  check('first-use', 'structural-adapter-facade-proxy', 'A wrapper keeps the same interface and opens its connection on the first call. Which pattern fits?', ['Proxy', 'Adapter', 'Facade'], 0, 'Callers use the same interface. The proxy decides when to open the connection.'),
  check('measure-order', 'structural-decorator-composite', 'How should you assemble wrappers to time the entire retry sequence as one sample?', ['Put retry around the timer', 'Put the timer around retry', 'Time each failed attempt only'], 1, 'Start timing before the first attempt and stop after the retry finishes. One timer then records the full wait.'),
  check('extrinsic-state', 'structural-decorator-composite', 'Several editor shapes share a Flyweight. Which field can they share safely?', ['Current position', 'Selected flag', 'Read-only outline'], 2, 'Both placements can read the same outline. Each needs its own position and selection.'),
  check('restore-before', 'behavioral-strategy-command', 'A position of 4 becomes 10 after a snapped move. Exact undo should restore which position?', ['4', 'Run the snap rule against 4', 'Subtract the requested displacement from 10'], 0, 'The shape started at 4. Save and restore that value, since snapping changed how far the shape actually moved.'),
  check('handle-drag', 'behavioral-strategy-command', 'A drag goes to the resize handle first, then to the shape and finally to the canvas until one handles it. Which pattern fits?', ['Observer', 'Memento', 'Chain of Responsibility'], 2, 'Try each handler in order and stop when one handles the drag.'),
  check('publish-order', 'behavioral-observer-state', 'A listener reads the current mode as soon as it hears about a change. When should the connection send the notice?', ['While updating the connection’s data', 'Before saving the new mode', 'After saving the new mode'], 2, 'Save the new mode first. Then a listener that asks for the current mode sees what the event reported.'),
  check('controlled-peer-flow', 'behavioral-observer-state', 'Inspector, canvas and toolbar coordinate selection but should avoid calling each other. What role could own their collaboration?', ['Iterator', 'Template Method', 'Mediator'], 2, 'The mediator coordinates what each widget does when the selection changes.'),
  check('variant-update', 'functional-alternatives-adts', 'A third case is added to a closed TypeScript union. What does a never check catch?', ['A switch that misses the new case', 'Only switches with no default branch', 'External packets with the old fields'], 0, 'A missed case still reaches the default branch. TypeScript reports it at the never check.'),
  check('grammar', 'functional-alternatives-adts', 'Users save rules like “fresh AND from Hill.” What can evaluate a saved rule?', ['Interpreter over the filter grammar', 'A Visitor on rendered widgets', 'Builder with a single boolean'], 0, 'The Interpreter reads the saved rule. It checks both sides of AND and requires both to pass.'),
  check('atomic-commit', 'enterprise-data-boundaries', 'Insert an observation and advance its latest pointer together. What provides atomicity in one relational database?', ['A database transaction enclosing both writes', 'A DTO shared by both repositories', 'Two independent transactions started from a Unit of Work'], 0, 'Put both writes in the same transaction so they take effect together or both roll back.'),
  check('query-boundary', 'enterprise-data-boundaries', 'A status badge needs the latest reading or an empty result. Which operation keeps database details inside the repository?', ['getSqlForLatest(stationId) returning a statement', 'table(name) returning a generic row query', 'latestFor(stationId) returning a domain observation or absence'], 2, 'latestFor gives the badge a reading or an empty result. The repository handles queries and rows.'),
  check('state-source', 'frontend-component-patterns', 'A filter hides the selected station. What keeps the list and details in agreement?', ['Store the selection in both views and copy it later', 'Change the filter and selection in one shared owner', 'Save the filtered list with the old selection'], 1, 'Change the filter and clear the selection in one step. Both views then read the same updated values.'),
  check('view-model-command', 'frontend-component-patterns', 'A view binds to a formatted label and a refresh command. Where can their presentation behaviour be tested without rendering?', ['Repository', 'ViewModel', 'Raw DTO'], 1, 'Test the label and what the refresh action does through the view model.'),
  check('one-rule-many-edits', 'code-smells-antipatterns', 'Changing one age limit always requires editing three views. Which smell does that show?', ['Shotgun Surgery', 'Speculative Generality', 'Feature Envy'], 0, 'One rule change sends the team to three parts of the code. That is Shotgun Surgery.'),
  check('idle-extension', 'code-smells-antipatterns', 'There are six empty hooks and no supported clients for them. What should you consider first?', ['Support hooks by adding subclasses', 'Wrap the hooks with a Proxy', 'Remove the unused hooks with behavioural tests'], 2, 'Check whether any supported caller uses the hooks. If they are unused, remove them and test that drawing still works.'),
  check('error-order', 'refactoring-toward-patterns', 'A future reading from an unknown channel used to return unsupported. It now returns future. What changed?', ['A new algorithm is automatically a refactor', 'Observable behaviour changed', 'Only the number of branches changed'], 1, 'Callers now see future for an input that used to return unsupported. Test a case with both problems to check which error comes first.'),
  check('limited-evidence', 'refactoring-toward-patterns', 'Eight fixtures match after extraction. Which claim is supported?', ['Those eight observable outcomes were preserved', 'Every possible input is unchanged', 'The modules have lower total complexity'], 0, 'The run checks the eight cases you supplied. Other inputs may behave differently.'),
  check('duplicate-key', 'extensible-plugin-architectures', 'Two plug-ins claim the same format and version. How should the composition root respond?', ['Pick whichever registered last', 'Reject the conflicting key before processing', 'Try both and use the first result'], 1, 'Reject duplicates at startup so each key names one decoder, regardless of registration order.'),
  check('validation-contract', 'extensible-plugin-architectures', 'A decoder returns Infinity as a temperature. Where can you reject it using one rule for every format?', ['Each chart that renders it', 'Shared observation validator after decoding', 'Format registry key lookup'], 1, 'Check the temperature after decoding. The same rule then applies to every format.'),
  check('simplest-choice', 'selection-tradeoffs-adrs', 'The editor has a fixed set of two shape kinds and needs one new export. Which design adds the least setup?', ['One visitor protocol plus a new accept method on each variant', 'A run-time registry and a plug-in manifest', 'One exhaustive export function'], 2, 'One function can cover both shape kinds. There is no need to add a visitor interface or plug-in setup for this operation.'),
  check('review-trigger', 'selection-tradeoffs-adrs', 'What new requirement would make you revisit the choice to use a fixed list of shape kinds?', ['The codebase passes an arbitrary file count', 'A new engineering manager starts', 'Independent extensions must add node kinds without a core release'], 2, 'The function assumes the editor knows every shape kind. Independent extensions change that assumption.'),
];

export const unitReviews = {
  designPrinciples: {
    id: 'pat-design-principles-review',
    title: 'Review contracts and composition',
    description: 'OpenSky replaces its archive. Its editor also adds guide snapping for notes and nodes.',
    questions: [
      check('empty-order', 'solid-principles-tradeoffs', 'A replacement index handles time ties but throws for an empty station. What should be covered before deployment?', ['A check that both indexes use the same internal list', 'Only tie cases because they drove the new index', 'The same latest and absence contract against both indexes'], 2, 'Both archives need to return the same latest reading and the same empty result.'),
      check('rules-and-kinds', 'composition-over-inheritance', 'After switching indexes, the editor adds guide snapping for both notes and nodes. Where does the rule belong so the archive contract stays stable?', ['In a type check in every drag handler', 'In its own callable rule injected into movable shapes', 'In two new subclasses of the base shape'], 1, 'Both shapes can use the same snap rule. The archive keeps its separate job of finding readings.'),
    ],
  },
  construction: {
    id: 'pat-construction-review',
    title: 'Review construction and lifetime',
    description: 'Two jobs share one station connection, but each has a different output format.',
    questions: [
      check('factory-lifetime', 'creational-patterns-modern', 'The reader and writer must agree on version. The connection closes when both jobs stop. What fits?', ['Global Singleton for everything', 'Each job builds and closes its own connection and reader', 'A format family factory and a root-owned shared connection'], 2, 'Choose a factory that makes a matching reader and writer. Let startup own the connection and close it when both jobs stop.'),
      check('deterministic-instance', 'dependency-injection-ioc', 'Several jobs share read-only settings. One test needs a different clock. When should you supply these parts?', ['Set a global testing flag around the test', 'Pass the shared configuration and the chosen clock at assembly', 'Look both up from a static singleton inside each operation'], 1, 'When you create the parts, give each the same settings and the clock it needs. The test can choose a fixed clock.'),
    ],
  },
  collaboration: {
    id: 'pat-collaboration-review',
    title: 'Review wrappers and interactions',
    description: 'The editor reads an old sensor through a timed decoder. Operators can add notes to the diagram and undo edits.',
    questions: [
      check('two-intents', 'structural-adapter-facade-proxy', 'You need a degrees Celsius read contract plus optional timing. What can vary independently?', ['The Adapter maps the legacy contract and a Decorator adds timing', 'A Facade selected by the caller for each conversion', 'One Proxy for all current and future conversions'], 0, 'Let the Adapter translate the old reading into degrees. Put timing around that same read call when you need it.'),
      check('undo-trace', 'behavioral-strategy-command', 'The editor has timed and decoded a reading. The operator undoes a move of its annotation, then adds a resize. What happens to the old move in a linear history?', ['The new edit drops the redo branch', 'Redo remains available as before', 'The move is undone again when the editor closes'], 0, 'A successful new edit after Undo clears the old list of edits you could redo.'),
    ],
  },
  boundaries: {
    id: 'pat-boundaries-review',
    title: 'Review state across boundaries',
    description: 'The app reads a newer Hill observation but fails to save it. The picker and details show the last saved Hill reading.',
    questions: [
      check('typed-record', 'enterprise-data-boundaries', 'The message uses text for its timestamp. The database stores it as a whole number. Where should the app check and convert the time?', ['Store all representations as separate domain truths', 'Check the time and convert it when reading the message and writing the row', 'Use the persistence row directly in the chart'], 1, 'Check the timestamp’s meaning once. Translate its format when reading the message and when writing the database row.'),
      check('state-derived', 'frontend-component-patterns', 'After the failed commit, a filter hides Hill in the picker. What should the detail panel show?', ['No selection after the shared transition, with the last committed observation still in storage', 'The newer uncommitted observation, marked as current', 'The old Hill details, because the failure overrides the filter'], 0, 'The failed write leaves the last saved reading in storage. The filter clears Hill from the selection shown by both views.'),
    ],
  },
  refactoring: {
    id: 'pat-refactoring-review',
    title: 'Review change evidence',
    description: 'The same age rule appears across three views and the clock is hard to substitute.',
    questions: [
      check('first-edit', 'code-smells-antipatterns', 'What is the smallest justified refactor after confirming that all three views share the rule?', ['Delete two views and update the oldest threshold', 'Extract one policy and route the views through it', 'Migrate all views to a new runtime plug-in system'], 1, 'Put the rule in one place and call it from all three views. Test the exact age limit.'),
      check('regression-check', 'refactoring-toward-patterns', 'You move channel selection to a lookup table. Which test reveals whether the order of errors changed?', ['Unknown channel with a future observation', 'The order of keys inside the table', 'A successful read of a known channel only'], 0, 'A packet with both problems tells you which check runs first.'),
    ],
  },
  selection: {
    id: 'pat-selection-review',
    title: 'Review plug-in decisions',
    description: 'Other teams need to add packet formats. The editor still ships with all its shape kinds built in.',
    questions: [
      check('plugin-seam', 'extensible-plugin-architectures', 'An external team can supply a trusted decoder at startup. What keeps the ingestion policy stable?', ['Let the chart detect payload encodings', 'Edit the ingestion switch for each extension', 'Inject a versioned registry of factories behind the decode contract'], 2, 'Startup supplies the lookup and factories. The reading checks can treat the output from every decoder the same way.'),
      check('reject-visitor', 'selection-tradeoffs-adrs', 'Why can the editor omit Visitor for its closed node set?', ['Visitor cannot represent an output operation', 'Runtime loading solves the same immediate requirement at lower cost', 'An exhaustive function adds the needed operation with less machinery'], 2, 'One function can handle both shapes. Adding a Visitor would also require methods on the shapes.'),
    ],
  },
};

export const capstone = {
  id: 'pat-extensible-telemetry-editor',
  title: 'Capstone · Extend telemetry and build reversible edits',
  description: 'Build a small reader and editor, then use the project checklist to review your work. The scored questions cover a few of the decisions you will make.',
  task: `OpenSky accepts weather readings. Its editor lets someone mark a reading on a diagram. Start with the TypeScript sketch and a shape at x = 4. Write your solution in Java or TypeScript. You can run examples from the Sources page.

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

1. Write tests that record what the two current formats and the move do today. Decide what the app should return for a damaged or missing value. Put the station identifier and observation time in the packet’s outer fields.
2. Give the reading service a decoder lookup from startup. Add binary/v1 and keep the app’s acceptance rules the same. The binary format uses two bytes, with the larger place value first. The number can be negative and is measured in tenths of a degree Celsius. Check that JSON celsius=18.3, text 183 and bytes [0, 183] all give the same Hill reading at second 100. Also test a negative temperature, damaged data, an unknown format and two decoders claiming the same key.
3. Implement Move, Undo and Redo. Record the requested move and save the values before and after it. Start at x = 4. Move by +9, then undo and redo. The positions should be 10, 4 and 10. Undo again, move by +16 to reach 20, and check that Redo is unavailable.
4. Draw one diagram showing how the parts connect and another showing the order of calls for one example. Write a short decision record. Explain what must be easy to add, a simpler option you considered, a pattern you rejected, and what would make you revisit the choice.`,
  criteria: [
    'The three packet formats give the same accepted reading. Errors return a different result.',
    'A new format needs a decoder and a lookup entry. The rules for accepting readings stay in one place.',
    'Tests check the exact position after Undo and Redo. They also check that a new move after Undo clears the old Redo.',
    'The drawings show how startup connects the parts, how they call each other during use, and which part owns the state.',
    'The decision record names a rule that must hold and a test that checks it. It gives a concrete reason for rejecting another option.',
  ],
  questions: [
    check('capstone-input', 'extensible-plugin-architectures', 'What should a binary/v2 envelope produce when only binary/v1 is registered?', ['Choose any decoder yielding a number', 'Use v1 and hope the layouts agree', 'Unsupported'], 2, 'The version is part of the format. If the lookup has no entry for it, return unsupported.'),
    check('capstone-output', 'structural-adapter-facade-proxy', 'A supported packet encodes −120 tenths. What does a successful unit adapter deliver?', ['−120 °C', '−12 °C', '12 °C'], 1, 'Divide −120 by ten to get −12 °C.'),
    check('capstone-composition', 'dependency-injection-ioc', 'Who should create the registry and supply it to the ingestion policy?', ['The chart on first render', 'The composition root', 'The validator each time it checks a field'], 1, 'Startup builds and supplies the lookup. The ingestion code uses it to find a decoder.'),
    check('capstone-redo', 'behavioral-strategy-command', 'After undo, a new resize succeeds. What should redo do in linear history?', ['Replay the original move', 'Remain unavailable', 'Reapply the resize'], 1, 'The resize is a new edit. It clears the old move from the list of edits you could redo.'),
    check('capstone-failure', 'enterprise-data-boundaries', 'An accepted observation and its latest pointer must commit together. Where does the transaction belong?', ['Around only the decoder call', 'Around the two writes in the application operation', 'Inside each chart query'], 1, 'Use one transaction for both writes so they take effect together or both roll back.'),
    check('capstone-type', 'functional-alternatives-adts', 'A new invalid-packet variant is added to a closed result. What will help find callers that need an explicit case?', ['An exhaustive variant switch', 'An untyped string field', 'A default handler accepting all results'], 0, 'With every known case listed, the compiler can point out a missing case when another kind is added.'),
    check('capstone-test', 'refactoring-toward-patterns', 'Which test helps distinguish a refactor from an intentional policy change?', ['Update old expected outcomes to match every stage', 'Check that the final stage uses fewer lines', 'Run previous fixtures against each stage and record changed results separately'], 2, 'Keep the expected results fixed while you change the code’s structure. Record a deliberate rule change separately.'),
    check('capstone-trigger', 'selection-tradeoffs-adrs', 'When could a switch be a simpler choice than the decoder registry?', ['A new plug-in team needs to deploy independently', 'Formats become fixed and always ship with the ingestion code', 'Another explicit format version is required'], 1, 'If the same team always ships a fixed set of formats, one switch can choose the decoder without separate registration.'),
  ],
};
