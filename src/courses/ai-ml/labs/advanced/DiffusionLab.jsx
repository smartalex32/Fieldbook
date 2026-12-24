import React, { useMemo, useState } from 'react';
import { ControlGroup, PlaybackBar, PlotStage, Segmented, StagePair, usePlayhead } from '../../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../../components/lab/SystemFigure.jsx';
import { Chart, Curve, Pixels, sample, tone } from '../../drawing.jsx';
import { fixed, MlLab, percent, roughPercent } from '../parts.jsx';
import { addNoise, pictures, reversePath, signalRetention } from './generative-models.js';
import { normal, randomSource } from './numerics.js';

const names = Object.keys(pictures);
const library = Object.values(pictures);
const noiseFor = start => {
  const random = randomSource(start * 5077 + 31);
  return Array.from({ length: 64 }, () => normal(random));
};
const closest = values => names.reduce((best, name) => {
  const distance = pictures[name].reduce((sum, value, index) => sum + (value - values[index]) ** 2, 0);
  return distance < best.distance ? { name, distance } : best;
}, { distance: Infinity }).name;

export default function DiffusionLab() {
  const [picture, setPicture] = useState('ring');
  const [start, setStart] = useState(2);
  const [schedule, setSchedule] = useState('Cosine');
  const play = usePlayhead({ duration: 100, rate: 14, step: 5, initial: 45 });
  const step = Math.round(play.time);
  const noise = useMemo(() => noiseFor(start), [start]);
  const path = useMemo(() => reversePath(library, noise, schedule), [noise, schedule]);
  const retained = signalRetention(step, schedule);
  const left = 100 - step;
  const made = closest(path[0]);
  return <MlLab quiet={play.playing}
    message={step === 0 ? 'On the left the picture is clean. On the right there is only noise, and nothing has been removed yet.'
      : step === 100 ? `The right side started as noise and ended as a clean ${made}. Another starting noise can end as another picture.`
        : `The left picture keeps ${roughPercent(retained)} of its original signal power. The right one has ${left} steps of noise left to remove.`}
    metrics={[
      ['Picture multiplied by', fixed(Math.sqrt(retained), 3)],
      ['Noise multiplied by', fixed(Math.sqrt(1 - retained), 3)],
      ['Signal-to-noise ratio (SNR)', retained > 0.9999 ? 'no noise yet' : fixed(retained / (1 - retained), 2)],
      ['Right side is heading for', made],
    ]}
    caption="The lab knows its four pictures (ring, cross, arrow and bars), so it can work out the best guess of the noise exactly. A real model has to learn that guess from many pictures, and it can produce pictures that were not in its training data.">
    <StagePair>
      <PlotStage formula="training: add noise" status={`Step ${step}`} tone="signal">
        <Drawing height={width => Math.min(width - 40, 230) + 40} maxWidth={420} label={`The ${picture} after ${step} of 100 noise steps. ${percent(retained)} of the signal power is left.`}>
          {width => {
            const size = Math.min(width - 40, 230);
            return <><Pixels x={(width - size) / 2} y={8} size={size} values={addNoise(pictures[picture], noise, retained)} stroke={tone.limit} /><Label x={width / 2} y={size + 29} size={13} tone={tone.limit}>{roughPercent(retained)} of the signal power left</Label></>;
          }}
        </Drawing>
      </PlotStage>
      <PlotStage formula="generating: remove noise" status={`${left} steps left`} tone="success">
        <Drawing height={width => Math.min(width - 40, 230) + 40} maxWidth={420} label={`Generation from starting noise ${start} with ${left} steps left. It ends as the ${made}.`}>
          {width => {
            const size = Math.min(width - 40, 230);
            return <><Pixels x={(width - size) / 2} y={8} size={size} values={path[left]} stroke={tone.model} /><Label x={width / 2} y={size + 29} size={13} tone={tone.model}>started as pure noise</Label></>;
          }}
        </Drawing>
      </PlotStage>
    </StagePair>
    <PlotStage formula="how fast the picture disappears" status={schedule}>
      <Drawing height={190} maxWidth={700} label={`Signal power left at each step for the linear and cosine schedules. ${percent(retained)} at step ${step}.`}>
        {width => <Chart box={[52, 32, width - 16, 138]} xDomain={[0, 100]} yDomain={[0, 1.03]} xTicks={[0, 25, 50, 75, 100]} yTicks={[[0, '0%'], [0.5, '50%'], [1, '100%']]} xLabel="noise step" yLabel="signal power left">
          {(x, y) => <>
            {['Linear', 'Cosine'].map(name => <Curve key={name} points={sample(at => signalRetention(Math.round(at), name), 0, 100, 100)} x={x} y={y} stroke={name === schedule ? tone.limit : c.axis} width={name === schedule ? 3 : 1.6} dash={name === schedule ? undefined : '5 4'} />)}
            <circle cx={x(step)} cy={y(retained)} r="7" fill={tone.limit} stroke={c.plot} strokeWidth="2" />
          </>}
        </Chart>}
      </Drawing>
    </PlotStage>
    <Legend items={[['Adding noise', tone.limit], ['Removing noise', tone.model], ['Other schedule', c.axis, 'dashed']]} />
    <PlaybackBar playing={play.playing} onTogglePlay={play.toggle} onStep={play.step} onReset={play.reset} stepLabel="Next 5 steps" />
    <ControlGroup title="Noise">
      <Slider name="Steps taken" value={step} min={0} max={100} onChange={play.seek} />
      <Segmented label="Noise schedule" value={schedule} onChange={setSchedule} options={[['Linear', 'Linear'], ['Cosine', 'Cosine']]} />
    </ControlGroup>
    <ControlGroup title="Pictures">
      <Segmented label="Left: picture to cover" value={picture} onChange={setPicture} options={names.map(name => [name, name[0].toUpperCase() + name.slice(1)])} />
      <Slider name="Right: starting noise" value={start} min={1} max={8} onChange={setStart} />
    </ControlGroup>
  </MlLab>;
}
