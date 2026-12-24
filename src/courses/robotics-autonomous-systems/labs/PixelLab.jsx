import React, { useState } from 'react';
import { pixelOffset } from './evidence.js';
import {
  Arrow, c, ChipToggle, ControlGroup, Drawing, inUnit, Lab, Label, Legend, Metrics, PlotStage, Slider, StagePair, Target, tone,
} from './LabParts.jsx';

function CameraImage({ column }) {
  return <Drawing height={width => Math.min(width - 28, 340) * 0.75 + 56} maxWidth={440} label={`Camera image 640 pixels wide. The marker is at column ${column}.`}>
    {width => {
      const w = Math.min(width - 28, 340);
      const [x, y, h] = [(width - w) / 2, 8, w * 0.75];
      const at = x + column / 640 * w;
      const row = y + h * 250 / 480;
      return <>
        <rect x={x} y={y} width={w} height={h} fill={tone.world} fillOpacity=".08" stroke={tone.world} strokeWidth="2" />
        <path d={`M${x} ${y + h * 0.62}H${x + w}`} stroke={tone.world} strokeWidth="1.6" />
        <path d={`M${x + w / 2} ${y}V${y + h}`} stroke={tone.world} strokeWidth="1.6" strokeDasharray="4 4" />
        <path d={`M${at} ${row}V${y + h * 0.8}`} stroke={c.ink} strokeWidth="4" />
        <rect x={at - 11} y={row - 11} width="22" height="22" rx="2" fill={c.plot} stroke={tone.wanted} strokeWidth="3" />
        <circle cx={at} cy={row} r="4" fill={tone.wanted} />
        <Label x={x} y={y + h + 20} anchor="start" size={13} mono tone={c.muted}>0</Label>
        <Label x={x + w / 2} y={y + h + 20} size={13} mono tone={c.muted}>320</Label>
        <Label x={x + w} y={y + h + 20} anchor="end" size={13} mono tone={c.muted}>640</Label>
        <Label x={x + w / 2} y={y + h + 38} size={13}>pixel column</Label>
      </>;
    }}
  </Drawing>;
}

function Overhead({ column, depth, known }) {
  return <Drawing height={300} maxWidth={440} label={known ? `Seen from above the marker is ${inUnit('m')(depth)} ahead and ${inUnit('m')(pixelOffset(column, depth))} to the right.` : 'Seen from above the marker could be anywhere along the ray.'}>
    {width => {
      const s = Math.min(58, (width / 2 - 14) / 2.6);
      const [ox, oy] = [width / 2, 268];
      const at = metres => [ox + pixelOffset(column, metres) * s, oy - metres * s];
      const plane = 0.55 * s;
      const point = at(depth);
      return <>
        <path d={`M${ox} ${oy}L${ox - 0.64 * 4 * s} ${oy - 4 * s}M${ox} ${oy}L${ox + 0.64 * 4 * s} ${oy - 4 * s}`} stroke={tone.world} strokeWidth="1.4" />
        <path d={`M${ox} ${oy}V${oy - 4.1 * s}`} stroke={tone.world} strokeWidth="1.4" strokeDasharray="4 4" />
        <path d={`M${ox - 0.64 * plane} ${oy - plane}H${ox + 0.64 * plane}`} stroke={tone.world} strokeWidth="4" />
        <path d={`M${ox} ${oy}L${at(4).join(' ')}`} stroke={tone.sensed} strokeWidth={known ? 1.6 : 7} strokeOpacity={known ? 1 : 0.35} strokeDasharray={known ? '5 4' : undefined} />
        <rect x={ox - 14} y={oy - 2} width="28" height="20" rx="3" fill={tone.body} fillOpacity=".25" stroke={tone.body} strokeWidth="2" />
        <circle cx={ox + pixelOffset(column, 0.55) * s} cy={oy - plane} r="4.5" fill={tone.sensed} stroke={c.plot} strokeWidth="1.4" />
        {known ? <>
          <path d={`M${ox} ${oy}L${point.join(' ')}`} stroke={tone.sensed} strokeWidth="3" />
          {Math.abs(point[0] - ox) > 12 && <Arrow x1={ox} y1={point[1]} x2={point[0]} y2={point[1]} color={tone.wanted} width={2.4} />}
          <Target x={point[0]} y={point[1]} />
        </> : <Label x={at(2.4)[0]} y={at(2.4)[1]} size={18} tone={tone.fault}>?</Label>}
        <Label x={8} y={oy + 14} anchor="start" size={13} tone={tone.body}>camera</Label>
        <Label x={8} y={20} anchor="start" size={13} tone={c.muted}>4 m away</Label>
      </>;
    }}
  </Drawing>;
}

export default function PixelLab() {
  const [column, setColumn] = useState(420);
  const [depth, setDepth] = useState(2);
  const [known, setKnown] = useState(true);
  const offset = pixelOffset(column, depth);
  return <Lab caption="The pixel column decides the direction of the ray. Depth decides how far to go along it. Turn the depth reading off and the marker could be anywhere on the ray.">
    <StagePair>
      <PlotStage formula="what the camera sees"><CameraImage column={column} /></PlotStage>
      <PlotStage formula="the same scene from above" status={known ? 'position known' : 'direction only'} tone={known ? 'success' : 'danger'}><Overhead column={column} depth={depth} known={known} /></PlotStage>
    </StagePair>
    <Legend items={[['Ray through the pixel', tone.sensed], ['Marker and its sideways offset', tone.wanted]]} />
    <ChipToggle label="Depth reading available" checked={known} onChange={setKnown} />
    <ControlGroup title="Measurement">
      <Slider name="Marker pixel column" value={column} min={0} max={640} step={10} onChange={setColumn} />
      {known && <Slider name="Depth" value={depth} min={0.5} max={4} step={0.1} onChange={setDepth} format={inUnit('m', 1)} />}
    </ControlGroup>
    <Metrics items={[['Pixels from the centre', String(column - 320).replace('-', '−')], ['Slope of the ray', inUnit('')((column - 320) / 500).trim()], ['Sideways offset X', known ? inUnit('m')(offset) : 'unknown']]} />
  </Lab>;
}
