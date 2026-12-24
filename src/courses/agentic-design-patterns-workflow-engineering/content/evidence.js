import { practice, reading } from './lesson.js';

const carry = reading({
  id: 'carry-the-source',
  title: 'Pass the source with the conclusion',
  summary: 'Identify the evidence a colleague needs to check a handoff.',
  intuition: 'A friend says, “That bridge is safe.” Before you drive a lorry over it, you ask who checked it, when and with what load. A result passed between workers needs the same three answers.',
  lines: [
    ['A claim without its test', 'A worker tells the team that the missing-reading test passed. A reviewer cannot check that sentence alone. The reviewer needs the exact version of the code, the fixture (the prepared test data) and the result that came out.\n\nA saved result such as a fixture, a report or a patch is called an artifact. A patch is a proposed change to the code. The record of where an artifact came from, and how it was made, is its provenance.'],
    ['Keep a small handoff', 'A handoff passes work to the next person or process. It says what was done, what remains open and where the evidence is.\n\nA revision identifier is the name of one fixed version, such as c108. It lets the next worker open exactly the same document. The open question shows where to continue. Nobody has to read the whole conversation again.'],
  ],
  figureAfter: 'A claim without its test',
  conceptFigures: { 'Keep a small handoff': 'small-handoff' },
  references: ['provenance', 'context'],
});

const select = practice({
  id: 'context-selection',
  title: 'Choose evidence that fits the request',
  outcome: 'Allocate room for instructions, evidence and output within a context limit.',
  prerequisites: ['carry-the-source'],
  relevance: 'Optional refresher. [Review how ranking uses candidate evidence](#course/generative-ai-agentic-systems/ranking-and-retrieval).',
  intuition: 'You pack one suitcase for a trip. Every book you put in takes the place of clothes, and you need space for what you bring home. A model’s request is a suitcase too: instructions, evidence and the answer share the same room.',
  concepts: [
    ['Give the request a budget', 'Context is everything the model can see when it answers one request. It is measured in tokens, the small pieces into which a model cuts text.\n\nThe context window is the most tokens that fit. In many systems the answer has to fit in there too. So first keep room for the instructions, the task and the expected answer. Evidence gets what is left. Every provider counts in its own way, so check the rules of the one you use.'],
    ['Retrieve evidence within the remaining budget', 'Retrieval means finding passages that may help. Rank them by how well they fit the question, by version and by quality. Then add them in that order while there is room.\n\nKeep the name and version of each source with its text. If a passage is too long, use a shorter relevant part with a link to the source, or record that it was withheld.'],
    ['Keep omissions observable', 'A short, well-chosen selection often helps a model more than a copy of every earlier message. But it can also leave out the one passage that changes the answer.\n\nRecord which sources were selected and which were withheld. Then try a case with a known answer, with and without the passage.'],
  ],
  example: ['Leave room for the report', 'A window holds 1,000 tokens. The instructions take 100 and the task takes 100. Another 300 are reserved for the answer. Evidence can use 1,000 − 100 − 100 − 300 = 500 tokens.\n\nA 310-token specification and a 190-token fixture fit. An 80-token history note stays out.'],
  exercise: ['The same request reserves 380 tokens for output. How much evidence fits?', 'The capacity is 1,000 − 100 − 100 − 380 = 420 tokens. After the 310-token specification, 110 remain, so the 190-token fixture needs a shorter excerpt or must be withheld.'],
  check: { prompt: 'What preserves the ability to review an excerpt selected by a retriever?', choices: ['The ranking score and retrieval date', 'The exact source version and passage location', 'The sizes of the passages and their rank'], correct: 1, explanation: 'Identity and location let the reviewer find the same excerpt and its surrounding context.' },
  figureAfter: 'Give the request a budget',
  conceptFigures: { 'Give the request a budget': 'cut-into-tokens', 'Retrieve evidence within the remaining budget': 'evidence-that-fits', 'Keep omissions observable': 'omitted-passage' },
  lab: 'context-selection',
  labPrompt: 'The specification and the fixture fill the room exactly. Raise Reserved for the answer from 300 to 380. Which passage no longer fits, and which shorter one now does?',
  takeaways: 'Reserve the mandatory text and output first. Record which sources fit and follow up on an omitted source if it could change the answer.',
  references: ['context', 'frameworks'],
});

