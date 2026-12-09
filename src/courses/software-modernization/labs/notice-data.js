export const initialNoticeData = {
  phase: 'Earlier reads',
  rows: [
    { key: 'R1', earlier: '00', candidate: null },
    { key: 'R2', earlier: '7', candidate: null },
    { key: 'R3', earlier: '14', candidate: null },
  ],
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
  if (state.phase === 'Earlier reads') {
    return action === 'expand'
      ? { ...state, phase: 'Expanded', message: 'The integer field exists and has no values yet.' }
      : state;
  }
  if (state.phase === 'Candidate reads') return state;

  switch (action) {
    case 'copy':
      return {
        ...state, compared: false,
        rows: state.rows.map(row => ({ ...row, candidate: Number(row.earlier) })),
        message: 'Copied the current text by key. Compare the new observations before read promotion.',
      };
    case 'edit':
      return {
        ...state, compared: false,
        rows: state.rows.map(row => row.key === 'R2'
          ? { ...row, earlier: '9', candidate: writer === 'compatible' ? 9 : row.candidate }
          : row),
        message: writer === 'compatible' ? 'R2 was updated in both fields.' : 'R2 was updated in text only.',
      };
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
      if (writer !== 'compatible') {
        return { ...state, message: 'Promotion blocked. An earlier writer can still bypass the integer field.' };
      }
      return { ...state, phase: 'Candidate reads', message: 'Read promotion approved. The tested writer maintains both fields.' };
    }
    default:
      return state;
  }
}
