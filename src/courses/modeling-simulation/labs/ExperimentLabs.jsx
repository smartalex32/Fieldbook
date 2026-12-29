import React, { useState } from 'react';
import { c, ControlGroup, Curve, Drawing, FigurePlot, Lab, Legend, Metrics, PlotStage, Segmented, Slider, StagePair } from '../../../components/lab/LabParts.jsx';
import { Dots, Guide, inUnit, Key, Line, Mark, Note, show } from '../../../components/lab/ModelParts.jsx';
import { tone, TruckRow } from '../figures/parts.jsx';
import { compareIntake, drawWaves, intakeExperiment } from './models.js';

const { seed: baseSeed, arrivalSpacing, longProbability, waitLimit } = intakeExperiment;
const seconds = inUnit('s');

export function WaveLab() {
  const [number, setNumber] = useState(8);
  const [longPercent, setLongPercent] = useState(100 * longProbability);
  const [spacing, setSpacing] = useState(arrivalSpacing);
  const [bays, setBays] = useState(1);
  const wave = drawWaves({ seed: baseSeed, replications: number, arrivalSpacing: spacing, longProbability: longPercent / 100 }).at(-1);
  const { trucks, maxWait } = bays === 1 ? wave.one : wave.two;
  const over = maxWait > waitLimit;
  const row = k => 30 + 20 * k;
  return <Lab caption="Each row is one truck. Its draw falls left or right of the dividing line and sets a long or regular job. Both staffing options reuse the same eight draws, so only the number of bays differs between them.">
    <StagePair>
      <PlotStage formula="Eight draws" status={`${wave.durations.filter(value => value === 100).length} long jobs`}><Drawing height={232} maxWidth={440} label={`Draws ${wave.draws.map(value => value.toFixed(2)).join(', ')}. Draws below ${show(longPercent / 100, 2)} give long jobs.`}>{width => { const x = value => 32 + value * (width - 54); return <>
        <rect x={x(0)} y="20" width={x(longPercent / 100) - x(0)} height="164" fill={tone.input} fillOpacity=".18" />{wave.draws.map((value, k) => <g key={k}><Mark x={20} y={row(k) + 8} anchor="end" mono>{k + 1}</Mark><Guide d={`M${x(0)} ${row(k) + 4}H${x(1)}`} color={c.grid} dash="none" /><circle cx={x(value)} cy={row(k) + 4} r="5" fill={wave.durations[k] === 100 ? tone.input : c.plot} stroke={wave.durations[k] === 100 ? tone.input : c.axis} strokeWidth="2" /></g>)}
        <Line d={`M${x(longPercent / 100)} 16V184`} color={tone.input} /><Mark x={x(0)} y={202} mono>0</Mark><Mark x={x(1)} y={202} mono>1</Mark><Note x={width / 2} y={222}>{`Draw. Below ${show(longPercent / 100, 2)}: 100 s job`}</Note></>; }}</Drawing></PlotStage>
      <PlotStage formula="The wave they produce" status={over ? 'over 60 s' : 'within 60 s'} tone={over ? 'warning' : 'primary'}><Drawing height={232} maxWidth={440} label={`Waits ${trucks.map(({ wait }) => wait).join(', ')} seconds with ${bays === 1 ? 'one bay' : 'two bays'}.`}>{width => { const x = at => 28 + at * (width - 50) / 830; return <>
        {trucks.map((truck, k) => <g key={k}><Mark x={20} y={row(k) + 8} anchor="end" mono>{k + 1}</Mark><TruckRow truck={truck} x={x} y={row(k) - 4} h={15} label={false} />{truck.wait > waitLimit && <Mark x={truck.finish > 680 ? x(truck.arrival) - 6 : x(truck.finish) + 6} y={row(k) + 8} anchor={truck.finish > 680 ? 'end' : 'start'} color={tone.limit}>{`${truck.wait} s`}</Mark>}</g>)}
        <Line d={`M${x(0)} 186H${x(830)}`} width={1.5} />{[0, 400, 800].map(at => <Mark key={at} x={x(at)} y={204} color={c.muted} mono>{at}</Mark>)}<Note x={width / 2} y={224}>Time (s)</Note></>; }}</Drawing></PlotStage>
    </StagePair>
    <Key><Legend items={[['long job drawn', tone.input, 'dot'], ['waiting, dashed', tone.wait, 'dashed'], ['in bay 1', tone.one, 'band'], ...(bays === 2 ? [['in bay 2', tone.two, 'band']] : [])]} /></Key>
    <ControlGroup title="Inputs from outside"><Slider name="Wave number" min={1} max={20} value={number} onChange={setNumber} /><Slider name="Chance of long service" min={0} max={100} step={5} value={longPercent} onChange={setLongPercent} format={inUnit('%')} /><Slider name="Time between arrivals" min={30} max={90} step={5} value={spacing} onChange={setSpacing} format={seconds} /></ControlGroup>
    <ControlGroup title="The option"><Segmented label="Staffed bays" value={bays} onChange={setBays} options={[[1, 'One bay'], [2, 'Two bays']]} /></ControlGroup>
    <Metrics items={[['Longest wait', seconds(maxWait)], ['Exceedance indicator', over ? '1' : '0']]} />
  </Lab>;
}

