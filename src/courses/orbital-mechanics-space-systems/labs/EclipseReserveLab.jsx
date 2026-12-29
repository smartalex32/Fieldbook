import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Dot, Label, Line } from '../figures/parts.jsx';
import { axes, Curve, Grid } from '../figures/plots.jsx';
import Experiment from './Experiment.jsx';
import { reserve } from './mission-model.js';

const plot = axes([0,12,24,36,48], [0,10,20,30,40,50], 54, 372, 51, 243);
const wh = number => Number(number.toFixed(2)) + ' Wh';

export default function EclipseReserveLab() {
  const [minutes, setMinutes] = useState(32);
  const { nominal, delivered } = reserve(minutes);
  return <Experiment title="Capacity needed" height={349} status={wh(nominal)}
    description={wh(delivered) + ' delivered from ' + wh(nominal) + ' nominal capacity.'}
    controls={<Slider name="Minutes in eclipse" value={minutes} min={0} max={48} format={v=>v+' min'} onChange={setMinutes} />}
    result={minutes ? 'Of the installed capacity, 20% stays in reserve and 8% is lost in delivery. The remaining 72% powers the load.' : 'No eclipse energy is needed. Other loads may still require a battery.'}
    items={[['Delivered', wh(delivered)], ['Installed', wh(nominal)], ['Held back or lost', wh(nominal-delivered)]]}>
    <Grid plot={plot} vertical="Energy (Wh)" horizontal="Time in shadow (min)" />
    <Curve plot={plot} fn={t=>reserve(t).nominal} />
    <Curve plot={plot} fn={t=>reserve(t).delivered} color={c.accent} dash="7 4" />
    <Line from={plot.point([minutes,0])} to={plot.point([minutes,nominal])} color={c.ink} dash="3 3" />
    <Dot at={plot.point([minutes,nominal])} r={6} />
    <Dot at={plot.point([minutes,delivered])} color={c.accent} />
    <Line from={[32,325]} to={[76,325]} color={c.primary} width={3} />
    <Label x={87} y={330} anchor="start" fill={c.primary}>Installed</Label>
    <Line from={[216,325]} to={[260,325]} color={c.accent} width={3} dash="7 4" />
    <Label x={271} y={330} anchor="start" fill={c.accent}>Delivered</Label>
  </Experiment>;
}
