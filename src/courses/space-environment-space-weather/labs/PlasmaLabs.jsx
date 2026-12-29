import React, { useState } from 'react';
import { c, Dot, Mark, Line } from '../figures/parts.jsx';
import { debyeLength } from './models.js';
import { Drawing, Experiment, Slider } from './Experiment.jsx';

export function Screening() {
  const [n, set] = useState(1);
  const radius = debyeLength(n * 1e6, 1);
  return (
    <Experiment
      title="Debye length"
      reading={radius.toFixed(2) + ' m'}
      controls={
        <Slider name="Electron density" value={n} min={1} max={9} format={v => v + ' million/m³'} onChange={set} />
      }
      caption="The ring marks one screening length from a positive charge. The field fades gradually beyond it. Only electrons screen the charge here. Their thermal energy stays at 1 eV."
    >
      <Drawing height={237} label={'One screening length is ' + radius.toFixed(2) + ' metres'}>
        {width => (
          <g transform={'translate(' + width / 2 + ' 100)'}>
            <circle r={90} fill="none" stroke={c.axis} strokeDasharray="5 4" />
            <circle r={radius * 12} fill={c.primary} fillOpacity=".12" stroke={c.primary} strokeWidth={2.5} />
            <Line d={'M0 0h' + radius * 12} color={c.primary} />
            <Dot x={0} y={0} r={10} hollow />
            <Mark x={0} y={5}>
              +
            </Mark>
            <Mark x={0} y={121}>
              Dashed radius 7.5 m
            </Mark>
          </g>
        )}
      </Drawing>
    </Experiment>
  );
}
