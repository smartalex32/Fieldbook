import React, { useState } from 'react';
import { Dial } from '../figures/corrections.jsx';
import { c, Dot, Label, Line, Ruler } from '../figures/parts.jsx';
import { phaseReading } from './observations.js';
import { Slider } from './views.jsx';
import Experiment from './Experiment.jsx';

export default function PhaseLab({ turns, fraction }) {
  const [whole, setWhole] = useState(turns);
  const [part, setPart] = useState(fraction);
  const { path, degrees } = phaseReading(whole, part);
  const x = (m) => 40 + (m - 22.4) * 320;
  return (
    <Experiment
      title="Path length"
      status={path.toFixed(4) + ' m'}
      height={344}
      description={
        whole + ' whole turns plus ' + part + ' of a cycle places the pointer at ' + degrees.toFixed(1) + ' degrees.'
      }
      controls={
        <>
          <Slider name="Whole turns" value={whole} onChange={setWhole} min={118} max={122} />
          <Slider
            name="Fraction of a turn"
            value={part}
            onChange={setPart}
            min={0}
            max={0.99}
            step={0.01}
            format={(v) => v.toFixed(2)}
          />
        </>
      }
      result={
        'The pointer depends only on the fraction. The whole turns account for ' +
        (whole * 0.19).toFixed(2) +
        ' m of the path.'
      }
      items={[
        ['Pointer', degrees.toFixed(1) + '°'],
        ['Full path', path.toFixed(4) + ' m'],
        ['Fractional part', (part * 0.19).toFixed(4) + ' m'],
      ]}
    >
      <Dial x={200} y={116} fraction={part} r={78} />
      <Label x={200} y={226}>
        {(whole + part).toFixed(2)} turns
      </Label>
      <Line from={[x(22.4), 257]} to={[x(path), 257]} color={c.primary} width={5} />
      <Dot at={[x(path), 257]} r={7} />
      <Ruler x={x} ticks={[22.4, 22.6, 22.8, 23, 23.2, 23.4]} label="Path length (m) · enlarged end" y={274} />
    </Experiment>
  );
}