const memory = practice({
  id: 'memory-and-compression',
  title: 'Keep decisions available across sessions',
  outcome: 'Choose what to keep in working context, persistent storage and a compact summary.',
  prerequisites: ['context-selection'],
  intuition: 'You clear your desk every evening. Whatever you wrote in the logbook is there in the morning, and whatever you only had in mind may not be. A worker that restarts begins with an empty desk too.',
  concepts: [
    ['Separate what is available now from what persists', 'Working memory is what the worker has at hand for the current step. It disappears when the session ends. Persistent memory is written down in a store, so later steps and sessions can read it.\n\nSave accepted decisions, the names of the evidence and the open questions, each with a version. When the task resumes, fill the working memory again from those records.'],
    ['Compress descriptions and pin critical details', 'Compressing the context means replacing a long record with a shorter one. The general description can shrink. Numbers, conditions, sources and open disagreements must stay.\n\nA summary is a new artifact made from an old one, so keep a pointer to the full text.'],
    ['Give workers separate working sets', 'Context isolation means that each worker gets only the instructions and evidence its own job needs. A reviewer who reads the author’s reasoning first may simply agree with it. With only the rule, the fixture and the patch, the reviewer has to form a view.\n\nLeaving something off a desk does not lock it away. Permissions still have to say what each role may open.'],
  ],
  example: ['Save the condition alongside the result', 'A 202-word discussion becomes one saved record:\n\n“v3 log format: blank sample means missing. Reference instrument note §4.2, revision v3. Handling of v2 unresolved.”\n\nThe reviewer can use the record to load the original passage. The open v2 question stays visible after compression.'],
  exercise: ['Two workers need the same fixture but only one needs raw station notes. What should their working memory contain?', 'Share the fixture identifier and exact revision with both. Supply the raw notes to the role that needs and is allowed to read them. Give the other role the relevant requirement and test evidence.'],
  check: { prompt: 'What should a compressed decision record contain?', choices: ['A confident conclusion and no link to keep it short', 'Every previous model response in its original order', 'The decision, its conditions and the evidence links'], correct: 2, explanation: 'A compact record should preserve the facts needed to apply and verify that decision.' },
  figureAfter: 'Separate what is available now from what persists',
  conceptFigures: { 'Compress descriptions and pin critical details': 'squeezed-note', 'Give workers separate working sets': 'two-desks' },
  lab: 'context-selection',
  labOptions: { handoffs: 3 },
  labPrompt: 'Three earlier handoffs share the window. Choose Full transcript and see which passages lose their place. Then raise Earlier handoffs with each choice and compare the two bars. What would the worker have to look up?',
  references: ['context', 'provenance'],
});

