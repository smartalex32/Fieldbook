import { anemicModel, depth, gof, injection, patterns, refactoring, ts } from './sources.js';

export const refactoringLessons = [
  {
    id: 'pat-code-smells-antipatterns',
    title: 'Code smells and anti-patterns',
    minutes: 15,
    prerequisites: ['pat-enterprise-data-boundaries'],
    summary: 'Use a real change to find code that is difficult to update safely.',
    outcome: 'Explain what made a change risky and choose a small repair you can test.',
    intuition: `The canteen now closes at two. The sign on the door was changed, and so was the website. The note by the lift was forgotten.

The OpenSky team changed how old a reading can be before it counts as stale. They updated the exporter and the details, but missed the table. The app now gives different answers for the same reading. How do you find code that invites this mistake, and how much of it should you repair?`,
    figureAfter: 'Follow an actual change',
    conceptFigures: {
      'Locate ownership and dependencies': ['one-part-knows-all'],
      'Remove flexibility that no caller uses': ['seven-doors-one-used'],
    },
    concepts: [
      {
        title: 'Follow an actual change',
        text: `A **code smell** is a clue that code may be hard to change. **Shotgun Surgery** is when one change makes you edit many places. Changing the same 60-second rule in three screens is an example.

**Divergent Change** is when one part changes for several unrelated reasons. One station module might need edits for a new file format, a new chart and a new retention rule.

Look at a few real changes before moving code. A warning and a report might both use 60 seconds today for different reasons. They can legitimately change on different days.`,
      },
      {
        title: 'Locate ownership and dependencies',
        text: `A **God Object** knows or decides too many unrelated things. A single importer might read packets, decide which readings are fresh, write to storage and update the screen. Changing the chart can then mean editing the importer.

**Feature Envy** is when a method works mostly with another object’s data. If three readers ask an observation for several fields and repeat the same validation, that rule may belong near the observation. A chart has a good reason to read the temperature. Keep drawing with the chart.`,
      },
      {
        title: 'Remove flexibility that no caller uses',
        text: `An **anti-pattern** is a common approach that tends to cause problems in a particular situation. **Speculative Generality** is a smell that shows up when code makes room for features nobody uses. For example, a renderer may offer seven ways to customise drawing when all its callers use the same flow.

An **anemic domain model** stores data but leaves rules scattered across callers. If three services each decide whether an observation is valid, they can start to disagree. Put the shared rule in one place. Plain data still fits jobs such as carrying a message or returning a simple report.`,
      },
    ],
    examples: [{
      title: 'Trace the threshold before cleaning up the importer',
      text: 'The exporter and details count a reading as fresh at 60 seconds and stale at 61. The table still uses the old limit and reports fresh at 61. First record the intended behaviour and fix the mismatch as a bug. Then put the rule in one function and give it a clock a test can control. Check both boundary ages through the callers. The importer’s format switch can stay if it rarely needs edits.',
    }],
    questions: [{
      prompt: 'A base renderer defines seven hooks and its only subclass implements six as empty methods. What evidence would justify deleting the hooks?',
      answer: 'Check which hooks supported callers can use, including outside callers covered by the app’s documentation. If the six hooks are unused and outside the supported interface, remove them and test that drawing still works. Plan a migration for any promised hook you want to remove.',
    }],
    sources: [refactoring('Catalog of Refactorings'), anemicModel, depth, patterns.domain],
  },
  {
    id: 'pat-refactoring-toward-patterns',
    title: 'Refactor in behaviour-preserving steps',
    minutes: 21,
    prerequisites: ['pat-code-smells-antipatterns', 'pat-behavioral-strategy-command'],
    summary: 'Move a rule in small steps and check that the same inputs still get the same results.',
    outcome: 'Use repeatable test cases to check each step in moving the freshness rule.',
    intuition: `When you rewire a lamp, you try the switch after every step. If you change everything first and it stays dark, you do not know which step went wrong.

In OpenSky, one function chooses an age limit, reads the clock and compares the two, for three kinds of feed. A fourth is coming. How can you separate those jobs in small steps without changing any results?`,
    figureAfter: 'Extract, substitute, then rewire',
    conceptFigures: {
      'Capture behaviour at the boundary': ['cases-at-the-edge'],
      'Check both cost and behaviour': ['which-check-comes-first'],
    },
    lab: 'lab-pat-03',
    labPrompt: 'Look at the eight test cases at stage 0, then go through stages 1, 2 and 3. The code changes shape each time. Do any answers change? At stage 3, advance the clock by one second and count the answers that differ.',
    labModelNote: 'The first three stages read a built-in clock fixed at second 1000. Stage 3 takes a clock that you can change. Matching results tell you that those eight cases still work. Other inputs can still reveal differences.',
    concepts: [
      {
        title: 'Capture behaviour at the boundary',
        text: 'A **refactoring** changes the inside of code while keeping what callers can observe the same. A **characterisation test** records what the current code does. For example, an age of exactly 60 seconds is fresh on the surface channel, while 61 seconds is stale.\n\nSave those cases and include future timestamps, unknown channels and an input with both problems. Each fixed test input and its expected result is a **fixture**. Record any deliberate change to the rule separately.',
      },
      {
        title: 'Extract, substitute, then rewire',
        text: `Start with **Extract Function**, which moves part of a job into a named function. The caller still calculates the age. It passes that number to \`classifyAge\`, which decides the status. Then use a lookup table to choose a rule by channel. For example, \`mast\` selects the rule with a 30-second limit.

Finally, give the check its clock from outside so a test can choose the time.

Rerun the same cases after each step. Keep the order of checks when callers can see which error comes back first. In this example, an unknown channel returns \`unsupported\` even when its timestamp is in the future.`,
      },
      {
        title: 'Check both cost and behaviour',
        text: `Ask what each part needs to know after the change. The lookup needs channel names. A freshness rule needs its age limit. The startup code chooses the clock. When the fourth channel arrives, you can add a limit in the lookup and leave the age calculation alone.

Count the work required for the next change. A shorter function may still leave the whole program harder to follow if it adds needless steps. Passing the saved cases checks the results they cover.`,
      },
    ],
    examples: [{
      title: 'Preserve the channel boundary',
      text: `A reading is 60 seconds old. \`surface\` allows up to 60 seconds, so it returns \`fresh\`. \`mast\` allows up to 30 seconds, so it returns \`stale\`. \`archive\` allows up to 300 seconds, so it returns \`fresh\`. After the refactor, the same lookup and rule still give those answers. Advance the clock by one second and surface now returns \`stale\` because the age is 61 seconds. That change comes from the new input.`,
    }],
    questions: [{
      prompt: 'A refactor moves the future timestamp check before channel selection. An unknown channel with a future time now reports future. Is that a structure-only change?',
      answer: `That changed what callers see. Keep \`unsupported\` first if that is the existing promise. Test a reading that is both from an unknown channel and in the future. If the team wants \`future\` to come first, change the rule and the test in a separate step.`,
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
    summary: 'Add a new packet format while keeping one place that checks readings.',
    outcome: 'Follow a packet from format selection through decoding and validation.',
    intuition: `A post room receives letters in many languages. Each envelope says which one it is, so the right translator gets it. Everybody else in the building only reads the translation.

OpenSky receives the same temperature in several formats. The chart used to know how each feed wrote it. Now it wants one checked reading in degrees Celsius. Where can a new format be added?`,
    figureAfter: 'One trip through the decoder registry',
    conceptFigures: {
      'Make every failure and lifetime explicit': ['two-ways-to-refuse'],
      'Match the seam to the extension model': ['who-has-to-edit'],
    },
    lab: 'packet-registry',
    labPrompt: 'Follow the two bytes to 18.3 °C with Next step. Then remove the decoder for binary/v1 and send the same packet. Put it back and send one byte only. The two refusals have different names. What would you have to repair in each case? At the end, register legacy/v1 twice.',
    labModelNote: 'All the decoders are trusted and run inside the app. The lab sends one packet at a time and always from the same station.',
    concepts: [
      {
        title: 'One trip through the decoder registry',
        text: `A **plug-in** is a piece of code that joins an app through an interface the app defines. Here each plug-in knows how to read one packet format. At startup, build a **registry**, a lookup from a format and version such as \`binary/v1\` to a factory that makes its decoder. Reject two entries with the same key so every packet has one meaning.

For a \`binary/v1\` packet, look up its factory and get a **decoder**, which reads the packet’s temperature field. The decoder is a Strategy because other formats can supply another decoder with the same interface. A legacy decoder can use an Adapter to convert tenths to degrees.

Build the proposed reading from the decoded temperature and the packet’s station and time. Then check it before accepting it.`,
      },
      {
        title: 'Make every failure and lifetime explicit',
        text: `The **envelope** is the outside part of a packet. It gives the format, version, station ID (identifier) and time. The **payload** is the part the chosen decoder reads.

A version with no registered decoder returns \`unsupported\`. A supported packet with a missing or unreadable field returns \`invalid\`. For example, \`binary/v2\` is unsupported if you only installed \`binary/v1\`. A one-byte \`binary/v1\` temperature is invalid when the format needs two bytes.

If a decoder remembers anything from the last packet, give it a fresh instance or reset it before reuse. If it keeps no per-packet state, several calls can use the same decoder when safe. Startup decides how long shared resources live.`,
      },
      {
        title: 'Match the seam to the extension model',
        text: `A switch with three decoding functions may be enough if the same team ships every format together. A registry helps when another team needs to register a decoder without editing the shared rules for accepting readings. A fixed list of result kinds, such as \`accepted\`, \`unsupported\` and \`invalid\`, still helps callers handle every result.

This example runs trusted plug-ins in the app’s process. Running a plug-in in a separate process is a wider architecture decision.`,
      },
    ],
    examples: [{
      title: 'Get the same reading from three packets',
      text: `All three packets identify Hill and second 100. A JavaScript Object Notation (JSON) packet supplies \`18.3\` degrees Celsius. The old text format supplies \`183\` tenths. Two bytes \`[0, 183]\` in the binary format also mean 183 tenths. In that format, the first byte carries the larger place value (big-endian order) and the number can be negative (signed). Both decoders for tenths divide by 10. All three packets produce the same accepted reading of 18.3 °C. Also test a negative value, a missing field and an unknown version.`,
    }],
    questions: [{
      prompt: 'Two teams register different decoders under binary/v1. Should the latest registration win?',
      answer: 'Reject the duplicate at startup. Then the order of registration cannot change how you read a packet. Give different formats distinct keys and test a known reading for each.',
    }],
    sources: [gof('Chs. 3–5, Factory Method, Adapter and Strategy'), injection, patterns.dto, ts.narrowing],
  },
  {
    id: 'pat-selection-tradeoffs-adrs',
    title: 'Select a pattern by the actual constraint',
    minutes: 16,
    prerequisites: ['pat-extensible-plugin-architectures', 'pat-frontend-component-patterns'],
    summary: 'Pick a design that fits the current change and write down when you would reconsider it.',
    outcome: 'Record a design choice, the evidence behind it and a concrete reason to revisit it.',
    intuition: `You need to hang one picture. A hammer and a nail will do. A full workshop would also do, but somebody has to pay for it and keep it tidy.

The drawing editor has notes and rectangles. The next feature is a new way to export them. The team proposes a Visitor and a plug-in registry. What is the smallest change that can do the job?`,
    figureAfter: 'Name what must vary and what must hold',
    conceptFigures: {
      'Preserve the reason in a decision record': ['short-decision'],
      'Keep the combination as small as the constraint': ['keep-only-what-you-use'],
    },
    concepts: [
      {
        title: 'Name what must vary and what must hold',
        text: 'Start with one change you can point to. Here the editor needs a new export, and the two shape kinds are staying. Write down a rule that must hold, such as “the export keeps the note’s text.”\n\nCompare a function, a small place to swap the export rule, and a full pattern. Ask which callers need edits, what tests each option needs, and who will own new setup or failure handling. Count a future extension when you have a concrete reason to expect it.',
      },
      {
        title: 'Preserve the reason in a decision record',
        text: 'An **Architecture Decision Record (ADR)** is a short note that explains a design choice. Write what changed, which option you chose, what other options you considered, and what you gain or give up.\n\nInclude evidence, such as the export tests that still pass. Add a **review trigger**, a specific event that makes it worth reconsidering. For example, reopen the decision if another team needs to add shape kinds to the editor.',
      },
      {
        title: 'Keep the combination as small as the constraint',
        text: `Combine patterns when each solves a problem you actually have. A Command can record which edit the user asked for. A Memento can save the exact state Undo should restore. If all you need is to go back to an earlier version, a list of snapshots can do that on its own.

A plug-in registry helps teams add formats. An Adapter helps an existing reader fit the app’s interface. With one format and one conversion, a direct function may do the whole job. Check that the design keeps the behaviour callers rely on.`,
      },
    ],
    examples: [{
      title: 'Write a short decision for the new export',
      text: `**Situation.** Export must handle notes and rectangles. The app owns both kinds.

**Decision.** Use one function that handles both cases. Check that the exported note keeps its text and the rectangle keeps its width.

**Alternative and cost.** A Visitor could do the same work but would first add an \`accept\` method to each kind. The function keeps this export in one place. Adding another kind later would still require edits to existing exports.

**Review trigger.** Revisit if outside teams must add shapes without changing or releasing the editor.`,
    }],
    questions: [{
      prompt: 'How would your recommendation change if the editor must queue, audit and undo each user edit?',
      answer: 'Use a Command to record each requested edit and let the queue run it later. Capture the previous and resulting state so Undo and Redo have exact values to restore. Test what happens when a new edit follows Undo. Keep any record needed for the audit even if the editor drops an edit from its redo history.',
    }, {
      prompt: 'OpenSky has one file format today. Write a short decision about whether to add a decoder registry now. Include a test and a reason to revisit the choice.',
      answer: 'Keep one decoder function while the app ships just one format. Test that it turns a known packet into the expected reading and rejects a bad packet. The trade-off is that a future format may require edits to select a decoder. Revisit when an outside team needs to add a format without changing the app.',
    }],
    sources: [gof('Ch. 6, design patterns in practice'), depth, refactoring('Catalog of Refactorings')],
  },
];
