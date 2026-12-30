import React, { useState } from 'react';
import { Rail } from '../figures/foundations.jsx';
import { Lab, Slider } from './GeometryLab.jsx';
import { rail } from './constructions.js';

export default function RailLab() {
  const [x, setX] = useState(5);
  const { t, closest, length } = rail(x);
  const outside = t < 0 || t > 1;
  const finding = outside
    ? 'The foot F falls beyond the rail. Fix the cable at ' + (t < 0 ? 'A' : 'B') + ' instead.'
    : 'The perpendicular lands on the rail. The shortest cable runs straight down.';
  return (
    <Lab
      formula="Rail from 0 to 4 m"
      status={outside ? 'Clamped' : 'Foot on rail'}
      controls={<Slider name="P x (m)" min={-2} max={6} value={x} onChange={setX} />}
      finding={finding}
      items={[
        ['Fraction along the rail', t],
        ['Fixing x', closest[0] + ' m'],
        ['Cable length', length.toFixed(3) + ' m'],
      ]}
      note="One straight rail. P stays 3 m above its line. The ring marks the nearest fixing. The calculation ignores sag."
    >
      <svg viewBox="0 0 400 244" role="img" aria-label={finding + ' Fixing at ' + closest[0] + ' m.'}>
        <Rail x={x} />
      </svg>
    </Lab>
  );
}
