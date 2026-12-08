import { gof, java, uml } from './sources.js';

export const patternFamilies = [
  {
    id: 'pat-structural-adapter-facade-proxy',
    title: 'Adapter, Facade and Proxy',
    minutes: 18,
    prerequisites: ['pat-composition-over-inheritance'],
    summary: 'Distinguish interface translation, simplified entry and controlled access.',
    outcome: 'Trace a wrapper call and select a pattern by its intention and promises.',
    intuition: 'An old sensor returns a temperature in tenths of a degree Celsius. The ingestion policy expects degrees Celsius. A storage client also needs a convenient import operation, while another client needs lazy connection opening. All three fixes might look like one object wrapping another.',
    lab: 'lab-pat-01',
    labPrompt: 'Start with the legacy feed and predict the appropriate wrapper. Try Lazy connection and Timing layer. Compare the interface and the call flow after checking each choice.',
    labModelNote: 'Each scenario has one dominant requirement. Real wrappers may perform several roles. The connection path shows the first call only.',
    concepts: [
      {
        title: 'Translate an existing contract',
        text: `An **Adapter** converts between an existing supplier interface and the interface callers need. It can translate method names, units, data representation and errors. The OpenSky adapter converts 183 tenths of a degree to 18.3 °C and preserves the station identifier and recorded time. Specify the handling of missing data. Use a direct mapping function if an object with a retained collaborator buys nothing.`,
      },
      {
        title: 'Offer a simpler front door',
        text: 'A **Facade** gives callers a simpler entry point to a group of operations. An import facade can decode, validate and submit a reading through one method. It simplifies sequencing. It need not prevent specialist callers from using the subsystem directly. A new wrapper over one already-simple call can add a second API to maintain for little benefit.',
      },
      {
        title: 'Control the use of a subject',
        text: `A **Proxy** stands in for a subject and controls access, such as creating an expensive resource only when needed. The caller sees the subject contract. A proxy can still change costs and failure timing, so document whether the first lookup can fail opening a connection. Use direct access if callers can afford eager creation and the extra lifecycle has no payoff.

A timing layer also forwards a call, but its purpose is to compose an optional responsibility. That is a **Decorator**, covered next. Read the caller-visible promise and the reason the wrapper exists before classifying it.`,
      },
    ],
    examples: [{
      title: 'Keep wire units at the adapter',
      text: `Before, both the chart and alarm code use \`sdk.readDeciC(id) / 10\`. After, the adapter implements \`readC(id)\` and does the conversion once. Convert only numeric results and map the SDK’s documented missing response separately. If a second feed already supplies the required interface and units, use it directly.`,
    }],
    questions: [
      {
      prompt: 'A wrapper still exposes readC(id), but opens its connection on the first request and reuses it. What design intent dominates?',
      answer: 'Proxy fits the lazy access behavior behind the original interface.',
    },
      {
      prompt: 'What sequential test verifies that a connection proxy both opens lazily and reuses its connection?',
      answer: 'Assert there is no open connection before the first request and exactly one after two successful sequential requests. Document failure behavior and define a separate concurrency contract if needed.',
    }, {
      prompt: 'Three hosts can already translate sensor units, but each must call decode, validate and save in the same order. Where can the workflow live?',
      answer: 'A Facade can expose importPacket and sequence all three calls. An Adapter can still translate the supplier contract inside decode. If the subsystem already exposes the same useful operation, call it directly.',
    },
    ],
    sources: [gof('Ch. 4, Adapter, Facade and Proxy')],
  },
  {
    id: 'pat-structural-decorator-composite',
    title: 'Decorator, Composite, Bridge and Flyweight',
    minutes: 22,
    prerequisites: ['pat-structural-adapter-facade-proxy'],
    summary: 'Choose between layering, recursive structure, independent variation and shared state.',
    outcome: 'Predict the effect of wrapper order and place shared versus per-instance state.',
    intuition: 'An editor needs optional drawing diagnostics, nested groups, two drawing backends and many symbols that share a glyph. Each pressure involves composition with a different ownership rule.',
    figureAfter: 'Split two dimensions or share one stable part',
    concepts: [
      {
        title: 'Ordering changes what a wrapper measures',
        text: 'A **Decorator** adds a responsibility while implementing the wrapped contract, so layers can be composed. Timing outside retry logs one duration including all attempts. Timing inside retry logs each attempt. Preserve exceptions or explicitly map them per contract. Retrying mutations needs a guarantee such as an idempotency key whose repeats create no extra effect. An inline timing statement can suffice for one fixed operation.',
      },
      {
        title: 'Treat leaves and groups uniformly where it helps',
        text: 'A **Composite** represents a whole–part tree with a common contract for leaf and group operations. A group draws by asking each child to draw. Decide whether transformations and order propagate. Reject cycles or define traversal for a graph. Keep addChild on groups so leaves need no meaningless implementation. A flat array is enough if nesting has no domain meaning.',
      },
      {
        title: 'Split two dimensions or share one stable part',
        text: `A **Bridge** separates an abstraction from a delegated implementation so both can vary. Rectangles and labels can each target canvas or vector export through a renderer contract. Draw the cross-product and check that each shape can express its operations with the same backend contract. A renderer switch may suffice with one fixed backend.

A **Flyweight** shares common intrinsic state, such as immutable glyph geometry. Each placement supplies extrinsic state such as position, rotation and selection separately. Sharing a selected flag across placements makes unrelated edits interfere. Measure memory and lookup cost before adding an intern pool. A small document may need neither pooling nor eviction policy.`,
      },
    ],
    examples: [{
      title: 'Trace timing and retry',
      text: 'Before, both retry and elapsed-time logging are copied into each reader. After, assemble Timed(Retry(reader)) for a user-visible latency metric. For an attempt taking 5 ms followed by a successful 8 ms attempt with no delay and negligible wrapper overhead, the outer timer logs about 13 ms. Retry(Timed(reader)) records two samples instead. Both assume timing is recorded in a finally block.',
    }, {
      title: 'Select one of two placements of a shared shape',
      text: 'Placements A and B refer to the same immutable triangle path. A starts at x = 10 and B at x = 50 editor units. Both have selected = false. Selecting A sets only A’s flag to true and draws a selection outline for A. Moving A to x = 20 changes only A’s position. B keeps x = 50 and selected = false, and both placements still draw from the same path.',
    }],
    questions: [
      {
      prompt: 'Two editor symbols share one immutable path. Selecting the first selects both after a refactor. What belongs in each placement?',
      answer: 'Selection and position belong to each placement. Keep only the common immutable path in the shared flyweight. Verify separate selection state while both placements continue to use the same geometry.',
    }, {
      prompt: 'An editor adds nested shape groups. What structure lets a group draw nested and leaf shapes with the same operation?',
      answer: 'Use Composite. Every element supports draw, so a group invokes it on immediate children and nested groups recurse.',
    },
      {
      prompt: 'Shapes call a specific canvas API, but the editor needs a second rendering backend. What seam could decouple them?',
      answer: 'Use a shared renderer contract if shape types and backends need to vary independently. Exercise drawing a nested group on both implementations.',
    },
    ],
    sources: [gof('Ch. 4, Decorator, Composite, Bridge and Flyweight'), uml],
  },
  {
    id: 'pat-behavioral-strategy-command',
    title: 'Strategy, Command, Memento and handler chains',
    minutes: 20,
    prerequisites: ['pat-composition-over-inheritance'],
    summary: 'Separate policy selection, recorded requests, snapshot restoration and request routing.',
    outcome: 'Choose a representation for a change and trace the resulting history.',
    intuition: 'The editor can snap to a grid, a guide or neither. It must also undo an edit after the requested position has been transformed. Reapplying an arbitrary update does not recover the original position.',
    lab: 'lab-pat-02',
    labPrompt: 'Undo twice, redo once, then move the selected shape. Compare both stacks and check which future the new edit discarded.',
    labModelNote: 'The rectangle is the complete document state in this single-user model. History holds up to 20 successful edits, and an edit with no state change leaves history intact.',
    concepts: [
      {
        title: 'Choose an algorithm',
        text: 'A **Strategy** packages an interchangeable algorithm under one contract. Place a grid function or guide function behind Snap. In Java, a functional interface with one abstract method can accept a lambda. TypeScript can pass a function directly. A small branch that never changes and appears in one place may be easier to read.',
      },
      {
        title: 'Record a request and restore the right data',
        text: `A **Command** represents a request so it can be queued, logged or reversed. It can be an object or a tagged record with a handler. To undo a snapped move, record the previous position or an inverse that is valid for the state being undone.

A **Memento** captures restorable state while hiding its representation from the history keeper. A snapshot works when an inverse is hard to reconstruct, such as after deleting a group and its children. Account for memory and exclude transient selection or external effects according to the undo contract. Use direct calls when requests run immediately and there is no queue or history. Where stable inverses are cheap, omit full snapshots.`,
      },
      {
        title: 'Route a request to a handler',
        text: 'A **Chain of Responsibility** passes a request through ordered handlers until one handles it or the chain ends. Offer a drag to a resize handle, then the shape, then the canvas. A function list with an explicit handled result can encode the same flow. Decide ordering and the unhandled case. Prefer a direct lookup if one key already identifies the target and there is no fallback.',
      },
    ],
    examples: [{
      title: 'Undo the value rather than recomputing the move',
      text: 'Before, undo subtracts the requested displacement. Starting at x=4 editor units, a +9 request targets 13. Snapping rounds to the nearest multiple of the grid spacing from zero, so a 10-unit grid stores 10. Subtracting 9 gives 1. After, history captures x=4 before the edit and x=10 after it. Undo restores 4, redo restores 10, and a successful new edit from 4 discards that redo branch.',
    }],
    questions: [
      {
      prompt: 'The grid spacing changes from 10 to 5 after undo. What should redo do under an exact restoration contract?',
      answer: 'Restore the recorded after-state, x=10 in the worked example. Replaying the request against the new grid would produce x=15 and violate exact restoration. If replay is the intended contract, specify which policy version runs.',
    }, {
      prompt: 'An editor adds guide snapping to every movable object. Where can the snapping choice live?',
      answer: 'A snap Strategy can be a function supplied to all movable objects.',
    },
      {
      prompt: 'An editor drag on a resize handle must bypass the selected shape and canvas. How can event routing enforce that order?',
      answer: 'A Chain of Responsibility gives the handle first refusal, followed by the shape and canvas. A sole recipient from one hit test can use direct dispatch instead.',
    },
    ],
    sources: [gof('Ch. 5, Strategy, Command, Memento and Chain of Responsibility'), java('Items 42–44')],
  },
  {
    id: 'pat-behavioral-observer-state',
    title: 'Observer, State and collaboration flows',
    minutes: 21,
    prerequisites: ['pat-behavioral-strategy-command'],
    summary: 'Allocate event delivery, lifecycle behaviour and shared algorithm structure.',
    outcome: 'Make a transition and notification policy explicit before choosing a collaboration pattern.',
    intuition: 'A station viewer polls the same connection from three panels. When reconnect begins, one panel reports online while another still shows disconnected. Adding callback links directly between panels creates another route to inconsistent state.',
    figureAfter: 'Publish after the transition',
    concepts: [
      {
        title: 'Publish after the transition',
        text: `An **Observer** subscribes to changes from a subject. After committing a transition, the connection can notify the status badge and chart with the same new state. Specify subscription cleanup, order, errors and whether calls are synchronous. A slow synchronous listener can delay the producer. Decide whether changes raised by a listener can re-enter the transition. One known recipient can use an explicit callback.

The interaction figure shows **lifelines**, the participating instances. Horizontal arrows are calls and time advances down the figure. The state update happens before either notification.`,
      },
      {
        title: 'Put lifecycle rules in one place',
        text: 'The **State** pattern lets an object delegate behaviour to a current state object. While connecting, cancel returns to idle. While ready, cancel closes the connection and returns to idle. For a closed set of modes, a transition table or reducer can express permitted (mode, event) pairs with less dispatch code. Keep a simple conditional if there are two modes and one call site.',
      },
      {
        title: 'Use a coordinator or a fixed sequence for the right job',
        text: `A **Mediator** centralises how peer objects collaborate. The editor selection controller coordinates toolbar and inspector updates so the widgets do not call each other. Keep domain rules with their state owner, or the mediator can become a general-purpose coordinator with unrelated responsibilities. Two stable peers can communicate directly.

**Template Method** fixes an algorithm’s skeleton in a base method and allows subclasses to supply selected steps. Read, validate, and publish may be fixed while read implementation varies. Document hook order and which invariants hooks must preserve. If variation is open to callers at runtime or only one step varies, pass callbacks for the steps instead.`,
      },
      {
        title: 'Expose traversal without exposing storage',
        text: 'An **Iterator** visits elements through a traversal contract while hiding the collection representation. An editor can expose depth-first traversal through the language’s iterable interface with a generator in TypeScript. Specify iteration order and mutation behaviour. An array suffices for a small immutable list whose order is already part of its contract.',
      },
    ],
    examples: [{
      title: 'Audit a cancelled connection',
      text: 'Before, the badge and chart each interpret connected and reconnecting flags. After, one owner transitions idle → connecting on open, then connecting → idle on cancel. Both panels get the idle event after the owner updates. A late completion from the cancelled attempt is ignored by matching an attempt ID. Test the cancel and late completion in that order.',
    }],
    questions: [
      {
      prompt: 'A synchronous listener queries its subject while processing the notification and sees the previous mode. Which sequence should change?',
      answer: 'Commit the transition before dispatching the event so repeated reads agree with the event. Keep the notification outside any internal lock if callbacks may call back into the subject, and define a policy for such re-entry.',
    }, {
      prompt: 'An importer needs depth-first traversal without exposing the tree representation. Which interface can give it that sequence?',
      answer: 'An Iterator can yield nodes in documented depth-first order and keep the tree structure private.',
    },
      {
      prompt: 'An importer always runs read, validate and publish in that order, but the read step varies with input. How can it express that invariant order?',
      answer: 'A Template Method fixes the sequence while calling a read hook. Injecting one read function also preserves the sequence without subclass dependencies.',
    }, {
      prompt: 'Reconnect and send both switch among five connection modes. Where should that repeated mode behavior live?',
      answer: 'State objects can own mode-dependent operations. For a closed state model, one reducer can own the complete transition table.',
    },
      {
      prompt: 'A toolbar sends editor selection changes directly to the canvas and inspector. What seam can decouple those widgets?',
      answer: 'A Mediator can coordinate them through a shared selection contract. Keep presentation coordination with the widgets\' owner.',
    },
    ],
    sources: [gof('Ch. 5, Observer, State, Mediator, Template Method and Iterator'), uml],
  },
];
