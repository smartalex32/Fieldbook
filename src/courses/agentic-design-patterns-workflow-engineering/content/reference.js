export const glossary = [
  [['Deterministic workflow'], 'A workflow that makes the same next-step decision from the same state and inputs.'],
  [['Tool contract'], 'The agreed inputs, behavior, permissions and outputs of an operation made available to another program.'],
  [['Transition guard'], 'A condition that must be satisfied before an event is allowed to change the current state.'],
  [['Fan-out'], 'The act of starting several branches from one task.'],
  [['Orchestrator'], 'A coordinator that chooses and assigns work items and combines their results.'],
  [['Blackboard architecture'], 'A design in which specialist workers share partial results through a common versioned work area.'],
  [['Compare-and-set'], 'An update that applies only if the stored value or revision still matches the expected one.'],
  [['Reconciliation'], 'Comparing recorded state with evidence from another source and applying an allowed change when the two disagree.'],
  [['Context window'], 'The maximum capacity available to carry information in a model interaction under the provider’s counting rules.'],
  [['Context isolation'], 'Giving different workers separate instructions and relevant working information.'],
  [['Provenance'], 'A record of who or what produced an artifact, the inputs that went into it and the activities that produced it.'],
  [['Model Context Protocol', 'MCP'], 'A protocol for exchanging information between a host application and defined servers, including discovering and invoking tools.'],
  [['Checkpoint'], 'A stored snapshot of a workflow’s state at a known position so a worker can resume.'],
  [['Idempotency key'], 'A request identifier that a supporting destination uses to recognise later attempts at the same logical operation.'],
  [['Exponential backoff'], 'A retry delay that grows by a fixed multiplier until a specified limit.'],
  [['Jitter'], 'Variation added to a delay so clients avoid retrying at the same time.'],
  [['Provider fallback'], 'A switch to an available provider that meets the operation’s capabilities, data and resource requirements.'],
  [['Least privilege'], 'The practice of giving a role only the permissions it needs for its assigned work.'],
  [['Prompt injection'], 'A case where untrusted content attempts to direct a model beyond the task or rules assigned by the trusted application.'],
  [['Execution trace'], 'A linked record of operations observed during one execution.'],
  [['Span'], 'A trace record for a single operation with timing, identity and optional attributes or events.'],
];

export const reference = {
  sheet: [
    { title: 'Match control to the decision', text: 'Use code to enforce known rules. Give a model bounded choices when a task must select among variable evidence or actions.', lessonId: 'workflow-or-agent' },
    { title: 'Preserve meaning across a handoff', text: 'Save purpose, task scope, artifact identity and revision, source location, observed result and unresolved assumptions.', lessonId: 'handoff-with-provenance' },
    { title: 'Resume by effect and identity', text: 'A recovered worker checks a persisted outcome before taking the next action. A destination needs to recognise the same logical operation for a retry to preserve the effect.', lessonId: 'checkpoint-and-resume' },
    { title: 'Approve a specific action', text: 'Compare action, target, revision and approving role at the tool boundary. Review changes to each of those conditions before acting.', lessonId: 'approval-and-isolation' },
  ],
  equations: [
    { title: 'Earliest finish of two parallel checks with a required join', text: 'Elapsed seconds = max(first check seconds, second check seconds) + join seconds. Both independent checks start together on two available workers.', lessonId: 'parallel-join' },
    { title: 'Evidence capacity', text: 'Evidence tokens = window tokens − instructions tokens − task tokens − reserved output tokens. A negative value means the required reservation already exceeds the window.', lessonId: 'context-selection' },
    { title: 'Correct completion rate', text: 'Correct completion rate = correctly completed tasks ÷ all assigned tasks. Use matching criteria and include timeouts and holds in the denominator.', lessonId: 'trace-and-evaluate' },
  ],
};
