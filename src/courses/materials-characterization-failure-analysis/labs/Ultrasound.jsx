import React, { useState } from 'react';
import { Arrow, DualStage, Lab, PlaybackBar, Plot, PlotStage, Schematic, Select, Tag, Text, number, primary, secondary, tone, usePlayhead, warning } from './LabParts.jsx';
import { compositeEcho } from '../content/composite-case.js';
import { echoDelays, echoDepth } from './models.js';

export const echoChoices = [
  ['available', 'Distinct early return'], ['missing', 'Return missing'], ['wall', 'Overlap with back wall'], ['late', 'Late return outside section'],
];

export const echoMessages = {
  localised: 'In-section indication. Reflector identity is open.',
  missing: 'No echo delay recorded. Depth is unavailable.',
  wall: 'Arrival overlaps the back wall. A separate depth is unavailable.',
  outside: 'The inferred path falls outside the section. In-part depth is unavailable. No echo appears at 10 µs, so this trace alone does not show a repeat.',
  invalid: 'Invalid input. Depth is unavailable.',
};

const back = 2 * compositeEcho.thickness / compositeEcho.speed;
const top = 68;
const bottom = 218;
const statusLabel = {
  localised: 'Separate return', missing: 'No delay', outside: 'Beyond wall', wall: 'Coincident', invalid: 'Invalid delay',
};

// Trace a normal pulse with the two legs offset horizontally for clarity.
function PulsePath({ x, depth, time, color, dashed }) {
  const length = depth * (bottom - top) / compositeEcho.thickness;
  const duration = 2 * depth / compositeEcho.speed;
  const progress = time / duration;
  const y = top + length * (1 - Math.abs(2 * progress - 1));
  return <>
    <Arrow x1={x - 9} y1={top + 3} x2={x - 9} y2={top + length - 3} color={color} dashed={dashed} />
    <Arrow x1={x + 9} y1={top + length - 3} x2={x + 9} y2={top + 3} color={color} dashed={dashed} />
    {progress <= 1 && <rect x={x + (progress < 0.5 ? -17 : 1)} y={y - 3} width={16} height={6} rx={2} fill={color} />}
  </>;
}

export function EchoPlot({ echo }) {
  const delay = echoDelays[echo];
  const { status, depth } = echoDepth(delay);
  const clock = usePlayhead({ duration: 24, rate: 4, step: 2, startAtEnd: true });
  const wallTone = status === 'wall' ? warning : secondary;
  return <DualStage>
    <PlotStage formula="Depth = speed × time ÷ 2" status={statusLabel[status]} tone={depth == null ? 'signal' : 'primary'}
      captionLeft="Section through the plate. Paths are drawn side by side to show both directions.">
      <Schematic width={386} height={266} label={`Normal pulse from face A through a ${compositeEcho.thickness} mm plate. ${depth == null ? echoMessages[status] : 'Separate return at ' + depth + ' mm.'}`}>
        <rect x="38" y={top} width="278" height={bottom - top} fill={tone.primary} fillOpacity=".08" stroke={tone.axis} strokeWidth="1.5" />
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${(i + 1) * compositeEcho.thickness / 10 === depth ? 96 : 38} ${top + (i + 1) * 15}H316`} stroke={tone.axis} opacity=".25" />)}
        <path d="M169 0v16" stroke={tone.axis} strokeWidth="4" />
        <rect x="96" y="16" width="146" height="44" rx="6" fill={tone.card} stroke={tone.axis} strokeWidth="2" />
        <rect x="96" y="58" width="146" height="9" fill={tone.primary} fillOpacity=".6" />
        <Text x={169} y={42}>Transducer</Text>
        <Text x={40} y={57} anchor="start">Face A</Text>
        <path d="M38 218H316" stroke={wallTone} strokeWidth="4" />
        <PulsePath x={214} depth={compositeEcho.thickness} time={clock.time} color={wallTone} dashed="6 3" />
        {depth != null && <>
          <path d={`M98 ${top + depth * (bottom - top) / compositeEcho.thickness}h62`} stroke={primary} strokeWidth="5" strokeLinecap="round" />
          <PulsePath x={128} depth={depth} time={clock.time} color={primary} />
          <Text x={90} y={top + depth * (bottom - top) / compositeEcho.thickness + 5} anchor="end" fill={primary}>{depth} mm</Text>
        </>}
        <Arrow x1={328} y1={top + 3} x2={328} y2={bottom - 3} doubleEnded color={tone.axis} width={1.5} />
        <Text x={356} y={147}>{compositeEcho.thickness} mm</Text>
        <Text x={180} y={243} fill={wallTone}>Face B · back wall</Text>
      </Schematic>
      <div className="characterization-stage-foot">
        <PlaybackBar playing={clock.playing} onTogglePlay={clock.toggle} onReset={clock.reset} onStep={clock.step}
          stepLabel="+2 µs" readout={clock.time.toFixed(1) + ' µs'} />
      </div>
    </PlotStage>
    <PlotStage formula="Pulse-echo A-scan" status={compositeEcho.speed + ' mm/µs'} captionLeft="The dashed cursor tracks the pulse clock.">
      <Plot axes={{ label: 'Synthetic pulse-echo timings for a 25 mm plate. ' + echoMessages[status],
        xLabel: 'Corrected time (µs)', yLabel: 'Illustrative height', xDomain: [0, 24], yDomain: [0, 1.1],
        xTicks: [0, 12, 24], yTicks: [0, 0.5, 1] }}
        caption="Mark heights are assigned for illustration. Wall gives the predicted back-wall time. A filled dot marks a separate arrival in time. Wall + return marks coincident timing at 16⅔ µs.">
        {(x, y) => <>
          <path d={`M${x(clock.time)} ${y(0)}V${y(1.1)}`} stroke={tone.muted} strokeDasharray="3 3" strokeWidth="1.6" />
          <line x1={x(back)} x2={x(back)} y1={y(0)} y2={y(0.9)} stroke={wallTone} strokeWidth="2.5" />
          <Tag x={x(back) + 3} y={y(1.02)} fill={wallTone}>{status === 'wall' ? 'Wall + return' : 'Wall'}</Tag>
          {delay != null && status !== 'wall' && <g>
            <line x1={x(delay)} x2={x(delay)} y1={y(0)} y2={y(0.65)}
              stroke={status === 'localised' ? primary : warning} strokeWidth="2.5" />
            <circle cx={x(delay)} cy={y(0.65)} r="4" fill={status === 'localised' ? primary : warning} />
            <Tag x={x(delay)} y={y(0.76)} fill={status==='outside'?warning:primary}>{status === 'outside' ? 'Late' : 'Echo'}</Tag>
          </g>}
        </>}
      </Plot>
    </PlotStage>
  </DualStage>;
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
