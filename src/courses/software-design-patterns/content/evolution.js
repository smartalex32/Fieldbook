import { anemicModel, depth, gof, injection, patterns, refactoring, ts } from './sources.js';

export const refactoringLessons = [
  {
    id: 'pat-code-smells-antipatterns',
    title: 'Code smells and anti-patterns',
    minutes: 15,
    prerequisites: ['pat-enterprise-data-boundaries'],
    summary: 'Use change evidence to diagnose a design problem before refactoring.',
    outcome: 'Prioritise an observed source of defects and name the smallest repair worth testing.',
    intuition: 'A station freshness threshold changed. The team updated the exporter and detail pane, missed the table, and shipped three different readings of the same policy.',
    concepts: [
      {
        title: 'Follow an actual change',
        text: 'A code smell is a clue that warrants investigation. Shotgun Surgery means one change requires edits across many sites. Divergent Change means one module changes for several unrelated reasons. Review the last few changes and distinguish a real repeated rule from independent rules that happen to share a number. Different thresholds may serve different operator needs.',
      },
      {
        title: 'Locate ownership and dependencies',
        text: 'A God Object concentrates many unrelated decisions, such as reading wire data, applying freshness policy, writing storage and updating views. Feature Envy describes a method that makes heavy use of another object’s data, often suggesting behaviour belongs nearer that state. A rendering routine legitimately reads model data, so moving HTML into the model can make cohesion worse.',
      },
      {
        title: 'Remove flexibility that no caller uses',
        text: 'An anti-pattern is a recurring solution that tends to create problems in its context. Speculative Generality is a smell that includes unused hooks and abstract layers. A domain model can also become anemic when invariants are duplicated across services manipulating raw data. Plain data is appropriate for a transfer record or simple query. Concentrate any rules that must be enforced, then delete pass-through interfaces that contribute no contract or useful replacement point.',
      },
    ],
    examples: [{
      title: 'Trace the threshold before cleaning up the importer',
      text: 'Before, three consumers repeat age <= 60 using an implicit wall clock, and the importer also has a large switch over formats. Fix the documented freshness contract first, preserving all behaviours except a separately agreed bug fix. Extract one named freshness policy with an injected clock and make the three consumers call it. Confirm the exact threshold with tests. The distinct format switch can stay while it causes little change friction.',
    }],
    questions: [{
      prompt: 'A base renderer defines seven hooks and its only subclass implements six as empty methods. What evidence would justify deleting the hooks?',
      answer: 'Check supported callers and extensions, including documented hooks and external consumers. If none use the six hooks, inline the actual renderer flow and run public rendering checks. Keep any documented extension contract until it can be migrated deliberately.',
    }],
    sources: [refactoring('Catalog of Refactorings'), anemicModel, depth, patterns.domain],
  },
  {
    id: 'pat-refactoring-toward-patterns',
    title: 'Refactor in behaviour-preserving steps',
    minutes: 21,
    prerequisites: ['pat-code-smells-antipatterns', 'pat-behavioral-strategy-command'],
    summary: 'Separate policy selection from evaluation while keeping observable behaviour stable.',
    outcome: 'Trace a refactoring through fixture results and explain which dependency moves at each step.',
    intuition: 'An OpenSky status function branches on channel and age. A fourth channel is coming and testing requires overriding a clock hidden inside the entry point.',
    lab: 'lab-pat-03',
    labPrompt: 'Run the fixtures at stage 0, then step forward. Compare the same boundary and error cases. Replace the clock in the final stage and observe the resulting status.',
    labModelNote: 'The displayed TypeScript stages run on the same finite fixtures. The before/after view tracks policy and clock dependencies. Passing fixtures establishes only the observable cases exercised here.',
    concepts: [
      {
        title: 'Capture behaviour at the boundary',
        text: 'A refactoring changes internal structure while preserving observable behaviour. A characterisation test records what existing code does, including exact boundaries and errors. Decide what is contractual versus accidental. Keep deliberate changes separate. Here the channel selects a freshness budget and the clock supplies the current time. Verify fresh, stale, future and unknown cases before moving either dependency.',
      },
      {
        title: 'Extract, substitute, then rewire',
        text: 'Extract Function names age calculation and classification separately. Replace conditional selection with a table of policies when adding a channel is a recurring need. Pass the selected strategy for evaluation. Move the clock argument to the assembly seam using dependency injection. Retest after each change. Keep validation order if callers observe which error has precedence.',
      },
      {
        title: 'Check both cost and behaviour',
        text: 'Tracking the dependencies of a named function can show who knows about channel names, thresholds and clock construction. A shorter dispatcher alone proves little. Branches can move into data, tests sample behaviour, and implementation size can grow. Keep the extracted functions only if they help someone change or test the next real requirement.',
      },
    ],
    examples: [{
      title: 'Preserve the channel boundary',
      text: 'Before, an age of 60 s is fresh on surface, stale on mast, and fresh on archive. After, a registry supplies the selected freshness strategy with limits of 60 s, 30 s or 300 s. The injected clock returns seconds and the policy still includes the limit. The same four input classes, including future and unsupported channel, run at every step.',
    }],
    questions: [{
      prompt: 'A refactor moves the future timestamp check before channel selection. An unknown channel with a future time now reports future. Is that a structure-only change?',
      answer: 'The observable result changed. Preserve the established precedence, or agree an intentional contract change and update the tests in a separate step. Add a fixture with both conditions so later moves cannot silently change that order.',
    }],
    sources: [refactoring('Extract Function', 'extractFunction'), refactoring('Replace Conditional with Polymorphism', 'replaceConditionalWithPolymorphism'), injection, depth],
  },
];

