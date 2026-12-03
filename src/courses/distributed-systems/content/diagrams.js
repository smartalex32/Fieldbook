export const diagrams = {
  'distributed-state': {
    title: 'The reservation service owns the hold',
    caption: 'The kiosk displays a local observation. The outgoing command reaches the owner, whose reply describes the decision against durable state.',
    participants: ['Kiosk', 'Hold service'],
    exchanges: [['Reserve copy', 0, 1], ['Return decision', 1, 0]],
  },
  'queues-streams-pubsub': {
    title: 'One publication, independent consumers',
    caption: 'Notification and statistics use different consumer groups on the retained topic. Each group tracks its own position. Competing workers within a group share that group’s work.',
    participants: ['Notifications', 'Retained topic', 'Statistics'],
    exchanges: [['Read position 8', 1, 0], ['Replay position 2', 1, 2]],
  },
  'happens-before': {
    title: 'A causal path crosses two processes',
    caption: 'Read downward. A’s first send precedes B’s receive. B’s local order connects that receive to its later send. A’s final receive therefore also follows A’s first send causally.',
    participants: ['Process A', 'Process B'],
    exchanges: [['Inventory update', 0, 1], ['Derived total', 1, 0]],
  },
  'atomic-commit': {
    title: 'Prepare, then announce the decision',
    caption: 'The coordinator collects votes from all required participants. A prepared participant retains the resources it needs while it waits for the durable decision.',
    participants: ['Participant A', 'Coordinator', 'Participant B'],
    exchanges: [
      ['Prepare?', 1, 0], ['Prepare?', 1, 2], ['Prepared', 0, 1],
      ['Prepared', 2, 1], ['Store commit decision', 1, 1], ['Commit', 1, 0], ['Commit', 1, 2],
    ],
  },
  'architecture-selection': {
    title: 'Route the hold to its authoritative owner',
    caption: 'With a single owner, all holds use one transactional service and its standby. With sharded ownership, the router uses the copy key to select a replicated group. Each group protects its own copies, while transactions spanning groups require coordination.',
    alternatives: [
      ['Single owner', 'Any copy key', 'Owner + standby'],
      ['Sharded owners', 'Copy-key routing', 'Group A or B'],
    ],
  },
};
