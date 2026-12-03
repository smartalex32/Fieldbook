export const stations = [
  { id: 'Hill', fresh: false },
  { id: 'River', fresh: true },
  { id: 'North', fresh: true },
];

export const emptySelection = { freshOnly: false, selectedId: '' };

export function visibleStations({ freshOnly }) {
  return freshOnly ? stations.filter(station => station.fresh) : stations;
}

export function selectStation(state, action) {
  switch (action.type) {
    case 'filter': {
      const next = { ...state, freshOnly: action.freshOnly };
      return visibleStations(next).some(({ id }) => id === next.selectedId)
        ? next
        : { ...next, selectedId: '' };
    }
    case 'select':
      return action.id === '' || visibleStations(state).some(({ id }) => id === action.id)
        ? { ...state, selectedId: action.id }
        : state;
    default:
      return state;
  }
}
