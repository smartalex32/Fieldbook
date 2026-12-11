import { practice, reading } from './lesson.js';

const carry = reading({
  id: 'carry-the-source',
  title: 'Pass the source with the conclusion',
  summary: 'Identify the evidence a colleague needs to check a handoff.',
  lines: [
    ['A claim without its test', 'A worker tells the team that the missing-reading test passed. A reviewer asks for the code revision, fixture and observed output. An artifact is a saved result such as a fixture, report or patch. Provenance records where it came from and how it was produced.'],
    ['Keep a small handoff', 'A handoff tells the next person or process what was done, what remains open and where to find the evidence. A revision identifier lets them open the same document. An unresolved question tells them where to continue. They can inspect the source without needing the entire conversation.'],
  ],
  illustration: true,
  references: ['provenance', 'context'],
});

const select = practice({
  id: 'context-selection',
  title: 'Choose evidence that fits the request',
  outcome: 'Allocate room for instructions, evidence and output within a context limit.',
  prerequisites: ['carry-the-source'],
  markdown: true,
  relevance: 'Optional refresher. [Review how ranking uses candidate evidence](#course/generative-ai-agentic-systems/ranking-and-retrieval).',
  intuition: 'The model cannot receive every instrument note at once. A source excerpt copied into the request also consumes room that the answer needs.',
  concepts: [
    ['Give the request a budget', 'Context is the text and other information available to a model for a request. A token is a unit the system uses to count parts of that input or output. Within a shared context window, reserve capacity for instructions, the task and expected output before adding evidence. Check the actual provider’s counting rules in an implementation.'],
    ['Retrieve evidence within the remaining budget', 'Retrieval finds candidate sources. Rank them by relevance, version and quality, then preserve source identifiers for the items you include. If a whole excerpt exceeds the remaining capacity, use a shorter relevant section with a source link or record that it was withheld.'],
    ['Keep omissions observable', 'A narrow request can make better use of evidence than a copy of all prior messages. It can also omit the one passage that changes the answer. Record selected and withheld source identifiers and test the effect on a known case.'],
  ],
  example: ['Leave room for the report', 'A 1,000-token window includes 100 tokens of instructions, 100 for the task and 300 reserved for output. Evidence can use 1,000 − 100 − 100 − 300 = 500 tokens. A 310-token specification and a 190-token fixture fit. An 80-token history note stays out.'],
  exercise: ['The same request reserves 380 tokens for output. How much evidence fits?', 'The capacity is 1,000 − 100 − 100 − 380 = 420 tokens. After the 310-token specification, 110 remain, so the 190-token fixture needs a shorter excerpt or must be withheld.'],
  check: { prompt: 'What preserves the ability to review an excerpt selected by a retriever?', choices: ['The ranking score and retrieval date', 'The exact source version and passage location', 'The sizes of the passages and their rank'], correct: 1, explanation: 'Identity and location let the reviewer find the same excerpt and its surrounding context.' },
  lab: 'context-selection',
  labPrompt: 'Raise Reserved output from 300 to 380 tokens. Observe which candidate is withheld and which shorter note can still fit.',
  takeaways: 'Reserve the mandatory text and output first. Record which sources fit and follow up on an omitted source if it could change the answer.',
  references: ['context', 'frameworks'],
});

const memory = practice({
  id: 'memory-and-compression',
  title: 'Keep decisions available across sessions',
  outcome: 'Choose what to keep in working context, persistent storage and a compact summary.',
  prerequisites: ['context-selection'],
  intuition: 'After a restart, a worker remembers the phrase “missing indicates no reading” but loses the instrument version where it applies.',
  concepts: [
    ['Separate what is available now from what persists', 'Working memory is information used for the current step. Persistent memory is recorded information available to future steps or sessions. Store accepted decisions, evidence identifiers and open questions in a versioned record. Rebuild the working context from those records when the task resumes.'],
    ['Compress descriptions and pin critical details', 'Context compression replaces a longer record with fewer tokens. Preserve quantities, conditions, source references and unresolved disagreements. A condensed note is a derived artifact, so keep a pointer back to the full evidence.'],
    ['Give workers separate working sets', 'Context isolation gives different contributors different instructions and the evidence needed for their job. A reviewer can assess a patch from its requirement and reference fixture before reading the author’s reasoning. Workflows still need permissions to limit what each role can access.'],
  ],
  example: ['Save the condition alongside the result', 'The 202-word discussion becomes one saved record: “v3 log format: blank sample means missing. Reference instrument note §4.2, revision v3. Handling of v2 unresolved.” The reviewer can use the record to load the original passage. The open v2 question stays visible after compression.'],
  exercise: ['Two workers need the same fixture but only one needs raw station notes. What should their working memory contain?', 'Share the fixture identifier and exact revision with both. Supply the raw notes to the role that needs and is allowed to read them. Give the other role the relevant requirement and test evidence.'],
  check: { prompt: 'What should a compressed decision record contain?', choices: ['A confident conclusion and no link to keep it short', 'Every previous model response in its original order', 'The decision, its conditions and the evidence links'], correct: 2, explanation: 'A compact record should preserve the facts needed to apply and verify that decision.' },
  lab: 'context-selection',
  labPrompt: 'Set Earlier handoffs to three. Compare the compact handoff with forwarding the full transcript. Identify what the worker must look up on demand.',
  references: ['context', 'provenance'],
});

