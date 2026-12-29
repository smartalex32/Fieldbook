import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Dot, Label, Line } from '../figures/parts.jsx';
import { upCorrection } from './evidence-model.js';
import Experiment from './Experiment.jsx';

const metres = x => (x > 0 ? '+' : '') + x + ' m';
const y = v => 167 - 4.8 * v;

export default function RangeFitLab() {
  const [residual, setResidual] = useState(12);
  const up = upCorrection(residual);
  return <Experiment title="Up correction" height={328} status={metres(up)}
    description={'Up correction ' + metres(up) + ' at a fixed east coordinate.'}
    controls={<Slider name="Range residual" min={-20} max={20} value={residual} format={metres} onChange={setResidual} />}
    result={(up === 0 ? 'The observed range matches the prediction.' : 'The measured range is ' + (up > 0 ? 'longer. Move up.' : 'shorter. Move down.')) + ' Each metre upwards adds about 0.8 m to the range.'}
    items={[['Observed minus predicted', metres(residual)], ['East correction', '0 m'], ['Up correction', metres(up)]]}>
    <Label x={200} y={23}>Height change (m)</Label>
    <Line from={[155,y(-25)]} to={[155,y(25)]} color={c.muted} width={3} />
    {[-25,-15,0,15,25].map(v=><g key={v}>
      <Line from={[143,y(v)]} to={[166,y(v)]} />
      <Label x={130} y={y(v)+6} anchor="end">{v}</Label>
    </g>)}
    <Line from={[155,y(0)]} to={[276,y(0)]} dash="4 4" />
    {up!==0 && <Arrow x1={196} y1={y(0)} x2={196} y2={y(up)} color={c.accent} width={3} head={Math.min(10,Math.abs(up)*3)} />}
    <Dot at={[155,y(up)]} r={7} />
    <Label x={226} y={y(up)+5} anchor="start">{metres(up)}</Label>
    <Label x={200} y={315}>East held fixed</Label>
  </Experiment>;
}
