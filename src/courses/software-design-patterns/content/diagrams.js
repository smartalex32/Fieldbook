/* Title and caption of every drawing, by figure ID. The main drawing of a lesson has the lesson's ID. */
export const diagrams = {
  'pat-coupling-cohesion-deep-modules': ['One question, asked three times or once', 'When each screen sorts for itself, the table forgets the rule for ties and shows 17. When the archive answers, one rule gives 18 everywhere.'],
  'return-a-copy': ['Who can delete reading 17?', 'A caller that holds the archive’s own list can change it. A read-only copy, shown with a lock, gives the same numbers without that power.'],
  'behind-the-seam': ['The search changes and the badge does not', 'The badge makes the same call in both weeks. Behind the seam, the archive stops reading all eight records and keeps the latest one at hand.'],

  'pat-solid-principles-tradeoffs': ['The same three steps against two archives', 'Only the first step tells them apart. A new station has no readings, so the contract promises an empty result, and the replacement reports an error.'],
  'a-new-reader-joins': ['A new file type without a change to the importer', 'The importer checks every reading in the same way, whichever reader it came from. The new reader for XML files only has to deliver readings.'],
  'who-names-whom': ['Which code has to know the vendor’s type?', 'A dashed arrow points to the type that the code names. In the second design, the exporter and the adapter both name Archive, and only the adapter knows the vendor.'],

  'pat-composition-over-inheritance': ['Six combined classes or five parts', 'Every box on the grid side is a class that somebody has to write. With separate rules, any shape can be connected to any rule.'],
  'ask-then-store': ['The rule answers and the note moves', 'The note asks where 13 should land. The rule answers 10 and forgets the question. Only the note keeps a position.'],
  'the-base-changes': ['A change in the base reaches the subclass', 'The subclass writes a log entry each time move is called. When the base starts to call it twice per drag, the log fills up twice as fast.'],
  'same-type-other-meaning': ['The type fits, the answer does not', 'Both functions take a number and return a number. The second one forgets to divide first, so 13 lands on 130 instead of 10.'],

  'pat-dependency-injection-ioc': ['First connect the parts, then use them', 'Dashed arrows happen once, when the program starts. Solid arrows happen again for each reading. The check never looks for a clock.'],
  'choose-the-time': ['A test that sets its own time', 'With the real clock, the same test can give two answers. With a fixed clock, a test can stand exactly on the limit or one second past it.'],
  'fail-early-or-late': ['When does the missing clock show up?', 'The program that looks up its clock runs until the first check needs one. The program that must be given a clock cannot even be built without it.'],

  'pat-creational-patterns-modern': ['One open step, or one choice for a pair', 'The base importer always runs the same steps. Each subclass only decides which reader the dashed step makes. An abstract factory is chosen once and hands out several parts that fit together.'],
  'matching-pair': ['A reader and a writer that belong together', 'Two separate choices can contradict each other. One factory hands out both parts, so the file keeps its format.'],
  'collect-then-build': ['Collect first, check once, then hand over', 'The settings arrive over three screens. build() looks at all of them together, and an unusable combination never gets out.'],
  'copy-the-style-too': ['A copy that still shares something', 'Somebody colours the copy gold. If both notes point to one style, the original changes too.'],
  'tests-that-share': ['The first test changes the world of the second', 'With one shared object, test 1 switches the unit to °F and test 2 finds it that way. With separate objects, the order of the tests does not matter.'],

  'pat-structural-adapter-facade-proxy': ['One call in two languages', 'The app asks in its own words and gets degrees. The adapter uses the sensor’s words and turns 183 tenths into 18.3 °C.'],
  'one-call-three-steps': ['Three callers, one order of steps', 'Each caller makes one call. The facade runs the three steps in the right order, so no caller can forget to check.'],
  'open-on-first-call': ['The connection opens when somebody needs it', 'The first call has to wait until the proxy has opened the archive. The second call finds it open. Both calls look the same to the app.'],

  'what-the-timer-sees': ['The same two attempts, two different logs', 'One attempt fails after 5 ms and the next works after 8 ms. An outer timer sees 13 ms. An inner timer sees each attempt.'],
  'draw-the-group': ['One call walks through the whole group', 'The numbers show the order in which draw is called. A group draws nothing itself and passes the call on. Dashed frames mark the two groups.'],
  'pat-structural-decorator-composite': ['Two triangles, one stored outline', 'A moves from 10 to 20 and is selected. B stays at 50. The outline is stored once, and each placement keeps its own position.'],
  'two-sides-one-bridge': ['Any shape on any output', 'A shape only knows how to ask for a box or a text. A renderer only knows how to produce them. Neither has to know who is on the other side.'],

  'pat-behavioral-strategy-command': ['Why undo needs a record', 'The shape was asked to go to 13 and landed on 10. Taking 9 off again leads to 1. The record leads back to 4.'],
  'same-drag-three-rules': ['One drag, three places to land', 'The shape is dragged to 13 each time. The grid has a line every 10, and the guide is a line at 12. The rule alone decides where the shape lands.'],
  'first-who-can-help': ['Pass it on until somebody takes it', 'The three handlers are asked from left to right. As soon as one takes the drag, nobody after it is asked.'],

  'pat-behavioral-observer-state': ['The news and the truth should agree', 'Each horizontal line is one part of the program, and time runs to the right. The badge and the chart each hear “changed!” and ask back at once. They get the right answer only if the mode was saved first.'],
  'the-mode-decides': ['Each mode has its own Cancel', 'The connection passes Cancel to its current mode, here connecting. Each mode is an object with its own answer. When the mode changes, the pointer moves to another object.'],
  'hub-not-web': ['Six connections or four', 'With four parts that all call one another, there are six connections to keep working. With a controller in the middle, each part has one.'],
  'one-step-is-open': ['A fixed order with one open step', 'The dashed step is left open by the parent. Each subclass supplies its own way to read, and nobody can change the order.'],
  'one-at-a-time': ['The tree inside, the sequence outside', 'The caller asks for the next element again and again. It gets A, B, C, D, E and never learns that they are stored as a tree.'],

  'pat-functional-alternatives-adts': ['Two calls find the right method', 'The document asks each shape to accept the same visitor. The shape then calls the method for its own kind. It returns a new shape on the grid line at 10 with the other field kept.'],
  'row-or-column': ['Which side of the table grows?', 'Each row is an operation and each column is a kind of shape. A new operation fills one row in one place. A new kind adds a cell to every operation.'],
  'one-of-these': ['A tag says which fields to expect', 'A node is a note or a rectangle, and each has its own fields. If a line is added, the compiler can point to the case that move does not handle yet.'],
  'both-must-pass': ['A stored rule, tested on two readings', 'The rule “fresh AND from Hill” is a small tree. Each lower box answers yes or no, and AND needs two times yes.'],

  'from-text-to-row': ['The same temperature in four places', 'A text in tenths of a degree arrives. The app turns it into a number and then into degrees, checks it, and stores it. The latest pointer moves from second 110 to second 120.'],
  'same-reading-three-forms': ['One reading, three shapes of data', 'Outside the app everything is text. Inside there is an observation with real values. In the database it is a row. A mapper translates between the last two.'],
  'pat-enterprise-data-boundaries': ['The second write fails', 'With two commits, the new reading stays in history while “latest” still points to the old one. Inside one transaction, the first write is undone as well.'],
  'same-promise-two-stores': ['One interface, two stores behind it', 'The chart calls latestFor and cannot tell which store answers. Both have to keep the same two promises, and the test archive makes them easy to check.'],

  'refresh-travels': ['What happens after a click on Refresh', 'The view reports the click, the controller decides what it means, and the model fetches and checks the value. Until then, the view keeps the old one.'],
  'pat-frontend-component-patterns': ['One filter, two answers', 'With two copies, the picker hides Hill while the details still show it. With one owner, the filter and the selection change in the same step.'],
  'each-picker-its-own': ['Two pickers that do not disturb each other', 'Each frame has its own stored selection. The list and the details inside one frame read the same value.'],

  'pat-code-smells-antipatterns': ['Three copies of a rule, two edits', 'A reading that is 61 seconds old is stale by the new rule. The table still uses the old limit, so it disagrees with the other two.'],
  'one-part-knows-all': ['A small wish, a large part', 'New chart colours only touch the last job. But it lives in the same part as the other three, so they have to be tested again.'],
  'seven-doors-one-used': ['Room for changes that nobody makes', 'Seven places can be customised and the only subclass uses one. Every reader still has to understand all seven.'],

  'pat-refactoring-toward-patterns': ['Three jobs move apart, one step at a time', 'Stage 0 reads the clock, picks the limit and compares in three branches. Stage 1 compares in one place, stage 2 keeps the limits in a table, and stage 3 is given the clock.'],
  'cases-at-the-edge': ['Test on both sides of each limit', 'Each channel has its own limit. A pair of test cases, one on the limit and one a second past it, catches a rule that has moved by a single second.'],
  'which-check-comes-first': ['The order of two checks is visible outside', 'One reading comes from an unknown channel and is dated in the future. Whoever checks first decides the answer, so swapping the checks changes the behaviour.'],

  'pat-extensible-plugin-architectures': ['The label finds the decoder', 'The packet says binary/v1. The registry finds the matching decoder, which turns two bytes into 18.3. Then the whole reading is checked before it is accepted.'],
  'two-ways-to-refuse': ['“I do not know this” and “this is broken”', 'The first packet has a version that nobody registered. The second has a known version but only one of two bytes. The answers differ, because the repairs do.'],
  'who-has-to-edit': ['Whose code changes for XML?', 'With one team, a new branch in a switch is enough. If another team supplies the format, a registry lets it stay outside our code.'],

  'pat-selection-tradeoffs-adrs': ['Count the edits for the job you have', 'All three designs can export both shapes. For a single export, the function needs one new place and the registry four.'],
  'short-decision': ['A decision that others can check later', 'The note names the situation, the choice, the alternative with its cost, the evidence, and the event that would reopen the question.'],
  'keep-only-what-you-use': ['Two wishes, two different records', 'To go back, saved drawings are enough. To say who changed what and undo it exactly, each edit needs a name, a value before and a value after.'],
};
