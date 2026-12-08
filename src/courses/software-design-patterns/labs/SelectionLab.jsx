import React, { useReducer } from 'react';
import { emptySelection, selectStation, visibleStations } from './selection-model.js';

function Picker({ visible, state, dispatch }) {
  return (
    <>
      <label><input type="checkbox" checked={state.freshOnly} onChange={event => dispatch({ type: 'filter', freshOnly: event.target.checked })} /> Fresh stations only</label>
      <p>
        <label>Station{' '}
          <select value={state.selectedId} onChange={event => dispatch({ type: 'select', id: event.target.value })}>
            <option value="">Choose a station</option>
            {visible.map(({ id }) => <option key={id}>{id}</option>)}
          </select>
        </label>
      </p>
    </>
  );
}

function Detail({ station }) {
  return (
    <p aria-live="polite">
      <strong>Detail panel.</strong>{' '}{station ? `${station.id} · ${station.fresh ? 'Fresh' : 'Stale'}` : 'No station selected.'}
    </p>
  );
}

export default function SelectionLab() {
  const [state, dispatch] = useReducer(selectStation, emptySelection);
  const visible = visibleStations(state);

  return (
    <>
      <p>The stations stay fresh or stale throughout this lab. The picker and detail panel share one selection.</p>
      <Picker visible={visible} state={state} dispatch={dispatch} />
      <Detail station={visible.find(({ id }) => id === state.selectedId)} />
    </>
  );
}
