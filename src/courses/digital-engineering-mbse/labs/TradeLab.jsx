import React, { useState } from 'react';
import { c, ControlGroup, Drawing, FigurePlot, Guide, Key, Mark, PlotStage, ProjectLab, Slider, StagePair, Status, tone } from './parts.jsx';
import { boundsOverlap, samplePeriods, samplingBounds, screenSampling, stationLimits } from './models.js';

const { idleWatts, budgetWatts, downstreamSeconds } = stationLimits;

export default function TradeLab() {
  const [deadline, setDeadline] = useState(35);
  const [energy, setEnergy] = useState(6);
  const [downstream, setDownstream] = useState(downstreamSeconds);
  const candidates = samplePeriods.map(period => ({ period, ...screenSampling(period, energy, deadline, downstream) }));
  const passing = candidates.filter(({ feasible }) => feasible).map(({ period }) => period + ' s');
  const bounds = samplingBounds(energy, deadline, downstream);
  const { minPeriod, maxPeriod } = bounds;
  const open = boundsOverlap(bounds);
  const enough = minPeriod === 0 ? 'any period' : `from ${minPeriod.toFixed(1)} s`;
  return <ProjectLab result={passing.length ? `${passing.length === 1 ? 'One listed period meets' : `${passing.length} listed periods meet`} both limits: ${passing.join(', ')}.`
    : open ? `None of the five listed periods works, although ${minPeriod === 0 ? `any period up to ${maxPeriod} s` : `one between ${minPeriod.toFixed(1)} s and ${maxPeriod} s`} would.` : 'No period can meet both limits. Sampling fast enough costs too much power.'}
    items={[['Power budget', budgetWatts.toFixed(2) + ' W'], ['Shortest period allowed by power', minPeriod === 0 ? 'No limit' : minPeriod.toFixed(2) + ' s'], ['Longest period allowed by timing', maxPeriod.toFixed(2) + ' s'],
      ...candidates.map(({ period, latencySeconds, averageWatts, meetsTiming, meetsPower }) => [period + ' s sample period', `${latencySeconds} s (${meetsTiming ? 'timing pass' : 'timing fail'}), ${averageWatts.toFixed(3)} W (${meetsPower ? 'power pass' : 'power fail'})`])]}
    caption={`The longest wait is one sample period plus the time after the sample. The station draws ${idleWatts.toFixed(2)} W when idle. The link is assumed to work. Retries, queues, battery limits and power peaks are left out. All values are invented.`}>
    <StagePair>
      <PlotStage formula="Five candidates and two limits" status={passing.length ? `${passing.length} pass` : 'none pass'} tone={passing.length ? undefined : 'danger'}>
        <Drawing height={270} maxWidth={460} label={candidates.map(({ period, latencySeconds, averageWatts, feasible }) => `${period} seconds: ${latencySeconds} seconds and ${averageWatts.toFixed(2)} watts, ${feasible ? 'passes' : 'fails'}`).join('. ') + '.'}>{width =>
          <FigurePlot x={44} y={28} w={width - 62} h={186} xDomain={[0, 55]} yDomain={[0.7, 2]} xTicks={[0, 10, 20, 30, 40, 50]} yTicks={[[0.8, '0.8'], [1, '1.0'], [1.2, '1.2'], [1.4, '1.4'], [1.6, '1.6'], [1.8, '1.8'], [2, '2.0']]} xLabel="longest time to a receipt, s" yLabel="average power, W">{(px, py) => <>
            <rect x={px(0)} y={py(budgetWatts)} width={px(deadline) - px(0)} height={py(0.7) - py(budgetWatts)} fill={tone.proof} fillOpacity=".14" /><Guide d={`M${px(deadline)} ${py(0.7)}V${py(2)}`} color={tone.need} width={2.4} /><Guide d={`M${px(0)} ${py(budgetWatts)}H${px(55)}`} color={tone.limit} width={2.4} />
            <Mark x={px(deadline) + (deadline > 34 ? -6 : 6)} y={py(1.9)} anchor={deadline > 34 ? 'end' : 'start'} color={tone.need}>{`deadline ${deadline} s`}</Mark>
            {candidates.map(({ period, latencySeconds, averageWatts, feasible }, index) => <g key={period}><circle cx={px(latencySeconds)} cy={py(averageWatts)} r="6.5" fill={feasible ? tone.proof : c.plot} stroke={feasible ? tone.proof : tone.fault} strokeWidth="2.6" /><Mark x={px(latencySeconds)} y={py(averageWatts) + (index % 2 && averageWatts > 1 ? 23 : -13)}>{period}</Mark></g>)}
          </>}</FigurePlot>}</Drawing>
        <Key><span className="project-note">Numbers beside the dots are sample periods in seconds. Filled dots meet both limits.</span></Key>
      </PlotStage>
      <PlotStage formula="Which periods each limit allows" status={open ? 'they overlap' : 'no overlap'} tone={open ? undefined : 'danger'}>
        <Drawing height={270} maxWidth={460} label={`Timing allows periods up to ${maxPeriod} seconds. Power allows ${minPeriod === 0 ? 'any period' : `periods from ${minPeriod.toFixed(1)} seconds`}. They ${open ? 'overlap' : 'do not overlap'}.`}>{width => {
          const x = seconds => 18 + seconds * (width - 36) / 45;
          return <><Mark x={12} y={24} anchor="start" color={tone.need}>{`fast enough: up to ${maxPeriod} s`}</Mark><rect x={x(0)} y="34" width={x(maxPeriod) - x(0)} height="30" fill={tone.need} fillOpacity=".25" stroke={tone.need} strokeWidth="1.8" />
            <Mark x={12} y={92} anchor="start" color={tone.limit}>{`power low enough: ${enough}`}</Mark><rect x={x(minPeriod)} y="102" width={x(45) - x(minPeriod)} height="30" fill={tone.limit} fillOpacity=".25" stroke={tone.limit} strokeWidth="1.8" />
            <Mark x={12} y={160} anchor="start" color={open ? tone.proof : tone.fault}>{open ? 'both' : 'both: nothing left'}</Mark>{open ? <rect x={x(minPeriod)} y="170" width={Math.max(3, x(maxPeriod) - x(minPeriod))} height="30" fill={tone.proof} fillOpacity=".3" stroke={tone.proof} strokeWidth="2" /> : <Status x={x((minPeriod + maxPeriod) / 2)} y={185} is="no" />}
            <path d={`M${x(0)} 212H${x(45)}`} stroke={c.axis} strokeWidth="1.8" />{candidates.map(({ period, feasible }) => <g key={period}><path d={`M${x(period)} 206V218`} stroke={feasible ? tone.proof : tone.fault} strokeWidth="3" /><Mark x={x(period)} y={236} mono>{period}</Mark></g>)}<Mark x={width / 2} y={257} color={c.muted}>sample period, s</Mark></>;
        }}</Drawing>
      </PlotStage>
    </StagePair>
    <ControlGroup title="Change the limits">
      <Slider name="Reporting deadline" value={deadline} min={15} max={45} onChange={setDeadline} format={value => value + ' s'} />
      <Slider name="Extra cycle energy" value={energy} min={0} max={9} step={0.5} onChange={setEnergy} format={value => value + ' J'} />
      <Slider name="Downstream time bound" value={downstream} min={2} max={10} onChange={setDownstream} format={value => value + ' s'} />
    </ControlGroup>
  </ProjectLab>;
}