export const extension = [
  {
    id: 'pat-extensible-plugin-architectures',
    title: 'Combine plug-in seams for telemetry',
    minutes: 22,
    prerequisites: ['pat-functional-alternatives-adts', 'pat-enterprise-data-boundaries', 'pat-refactoring-toward-patterns'],
    summary: 'Assemble a validated decoder registry and put format details behind a small runtime contract.',
    outcome: 'Identify who registers, creates, runs and validates a decoder for a station packet.',
    intuition: 'OpenSky receives versioned packets from three legacy feeds. An extra feed used to require edits to parsing, units and chart formatting. The chart only needs a validated observation.',
    figureAfter: 'One trip through the decoder registry',
    concepts: [
      {
        title: 'One trip through the decoder registry',
        text: 'A plug-in is an implementation supplied through a declared extension contract. The composition root creates a registry, a lookup from supported format/version to factory. Reject duplicate keys. The factory builds the selected decoder when requested. The decoder is a Strategy for turning a payload into a candidate observation. An Adapter translates a legacy vendor result when present. One validator checks the candidate after decoding.',
      },
      {
        title: 'Make every failure and lifetime explicit',
        text: 'Choose the format from a versioned envelope. An unknown version returns unsupported and a malformed supported payload returns invalid. Preserve station ID, timestamp and units in the documented contract. If the decoder has mutable per-packet state, create or reset it per packet. Reuse a stateless implementation when safe. Define the lifetime of a shared dependency at startup.',
      },
      {
        title: 'Match the seam to the extension model',
        text: 'For a small closed set of formats shipped together, one well-tested switch and three pure decoding functions can be enough. A registry pays off when independently developed decoders can be registered without editing the ingestion policy. Closed variants can still represent success and error results. In-process extension assumes trusted code. Process isolation, deployment and service ownership are architecture decisions outside this object-level seam.',
      },
    ],
    examples: [{
      title: 'Normalize three encodings at the boundary',
      text: 'Before, every consumer checks the format and converts temperatures. After, decode three synthetic fixtures for Hill at 100 s with 18.3 °C. A JSON fixture uses degrees Celsius, a legacy text fixture uses tenths, and a binary fixture contains a signed big-endian integer in tenths with station and timestamp in its envelope. All produce the same domain reading. Verify missing values, negative temperatures and unsupported versions separately.',
    }],
    questions: [{
      prompt: 'Two teams register different decoders under binary/v1. Should the latest registration win?',
      answer: 'Reject the duplicate at assembly time so registration order cannot change interpretation. Use an explicit version or namespace for formats with different contracts and keep an equivalent-packet fixture for each.',
    }],
    sources: [gof('Chs. 3–5, Factory Method, Adapter and Strategy'), injection, patterns.dto, ts.narrowing],
  },
  {
    id: 'pat-selection-tradeoffs-adrs',
    title: 'Select a pattern by the actual constraint',
    minutes: 16,
    prerequisites: ['pat-extensible-plugin-architectures', 'pat-frontend-component-patterns'],
    summary: 'Justify a seam using observed changes, a minimal alternative and a review trigger.',
    outcome: 'Record a pattern decision with evidence, trade-offs and an explicit condition for revisiting it.',
    intuition: 'The editor team proposes a Visitor, registry, event bus and repository for a fixed two-kind note format. The feature request only adds a second export operation.',
    concepts: [
      {
        title: 'Name what must vary and what must hold',
        text: 'Start with a concrete change, a failing test or a recurring source of edits. Record which client must stay stable and the invariant that matters. Compare a straight function, a small explicit seam and the full pattern. Count affected callers, contracts and test setup. Check who will own new configuration, errors and lifetimes. Future extension has value when the case is credible enough to pay for those costs.',
      },
      {
        title: 'Preserve the reason in a decision record',
        text: 'An Architecture Decision Record (ADR) is a short record of context, decision, alternatives and consequences. For this course it records an object or component design decision. Include evidence and a review trigger. Operational topology and deployment are covered by the architecture course. Revisiting a decision is cheap when the invariant and contract tests are legible.',
      },
      {
        title: 'Keep the combination as small as the constraint',
        text: 'Use a Command with a Memento when the editor needs a record of requests and exact restoration. Use a direct state snapshot stack when requests carry no independent meaning. A plug-in registry plus Adapter makes sense if new wire encodings vary independently of ingestion. A single format can go directly to a mapping function. A pattern name describes intent. It never substitutes for a contract or a test.',
      },
    ],
    examples: [{
      title: 'Record why the export stays a function',
      text: 'Before, the plan proposes Visitor with a method for every node plus double dispatch. After, record that the variants are closed and the new export is one operation. Choose an exhaustive function, preserving the same formatting fixtures. Benefit: one operation in one module. Cost: every operation must still change if a variant is added. Revisit the decision when there is a supported third-party node extension.',
    }],
    questions: [{
      prompt: 'How would your recommendation change if the editor must queue, audit and undo each user edit?',
      answer: 'Those needs give a request representation a concrete purpose. Choose Commands carrying the action plus the data needed for audit. Capture the state required for exact undo. Test undo, redo and divergence after a new edit. Keep unrelated display notifications separate.',
    }],
    sources: [gof('Ch. 6, design patterns in practice'), depth, refactoring('Catalog of Refactorings')],
  },
];
