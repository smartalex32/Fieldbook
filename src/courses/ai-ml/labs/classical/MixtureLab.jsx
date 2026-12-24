import React, { useMemo, useState } from 'react';
import { ControlGroup, PlaybackBar, PlotStage, Segmented, StagePair, usePlayhead } from '../../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../../components/lab/SystemFigure.jsx';
import { Chart, Curve, groupTones } from '../../drawing.jsx';
import { fixed, MlLab, percent } from '../parts.jsx';
import { mixtureHistory } from './classical-models.js';

const rounds = 15;

/** Outline two standard deviations from the centre. */
function outline({ center: [a, b], covariance: [xx, xy, yy] }) {
  const root = Math.sqrt(xx);
  const tail = Math.sqrt(Math.max(0, yy - xy * xy / xx));
  return Array.from({ length: 49 }, (_, index) => {
    const angle = index * Math.PI / 24;
    return [a + 2 * root * Math.cos(angle), b + 2 * xy / root * Math.cos(angle) + 2 * tail * Math.sin(angle)];
  });
}

/** One reading as a small pie. Each slice is the share given to one group. */
function SharedReading({ x, y, shares }) {
  if (!shares) return <circle cx={x} cy={y} r="4.6" fill={c.axis} stroke={c.plot} />;
  const main = shares.indexOf(Math.max(...shares));
  if (shares[main] > 0.97) return <circle cx={x} cy={y} r="4.6" fill={groupTones[main]} stroke={c.plot} />;
  let turn = 0;
  const at = angle => `${(x + 6.5 * Math.sin(angle)).toFixed(2)} ${(y - 6.5 * Math.cos(angle)).toFixed(2)}`;
  return <g>
    {shares.map((share, group) => {
      if (share < 0.01) return null;
      const from = turn;
      turn += share * 2 * Math.PI;
      return <path key={group} d={`M${x} ${y}L${at(from)}A6.5 6.5 0 ${share > 0.5 ? 1 : 0} 1 ${at(turn)}Z`} fill={groupTones[group]} />;
    })}
    <circle cx={x} cy={y} r="6.5" fill="none" stroke={c.ink} strokeWidth="1.1" />
  </g>;
}

export default function MixtureLab() {
  const [count, setCount] = useState(3);
  const [shape, setShape] = useState('full');
  // Two half-steps make one round: share the readings out, then move the groups.
  const clock = usePlayhead({ duration: rounds * 2, rate: 1.5, step: 1, initial: 1 });
  const half = Math.floor(clock.time + 1e-6);
  const round = Math.floor(half / 2);
  const shared = half % 2 === 1;
  const study = useMemo(() => mixtureHistory(count, shape === 'round'), [count, shape]);
  const { components, likelihood, bic } = study.history[round];
  const shares = shared ? study.history[round].responsibilities : study.history[round - 1]?.responsibilities;
  const torn = shares ? shares.filter(row => Math.max(...row) < 0.9).length : null;
  const settled = round > 0 && likelihood - study.history[round - 1].likelihood < 0.05;
  const trace = study.history.slice(0, rounds + 1).map((entry, index) => [index, entry.likelihood]);
  const floor = trace[0][1] < -420 ? -600 : -420;
  const message = half === 0 ? 'The groups start at a few of the readings. Nothing has been shared out yet.'
    : settled ? 'The groups have almost stopped moving. More rounds would change very little.'
      : shared ? 'E-step: the groups stay still. Each reading is shared out by how well each group explains it.'
        : 'M-step: the shares stay still. Each group moves and reshapes to fit the readings it was given.';
  return <MlLab quiet={clock.playing} message={message}
    metrics={[
      ['Log-likelihood now', fixed(likelihood, 1)],
      ['Readings shared between groups', torn === null ? 'not yet' : `${torn} of 90`],
      ['Free settings', study.parameters],
      ['BIC now', fixed(bic, 1)],
      ['Share of each group', components.map(({ weight }) => percent(weight)).join(', ')],
    ]}
    caption="Outlines are two standard deviations wide. A reading counts as shared when no group holds 90% of it. Compare BIC only after the groups settle. Another starting point can settle somewhere else.">
    <StagePair>
      <PlotStage formula={shared ? 'E-step: share out' : half ? 'M-step: move groups' : 'start'} status={`round ${round}`}>
        <Drawing height={width => Math.min(width, 440) * 0.8 + 40} maxWidth={440} label={`Ninety readings and ${count} group outlines after ${half} half-steps. ${message}`}>
          {(width, height) => <Chart box={[34, 32, width - 12, height - 44]} xDomain={[-5, 5]} yDomain={[-5, 3.6]} xTicks={[-4, -2, 0, 2, 4]} yTicks={[-4, -2, 0, 2]} xLabel="average vibration (scaled)" yLabel="peak vibration (scaled)">
            {(x, y) => <>
              {study.points.map(([a, b], index) => <SharedReading key={index} x={x(a)} y={y(b)} shares={shares?.[index]} />)}
              {components.map((component, group) => <g key={group}>
                <Curve points={outline(component)} x={x} y={y} stroke={groupTones[group]} width={2.8} />
                <circle cx={x(component.center[0])} cy={y(component.center[1])} r="10" fill={c.plot} stroke={groupTones[group]} strokeWidth="2.6" />
                <Label x={x(component.center[0])} y={y(component.center[1]) + 5} size={13} halo="none">{group + 1}</Label>
              </g>)}
            </>}
          </Chart>}
        </Drawing>
      </PlotStage>
      <PlotStage formula="fit never gets worse">
        <Drawing height={260} maxWidth={420} label={`Log-likelihood by round. It is ${fixed(likelihood, 1)} at round ${round}.`}>
          {(width, height) => <Chart box={[48, 32, width - 14, height - 44]} xDomain={[0, rounds]} yDomain={[floor, -230]} xTicks={[0, 5, 10, 15]} yTicks={floor < -500 ? [-600, -500, -400, -300] : [-400, -350, -300, -250]} xLabel="round" yLabel="log-likelihood">
            {(x, y) => <>
              <Curve points={trace} x={x} y={y} stroke={c.ink} />
              <circle cx={x(round)} cy={y(likelihood)} r="6" fill={c.ink} stroke={c.plot} strokeWidth="2" />
            </>}
          </Chart>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={components.map((_, group) => ['Group ' + (group + 1), groupTones[group], 'marker'])} />
    <PlaybackBar playing={clock.playing} disabled={clock.disabled} onTogglePlay={clock.toggle} onStep={clock.step} onReset={clock.reset} stepLabel="Next half-step" readout={`Half-step ${half} of ${rounds * 2}`} />
    <ControlGroup title="Groups">
      <Slider name="Gaussian components" value={count} min={1} max={6} onChange={setCount} />
    </ControlGroup>
    <Segmented label="Allowed shape" value={shape} onChange={setShape} options={[['full', 'Any ellipse'], ['round', 'Circles only']]} />
  </MlLab>;
}