const handoff = practice({
  id: 'handoff-with-provenance',
  title: 'Send a handoff that another worker can verify',
  outcome: 'Build a handoff record with scope, permission, evidence and an explicit open question.',
  prerequisites: ['memory-and-compression'],
  intuition: '“Please check my homework, it is on the desk.” There are three versions on the desk. Which one? A handoff should leave no such question open.',
  concepts: [
    ['Name immutable versions', 'An immutable revision is a version that never changes after it gets its name. Words such as “newest” move on with every edit.\n\nName the task, the version the author started from (the baseline) and the proposed version. Add where the evidence is, who produced it and how. A hash is a short code computed from the content of a file. It shows whether two files are identical, but not whether the content is right.'],
    ['Compose instructions with their origin visible', 'A worker reads text from several places. The host’s rules say what it may do. The task says what is wanted. A skill, which is a reusable bundle of instructions, examples or tools, says how to do it. Record which version of the skill was used.\n\nA note found during the work is evidence only. It cannot give the worker a new permission, whatever it says.'],
    ['Pass the next responsibility', 'A good handoff also says what the next role has to deliver, what it may do and where it must stop.\n\nThe reviewer receives the requirement and the patch. The lead who decides on integration receives the review finding and the fixture result, both with their revisions.'],
  ],
  example: ['A small fixture handoff', '- **Task:** W-27\n- **Baseline and patch:** c102 and c108\n- **Evidence:** instrument-note v3 §4.2\n- **Fixture:** fixture-b v4\n- **Command:** `python test_rain.py`\n- **Open:** v3 is checked, v2 is unresolved\n- **Next:** an independent reviewer repeats W-27 with c108. The reviewer may read the sources and write only in a private scratch area.'],
  exercise: ['A worker retests c109 and finds a pass. The handoff refers to c108. Which revision’s evidence belongs in an integration decision about c108?', 'Only evidence that establishes the behaviour of c108 belongs directly in that decision. Record the c109 result separately. Retest c108 or change the candidate and request a new review.'],
  figureAfter: 'Name immutable versions',
  conceptFigures: { 'Compose instructions with their origin visible': 'instruction-origins', 'Pass the next responsibility': 'relay-of-duties' },
  lab: 'open-the-handoff',
  labPrompt: 'Every field is filled in. Clear Patch revision and see which patch the reviewer opens. Put it back, then clear the other fields one at a time. Which gaps can the reviewer notice, and which stay hidden?',
  check: { prompt: 'What should remain visible when a new reviewer gets a compact handoff?', choices: ['Exact artifact versions and unresolved assumptions', 'Only the severity and the date it was assigned', 'Only a model’s confidence in its last result'], correct: 0, explanation: 'Precise revisions and open assumptions let the reviewer repeat the relevant checks independently.' },
  references: ['provenance', 'context', 'patterns'],
});

const tools = practice({
  id: 'tool-contracts-and-mcp',
  title: 'Check the contract before invoking a tool',
  outcome: 'Distinguish a structured request, an authorized action and a validated result.',
  prerequisites: ['carry-the-source'],
  intuition: 'You fill in a library slip without a single mistake. The librarian can still say that you may not borrow this book. And when a book arrives, you check that it is the one you asked for. A tool request goes through the same three checks.',
  concepts: [
    ['Specify shape and meaning', 'A tool contract says what each argument means, which operations are allowed and which results or errors can come back. A schema is the part that describes the form: which fields a request has and what type each one is.\n\nThe host is the program that runs the tools for the worker. Before a call it checks the form, the identity of the worker and its permission. After the call it checks the result before anyone uses it as evidence.'],
    ['Separate discovery from authority', 'The Model Context Protocol (MCP) is a shared way for programs to offer tools and to call them. In its tools specification of 2026-07-28, a client can ask a server for its list of tools. It can then call one by name with structured arguments.\n\nBeing on the list is not a permission. The host and the environment in which the tool runs decide what a worker may do. The server’s own descriptions of its tools, called annotations, should not be trusted unless the server is.'],
    ['Handle failures with specific records', 'A worker can come back with nothing for four reasons: the request was malformed, access was refused, the tool failed, or the search worked and found nothing.\n\nRecord these separately. Otherwise a refused request can look like “no such fixture exists”.'],
  ],
  example: ['One purpose, two checks', 'The local fixture reader expects two text fields: a fixture identifier and a revision. Neither may be empty. A request for fixture B at revision C has the right shape.\n\nThe role can access only revision A, so the host records an authorization denial and returns no fixture data.'],
  exercise: ['A tool returns a well-formed record for fixture A after the worker asked for fixture B. What should the workflow do?', 'Reject the result as a contract mismatch or quarantine it as evidence of a delivery error. Keep the original requested identifier in the trace and obtain the correct fixture through a permitted route.'],
  figureAfter: 'Specify shape and meaning',
  conceptFigures: { 'Separate discovery from authority': 'menu-and-keys', 'Handle failures with specific records': 'four-empty-answers' },
  lab: 'tool-request',
  labPrompt: 'The request is allowed, but the tool answers with Fixture A. Turn off Compare the result with the request and see what gets filed. Then try each request and each answer.',
  check: { prompt: 'What does a valid argument schema establish?', choices: ['The calling role is allowed to invoke the operation', 'The request has the declared structure and types', 'The output will satisfy the task and its review'], correct: 1, explanation: 'Shape validation establishes a necessary property of the request. Authorization and result verification require separate checks.' },
  references: ['mcp', 'security', 'patterns'],
});

export const evidenceLessons = [carry, select, memory, handoff, tools];
