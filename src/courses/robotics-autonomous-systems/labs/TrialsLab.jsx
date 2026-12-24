import React, { useState } from 'react';
import { boundText, cleanRunBound } from './evidence.js';
import { c, ChipToggle, ControlGroup, Curve, Drawing, FigurePlot, Lab, Label, Legend, Metrics, PlotStage, samples, Slider, StagePair, Tick, tone } from './LabParts.jsx';

const percent = value => `${(value * 100).toFixed(1)}%`;

function Runs({ runs, copies }) {
  return <Drawing height={276} maxWidth={440} label={copies ? `One run copied ${runs} times.` : `${runs} separate clean runs.`}>
    {width => {
      const columns = Math.max(5, Math.min(20, Math.ceil(Math.sqrt(runs * 1.6))));
      const size = Math.min(30, (width - 16) / columns, 208 / Math.ceil(runs / columns));
      const left = (width - size * columns) / 2;
      return <>
        {Array.from({ length: runs }, (_, index) => {
          const [x, y] = [left + (index % columns + 0.5) * size, 12 + (Math.floor(index / columns) + 0.5) * size];
          const real = !copies || index === 0;
          return <g key={index}>
            <rect x={x - size * 0.4} y={y - size * 0.4} width={size * 0.8} height={size * 0.8} rx={size * 0.12} fill={real ? tone.sensed : tone.world} fillOpacity={real ? 0.3 : 0.08} stroke={real ? tone.sensed : tone.world} strokeWidth="1.4" strokeDasharray={real ? undefined : '2 2'} />
            {real && size > 16 && <Tick x={x} y={y} size={size * 0.17} />}
          </g>;
        })}
        <Label x={width / 2} y={262} size={13}>{copies ? 'one run, the rest are copies' : `${runs} separate ${runs === 1 ? 'run' : 'runs'}, no failures`}</Label>
      </>;
    }}
  </Drawing>;
}

function Bound({ evidence, chance }) {
  const bound = cleanRunBound(evidence);
  return <Drawing height={276} maxWidth={440} label={`If the true failure chance is ${percent(chance)}, the chance of a clean result is ${percent((1 - chance) ** evidence)}. The upper bound is ${boundText(bound)}.`}>
    {width => <FigurePlot x={44} y={34} w={width - 62} h={180} xDomain={[0, 0.3]} yDomain={[0, 1]} xTicks={[[0, '0%'], [0.1, '10%'], [0.2, '20%'], [0.3, '30%']]} yTicks={[0, 0.5, 1]}
      yLabel="Chance of no failures" xLabel="True chance that one run fails">
      {(px, py) => <>
        <rect x={px(0)} y={py(1)} width={px(Math.min(0.3, bound)) - px(0)} height={py(0) - py(1)} fill={tone.sensed} fillOpacity=".14" />
        <Curve points={samples(p => (1 - p) ** evidence, 0, 0.3, 160)} px={px} py={py} tone={tone.body} width={2.8} />
        {bound < 0.3 && <line x1={px(bound)} x2={px(bound)} y1={py(1)} y2={py(0)} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" />}
        <circle cx={px(chance)} cy={py((1 - chance) ** evidence)} r="6.5" fill={tone.wanted} stroke={c.plot} strokeWidth="2" />
      </>}
    </FigurePlot>}
  </Drawing>;
}

export default function TrialsLab() {
  const [runs, setRuns] = useState(30);
  const [chance, setChance] = useState(1);
  const [copies, setCopies] = useState(false);
  const evidence = copies ? 1 : runs;
  const bound = cleanRunBound(evidence);
  return <Lab caption="The curve asks how often a rover with a given failure chance would still pass every run. Shaded chances are ones the clean result cannot rule out. Copying one run fills the page but does not move the curve.">
    <StagePair>
      <PlotStage formula="the test record"><Runs runs={runs} copies={copies} /></PlotStage>
      <PlotStage formula="what it can rule out" status={`upper bound ${boundText(bound)}`}><Bound evidence={evidence} chance={chance / 100} /></PlotStage>
    </StagePair>
    <Legend items={[['Cannot be ruled out', tone.sensed, 'band'], ['95% upper bound', tone.limit, 'dashed'], ['The chance you are asking about', tone.wanted]]} />
    <ControlGroup title="Test record">
      <Slider name="Clean runs" value={runs} min={1} max={400} onChange={setRuns} />
      <Slider name="True failure chance" value={chance} min={0} max={30} step={0.5} onChange={setChance} format={value => `${value}%`} />
    </ControlGroup>
    <ChipToggle label="They are all copies of one run" checked={copies} onChange={setCopies} />
    <Metrics items={[['Independent runs', evidence], ['Chance of no failures', percent((1 - chance / 100) ** evidence)], ['95% upper bound on failure', boundText(bound)]]} />
  </Lab>;
}
