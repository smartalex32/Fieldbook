import React, { useState } from 'react';
import { Lab, Plot, Select, number, primary, secondary, warning } from './LabParts.jsx';
import { compositeEcho } from '../content/composite-case.js';
import { echoDelays, echoDepth } from './models.js';

export const echoChoices = [
  ['available', 'Distinct early return'], ['missing', 'Return missing'], ['wall', 'Overlap with back wall'], ['late', 'Late return outside section'],
];

export const echoMessages = {
  localised: 'In-section indication. Reflector identity is open.',
  missing: 'No echo delay recorded. Depth is unavailable.',
  wall: 'Arrival overlaps the back wall. A separate depth is unavailable.',
  outside: 'The inferred path falls outside the section. In-part depth is unavailable.',
  invalid: 'Invalid input. Depth is unavailable.',
};

export function EchoPlot({ echo }) {
  const delay = echoDelays[echo];
  const { status } = echoDepth(delay);
  const back = 2 * compositeEcho.thickness / compositeEcho.speed;
  return <Plot axes={{ label: 'Synthetic pulse-echo timings for a 25 mm plate. ' + echoMessages[status],
    xLabel: 'Corrected time (µs)', yLabel: 'Illustrative height', xDomain: [0, 24], yDomain: [0, 1.1],
    xTicks: [0, 6, 12, 18, 24], yTicks: [0, 0.5, 1] }}
    caption="Mark heights are assigned for illustration. Wall gives the predicted back-wall time. A filled dot marks a separate arrival in time. Wall + return marks coincident timing at 16⅔ µs.">
    {(x, y) => <>
      <line x1={x(back)} x2={x(back)} y1={y(0)} y2={y(0.9)} stroke={status === 'wall' ? warning : secondary} strokeWidth="2" />
      <text x={x(back)} y={y(1.02)} textAnchor="middle">{status === 'wall' ? 'Wall + return' : 'Wall'}</text>
      {delay != null && status !== 'wall' && <g>
        <line x1={x(delay)} x2={x(delay)} y1={y(0)} y2={y(0.65)}
          stroke={status === 'localised' ? primary : warning} strokeWidth="2" />
        <circle cx={x(delay)} cy={y(0.65)} r="4" fill={status === 'localised' ? primary : warning} />
        <text x={x(delay)} y={y(0.53)} textAnchor="middle">{status === 'outside' ? 'Late return' : 'Echo'}</text>
      </g>}
    </>}
  </Plot>;
}

export default function Ultrasound({ echo = 'available' }) {
  const [view, setView] = useState(Object.hasOwn(echoDelays, echo) ? echo : 'available');
  const delay = echoDelays[view];
  const result = echoDepth(delay);
  return <Lab controls={<Select label="Echo evidence" value={view} change={setView} choices={echoChoices} />}
    metrics={[
      ['Corrected echo time', delay == null ? 'Unavailable' : number(delay, 5) + ' µs'],
      ['Localised depth', result.depth == null ? 'Unavailable' : number(result.depth) + ' mm'],
      ['Section thickness', compositeEcho.thickness + ' mm'],
    ]}
    status={result.status === 'localised' ? undefined : echoMessages[result.status]}
    headers={['Evidence', 'Value', 'Basis']}
    rows={[
      ['Speed', '3.0 mm/µs', 'Assigned synthetic through-thickness speed'],
      ['Back wall', '16⅔ µs', 'Predicted reference for 25 mm'],
      ['Recorded echo', delay == null ? 'Missing' : view === 'wall' ? '16⅔ µs' : delay + ' µs', 'Synthetic corrected time'],
      ['Depth', result.depth == null ? 'Unavailable' : number(result.depth) + ' mm', 'Half of the single straight round-trip path'],
      ['Speed check at 10 µs', '14.5–15.5 mm', 'Sensitivity at 2.9–3.1 mm/µs; no coverage probability assigned'],
    ]}
    interpretation="A depth estimate requires a normal straight path, known through-thickness speed and a separate return inside the part. A repeat with controlled coupling and a matched reference helps test which reflector produced it.">
    <EchoPlot echo={view} />
  </Lab>;
}