const replicationCounts = [16, 32, 64, 128, 256, 512];
const spacings = Array.from({ length: 13 }, (_, index) => 30 + 5 * index);

/** One small mark per wave: a square when both options go over, a triangle when only one bay does and a ring when neither does. */
function WaveGrid({ waves }) {
  return <Drawing height={width => 16 * Math.floor((Math.min(width, 440) - 24) / 32) + 24} maxWidth={440} label={`${waves.length} waves. ${waves.filter(wave => wave.oneOver && !wave.twoOver).length} go over with one bay only and ${waves.filter(wave => wave.twoOver).length} go over with both options.`}>{width => {
    const size = Math.floor((width - 24) / 32);
    const s = size - 2;
    const left = (width - 32 * size) / 2;
    const paths = [[], [], []];
    waves.forEach(({ oneOver, twoOver }, k) => { const [x, y] = [left + (k % 32) * size + 1, 12 + Math.floor(k / 32) * size + 1]; if (twoOver) paths[2].push(`M${x} ${y}h${s}v${s}h${-s}Z`); else if (oneOver) paths[1].push(`M${x + s / 2} ${y}l${s / 2} ${s}h${-s}Z`); else paths[0].push(`M${x} ${y + s / 2}a${s / 2} ${s / 2} 0 1 0 ${s} 0a${s / 2} ${s / 2} 0 1 0 ${-s} 0Z`); });
    return <><rect x={left - 3} y="9" width={32 * size + 6} height={16 * size + 6} fill="none" stroke={c.grid} />{paths[0].length > 0 && <path d={paths[0].join('')} fill="none" stroke={c.axis} />}{paths[1].length > 0 && <path d={paths[1].join('')} fill={tone.one} />}{paths[2].length > 0 && <path d={paths[2].join('')} fill={tone.limit} />}</>;
  }}</Drawing>;
}

