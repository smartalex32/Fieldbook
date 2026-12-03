import React, { useReducer } from 'react';
import { editHistory, historyLimit, initialHistory } from './history-model.js';

const actions = {
  move: 'Move',
  resize: 'Resize',
  recolour: 'Recolour',
  undo: 'Undo',
  redo: 'Redo',
  clear: 'Clear history',
};

export default function HistoryLab() {
  const [history, dispatch] = useReducer(editHistory, null, initialHistory);
  const { shape, past, future } = history;

  return (
    <>
      <p>One rectangle stores the whole document. Move advances 12 editor units and wraps at 72. At most {historyLimit} edits are kept.</p>
      <svg role="img" aria-label={`Rectangle at x ${shape.x}, width ${shape.width} editor units, ${shape.colour}`} viewBox="0 0 144 52" style={{ width: '100%', maxWidth: '23rem', background: 'var(--plot)' }}>
        <path d="M 6 45 H 138 M 6 42 V 48 M 42 42 V 48 M 78 42 V 48 M 114 42 V 48" stroke="var(--muted)" fill="none" />
        <rect x={shape.x + 6} y="10" width={shape.width} height="27" rx="2" fill={shape.colour === 'blue' ? '#287bd1' : '#bb801a'} />
      </svg>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
        {Object.entries(actions).map(([action, label]) => (
          <button className="button" key={action} type="button" disabled={(action === 'undo' && !past.length) || (action === 'redo' && !future.length)} onClick={() => dispatch(action)}>
            {label}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <p>Position {shape.x} units · Width {shape.width} units · Colour {shape.colour}</p>
        <p><strong>Undo stack · newest first</strong><br />{past.map(entry => actions[entry.action]).reverse().join(' → ') || 'Empty'}</p>
        <p><strong>Redo stack · next first</strong><br />{future.map(entry => actions[entry.action]).reverse().join(' → ') || 'Empty'}</p>
      </div>
    </>
  );
}
