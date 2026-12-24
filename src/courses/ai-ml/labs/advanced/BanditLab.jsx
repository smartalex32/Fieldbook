import React, { useMemo, useState } from 'react';
import { ControlGroup, PlaybackBar, PlotStage, Segmented, StagePair, usePlayhead } from '../../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../../components/lab/PlotKit.jsx';
import { Arrow, c, Drawing, Label, Wire } from '../../../../components/lab/SystemFigure.jsx';
import { Chart, Curve, tone } from '../../drawing.jsx';
import { fixed, MlLab, percent } from '../parts.jsx';
import { banditMeans, gradientVariance, trainBandit } from './operations-models.js';

const updates = 200;
const best = banditMeans.indexOf(Math.max(...banditMeans));
const names = ['A', 'B', 'C'];
const signed = value => (value > 0 ? '+' : '') + fixed(value);
const twoPlaces = value => Math.round(value * 100) / 100;

export default function BanditLab() {
  const [withBaseline, setWithBaseline] = useState(true);
  const [noise, setNoise] = useState(1);
  const play = usePlayhead({ duration: updates - 1, rate: 8, step: 1, initial: 20 });
  const at = Math.floor(play.time);
  const learners = useMemo(() => [true, false].map(mode => trainBandit({ noise, withBaseline: mode })), [noise]);
  const run = learners[withBaseline ? 0 : 1];
  // Everything on screen is the state after this try, except the dashed bars, which show the chances before it.
  const { policy, action, reward, baseline, next } = run[at];
  const tries = at + 1;
  const [paid, compared] = [twoPlaces(reward), twoPlaces(baseline)];
  const push = twoPlaces(paid - compared);
  const [was, now] = [policy, next].map(shares => percent(shares[action], 1));
  const moved = was === now ? `hardly changes from ${was}` : `${next[action] > policy[action] ? 'rises' : 'falls'} from ${was} to ${now}`;
  const usual = next.reduce((sum, share, index) => sum + share * banditMeans[index], 0);

  return <MlLab quiet={play.playing}
    message={`Try ${tries}: action ${names[action]} paid ${fixed(paid)}. ${withBaseline ? `The usual pay until then was ${fixed(compared)}, so the push is ${fixed(paid)} − ${compared < 0 ? `(${fixed(compared)})` : fixed(compared)} = ${signed(push)}.` : `With no baseline the push is the whole ${signed(push)}.`} The chance of ${names[action]} ${moved}.`}
    metrics={[
      [`Chance of B, the best action, after try ${tries}`, percent(next[best], 1)],
      [`Average pay after try ${tries}`, fixed(usual)],
      ['Gradient variance, no baseline', fixed(gradientVariance(next, noise, 0), 3)],
      ['Gradient variance, usual pay removed', fixed(gradientVariance(next, noise, usual), 3)],
    ]}
    caption="One situation, three actions and no delayed rewards. The variances describe one more draw from the policy after this try. The second uses the policy’s true average pay as the baseline, while the learner has to estimate it.">
    <StagePair>
      <PlotStage formula="one try moves the chances" status={`Try ${tries}`}>
        <Drawing height={280} maxWidth={440} label={`Action ${names[action]} was tried and paid ${fixed(paid)}. Chances after the try: ${next.map((share, index) => `${names[index]} ${percent(share, 1)}`).join(', ')}.`}>
          {width => {
            const step = (width - 24) / 3;
            const top = share => 150 - share * 112;
            const pay = value => 20 + (Math.min(12, Math.max(-8, value)) + 8) / 20 * (width - 40);
            return <>
              <Wire d={`M12 150H${width - 12}`} />
              {policy.map((share, index) => {
                const x = 12 + (index + 0.5) * step;
                return <g key={index}>
                  <rect x={x - 27} y={top(share)} width="26" height={150 - top(share)} rx="2" fill={c.axis} fillOpacity=".12" stroke={c.axis} strokeDasharray="4 3" />
                  <rect x={x + 1} y={top(next[index])} width="26" height={150 - top(next[index])} rx="2" fill={tone.model} fillOpacity=".45" stroke={tone.model} strokeWidth="1.5" />
                  <Label x={x + 14} y={top(next[index]) - 8} size={13} mono>{fixed(next[index] * 100, 1)}</Label>
                  {index === action && <rect x={x - 32} y="155" width="64" height="24" rx="12" fill={tone.positive} fillOpacity=".18" stroke={tone.positive} strokeWidth="1.8" />}
                  <Label x={x} y={172} size={13} halo="none">{names[index]}</Label>
                </g>;
              })}
              <Label x={12} y={16} anchor="start" size={13} tone={c.muted}>chance in % after the try, dashed: before</Label>
              <Label x={12} y={204} anchor="start" size={13} tone={c.muted}>pay of this try</Label>
              <Wire d={`M20 234H${width - 20}`} />{[-5, 0, 5, 10].map(value => <g key={value}><Wire d={`M${pay(value)} 229V239`} /><Label x={pay(value)} y={256} size={13} mono tone={c.muted}>{fixed(value, 0)}</Label></g>)}
              {Math.abs(pay(reward) - pay(baseline)) > 14 && <Arrow x1={pay(baseline)} y1={234} x2={pay(reward) - Math.sign(reward - baseline) * 7} y2={234} color={tone.model} width={3.4} />}
              <path d={`M${pay(baseline)} 224V244`} stroke={tone.limit} strokeWidth="4" strokeLinecap="round" />
              <circle cx={pay(reward)} cy="234" r="6.5" fill={tone.positive} stroke={c.plot} strokeWidth="2" />
            </>;
          }}
        </Drawing>
      </PlotStage>
      <PlotStage formula="two learners, same luck" status={withBaseline ? 'With baseline' : 'No baseline'}>
        <Drawing height={280} maxWidth={440} label={`Chance of choosing the best action after ${tries} tries. With a baseline it is ${percent(learners[0][at].next[best], 1)}, without one ${percent(learners[1][at].next[best], 1)}.`}>
          {width => <Chart box={[48, 32, width - 16, 226]} xDomain={[0, updates]} yDomain={[0, 1.03]} xTicks={[0, 50, 100, 150, 200]} yTicks={[[0, '0%'], [0.5, '50%'], [1, '100%']]} xLabel="tries" yLabel="chance of the best action, B">
            {(x, y) => [1, 0].map(index => {
              const colour = index ? c.axis : tone.model;
              return <g key={index}>
                <Curve points={learners[index].slice(0, tries + 1).map((entry, t) => [t, entry.policy[best]])} x={x} y={y} stroke={colour} width={(index === 0) === withBaseline ? 3 : 1.8} dash={index ? '6 4' : undefined} />
                <circle cx={x(tries)} cy={y(learners[index][at].next[best])} r={(index === 0) === withBaseline ? 6.5 : 4} fill={colour} stroke={c.plot} strokeWidth="2" />
              </g>;
            })}
          </Chart>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['Policy, with baseline', tone.model], ['Before this try, or no baseline', c.axis, 'dashed'], ['Action tried and its pay', tone.positive, 'marker'], ['Baseline', tone.limit]]} />
    <PlaybackBar playing={play.playing} onTogglePlay={play.toggle} onStep={play.step} onReset={play.reset} stepLabel="Next try" />
    <ControlGroup title="Learning">
      <Segmented label="Compare pay with" value={withBaseline} options={[[true, 'The usual pay'], [false, 'Zero']]} onChange={setWithBaseline} />
      <Slider name="Luck in each pay, standard deviation" value={noise} min={0} max={3} step={0.5} format={value => fixed(value, 1)} onChange={setNoise} />
    </ControlGroup>
  </MlLab>;
}
