import React from 'react';
import { PlaybackBar, usePlayhead } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Dot, Label, Line } from '../figures/parts.jsx';
import { axes, Curve, Grid } from '../figures/plots.jsx';
import { driftSpread } from './evidence-model.js';
import Experiment from './Experiment.jsx';

const plot = axes([0,300,600,900,1200],[0,20,60,100,130],52,364,46,263);
export default function DriftSpreadLab() {
  const clock = usePlayhead({ initial: 600, duration: 1200, rate: 100, step: 200 });
  const seconds = Math.round(clock.time / 10) * 10;
  const {initial, motion, combined} = driftSpread(seconds);
  return <Experiment title="Total spread" status={combined.toFixed(2)+' m'} height={380}
    description={'Position contributes 20 m and speed contributes ' + motion + ' m to the spread.'}
    controls={<>
      <Slider name="Prediction time" min={0} max={1200} value={seconds} step={10} format={v=>v+' s'} onChange={clock.seek} />
      <PlaybackBar playing={clock.playing} onTogglePlay={clock.toggle} onStep={clock.step} onReset={clock.reset} stepLabel="+200 s" />
    </>}
    result={motion === initial ? 'The two contributions are equal. Combine their squares to get the total spread.' :
      motion > initial ? 'The speed contribution is now larger. It grows with time.' : 'The initial position contributes more than speed so far.'}
    items={[['Initial position', '20 m'], ['From speed', motion+' m'], ['Combined', combined.toFixed(2)+' m']]}>
    <Grid plot={plot} vertical="Position spread (m)" horizontal="Prediction time (s)" />
    <Curve plot={plot} fn={t=>driftSpread(t).combined} width={4} />
    <Curve plot={plot} fn={()=>initial} color={c.secondary} dash="7 4" />
    <Curve plot={plot} fn={t=>driftSpread(t).motion} color={c.accent} dash="4 4" width={2} />
    <Line from={plot.point([seconds,0])} to={plot.point([seconds,combined])} color={c.ink} />
    <Dot at={plot.point([seconds,combined])} r={6} />
    {[[c.secondary, 'Initial', '7 4'], [c.accent, 'Speed', '4 4'], [c.primary, 'Total']].map(([color, text, dash], i) => <g key={text}>
      <Line from={[21+i*130,347]} to={[61+i*130,347]} width={i===2 ? 4 : i===1 ? 2 : 3} color={color} dash={dash} />
      <Label x={69+i*130} y={352} anchor="start" fill={color}>{text}</Label>
    </g>)}
  </Experiment>;
}
