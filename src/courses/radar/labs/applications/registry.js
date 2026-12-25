import { lazy } from 'react';

const group = (load, titles) => Object.fromEntries(Object.entries(titles).map(([id, [title, name]]) => [
  id, { title, Component: lazy(async () => ({ default: (await load())[name] })) },
]));

/** Labs of units 9 to 15. Each ID is a lesson ID, or a shared lab that only these lessons use. */
export const applicationLabs = {
  ...group(() => import('./ArrayLabs.jsx'), {
    'digital-beamforming-adaptive': ['Blind to one beacon', 'BeaconLab'],
    'moving-platform-clutter': ['Still ground seen from a moving radar', 'MovingGroundLab'],
    'mimo-virtual-apertures': ['Virtual positions and sidelobes', 'VirtualArrayLab'],
    imaging: ['Focus two reflectors', 'FocusLab'],
  }),
};