const handoff = practice({
  id: 'handoff-with-provenance',
  title: 'Send a handoff that another worker can verify',
  outcome: 'Build a handoff record with scope, permission, evidence and an explicit open question.',
  prerequisites: ['memory-and-compression'],
  intuition: 'A reviewer receives a patch file with no indication of which baseline or fixture the author used.',
  concepts: [
    ['Name immutable versions', 'An immutable revision names a fixed version of an artifact. Include the task, baseline revision, proposed revision, evidence location, producer and how it was produced. Bind derived reports to their inputs. A hash identifies bytes when checked against a known reference. The evidence still needs interpretation.'],
    ['Compose instructions with their origin visible', 'A skill is a reusable bundle of instructions, examples or tools for a job. Decide which instruction level owns permissions, which describes the task, and which supplies technique. Pin the skill version in the run record. A retrieved note accompanies the task as evidence and cannot assign a new permission.'],
    ['Pass the next responsibility', 'A good handoff says what outcome the next role owns, its allowed operations and where to stop. The reviewer receives the requirement and patch. The integration role receives the review finding and the fixture result identified by revision.'],
  ],
  example: ['A small fixture handoff', 'Record issue W-27, baseline c102, patch c108, evidence instrument-note v3 §4.2, fixture fixture-b v4, and command python test_rain.py. State that the author checked v3 and left v2 unresolved. Ask the independent reviewer to reproduce W-27 using c108, with read permission on sources and a private scratch area.'],
  exercise: ['A worker retests c109 and finds a pass. The handoff refers to c108. Which revision’s evidence belongs in an integration decision about c108?', 'Only evidence that establishes the behaviour of c108 belongs directly in that decision. Record the c109 result separately. Retest c108 or change the candidate and request a new review.'],
  check: { prompt: 'What should remain visible when a new reviewer gets a compact handoff?', choices: ['Exact artifact versions and unresolved assumptions', 'Only the severity and the date it was assigned', 'Only a model’s confidence in its last result'], correct: 0, explanation: 'Precise revisions and open assumptions let the reviewer repeat the relevant checks independently.' },
  references: ['provenance', 'context', 'patterns'],
});

const tools = practice({
  id: 'tool-contracts-and-mcp',
  title: 'Check the contract before invoking a tool',
  outcome: 'Distinguish a structured request, an authorized action and a validated result.',
  prerequisites: ['carry-the-source'],
  intuition: 'A request has valid JavaScript Object Notation (JSON) and names a real fixture. It still asks for a revision the current worker has no permission to read.',
  concepts: [
    ['Specify shape and meaning', 'A tool contract says what arguments mean, which operations they allow and what result or error to expect. A schema describes the shape of a structured request. The host validates shape, identity and permission before invoking a tool. It validates the result before using it as evidence.'],
    ['Separate discovery from authority', 'Model Context Protocol (MCP) defines a way for clients and servers to expose and invoke tools. In the 2025-11-25 tools specification, clients can list tool definitions and call tools by name with structured arguments. The launch environment and tool host enforce what the requester can do. Treat tool annotations as untrusted unless the server is trusted.'],
    ['Handle failures with specific records', 'A syntactic error, a forbidden request, a tool-reported error and a valid empty result have different consequences. Keep them distinct in the adapter so a denied access cannot look like “no fixture exists.”'],
  ],
  example: ['One purpose, two checks', 'The local fixture reader expects a revision and fixture identifier. Both are nonempty strings. A request for fixture B at revision C has the right shape. The role can access only revision A, so the host records an authorization denial and returns no fixture data.'],
  exercise: ['A tool returns a well-formed record for fixture A after the worker asked for fixture B. What should the workflow do?', 'Reject the result as a contract mismatch or quarantine it as evidence of a delivery error. Keep the original requested identifier in the trace and obtain the correct fixture through a permitted route.'],
  check: { prompt: 'What does a valid argument schema establish?', choices: ['The calling role is allowed to invoke the operation', 'The request has the declared structure and types', 'The output will satisfy the task and its review'], correct: 1, explanation: 'Shape validation establishes a necessary property of the request. Authorization and result verification require separate checks.' },
  references: ['mcp', 'security', 'patterns'],
});

export const evidenceLessons = [carry, select, memory, handoff, tools];
