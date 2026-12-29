import { compound, gof, java, javaSwitch, mvvm, patterns, reducer, stateSharing, ts } from './sources.js';

export const boundaries = [
  {
    id: 'pat-functional-alternatives-adts',
    title: 'Functions, closed variants and Visitor',
    minutes: 20,
    prerequisites: ['pat-composition-over-inheritance', 'pat-behavioral-observer-state', 'pat-creational-patterns-modern'],
    summary: 'Work with a fixed list of shapes using a function or a Visitor.',
    outcome: 'Choose where to put an operation by asking whether new shapes or new operations arrive more often.',
    intuition: `A cookery book can be sorted by dish or by ingredient. One order makes it easy to add a dish. The other makes it easy to add an ingredient.

Code has the same choice. In the drawing editor, a note has text and a rectangle has a width. Both have a position. When the editor moves either shape, it must keep the other fields. Where should the move operation live?`,
    figureAfter: 'Put an operation in one place with Visitor',
    conceptFigures: {
      'Put an operation in one place with Visitor': ['row-or-column'],
      'List the kinds of shape the editor supports': ['one-of-these'],
      'Store a filter as a small expression': ['both-must-pass'],
    },
    concepts: [
      {
        title: 'Put an operation in one place with Visitor',
        text: `A **Visitor** puts an operation for several kinds of object in one place. A move visitor has a method for notes and a method for rectangles. Ask a note to \`accept\` the visitor. The note calls the visitor’s note method, which returns a new note at the new position with the same text. A rectangle calls the rectangle method, which keeps its width.

Once the nodes have \`accept\` methods, you can add another visitor that fits their shared interface without changing them. Adding a third node kind means adding a visit method for it and updating each visitor. One ordinary method may be enough when the operation naturally belongs on the node.`,
      },
      {
        title: 'List the kinds of shape the editor supports',
        text: `An **algebraic data type (ADT)** builds a type out of fields you keep together and cases you choose between. A note has a position **and** text. Those fields form a *product*. An editor node is a note **or** a rectangle. Those cases form a *sum*. A **closed** set lists all the cases the program knows about.

In TypeScript, a **discriminated union** gives each case a tag, such as \`kind: "note"\` or \`kind: "rect"\`. A function can switch on that tag. An **exhaustive** switch handles every case. A \`never\` check tells TypeScript to report an error if any case is left over.

In Java 21, a \`sealed\` interface can name its allowed implementations, and a \`switch\` can check that all of them are covered.

Validate incoming data at runtime too. A type checked during development cannot verify a packet from outside the app.`,
      },
      {
        title: 'Store a filter as a small expression',
        text: `An **Interpreter** evaluates expressions written in a small language. Its **grammar** says which expressions you can build. For a station filter, \`fresh\` and \`station Hill\` can each be a complete expression. \`AND\` can join any two expressions.

To check \`fresh AND station Hill\`, test whether the reading is fresh and whether it is from Hill. A stale Hill reading fails the first test.

Putting the rule in data lets you save it and read it back. If you have two fixed filter options, ordinary function arguments may be enough. If the language grows large, use tools designed for reading and evaluating languages.`,
      },
    ],
    examples: [{
      title: 'Move a note with a TypeScript function',
      text: `Both node kinds need an x coordinate. A note also holds text, and a rectangle holds a width. The document stores the node and replaces it with the result of a move. The move asks the same \`Snap\` function from the composition lesson to calculate the new position. The TypeScript and Java examples show two ways to move the same note. Read either one.

In TypeScript, \`|\` means either alternative is allowed. Each \`kind\` has a fixed string value that tells the switch which fields exist. The \`...node\` expression copies the node’s fields before the new \`x\` replaces its former value. The \`never\` line asks the compiler to check that nothing can reach it. If you add a third kind and miss its case, the compiler points to this line.

\`\`\`ts
type Snap = (x: number) => number;
type EditorNode =
  | { kind: "note"; x: number; text: string }
  | { kind: "rect"; x: number; width: number };

function move(node: EditorNode, proposedX: number, snap: Snap): EditorNode {
  const x = snap(proposedX);
  switch (node.kind) {
    case "note": return { ...node, x };
    case "rect": return { ...node, x };
    default: {
      const exhaustive: never = node;
      throw new Error("Unknown node: " + exhaustive);
    }
  }
}

let node: EditorNode = { kind: "note", x: 4, text: "Entrance" };
node = move(node, 13, x => Math.round(x / 10) * 10);
\`\`\`

The note is now at x = 10 with the same text. Free movement would return x = 13. Both cases copy the same way today, so one copy would work. The cases matter when the work differs. For example, a text export could write the note’s text in one case and the rectangle’s width in the other.`,
    }, {
      title: 'Move a note with a Java Visitor',
      text: `A \`sealed interface\` lists its allowed implementations after \`permits\`. A \`record Note(int x, String text)\` stores a position and text. Call \`x()\` to read the position and \`text()\` to read the text. In \`Note.accept\`, passing \`this\` means Java picks \`visit(Note)\`. In \`Rectangle.accept\`, Java picks \`visit(Rectangle)\`.

\`\`\`java
sealed interface EditorNode permits Note, Rectangle {
    EditorNode accept(NodeOperation visitor);
}
record Note(int x, String text) implements EditorNode {
    public EditorNode accept(NodeOperation visitor) { return visitor.visit(this); }
}
record Rectangle(int x, int width) implements EditorNode {
    public EditorNode accept(NodeOperation visitor) { return visitor.visit(this); }
}
interface NodeOperation {
    EditorNode visit(Note node);
    EditorNode visit(Rectangle node);
}
interface SnapRule { int snap(int x); }
record Move(int proposedX, SnapRule rule) implements NodeOperation {
    public EditorNode visit(Note node) {
        return new Note(rule.snap(proposedX), node.text());
    }
    public EditorNode visit(Rectangle node) {
        return new Rectangle(rule.snap(proposedX), node.width());
    }
}
\`\`\`

Let \`SnapRule grid = x -> (int) Math.round(x / 10.0) * 10;\`. The arrow defines a function matching the rule’s single method, and \`(int)\` converts the rounded value to an integer. When \`new Note(4, "Entrance").accept(new Move(13, grid))\` evaluates, Note calls \`visit(Note)\`, which calls the rule and returns a Note at x = 10 with text “Entrance”. The document stores that value. For an export that returns text, you could define a separate visitor interface whose methods return strings. The runnable \`PatternExamples.java\` on the Sources page shows an export using a Java switch.

Both examples depend on knowing all the node kinds. If outside teams must add new kinds without updating the editor, choose a design that lets them also supply the corresponding operations.`,
    }],
    questions: [
      {
      prompt: 'A rectangle at x = 4 has width 7. A drag proposes x = 13 and the caller selects free movement. What value does the switch or Visitor return?',
      answer: 'It returns a rectangle at x = 13 that still has width 7. The free movement rule returns the proposed position unchanged.',
    },
      {
      prompt: 'A movement switch or Visitor returns the updated rectangle value. Who commits that value?',
      answer: 'The document stores the returned rectangle in place of the old one.',
    }, {
      prompt: 'You add three output operations each quarter and add a node type once a year. Which changes are local with a Visitor or exhaustive functions?',
      answer: 'Either design groups a new operation in one place. Adding a node kind requires updating the existing operations that handle all the kinds. If your language can check a fixed set of cases, an exhaustive function can be simpler to write. A Visitor fits when nodes already support its protocol.',
    }, {
      prompt: 'Operators need to store and compose the rule “fresh AND station Hill.” What data structure represents it?',
      answer: 'Save an AND expression with two children. One is a freshness test. The other checks the station name.',
    },
      {
      prompt: 'How would an Interpreter evaluate the stored rule “fresh AND station Hill”?',
      answer: 'Check each child and require both to pass. A fresh Hill reading passes. A stale Hill reading fails the freshness test.',
    },
      {
      prompt: 'When would fixed filter options be enough?',
      answer: `Use ordinary arguments such as \`freshOnly\` and \`stationId\` when users only need those fixed filters.`,
    },
    ],
    sources: [gof('Ch. 5, Visitor and Interpreter'), java('Items 42–44'), javaSwitch, ts.narrowing],
  },
  {
    id: 'pat-enterprise-data-boundaries',
    title: 'Repository, Unit of Work and data boundaries',
    minutes: 21,
    prerequisites: ['pat-dependency-injection-ioc', 'pat-structural-adapter-facade-proxy'],
    summary: 'Follow a reading from an incoming message to storage and see how two writes can succeed together.',
    outcome: 'Say what the app should do with valid data, missing data and a failed write.',
    intuition: `When you move money between two accounts, both balances have to change. If only one does, money has vanished or appeared from nowhere.

OpenSky also makes two changes that belong together. It saves a new reading, and it updates the note that says which reading is the latest. If the second write fails, the history shows a reading that the “latest” badge does not know about. How can both writes succeed or fail together?`,
    figureAfter: 'Give a use case one commit boundary',
    conceptFigures: {
      'Follow a temperature through one accepted observation': ['from-text-to-row'],
      'Use the vocabulary that the caller needs': ['same-reading-three-forms'],
      'Put the caller in control of the promise': ['same-promise-two-stores'],
    },
    lab: 'commit-boundary',
    labPrompt: 'The second write fails, and each write is permanent at once. Compare the history with the latest reading. Then make the writes permanent together. Step through both versions. Finally, choose “120, works”, then the late reading from second 105.',
    labModelNote: 'One writer works at a time here. With two writers, the database must also protect the check for the newest reading. The lab shows results and leaves out how a database stores them.',
    concepts: [
      {
        title: 'Follow a temperature through one accepted observation',
        text: `An older feed sends a Hill reading at second 120. Its temperature field is the text \`"183"\`, in tenths of a degree Celsius. The current latest reading for Hill is from second 110.

1. **Read the message.** Turn \`"183"\` into the number 183 and divide by 10 to get 18.3 °C.
2. **Check the reading.** The temperature must be a number the app can store, excluding infinity and missing or unreadable values. The station ID (identifier) must be valid, and the time must be a whole number of seconds at or above zero.
3. **Prepare the writes.** Save 18.3 in the database’s \`temperature_c\` column. Update Hill’s latest pointer, the stored reference to its newest reading, to point to the record at second 120.
4. **Commit together.** Make both writes permanent together. If either write fails, undo both so history and the latest pointer still agree.

The app decides which reading counts as latest. The storage code turns the reading into a database row and writes it. See [Transactions and isolation anomalies](#course/database-engineering/db-acid-isolation-anomalies) for more on how the database handles the writes.`,
      },
      {
        title: 'Use the vocabulary that the caller needs',
        text: `A **Domain Model** represents the things the app works with and the rules they follow. Here the app deals with observations, and it accepts one only after checking its station, time and temperature. A **Data Transfer Object (DTO)** carries data between parts or programs. An incoming message might carry a timestamp as text.

A **Data Mapper** converts between an app object and stored data. It knows that an observation’s temperature goes in \`temperature_c\`.

A **Repository** gives the app a way to find or save those objects without working with database rows. A chart asks \`latestFor("Hill")\` and gets a reading or an empty result. State which time decides the winner and how to break ties. A report that needs just a few columns may be simpler as a direct query.`,
      },
      {
        title: 'Give a use case one commit boundary',
        text: `A **Service Layer** gives callers app-level operations such as \`acceptObservation\`. It coordinates the parts that check and save the reading. A **Unit of Work** keeps track of changes for one operation and arranges to write them at the end. For example, it can track a new observation and a change to the latest pointer.

A **database transaction** groups writes that should take effect together. That all-or-nothing promise is **atomicity**. The Unit of Work knows what to write. The transaction makes those writes succeed or fail together in one database. If you write to two independent systems, tracking both writes alone gives no such guarantee.`,
      },
      {
        title: 'Put the caller in control of the promise',
        text: `A **port** is the interface the app asks a helper to implement. A **persistence adapter** uses a particular store to implement it. For example, a chart can use the same \`latestFor\` interface with a real database or a test archive. Both should return empty for a station with no readings and report an error if the store fails.

If the app needs just one combined write, an operation called \`saveAndUpdateLatest\` can state that promise directly. Test the real database code too, including what happens when a write fails.`,
      },
    ],
    examples: [{
      title: 'Check what readers see after a failed write',
      text: `Suppose the insert succeeds and updating the latest pointer fails. With two separate commits, the new reading can remain in history. Put both writes inside one transaction. The failure rolls back the insert, so the old reading stays latest and the failed reading never appears in history.

Test this with the actual database. Also test two writes arriving at the same time and check which reading wins. An in-memory stand-in can show which calls the app makes. The database test checks what other readers can actually see.`,
    }],
    questions: [
      {
      prompt: 'An importer receives temperature “205” in tenths of a degree from Hill at second 130. The current Hill pointer refers to second 120. What temperature should it decode?',
      answer: 'Divide 205 by 10 to get 20.5 °C. Store the number 20.5 after validation.',
    },
      {
      prompt: 'An importer receives temperature “205” in tenths of a degree from Hill at second 130. The current Hill pointer refers to second 120. What should a reader see if the write of the new latest pointer fails?',
      answer: 'The failed write cancels both changes. A reader still sees the reading at second 120 as latest.',
    }, {
      prompt: 'A retry delivers an older reading after a newer one is already marked latest. Which reading should stay latest?',
      answer: 'Keep the newer reading as latest. Save the older reading in history. If two writers can update the pointer at once, check and update it within the same protected operation.',
    },
    ],
    sources: [patterns.domain, patterns.dto, patterns.mapper, patterns.Repository, patterns.unitOfWork, patterns.service],
  },
  {
    id: 'pat-frontend-component-patterns',
    title: 'Presentation boundaries and frontend state',
    minutes: 19,
    prerequisites: ['pat-composition-over-inheritance', 'pat-behavioral-observer-state'],
    summary: 'Give related controls one place to read and change shared state.',
    outcome: 'Keep a picker and detail panel in sync and choose how other screens can reuse them.',
    intuition: `Two people keep their own copy of a guest list. One of them crosses out a name. The other still sets a place at the table.

An OpenSky station picker and the panel with the details each store which station is selected. A filter hides that station from the picker, and the details still show it. Who should keep the list?`,
    figureAfter: 'Give related values one owner',
    conceptFigures: {
      'Separate interaction from domain and display': ['refresh-travels'],
      'Share behaviour or assemble cooperating parts': ['each-picker-its-own'],
    },
    lab: 'station-selection',
    labPrompt: 'Hill is selected. Show fresh stations only, and compare the picker with the details. Show all stations again. Does the old selection come back? Now choose “A copy in each” and switch the filter on again.',
    labModelNote: 'These three sample stations keep the same freshness throughout. Each action takes effect at once, and nothing is loaded from a network.',
    concepts: [
      {
        title: 'Separate interaction from domain and display',
        text: `**Model–View–Controller (MVC)** splits three jobs. The model holds the app’s data and rules. The view shows them. The controller handles input and calls the model.

For example, Refresh can tell the controller to fetch a reading, and the view shows the resulting temperature. A desktop widget and a web request can trigger those steps differently.

In **Model–View–ViewModel (MVVM)**, a view model prepares values and actions for the view to use. A freshness badge can read a ready-made label such as “Stale” and connect its button to a refresh action. You can test those values without drawing the badge. A view can format a simple label itself when a separate object adds little.`,
      },
      {
        title: 'Give related values one owner',
        text: `A **controlled component** gets its current value from a parent and tells the parent when the user asks to change it. An **uncontrolled component** stores its own value and may take a starting value. If the picker and detail panel need the same station, let their closest shared parent store it.

A **reducer** is a function that takes the old state and an action and returns the next state. It leaves the old state alone and does no outside work, such as fetching data.

For “show fresh only,” it can turn on the filter and clear a hidden selection in one step. The view can calculate which rows to show from the filter each time it draws. There is then one list of stations to keep up to date.`,
      },
      {
        title: 'Share behaviour or assemble cooperating parts',
        text: `A **headless** component or hook supplies behaviour and state and lets the screen decide how to display them. The same picker logic can drive a drop-down or a table. **Compound components** are cooperating pieces that callers can arrange, such as a picker root, filter and list.

A React **context provider** lets nested parts read shared values and send actions. Give each picker its own provider so two pickers can select different stations. For nearby children, use props, the inputs passed directly to a component. Whichever design you choose, the rendered controls still need labels, keyboard operation and a clear place for focus.`,
      },
    ],
    examples: [{
      title: 'Clear the hidden selection in one step',
      text: `Select Hill, a station whose latest reading is stale. Turn on “Fresh only.” The shared owner changes the filter and clears \`selectedId\` in one action. Hill disappears from the list, and the details show no selection. Turn the filter off and Hill returns to the list. The selection stays empty until the user chooses a station.`,
    }, {
      title: 'Reuse the picker logic in another layout',
      text: `For one layout, a picker can take \`value\` and \`onChange\`. If callers want to place the filter above the list or beside it, offer separate parts under one root. The root stores the state so all its parts see the same selection.

For a different look, reuse the behaviour through the React hook below. A hook is a function that uses React features such as state. Here \`dispatch\` sends an action to the reducer. This example uses the lab’s functions and can drive a standard drop-down or a labelled table.

\`\`\`tsx
import { useReducer } from "react";
import { emptySelection, selectStation, visibleStations } from "./selection-model.js";

function useStationPicker() {
  const [state, dispatch] = useReducer(selectStation, emptySelection);
  return {
    selectedId: state.selectedId,
    rows: visibleStations(state),
    choose: (id: string) => dispatch({ type: "select", id }),
    setFreshOnly: (freshOnly: boolean) => dispatch({ type: "filter", freshOnly }),
  };
}
\`\`\`

Call the hook once per picker, then share its result with that picker’s parts. If the list and details call the hook separately, each gets its own selection and can show a different station.`,
    }],
    questions: [{
      prompt: 'Two station pickers on one screen should keep independent selections. Where should shared state live?',
      answer: 'Let each picker root store its own selection. That root can share the value with its own filter and list. A single shared selected ID would make the two pickers select the same station.',
    }],
    sources: [patterns.mvc, mvvm, compound, stateSharing, reducer, ts.narrowing],
  },
];
