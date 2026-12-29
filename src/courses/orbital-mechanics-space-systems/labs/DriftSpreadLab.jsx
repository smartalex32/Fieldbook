import React from 'react';
import { PlaybackBar, usePlayhead } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Dot, Label, Line } from '../figures/parts.jsx';
import { axes, Curve, Grid } from '../figures/plots.jsx';
import { driftSpread, speedOffsets } from './evidence-model.js';
import Experiment from './Experiment.jsx';

const plot = axes([0,200,400,600],[0,20,40,60,70],48,364,42,206);
const offset = axes([0,200,400,600],[0,20,40,60],48,364,42,192);
const offsets = speedOffsets(600);

function Key({ entries, y }) {
  return entries.map(([color, text, dash], i) => {
    const x = 18 + i * (370 / entries.length);
    return <g key={text}>
      <Line from={[x,y]} to={[x+34,y]} width={3} color={color} dash={dash} />
      <Label x={x+42} y={y+5} anchor="start" fill={color}>{text}</Label>
    </g>;
  });
}
export default function DriftSpreadLab() {
  const clock = usePlayhead({ initial: 0, duration: 600, rate: 100, step: 200 });
  const seconds = Math.round(clock.time / 10) * 10;
  const {initial, motion, combined} = driftSpread(seconds);
  const lead = offsets[seconds/10][1].toFixed(1)+' m';
  return <Experiment title="Straight-line spread" status={combined.toFixed(2)+' m'} height={615}
    description={'Position contributes 20 m and speed contributes ' + motion + ' m to the straight-line spread. For +0.1 m/s the two-body lead is ' + lead}
    controls={<>
      <Slider name="Prediction time" min={0} max={600} value={seconds} step={10} format={v=>v+' s'} onChange={clock.seek} />
      <PlaybackBar playing={clock.playing} onTogglePlay={clock.toggle} onStep={clock.step} onReset={clock.reset} stepLabel="+200 s" />
    </>}
    result={seconds === 0 ? 'Both paths start together. The initial position spread is 20 m. Step forward to see how much the speed error adds.' : <>In the straight-line estimate, {motion === initial ? 'the two contributions are equal. Combine their squares to get the total spread.' :
      motion > initial ? 'the speed contribution is now larger. It grows with time.' : 'the initial position contributes more than speed so far.'} For a +0.1 m/s error alone, the straight line gives {motion} m and gravity gives a lead of {lead}.</>}
    items={[['Initial position', '20 m'], ['From speed', motion+' m'], ['Combined', combined.toFixed(2)+' m']]}>
    <Grid plot={plot} vertical="Position spread (m)" horizontal="Prediction time (s)" />
    <Curve plot={plot} fn={t=>driftSpread(t).combined} width={3} />
    <Curve plot={plot} fn={()=>initial} color={c.secondary} dash="7 4" />
    <Curve plot={plot} fn={t=>driftSpread(t).motion} color={c.accent} dash="4 4" width={2} />
    <Line from={plot.point([seconds,0])} to={plot.point([seconds,combined])} color={c.ink} />
    <Dot at={plot.point([seconds,combined])} r={6} />
    <Key y={293} entries={[[c.secondary, 'Initial', '7 4'], [c.accent, 'Speed', '4 4'], [c.primary, 'Total']]} />
    <g transform="translate(0 328)">
      <Grid plot={offset} vertical="Lead from +0.1 m/s alone (m)" horizontal="Prediction time (s)" />
      <Curve plot={offset} fn={t=>t*0.1} color={c.accent} dash="4 4" />
      <Curve plot={offset} values={offsets} />
      <Line from={offset.point([seconds,0])} to={offset.point([seconds,motion])} color={c.ink} />
      <Dot at={offset.point([seconds,motion])} color={c.accent} r={6} />
      <Dot at={offset.point(offsets[seconds/10])} r={5} />
      <Key y={271} entries={[[c.accent,'Straight line','4 4'], [c.primary,'Two bodies']]} />
    </g>
  </Experiment>;
}