export function IntakeExperimentLab({ initialReplications = 32, scenarios = false }) {
  const [seed, setSeed] = useState(baseSeed);
  const [selection, setSelection] = useState(replicationCounts.indexOf(initialReplications));
  const [spacing, setSpacing] = useState(arrivalSpacing);
  const [longPercent, setLongPercent] = useState(100 * longProbability);
  const replications = replicationCounts[selection];
  const settings = { seed, replications, longProbability: longPercent / 100 };
  const { oneCount, twoCount, reduction, standardError, runningReduction, waves } = compareIntake({ ...settings, arrivalSpacing: spacing });
  const share = count => 100 * count / replications;
  return <Lab caption={scenarios
    ? 'Every point on the curves reruns the same waves with a different spacing. The larger marks show the spacing you chose. An option is acceptable where its curve is at or below the 40% line.'
    : 'Each small mark is one wave run with both options on the same eight trucks. The line follows the reduction as waves are added. The band around it is one standard error each way.'}>
    <StagePair>
      <PlotStage formula="One mark per wave" status={`${replications} waves`}><WaveGrid waves={waves} /><Key><Legend items={[['neither over', c.axis, 'open'], ['one bay only over', tone.one, 'triangle'], ['both over', tone.limit, 'square']]} /></Key></PlotStage>
      {scenarios ? <PlotStage formula="Risk against spacing" status={share(oneCount) <= 40 ? 'one bay is enough' : share(twoCount) <= 40 ? 'needs two bays' : 'neither passes'} tone={share(oneCount) <= 40 ? 'primary' : 'warning'}><Drawing height={252} maxWidth={440} label={`At ${spacing} seconds, ${show(share(oneCount), 1)} percent of waves go over with one bay and ${show(share(twoCount), 1)} percent with two.`}>{width => { const sweep = spacings.map(arrivals => [arrivals, compareIntake({ ...settings, arrivalSpacing: arrivals })]); return <FigurePlot x={44} y={34} w={width - 64} h={160} xDomain={[28, 92]} yDomain={[0, 100]} xTicks={[30, 45, 60, 75, 90]} yTicks={[0, 40, 100]} xLabel="Time between arrivals (s)" yLabel="Waves over 60 s (%)">{(px, py) => <>
        <Guide d={`M${px(28)} ${py(40)}H${px(92)}`} color={tone.limit} width={2} dash="7 4" /><Curve points={sweep.map(([at, result]) => [at, share(result.oneCount)])} px={px} py={py} tone={tone.one} /><Curve points={sweep.map(([at, result]) => [at, share(result.twoCount)])} px={px} py={py} tone={tone.two} dash="6 4" />
        <Dots points={[[px(spacing), py(share(oneCount))]]} color={tone.one} r={6} /><Dots points={[[px(spacing), py(share(twoCount))]]} color={tone.two} r={4.5} open /></>}</FigurePlot>; }}</Drawing><Key><Legend items={[['one bay', tone.one], ['two bays, dashed', tone.two, 'dashed'], ['40% rule', tone.limit, 'dashed']]} /></Key></PlotStage>
        : <PlotStage formula="Reduction so far" status={`${show(100 * reduction, 1)} ± ${show(100 * standardError, 1)} points`}><Drawing height={252} maxWidth={440} label={`After ${replications} pairs the reduction is ${show(100 * reduction, 1)} percentage points with a standard error of ${show(100 * standardError, 1)}.`}>{width => <FigurePlot x={44} y={34} w={width - 66} h={160} xDomain={[0, 512]} yDomain={[0, 100]} xTicks={[0, 128, 256, 512]} yTicks={[0, 50, 100]} xLabel="Wave pairs counted" yLabel="Reduction (points)">{(px, py) => { const band = runningReduction.map((value, k) => [k + 1, value, k ? Math.sqrt(value * (1 - value) / k) : 0]).slice(3); const clamp = value => Math.max(0, Math.min(100, value)); return <>
        <path d={'M' + [...band.map(([n, value, doubt]) => [n, clamp(100 * (value + doubt))]), ...band.toReversed().map(([n, value, doubt]) => [n, clamp(100 * (value - doubt))])].map(([n, value]) => `${px(n).toFixed(1)} ${py(value).toFixed(1)}`).join('L') + 'Z'} fill={tone.estimate} fillOpacity=".22" /><Curve points={runningReduction.map((value, k) => [k + 1, 100 * value])} px={px} py={py} tone={tone.estimate} width={2.2} /><Dots points={[[px(replications), py(100 * reduction)]]} color={tone.estimate} r={4.5} /></>; }}</FigurePlot>}</Drawing><Key><Legend items={[['reduction', tone.estimate], ['± one standard error', tone.estimate, 'band']]} /></Key></PlotStage>}
    </StagePair>
    <ControlGroup title="Sampling plan"><Slider name="Base seed" value={seed} min={2020} max={2040} onChange={setSeed} /><Slider name="Replicated waves" value={selection} min={0} max={replicationCounts.length - 1} format={index => replicationCounts[index] + ' pairs'} onChange={setSelection} /></ControlGroup>
    <ControlGroup title="Scenario"><Slider name="Time between arrivals" value={spacing} min={30} max={90} step={5} format={seconds} onChange={setSpacing} /><Slider name="Chance of long service" value={longPercent} min={0} max={100} step={5} format={inUnit('%')} onChange={setLongPercent} /></ControlGroup>
    <Metrics items={[['One bay over 60 s', `${oneCount}/${replications} (${show(share(oneCount), 1)}%)`], ['Two bays over 60 s', `${twoCount}/${replications} (${show(share(twoCount), 1)}%)`], ['Paired reduction', show(100 * reduction, 1, 'pp')], ['Sampling standard error', show(100 * standardError, 1, 'pp')]]} />
  </Lab>;
}
