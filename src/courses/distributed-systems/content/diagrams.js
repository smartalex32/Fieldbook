export const diagrams = {
  'distributed-state': {
    title: 'The reservation service owns the hold',
    caption: 'The kiosk displays a local observation. The outgoing command reaches the owner, whose reply describes the decision against durable state.',
    left: 'Kiosk', right: 'Hold service',
    exchanges: [['Reserve copy', 'right'], ['Return decision', 'left']],
  },
  'queues-streams-pubsub': {
    title: 'One publication, independent consumers',
    caption: 'Notification and statistics use different consumer groups on the retained topic. Each group tracks its own position. Competing workers within a group share that group’s work.',
    left: 'Retained topic', right: 'Consumers',
    exchanges: [['Read for notification', 'right'], ['Replay for statistics', 'right']],
  },
  'happens-before': {
    title: 'A causal path crosses two processes',
    caption: 'Read downward. A’s first send precedes B’s receive. B’s local order connects that receive to its later send. A’s final receive therefore also follows A’s first send causally.',
    left: 'Process A', right: 'Process B',
    exchanges: [['Inventory update', 'right'], ['Derived total', 'left']],
  },
  'atomic-commit': {
    title: 'Prepare, then announce the decision',
    caption: 'The coordinator collects votes from all required participants. A prepared participant retains the resources it needs while it waits for the durable decision.',
    left: 'Coordinator', right: 'Participant',
    exchanges: [['Prepare?', 'right'], ['Prepared', 'left'], ['Commit', 'right']],
  },
  'architecture-selection': {
    title: 'Publish intent from the authoritative boundary',
    caption: 'The hold service stores the reservation and outbox intent together. A relay can retry the publication under the same event identifier. Downstream acknowledgement is a separate observation.',
    left: 'Hold owner', right: 'Notification worker',
    exchanges: [['HoldPlaced event', 'right'], ['Delivery status', 'left']],
  },
};
