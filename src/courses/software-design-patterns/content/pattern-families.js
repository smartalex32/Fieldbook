import { gof, java, uml } from './sources.js';

export const patternFamilies = [
  {
    id: 'pat-structural-adapter-facade-proxy',
    title: 'Adapter, Facade and Proxy',
    minutes: 18,
    prerequisites: ['pat-composition-over-inheritance'],
    summary: 'Tell three kinds of wrapper apart by the job each one does.',
    outcome: 'Follow a call through a wrapper and choose the pattern that fits.',
    intuition: `A travel plug lets your charger use a foreign socket. A receptionist books the room, the projector and the coffee after one request. A key safe hands out the key only when someone needs it. All three stand between you and the thing you want, and each does a different job.

Code has such go-betweens too, called wrappers. An old sensor returns 183 for a temperature of 18.3 °C, and a new app expects degrees Celsius. What can a wrapper between them do?`,
    figureAfter: 'Translate an existing contract',
    conceptFigures: {
      'Offer a simpler front door': ['one-call-three-steps'],
      'Control the use of a subject': ['open-on-first-call'],
    },
    lab: 'lab-pat-01',
    labPrompt: 'The old sensor starts with a Proxy, and the app gets an error. Find the wrapper that gives the app degrees Celsius. Then choose each of the other three needs and find the wrapper that does that job. Use Next step to follow the calls one by one.',
    labModelNote: 'Each case highlights one job. A real wrapper can do more than one. The lazy connection case shows only the first call.',
    concepts: [
      {
        title: 'Translate an existing contract',
        text: `An **Adapter** makes an existing tool fit the interface a caller needs. The app calls \`readC("Hill")\`. The adapter calls the old sensor’s \`readDeciC("Hill")\`, divides 183 by 10 and returns 18.3 °C. It keeps the station and time associated with the reading and follows a clear rule for missing data. If the only job is to convert a number, a function may be enough.`,
      },
      {
        title: 'Offer a simpler front door',
        text: `A **Facade** offers one simple way to use several operations together. For example, \`importPacket(packet)\` can read a message, check the reading and save it in the right order. Each caller then makes one call. Specialist callers can still use the individual steps if the app exposes them.`,
      },
      {
        title: 'Control the use of a subject',
        text: `A **Proxy** stands in for another object and controls when or how you reach it. An archive proxy accepts the same \`latestFor\` call as the archive. On the first call it opens a connection, then it reuses that connection on later calls. The first call can fail while opening it, so document that behaviour.

A wrapper that adds timing has a different purpose. It adds a feature around the same call. The next lesson calls that a **Decorator**.`,
      },
    ],
    examples: [{
      title: 'Keep wire units at the adapter',
      text: `The chart and alarm both used to call \`readDeciC(id)\` and divide by 10. Now they both call \`readC(id)\` and the adapter converts once. If the sensor reports a missing reading, return the agreed empty result. A newer sensor that already provides \`readC\` can serve callers directly.`,
    }],
    questions: [
      {
      prompt: `A wrapper still offers \`readC(id)\`. It opens a connection on the first call and reuses it. Which pattern fits?`,
      answer: `Use a Proxy. It keeps \`readC(id)\` and controls when the connection opens.`,
    },
      {
      prompt: 'How can you test that the connection opens on the first call and stays open for the next one?',
      answer: 'Check that zero connections are open before the first call. Make two successful calls in a row and check that only one connection was opened. Decide separately how simultaneous first calls or a failed connection should work.',
    }, {
      prompt: 'Three hosts can already translate sensor units, but each must call decode, validate and save in the same order. Where can the workflow live?',
      answer: `Expose \`importPacket\` as a Facade that runs those steps in order. An Adapter can still translate the old sensor’s units during decoding. If an existing operation already does the whole job, use it.`,
    },
    ],
    sources: [gof('Ch. 4, Adapter, Facade and Proxy')],
  },
  {
    id: 'pat-structural-decorator-composite',
    title: 'Decorator, Composite, Bridge and Flyweight',
    minutes: 22,
    prerequisites: ['pat-structural-adapter-facade-proxy'],
    summary: 'Add features around a call, draw nested groups, mix shapes with renderers, or share repeated data.',
    outcome: 'Follow the order of wrapped calls and decide which data each object needs to own.',
    intuition: `You can wrap a present twice. If you weigh it after the first layer, you miss the second. The order of the layers decides what each step sees.

A drawing editor wraps calls to time them or to try them again. It also puts groups inside groups, draws the same shapes in two ways, and shows hundreds of copies of one symbol. Which parts can it wrap, combine or share?`,
    figureAfter: 'Split two dimensions or share one stable part',
    conceptFigures: {
      'Ordering changes what a wrapper measures': ['what-the-timer-sees'],
      'Treat leaves and groups uniformly where it helps': ['draw-the-group'],
      'Split two dimensions or share one stable part': ['two-sides-one-bridge'],
    },
    lab: 'wrapper-order',
    labPrompt: 'One attempt fails and the next one works. Compare the log with the timer outside and inside the retry. Then set a pause of 20 ms before the retry. Which log includes the pause, and which one tells you how many attempts there were?',
    labModelNote: 'The times are invented and always the same. In a real program, each attempt takes a different time and the wrappers add a little of their own.',
    concepts: [
      {
        title: 'Ordering changes what a wrapper measures',
        text: `A **Decorator** wraps an object, keeps the same interface and adds a job around the call. A timing wrapper can start a timer, call \`draw()\`, then record the duration.

Wrappers can be stacked, like the layers around a present. Take a read that is tried again when it fails. A timer around a retry measures the whole wait. A timer inside a retry measures each attempt.

Decide what happens when a call fails. Retrying a write is safe only if a repeat cannot create an extra effect. For example, a server can use the same request key to avoid saving the same payment twice. For one fixed call, two timing statements may be enough.`,
      },
      {
        title: 'Treat leaves and groups uniformly where it helps',
        text: `A **Composite** lets one object and a group of objects answer the same call. A rectangle draws itself. A group draws by asking each child to draw. If a child is another group, it does the same for its children.

Decide the drawing order and whether moving a group also moves its children. Keep jobs such as \`addChild\` on groups. For a tree, prevent a group from becoming its own descendant. A flat list works when there is no need for nested groups.`,
      },
      {
        title: 'Split two dimensions or share one stable part',
        text: `A **Bridge** lets two sides vary independently by having one side call the other through a shared interface. Rectangles and labels can each ask a renderer to draw. Choose a canvas renderer or a vector-file renderer without making a new shape class for every pair. Check that the shared renderer can do what each shape needs.

A **Flyweight** saves space by sharing the part that stays the same. A hundred triangles can share one read-only outline.

That outline is **intrinsic state**, the data held in common. Each placement keeps its own position and selected flag. Those values are **extrinsic state**, the data supplied for one use. Check whether the memory savings justify keeping a lookup for shared outlines.`,
      },
    ],
    examples: [{
      title: 'Time the whole retry or each attempt',
      text: `The first read fails after 5 ms and its retry succeeds in 8 ms. Assume no wait between attempts and negligible wrapper overhead. \`Timed(Retry(reader))\` logs one duration of about 13 ms. \`Retry(Timed(reader))\` logs 5 ms and 8 ms separately. To capture failed attempts, the timer records the duration in a \`finally\` block, which runs whether the call succeeds or throws.`,
    }, {
      title: 'Select one of two placements of a shared shape',
      text: 'A and B share one read-only triangle outline. A starts at x = 10 and B at x = 50 editor units. Select A and move it to x = 20. Only A gets a selection outline. B stays at x = 50 and unselected. Both still draw from the same triangle path.',
    }],
    questions: [
      {
      prompt: 'Two editor symbols share one immutable path. Selecting the first selects both after a refactor. What belongs in each placement?',
      answer: 'Keep selection and position on each placement. Share only the read-only outline. Check that selecting one placement leaves the other unselected.',
    }, {
      prompt: 'An editor adds nested shape groups. What structure lets a group draw nested and leaf shapes with the same operation?',
      answer: `Use Composite. A group calls \`draw\` on each child. A child that is itself a group repeats the same steps.`,
    },
      {
      prompt: 'Shapes call a specific canvas API, but the editor needs a second rendering backend. What seam could decouple them?',
      answer: 'Give each shape the same renderer interface. If shapes and renderers change independently, that is a Bridge. Draw the same nested group with both renderers to check that the interface covers the job.',
    },
    ],
    sources: [gof('Ch. 4, Decorator, Composite, Bridge and Flyweight'), uml],
  },
  {
    id: 'pat-behavioral-strategy-command',
    title: 'Strategy, Command, Memento and handler chains',
    minutes: 20,
    prerequisites: ['pat-composition-over-inheritance'],
    summary: 'Swap a rule, save an edit for undo, or pass a request through a list of handlers.',
    outcome: 'Choose how to run an edit and work out what undo and redo should restore.',
    intuition: `You push a chair 9 steps across the room, and it stops at a rug after 6. To put it back, you need to know where it stood. Going back 9 steps would take it too far.

The drawing editor has the same problem. You ask to move a shape by 9 units, but the grid lets it move only 6. How can Undo put it back in the right place?`,
    figureAfter: 'Record a request and restore the right data',
    conceptFigures: {
      'Choose an algorithm': ['same-drag-three-rules'],
      'Route a request to a handler': ['first-who-can-help'],
    },
    lab: 'lab-pat-02',
    labPrompt: 'Three edits are already in the history. Undo twice, then redo once. Now move the shape. Can you still redo the edit that you left undone?',
    labModelNote: 'This lab has a single user and treats the rectangle as the whole document. It remembers up to 20 edits. An action that changes nothing leaves the history as it was.',
    concepts: [
      {
        title: 'Choose an algorithm',
        text: `A **Strategy** is a rule you can swap for another rule with the same interface. The editor can pass a proposed x position to a grid rule, a guide rule or a rule that returns it unchanged. Each rule accepts a position and returns a position.

TypeScript can pass a function directly. In Java, a functional interface with one abstract method can accept a lambda, a short function expression. A simple \`if\` can serve when the choice is small and stays in one place.`,
      },
      {
        title: 'Record a request and restore the right data',
        text: `A **Command** stores a request as a value so you can run it later, log it or support undo. A move command can say “move shape A to x = 13.” It can keep the old position when it runs so Undo knows where to put the shape back.

A **Memento** saves enough state to restore an object later. The object can hand history a snapshot, a saved copy. History stores it and hands it back when needed. The object knows how to read and restore it.

For example, a deleted group’s snapshot could keep its shapes and their order. Save only what the undo promise requires. A move may need just two positions, while a whole snapshot can use more memory.`,
      },
      {
        title: 'Route a request to a handler',
        text: `A **Chain of Responsibility** gives handlers a chance to deal with a request in order. First offer a drag to the resize handle. If it passes, offer it to the shape, then to the canvas. Stop when one handles it, or report that nobody did.

A list of functions returning \`handled\` or \`pass\` can do this. If one lookup already identifies the only handler, call it directly.`,
      },
    ],
    examples: [{
      title: 'Restore the recorded position',
      text: `Start at x = 4 editor units. A move of +9 proposes x = 13. A grid with lines every 10 units places the shape at x = 10, the nearest line. Subtracting 9 would give 1, so it would miss the original position.

Save 4 before the move and 10 after it. Undo restores 4 and Redo restores 10. If you undo and make a new edit, the old move is no longer available to redo in this linear history.`,
    }],
    questions: [
      {
      prompt: 'The grid spacing changes from 10 to 5 after undo. What should redo do under an exact restoration contract?',
      answer: 'Restore the saved x = 10. Running the original request on a 5-unit grid would round 13 to 15. If your editor promises to replay requests, state which version of the rule it uses.',
    }, {
      prompt: 'An editor adds guide snapping to every movable object. Where can the snapping choice live?',
      answer: 'Pass a guide snap function wherever a movable shape takes a snap rule. Each shape still saves the result itself.',
    },
      {
      prompt: 'An editor drag on a resize handle must bypass the selected shape and canvas. How can event routing enforce that order?',
      answer: 'Try the resize handle first. Only pass the drag to the shape and then the canvas if the earlier handlers pass. That is a Chain of Responsibility.',
    },
    ],
    sources: [gof('Ch. 5, Strategy, Command, Memento and Chain of Responsibility'), java('Items 42–44')],
  },
  {
    id: 'pat-behavioral-observer-state',
    title: 'Observer, State and collaboration flows',
    minutes: 21,
    prerequisites: ['pat-behavioral-strategy-command'],
    summary: 'Keep views in sync and organise actions that depend on the current mode.',
    outcome: 'Decide who changes the state, who hears about it and which pattern fits the flow.',
    intuition: `A shop changes its opening hours and tells everybody at once. If the new sign is not up yet, the first person who comes to look reads the old hours.

A weather station viewer has three panels that check the same connection. When the app starts reconnecting, one panel says online and another says disconnected. How can all three hear about the same change and see the same thing?`,
    figureAfter: 'Publish after the transition',
    conceptFigures: {
      'Put lifecycle rules in one place': ['the-mode-decides'],
      'Use a coordinator or a fixed sequence for the right job': ['hub-not-web', 'one-step-is-open'],
      'Expose traversal without exposing storage': ['one-at-a-time'],
    },
    lab: 'connection-modes',
    labPrompt: 'The user cancels, and the old attempt still answers. What does the connection say at the end, and what is really true? Switch on the check of the attempt number and compare. Then choose “Told, then saved”. Which mode does the badge miss?',
    labModelNote: 'One connection has one listener here, and every message takes the same time. Real programs also have to handle errors, listeners that leave, and changes from several threads.',
    concepts: [
      {
        title: 'Publish after the transition',
        text: `With **Observer**, interested parts subscribe so they can hear about a change. The connection saves its new mode, then tells the status badge and chart. If either reads the connection after hearing the news, it sees the new mode.

Decide how a panel stops listening, what happens if a listener fails, and whether the connection waits for each listener. A slow listener can delay the connection if it runs immediately in the same call.

Also decide whether listeners may trigger a second change before the first notice finishes. When there is just one known recipient, a callback, a function that the connection calls, may be enough.

A **sequence diagram** shows such a story. Each participant has a line of its own, its **lifeline**, and arrows between the lines show calls. In the figures here, the lifelines run across the page and time moves to the right. Many books draw them from top to bottom.`,
      },
      {
        title: 'Put lifecycle rules in one place',
        text: `The **State** pattern gives each mode its own object to handle actions. The connection asks its current state to handle Cancel. In connecting mode, Cancel stops the attempt and returns to idle. In ready mode, it closes the connection first. 

For a fixed set of modes, a table or one function can list what each mode does for each event. Two simple modes may only need an \`if\`.`,
      },
      {
        title: 'Use a coordinator or a fixed sequence for the right job',
        text: `A **Mediator** coordinates parts that would otherwise call one another. When the selected shape changes, an editor controller updates the toolbar and inspector. Each widget talks to the controller. Keep rules about shapes with the code that owns them, so the controller can focus on coordination.

**Template Method** fixes the steps of a job in a parent class and lets subclasses fill in selected steps. An importer always reads, validates and publishes in that order. A subclass can change how it reads. Document when that step runs and what it must return. If only the read step varies, a function passed into the importer can do the same job.`,
      },
      {
        title: 'Expose traversal without exposing storage',
        text: 'An **Iterator** gives callers elements one at a time while keeping the storage details private. For an editor group, it might visit a child and that child’s descendants before moving to the next sibling. That is depth-first order. Say what happens if the collection changes during the walk. A small, fixed list can often be used as an array.',
      },
    ],
    examples: [{
      title: 'Audit a cancelled connection',
      text: 'Start with an idle connection. Open changes it to connecting. Cancel changes it back to idle, then tells both panels. If the old attempt later reports success, ignore it by checking its attempt ID (identifier). Test Open, Cancel and late Success in that order. Both panels should still show idle.',
    }],
    questions: [
      {
      prompt: 'A listener hears that the connection mode changed and immediately checks it. It still sees the old mode. What should the connection do first?',
      answer: 'Save the new mode before telling listeners. Then a listener that reads the connection gets the same mode it heard about. If a listener can call back into the connection, release any internal lock before notifying and decide when another change can run.',
    }, {
      prompt: 'An importer needs depth-first traversal without exposing the tree representation. Which interface can give it that sequence?',
      answer: 'An Iterator can visit each node in depth-first order while keeping its storage private.',
    },
      {
      prompt: 'An importer always runs read, validate and publish in that order, but the read step varies with input. How can it express that invariant order?',
      answer: 'Use a Template Method that calls read, validate and publish in order, with read supplied by a subclass. Passing one read function also keeps the order fixed.',
    }, {
      prompt: 'Reconnect and send both switch among five connection modes. Where should that repeated mode behaviour live?',
      answer: 'Give each mode a State object, or use one function listing what every mode does for each event if the modes form a fixed set.',
    },
      {
      prompt: 'A toolbar sends editor selection changes directly to the canvas and inspector. What seam can decouple those widgets?',
      answer: 'Let a Mediator coordinate the toolbar, canvas and inspector. Each talks to the coordinator about selection.',
    },
    ],
    sources: [gof('Ch. 5, Observer, State, Mediator, Template Method and Iterator'), uml],
  },
];
