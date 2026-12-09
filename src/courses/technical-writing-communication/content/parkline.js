export const expectedIds = [41, 42, 43, 44];
export const deadline = 20;
export const timingBound = 1;
export const observationEnd = 30;

export const replayProcedure = 'At gateway-recorded link restoration, the harness automatically re-sends the four baseline IDs in their staged order. The trigger adds no human response delay. The candidate starts replay through its own restoration handling.';

export const runs = {
  baseline: { id: 'B1', label: 'Current design', load: 'Normal', elapsed: [9, 14, 22, 27] },
  normal: { id: 'Q1', label: 'Queue candidate', load: 'Normal', elapsed: [8, 11, 13, 15] },
  busy: { id: 'Q2', label: 'Queue candidate', load: 'Busy', elapsed: [12, 17, 20, null] },
};

export const elapsedLabel = value => value === null ? 'No ack by ' + observationEnd + ' s' : value + ' s';
