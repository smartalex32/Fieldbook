import React, { useState } from 'react';
import { Overlay } from '../figures/polygons.jsx';
import { Lab, Slider } from './GeometryLab.jsx';
import { plots } from './constructions.js';

export default function OverlayLab() {
  const [x, setX] = useState(2);
  const { kind, area } = plots(x);
  const finding = area
    ? 'The common strip is ' + (4 - x) + ' m wide and 2 m tall.'
    : x === 4
      ? 'The plots still share 2 m of fence, even though the area is zero.'
      : 'A 1 m gap separates the plots. They have no point in common.';
  return (
    <Lab
      formula="Common ground"
      status={kind}
      finding={finding}
      controls={<Slider name="Left edge of B (m)" min={0} max={5} value={x} onChange={setX} />}
      items={[
        ['Shared area', area + ' m²'],
        ['Union', 24 - area + ' m²'],
      ]}
      note="Each square on the grid measures 1 m by 1 m. Both rectangular plots include their edges. B slides east without turning."
    >
      <svg viewBox="0 0 400 266" role="img" aria-label={finding}>
        <Overlay x={x} lab />
      </svg>
    </Lab>
  );
}
