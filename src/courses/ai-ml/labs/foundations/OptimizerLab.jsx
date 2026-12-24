import React, { useMemo, useState } from 'react';
import { ControlGroup, PlaybackBar, PlotStage, Segmented, StagePair, usePlayhead } from '../../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../../components/lab/PlotKit.jsx';
import { Arrow, c, Drawing, Label, Wire } from '../../../../components/lab/SystemFigure.jsx';
import { Chart, Curve, groupTones, tone } from '../../drawing.jsx';
import { fixed, magnitude as showLoss, MlLab } from '../parts.jsx';
import { optimizerTrajectories } from './foundation-models.js';

const steps = 50;
const colours = [groupTones[0], groupTones[1], groupTones[3]];
const dashes = [undefined, '7 4', '2 4'];

export default function OptimizerLab() {
  const [kappa, setKappa] = useState(50);
  const [rate, setRate] = useState(0.03);
  const [followed, setFollowed] = useState(0);
  const clock = usePlayhead({ duration: steps, rate: 6, step: 1, initial: 10 });
  const step = Math.floor(clock.time + 1e-6);
  const runs = useMemo(() => optimizerTrajectories(kappa, rate, steps), [kappa, rate]);
  const run = runs[followed];
  const [a, b] = run.points[step];
  const limit = 2 / kappa;
  const lost = Math.abs(a) > 5 || Math.abs(b) > 2;
  const slope = Math.hypot(a, kappa * b);
  const reach = Math.min(1, slope / 8) * 58;
  const atLimit = Math.abs(rate - limit) < 1e-9;
  const plainMessage = atLimit ? `The rate is exactly ${fixed(limit, 3)}. The steep weight jumps from side to side and never settles.`
    : rate > limit ? `The rate is above ${fixed(limit, 3)}, so each step across the steep direction lands further out.`
      : slope <= 1e-3 ? 'The ground is flat here, so there is no downhill left. Gradient descent has arrived.'
        : kappa <= 2 ? 'The bowl is nearly round, so straight downhill points almost straight at the lowest point.'
          : kappa * Math.abs(b) > Math.abs(a) ? 'The arrow points straight downhill. Here that is mostly across the narrow valley, not along it.'
            : 'The arrow now points mostly along the valley. The slope is gentler there, so each step gets shorter.';
  const message = followed === 0 ? plainMessage
    : followed === 1 && rate > 3.8 / kappa ? 'This rate is too high even for momentum. Each swing across the valley is wider than the last.'
      : lost ? 'The path has left the drawing. The loss chart still follows it.'
        : slope <= 1e-3 ? `The ground is almost flat here. ${run.name} is very close to the lowest point.`
          : followed === 1 ? 'Momentum adds past steps together. Moves that switch direction mostly cancel, and moves that agree build up, sometimes past the target.'
            : `Adam scales each direction separately. At first each weight moves by about the learning rate, ${fixed(rate, 3)}, in every step, however steep the slope is.`;
  // The drawn part of the loss axis. A marker beyond it stays at the edge and gets an arrow.
  const power = loss => Math.log10(Math.max(loss, 1e-20));
  return <MlLab quiet={clock.playing} message={message}
    metrics={[
      ...runs.map(({ name, losses }) => [`${name}, loss at step ${step}`, showLoss(losses[step])]),
      ['Gradient descent stays stable below', fixed(limit, 3)],
    ]}
    caption="All three start at the same point and use exact gradients of a simple bowl. The two axes have different scales, so downhill does not look square to the rings. A real loss surface has many more directions and noisy gradients.">
    <Segmented label="Follow" value={followed} onChange={setFollowed} options={[[0, 'Gradient descent'], [1, 'Momentum'], [2, 'Adam']]} />
    <StagePair>
      <PlotStage formula="rings of equal loss" status={`step ${step}`}>
        <Drawing height={270} maxWidth={460} label={`${run.name} at step ${step} is at weights ${fixed(a)}, ${fixed(b)}. The lowest point is at 0, 0.`}>
          {width => <Chart box={[34, 32, width - 12, 226]} xDomain={[-5, 5]} yDomain={[-2, 2]} xTicks={[-4, -2, 0, 2, 4]} yTicks={[-2, -1, 0, 1, 2]} xLabel="weight 1 (shallow)" yLabel="weight 2 (steep)">
            {(x, y) => <>
              {[0.5, 2, 5, 10, 18].map(level => <ellipse key={level} cx={x(0)} cy={y(0)} rx={Math.sqrt(2 * level) * (x(1) - x(0))} ry={Math.sqrt(2 * level / kappa) * (y(0) - y(1))}
                fill="none" stroke={tone.error} strokeOpacity=".5" strokeWidth="1.3" />)}
              <Wire d={`M${x(0) - 7} ${y(0)}h14M${x(0)} ${y(0) - 7}v14`} tone={tone.check} width={3} />
              {runs.map(({ name, points }, index) => <Curve key={name} points={points.slice(0, step + 1)} x={x} y={y} stroke={colours[index]} dash={dashes[index]} width={index === followed ? 3 : 1.6} />)}
              {slope > 1e-3 && <Arrow x1={x(a)} y1={y(b)} x2={x(a) - a / slope * reach} y2={y(b) + kappa * b / slope * reach} color={tone.error} width={3} />}
              <circle cx={x(a)} cy={y(b)} r="7" fill={colours[followed]} stroke={c.plot} strokeWidth="2" />
            </>}
          </Chart>}
        </Drawing>
      </PlotStage>
      <PlotStage formula="loss after each step">
        <Drawing height={270} maxWidth={420} label={`Loss on a logarithmic scale for 50 steps. At step ${step}: ${runs.map(({ name, losses }) => `${name} ${showLoss(losses[step])}`).join(', ')}.`}>
          {width => <Chart box={[54, 32, width - 14, 226]} xDomain={[0, steps]} yDomain={[-6, 4]} xTicks={[0, 10, 20, 30, 40, 50]} yTicks={[[-6, '10⁻⁶'], [-4, '10⁻⁴'], [-2, '0.01'], [0, '1'], [2, '100'], [4, '10⁴']]} xLabel="step" yLabel="loss (each line × 100)"
            over={(x, y) => runs.map(({ name, losses }, index) => {
              const beyond = power(losses[step]) > 4 ? 1 : power(losses[step]) < -6 ? -1 : 0;
              return beyond !== 0 && <Label key={name} x={x(step) + (step > 40 ? -1 : 1) * (14 + index * 12)} y={beyond > 0 ? y(4) + 15 : y(-6) - 6} size={14} tone={colours[index]}>{beyond > 0 ? '↑' : '↓'}</Label>;
            })}>
            {(x, y) => <>
              <Wire d={`M${x(step)} ${y(-6)}V${y(4)}`} tone={c.axis} />
              {runs.map(({ name, losses }, index) => <g key={name}>
                <Curve points={losses.map((loss, at) => [at, Math.max(-7, Math.min(5, power(loss)))])} x={x} y={y} stroke={colours[index]} dash={dashes[index]} width={index === followed ? 3 : 1.8} />
                <circle cx={x(step)} cy={y(Math.max(-6, Math.min(4, power(losses[step]))))} r="5" fill={colours[index]} stroke={c.plot} />
              </g>)}
            </>}
          </Chart>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[...runs.map(({ name }, index) => [name, colours[index], ['solid', 'dashed', 'dotted'][index]]), ['Downhill direction', tone.error], ['Lowest loss', tone.check]]} />
    <PlaybackBar playing={clock.playing} disabled={clock.disabled} onTogglePlay={clock.toggle} onStep={clock.step} onReset={clock.reset} stepLabel="Next step" readout={`Step ${step} of ${steps}`} />
    <ControlGroup title="Valley and step size">
      <Slider name="Steepness ratio (condition number)" value={kappa} min={1} max={50} onChange={setKappa} />
      <Slider name="Learning rate" value={rate} min={0.005} max={0.5} step={0.005} format={value => fixed(value, 3)} onChange={setRate} />
    </ControlGroup>
  </MlLab>;
}
