export const initialNoticeData = {
  phase: 'Earlier reads',
  rows: [
    { key: 'R1', earlier: '00', candidate: null },
    { key: 'R2', earlier: '7', candidate: null },
    { key: 'R3', earlier: '14', candidate: null },
  ],
  writer: 'earlier',
  writerWitness: null,
  compared: false,
  message: 'Text is authoritative. Expand to add the new integer field.',
};

export function compareNoticeData(rows) {
  return rows.map(row => ({
    ...row,
    status: row.candidate === null ? 'Indeterminate' : row.candidate === Number(row.earlier) ? 'Match' : 'Divergence',
  }));
}

export function stepNoticeData(state, action, writer) {
  if (state.phase === 'Candidate reads') return state;
  if (action === 'select-writer' && writer !== state.writer) {
    return {
      ...state, writer, writerWitness: null,
      message: 'Writer assumption changed. Apply a new edit to observe how this writer updates the fields.',
    };
  }
  if (state.phase === 'Earlier reads') {
    return action === 'expand'
      ? { ...state, phase: 'Expanded', message: 'The integer field exists and has no values yet.' }
      : state;
  }
  switch (action) {
    case 'copy':
      return {
        ...state, compared: false,
        rows: state.rows.map(row => ({ ...row, candidate: Number(row.earlier) })),
        message: 'Copied the current text by key. Compare the new observations before read promotion.',
      };
    case 'edit': {
      const row = state.rows.find(row => row.key === 'R2');
      // Choose a value that visibly changes both fields even after a sequence of old-only edits.
      const days = [9, 11, 13].find(days => String(days) !== row.earlier && days !== row.candidate);
      const compatible = state.writer === 'compatible';
      return {
        ...state, compared: false,
        writerWitness: compatible ? 'R2 → ' + days + ' days in both fields' : null,
        rows: state.rows.map(row => row.key === 'R2'
          ? { ...row, earlier: String(days), candidate: compatible ? days : row.candidate }
          : row),
        message: compatible ? 'Observed R2 change in both fields. Compare by key again.' : 'Observed R2 change in text only.',
      };
    }
    case 'compare':
      return { ...state, compared: true, message: 'Compared each key at the current simulation step.' };
    case 'promote': {
      if (!state.compared) return { ...state, message: 'Promotion held. Obtain a current comparison first.' };
      const comparison = compareNoticeData(state.rows);
      if (comparison.some(row => row.status === 'Divergence')) {
        return { ...state, message: 'Promotion blocked. The fields differ for at least one key.' };
      }
      if (comparison.some(row => row.status === 'Indeterminate')) {
        return { ...state, message: 'Promotion held. At least one integer value is missing.' };
      }
      if (state.writer !== 'compatible') {
        return { ...state, message: 'Promotion blocked. An earlier writer can still bypass the integer field.' };
      }
      if (!state.writerWitness) {
        return { ...state, message: 'Promotion held. Observe a compatible writer edit under the current writer assumption.' };
      }
      return { ...state, phase: 'Candidate reads', message: 'Read promotion approved. The compatible writer changed both fields and the current values match by key.' };
    }
    default:
      return state;
  }
}
