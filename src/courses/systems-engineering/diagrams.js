export const diagrams = {
  'system-lifecycle': {
    title: 'The Alder returns service and its neighbours',
    caption: 'The patron deposits a book with the branch-operated service. Intake sends a return event to the separately owned catalogue. The catalogue acknowledges a post, and the service tells the patron the return status.',
    nodes: [
      { x: 170, y: 34, title: 'Patron', secondary: true },
      { x: 170, y: 115, title: 'Alder returns service', detail: 'Station, software and branch procedures' },
      { x: 170, y: 196, title: 'Central catalogue', secondary: true },
    ],
    edges: [
      { path: 'M105 55V94', x: 97, y: 79, label: 'Book deposit', anchor: 'end' },
      { path: 'M235 94V55', x: 243, y: 79, label: 'Status' },
      { path: 'M105 136V175', x: 97, y: 160, label: 'Return event', anchor: 'end' },
      { path: 'M235 175V136', x: 243, y: 160, label: 'Reply' },
    ],
  },
  'measurable-requirements': {
    title: 'Trace R2 from need to recorded evidence',
    caption: 'The outage intake need leads to R2. A queue allocation and the outage procedure link to R2. The result is tied to the procedure and tested configuration, so a reviewer can trace the scope of the evidence back to the need.',
    nodes: [
      { x: 170, y: 24, title: 'Branch need', detail: 'Accept books during a catalogue outage' },
      { x: 170, y: 83, title: 'R2', detail: 'Accept 120 returns in the defined outage' },
      { x: 87, y: 145, width: 144, title: 'Queue allocation', detail: 'Design', secondary: true },
      { x: 253, y: 145, width: 144, title: 'Outage test', detail: 'Procedure', secondary: true },
      { x: 170, y: 205, title: 'Outage result', detail: 'Observations and versions', secondary: true },
    ],
    edges: [
      { path: 'M170 45V62', both: true },
      { path: 'M170 104V114H87V124', both: true },
      { path: 'M170 114H253V124', both: true },
      { path: 'M253 166V175H170V184', both: true },
    ],
  },
  'architecture-views': {
    title: 'One return function in three views',
    caption: 'Preserving a return event is a function. A durable queue owns that responsibility in the logical view. Kiosk storage and a branch appliance are two physical realisations of the queue.',
    nodes: [
      { x: 170, y: 31, title: 'Functional view', detail: 'Preserve the accepted return event' },
      { x: 170, y: 103, title: 'Logical view', detail: 'Durable queue owns the record' },
      { x: 87, y: 186, width: 144, title: 'Kiosk storage', detail: 'Physical option A', secondary: true },
      { x: 253, y: 186, width: 144, title: 'Branch appliance', detail: 'Physical option B', secondary: true },
    ],
    edges: [
      { path: 'M170 52V82', x: 178, y: 71, label: 'Allocate' },
      { path: 'M170 124V143H87V165' },
      { path: 'M170 143H253V165', x: 175, y: 137, label: 'Realise' },
    ],
  },
  'interface-contracts': {
    title: 'One event identity across a retry',
    caption: 'Time moves down. Event E17 posts at the catalogue and its first reply is lost. The retry preserves E17. The catalogue reports the existing post so the kiosk can resolve the pending return.',
    sequence: true,
    nodes: [
      { x: 62, y: 28, width: 108, title: 'Kiosk' },
      { x: 278, y: 28, width: 108, title: 'Catalogue', secondary: true },
    ],
    edges: [
      { path: 'M62 78H278', x: 170, y: 72, label: 'Submit E17', anchor: 'middle' },
      { path: 'M278 119H112', x: 186, y: 113, label: 'Posted reply lost', anchor: 'middle', dashed: true },
      { path: 'M62 160H278', x: 170, y: 154, label: 'Retry E17', anchor: 'middle' },
      { path: 'M278 201H62', x: 170, y: 195, label: 'Existing post for E17', anchor: 'middle' },
    ],
  },
  integration: {
    title: 'Exercise more of the service at each stage',
    caption: 'The stand-in stage isolates kiosk behaviour. The pair stage checks both sides of the catalogue interface. The service stage adds branch operations and yields evidence for the paths the trial exercises.',
    nodes: [
      { x: 170, y: 34, title: 'Kiosk and stand-in', detail: 'Compare local trace with expectations' },
      { x: 170, y: 111, title: 'Kiosk and catalogue', detail: 'Compare event and catalogue records' },
      { x: 170, y: 188, title: 'Complete branch service', detail: 'Observe intake through reconciliation', secondary: true },
    ],
    edges: [{ path: 'M170 55V90' }, { path: 'M170 132V167' }],
  },
};
