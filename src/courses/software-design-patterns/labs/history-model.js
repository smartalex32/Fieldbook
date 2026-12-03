export const historyLimit = 20;

function blankHistory() {
  return {
    shape: { x: 16, width: 36, colour: 'blue' },
    past: [],
    future: [],
  };
}

// All geometry is in editor units. Valid moves wrap in a 0–71 unit track.
export function editHistory(history, action) {
  const { shape, past, future } = history;

  switch (action) {
    case 'clear':
      return { shape, past: [], future: [] };
    case 'undo': {
      const entry = past.at(-1);
      return entry
        ? { shape: entry.before, past: past.slice(0, -1), future: [...future, entry] }
        : history;
    }
    case 'redo': {
      const entry = future.at(-1);
      return entry
        ? { shape: entry.after, past: [...past, entry], future: future.slice(0, -1) }
        : history;
    }
    default: {
      const after = editShape(shape, action);
      if (after === shape) return history;
      const entry = { action, before: shape, after };
      return { shape: after, past: [...past, entry].slice(-historyLimit), future: [] };
    }
  }
}

function editShape(shape, action) {
  switch (action) {
    case 'move':
      return { ...shape, x: (shape.x + 12) % 72 };
    case 'resize':
      return { ...shape, width: shape.width === 36 ? 54 : 36 };
    case 'recolour':
      return { ...shape, colour: shape.colour === 'blue' ? 'gold' : 'blue' };
    default:
      return shape;
  }
}

export function initialHistory() {
  return ['move', 'resize', 'recolour'].reduce(editHistory, blankHistory());
}
