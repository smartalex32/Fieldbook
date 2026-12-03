import { compound, gof, java, javaSwitch, mvvm, patterns, reducer, stateSharing, ts } from './sources.js';

export const boundaries = [
  {
    id: 'pat-functional-alternatives-adts',
    title: 'Functions, closed variants and Visitor',
    minutes: 18,
    prerequisites: ['pat-behavioral-observer-state', 'pat-creational-patterns-modern'],
    summary: 'Choose where to place variant-specific operations in Java and TypeScript.',
    outcome: 'Compare a Visitor with an exhaustive function by which extension will happen most often.',
    intuition: 'The editor has rectangle and label nodes. Exporting to a vector format and counting entities are two operations over the same node kinds. Adding every operation to each node mixes unrelated concerns.',
    concepts: [
      {
        title: 'Put operations outside the node',
        text: 'A **Visitor** represents an operation over a set of element types. Each element’s accept method calls the visitor method for its concrete type. This two-step dispatch selects the concrete element and the chosen visitor. With two node kinds, a new visitor implements two methods without editing the nodes. A new node kind adds a method to the visitor contract and affects every existing visitor. Use direct methods if there is only one cohesive operation.',
      },
      {
        title: 'Represent a closed set explicitly',
        text: `An **algebraic data type (ADT)** combines products, which hold multiple fields together, and sums, which offer one of several alternatives. A Java sealed interface restricts its direct subtypes and records can implement its alternatives. A Java 21 pattern switch can cover each known alternative, so adding another permitted variant exposes an incomplete switch at compile time when there is no catch-all.

A TypeScript **discriminated union** uses a common literal field such as kind to distinguish alternatives. In an exhaustive switch the leftover value is typed as never. Compile-time checking assumes valid typed input, so validate external data at the boundary.`,
      },
      {
        title: 'Use a small language only when expressions compose',
        text: 'An **Interpreter** represents the grammar of a small language and evaluates expressions according to that grammar. A station filter can have fresh and station leaves and a both expression with two subexpressions. Recursive evaluation follows the expression tree. Closures can compose predicates when storage and inspection of expressions are unnecessary. Two fixed filters can use ordinary parameters, and a large language calls for dedicated parsing and evaluation tools.',
      },
    ],
    examples: [{
      title: 'Replace node methods with a TypeScript operation',
      text: `Before, each node class grows a label method and an export method. After, one operation consumes a union. Java uses a sealed Node interface and Rectangle and Label records implementing it. The runnable PatternExamples.java uses an exhaustive pattern switch.

\`\`\`ts
type EditorNode = { kind: "rect"; width: number } | { kind: "label"; text: string }

function describe(node: EditorNode): string {
  switch (node.kind) {
    case "rect": return "width " + node.width
    case "label": return node.text
    default: {
      const exhaustive: never = node
      throw new Error("Unknown node: " + exhaustive)
    }
  }
}
\`\`\`

A Visitor in Java can produce the same strings. Place the following declarations alongside each other in a scratch Java file.

\`\`\`java
sealed interface Visitable permits Rectangle, Label {
    String accept(Description visitor);
}
record Rectangle(int width) implements Visitable {
    public String accept(Description visitor) { return visitor.visit(this); }
}
record Label(String text) implements Visitable {
    public String accept(Description visitor) { return visitor.visit(this); }
}
interface Description {
    String visit(Rectangle node);
    String visit(Label node);
}
class TextDescription implements Description {
    public String visit(Rectangle node) { return "width " + node.width(); }
    public String visit(Label node) { return node.text(); }
}
\`\`\`

Calling \`new Rectangle(4).accept(new TextDescription())\` produces “width 4”, as does the TypeScript switch. The Java record selects the correct overload in its own accept method. Adding another operation means implementing Description with different results or adding an operation-specific visitor contract.

A plug-in that can introduce node kinds independently calls for a different extension strategy. An exhaustive switch and a conventional Visitor both assume a known set of cases.`,
    }],
    questions: [{
      prompt: 'You add three output operations each quarter and add a node type once a year. Which changes are local with a Visitor or exhaustive functions?',
      answer: 'Both allow you to add an operation in one place. Both make the rare node change touch every operation. The exhaustive function has less dispatch machinery if the language supports a closed set and operations can read its values. Use a Visitor where the element protocol and language justify it.',
    }, {
      prompt: 'Operators need to save rules such as “fresh AND station Hill” and compose them later. How would you represent and evaluate the rule? When would a simpler design suffice?',
      answer: 'Represent fresh and station as tagged leaves and AND as a node with two children. An Interpreter recursively evaluates that tree. On a fresh Hill observation both leaves succeed and on a stale Hill observation the fresh leaf fails. For two fixed options without stored expressions, use direct predicate parameters.',
    }],
    sources: [gof('Ch. 5, Visitor and Interpreter'), java('Items 42–44'), javaSwitch, ts.narrowing],
  },
  {
    id: 'pat-enterprise-data-boundaries',
    title: 'Repository, Unit of Work and data boundaries',
    minutes: 19,
    prerequisites: ['pat-dependency-injection-ioc', 'pat-structural-adapter-facade-proxy'],
    summary: 'Separate domain operations from row mapping and define the scope of a write.',
    outcome: 'Design a data seam with explicit absence, failure and commit semantics.',
    intuition: 'OpenSky records a validated observation and updates the station’s latest pointer. If the second write fails, operators can see a new observation in history while the latest badge still reports the old one.',
    figureAfter: 'Give a use case one commit boundary',
    concepts: [
      {
        title: 'Use the vocabulary that the caller needs',
        text: `A **Domain Model** represents the data and behaviour of the problem. A domain observation enforces the station and timestamp rules. A **Data Transfer Object (DTO)** is an exchange shape, such as a versioned message with a timestamp string. A **Data Mapper** converts between persisted data and domain objects and keeps mapping details out of the domain. The same transport field can have a different name or representation in storage.

A **Repository** offers a collection-like interface to domain objects and encapsulates retrieval and queries. It can express latestFor(station) in the caller’s terms. State the ordering, tie-break and absence rules. A generic wrapper that repeats every storage call hides little. A read-only report may be clearer as a direct query returning a projection.`,
      },
      {
        title: 'Give a use case one commit boundary',
        text: 'A **Service Layer** offers operations such as acceptObservation and coordinates their collaborators. A **Unit of Work** tracks relevant changes and coordinates writing them at the end of a business operation. Use a database transaction for atomicity when the writes must succeed together. A Unit of Work tracks and coordinates changes. It cannot provide atomicity across arbitrary resources by itself.',
      },
      {
        title: 'Put the caller in control of the promise',
        text: 'A port is the application-side contract for a collaborator. A persistence adapter implements the port using a particular store. The port can expose read absence separately from errors. If the application needs one transactional write, a purpose-built operation can express it more directly than three generic repository methods and a custom change tracker. Test the real adapter as well as the in-memory substitute.',
      },
    ],
    examples: [{
      title: 'Stage two writes',
      text: 'Before, AcceptObservation calls insert and updateLatest on repositories that each commit independently. After, one transaction encloses both writes. If updateLatest fails, the transaction rolls back and the next read sees neither change. In an actual database, test the rollback and the ordering rule under concurrent inserts. A fake can demonstrate the application’s call sequence but does not establish the database’s isolation semantics.',
    }],
    questions: [{
      prompt: 'A later ingestion retry carries an older recorded timestamp than the current latest. Should the new ingest become latest simply because it committed last?',
      answer: 'Apply the contract’s recorded-time ordering and tie-break. Stage the historical observation while preserving the newer latest pointer. Check that decision atomically with the write if concurrent writers may change the pointer.',
    }],
    sources: [patterns.domain, patterns.dto, patterns.mapper, patterns.Repository, patterns.unitOfWork, patterns.service],
  },
  {
    id: 'pat-frontend-component-patterns',
    title: 'Presentation boundaries and frontend state',
    minutes: 19,
    prerequisites: ['pat-composition-over-inheritance', 'pat-behavioral-observer-state'],
    summary: 'Choose where state and actions live across views and reusable components.',
    outcome: 'Give two dependent controls one state owner and choose a composition API for them.',
    intuition: 'An OpenSky station picker and its detail panel each store a station ID. A filter hides the selected station from the picker while the detail panel still claims it is selected.',
    lab: 'station-selection',
    labPrompt: 'Select Hill and filter to fresh stations. Compare the picker and detail readouts, then clear the filter and inspect whether the old selection returns.',
    labModelNote: 'The three synthetic stations have fixed freshness. The reducer runs synchronously on user actions and clears hidden selections. It does not model asynchronous loading.',
    concepts: [
      {
        title: 'Separate interaction from domain and display',
        text: `In **Model–View–Controller (MVC)**, the model holds domain data and behaviour, the view renders, and the controller interprets input and invokes operations. Desktop MVC and request-driven web MVC differ in update flow. Identify who reads the model and who drives the render before reusing a diagram.

In **Model–View–ViewModel (MVVM)** a view model presents display-ready state and commands that a view can bind to. A badge binds to a prepared freshness label and the refresh command. Test that view state without rendering the widget. For a simple label, direct formatting in the view can avoid a redundant layer.`,
      },
      {
        title: 'Give related values one owner',
        text: 'Controlled components get the current value and an action callback from their owner. Uncontrolled components keep their own current value and may accept an initial default. Place shared state in the nearest common owner. A reducer is a pure function of previous state and an action. If a filter hides the selected station, update the filter and clear the selection in one transition. Derive visible rows from the filter when rendering instead of saving another list to synchronise.',
      },
      {
        title: 'Share behaviour or assemble cooperating parts',
        text: 'A headless component or hook supplies behaviour and state without fixing the visual markup. Compound components expose cooperating pieces, such as StationPicker.Root, StationPicker.Filter and StationPicker.List. A provider can distribute shared state and dispatch through context to nested children. Scope the provider to a picker instance. Use direct props for nearby children when the same composition is used everywhere. The eventual rendered controls are still responsible for accessible labels, focus and keyboard behaviour.',
      },
    ],
    examples: [{
      title: 'Define the transition before splitting the components',
      text: 'Before, the list owns a filter and the detail card owns selection. After, both receive values from one owner. Hill is stale, so setFreshOnly(true) removes Hill and changes selectedId to the empty string in one transition. setFreshOnly(false) restores Hill to the list and leaves selectedId empty. The list and detail have no effect that copies or repairs their peer’s state.',
    }, {
      title: 'Choose the composition surface',
      text: `A fixed picker can have one function accepting \`value\` and \`onChange\`. When teams need to put the filter and list in different layout slots, expose cooperating parts such as Picker.Root, Picker.Filter and Picker.List. Put the reducer in the root and pass its state through the root’s provider. If a team needs entirely different markup, move the same lab reducer into a headless React hook. This excerpt uses the lab’s functions and can back either a native select or a picker with an accessible table.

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

Call it once in each owning picker instance and pass the result to its parts. If each part calls the hook independently, each gets its own state and can disagree with its siblings.`,
    }],
    questions: [{
      prompt: 'Two station pickers on one screen should keep independent selections. Where should shared state live?',
      answer: 'In each picker root separately. A context provider for each root can share state with that root’s pieces. One global provider with one selected ID would share a value the two pickers need to vary independently.',
    }],
    sources: [patterns.mvc, mvvm, compound, stateSharing, reducer, ts.narrowing],
  },
];
