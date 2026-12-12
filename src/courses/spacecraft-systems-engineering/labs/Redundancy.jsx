import React, { useState } from 'react';
import {
  DualStage, HaloLabel, Lab, PlotStage, Schematic, Select, Slider, Trace, fixed, format, niceScale, percent, samplesBetween, tone,
} from './LabParts.jsx';
import { redundancyModel } from './models.js';

const schemes = [
  { label: 'Single unit', rule: '1 of 1', units: 1, needed: 1, tone: tone.blue, pattern: 'dotted' },
  { label: 'One of two', rule: '1 of 2', units: 2, needed: 1, tone: tone.lime, pattern: 'dashed' },
  { label: 'Two of three', rule: '2 of 3', units: 3, needed: 2, tone: tone.teal, pattern: 'dashdot' },
];

function BlockDiagram({ scheme, result, goal }) {
  const cy = 112;
  const unitH = 34;
  const gap = 10;
  const stack = scheme.units * unitH + (scheme.units - 1) * gap;
  const firstY = cy - stack / 2;
  const centres = Array.from({ length: scheme.units }, (_, index) => firstY + index * (unitH + gap) + unitH / 2);
  const unit = result.rows[0];
  const meets = result.reliability * 100 >= goal;
  const vote = scheme.needed > 1;
  const capped = result.commonCause < 0.9999;
  return <Schematic width={320} height={238}
    label={`Reliability block diagram: shared cause at ${percent(result.commonCause)} in series with ${scheme.rule} units at ${percent(unit.unitReliability)} each, giving ${percent(result.reliability)}`}>
    <HaloLabel x={12} y={20} anchor="start" size={11.5} weight={600} fill={tone.ink}>Series shared path → parallel group</HaloLabel>
    <circle cx="12" cy={cy} r="4" fill={tone.ink} />
    <line x1="16" x2="30" y1={cy} y2={cy} stroke={tone.ink} strokeWidth="1.8" />
    <rect x="30" y={cy - 27} width="88" height="54" rx="5" fill={tone.amber} fillOpacity={capped ? 0.2 : 0.08}
      stroke={tone.amber} strokeWidth={capped ? 2.4 : 1.6} />
    <HaloLabel x={74} y={cy - 6} size={12} weight={700} fill={tone.ink} halo={tone.card}>Shared</HaloLabel>
    <HaloLabel x={74} y={cy + 13} size={11.5} mono fill={tone.signal} halo={tone.card}>{percent(result.commonCause)}</HaloLabel>
    <line x1="118" x2="142" y1={cy} y2={cy} stroke={tone.ink} strokeWidth="1.8" />
    {scheme.units > 1 && <>
      <line x1="142" x2="142" y1={centres[0]} y2={centres.at(-1)} stroke={tone.ink} strokeWidth="1.8" />
      <line x1="262" x2="262" y1={centres[0]} y2={centres.at(-1)} stroke={tone.ink} strokeWidth="1.8" />
    </>}
    {centres.map((centre, index) => <g key={index}>
      <line x1="142" x2="156" y1={centre} y2={centre} stroke={tone.ink} strokeWidth="1.8" />
      <rect x="156" y={centre - unitH / 2} width="92" height={unitH} rx="5" fill={scheme.tone} fillOpacity="0.16"
        stroke={scheme.tone} strokeWidth="1.8" />
      <HaloLabel x={202} y={centre + 4.5} size={11.5} mono fill={tone.ink} halo={tone.card}>{'Unit ' + percent(unit.unitReliability)}</HaloLabel>
      <line x1="248" x2="262" y1={centre} y2={centre} stroke={tone.ink} strokeWidth="1.8" />
    </g>)}
    {vote ? <>
      <circle cx="282" cy={cy} r="15" fill={tone.card} stroke={tone.ink} strokeWidth="1.8" />
      <HaloLabel x={282} y={cy + 4.5} size={11} mono weight={700} fill={tone.ink} halo={tone.card}>2/3</HaloLabel>
      <line x1="262" x2="267" y1={cy} y2={cy} stroke={tone.ink} strokeWidth="1.8" />
      <line x1="297" x2="308" y1={cy} y2={cy} stroke={tone.ink} strokeWidth="1.8" />
    </> : <line x1="262" x2="308" y1={cy} y2={cy} stroke={tone.ink} strokeWidth="1.8" />}
    <circle cx="308" cy={cy} r="4" fill={tone.ink} />
    <HaloLabel x={202} y={firstY - 9} size={11.5} weight={700} fill={scheme.tone}>{scheme.rule}</HaloLabel>
    <HaloLabel x={202} y={firstY + stack + 18} size={11} mono fill={tone.muted}>{'group ' + percent(result.rows[0].reliability)}</HaloLabel>
    <HaloLabel x={160} y={212} size={11.5} mono fill={meets ? tone.success : tone.danger}>
      {'R = ' + percent(result.commonCause) + ' × ' + percent(result.rows[0].reliability) + ' = ' + percent(result.reliability)}
    </HaloLabel>
    <HaloLabel x={160} y={230} size={10.5} weight={600} fill={capped ? tone.signal : tone.muted}>
      {capped ? 'Shared cause caps every rule at ' + percent(result.commonCause) : 'No shared-cause cap'}
    </HaloLabel>
  </Schematic>;
}

export default function Redundancy() {
  const [years, setYears] = useState(5);
  const [rate, setRate] = useState(4);
  const [commonRate, setCommon] = useState(1);
  const [selected, setSelected] = useState('1');
  const model = (scheme, time) => redundancyModel({
    years: time, commonCauseRatePerHour: commonRate * 1e-6,
    functions: [{ units: scheme.units, needed: scheme.needed, failureRatePerHour: rate * 1e-6 }],
  });
  const results = schemes.map(scheme => model(scheme, years));
  const index = Number(selected);
  const chosen = results[index];
  const goal = 95;
  const times = samplesBetween(0, 10);
  const lines = schemes.map((scheme, position) => {
    const active = position === index;
    return {
      name: scheme.label,
      data: times.map(time => [time, model(scheme, time).reliability * 100]),
      tone: scheme.tone, pattern: active ? 'solid' : scheme.pattern, width: active ? 3 : 1.8, opacity: active ? 1 : 0.8,
      marker: active ? [years, results[position].reliability * 100] : undefined,
    };
  });
  const capLine = times.map(time => [time, redundancyModel({ years: time, commonCauseRatePerHour: commonRate * 1e-6, functions: [] }).commonCause * 100]);
  const y = niceScale(Math.min(90, ...lines.map(line => line.data.at(-1)[1])), 100, 5);
  const meets = chosen.reliability * 100 >= goal;
  return <Lab scope="Input: synthetic failure rates and mission duration. Model: independent units plus shared cause. Limit: illustrative 95% mission reliability."
    controls={<>
      <Slider name="Mission duration" min={0} max={10} step={0.5} value={years} onChange={setYears} format={format('years', 1)} />
      <Slider name="Unit failure rate" min={0} max={15} value={rate} onChange={setRate} format={format('per million h')} />
      <Slider name="Common-cause failure rate" min={0} max={10} value={commonRate} onChange={setCommon} format={format('per million h')} />
      <Select name="Selected success rule" value={selected} onChange={setSelected} choices={schemes.map((scheme, position) => [String(position), scheme.label])} />
    </>}
    metrics={[
      ['Single unit survival', percent(chosen.rows[0].unitReliability)],
      ['Shared path survival', percent(chosen.commonCause), 'signal'],
      ['Selected mission estimate', percent(chosen.reliability), meets ? 'success' : 'danger'],
      ['Reliability decision', meets ? 'Meets illustrative goal' : 'Below illustrative goal', meets ? 'success' : 'danger'],
    ]}
    assumptions="The assumptions are constant synthetic rates, identical independent units within each success rule, a separate common-cause path and perfect switching. Operational and environmental changes may invalidate these estimates."
    headers={['Scheme', 'Independent group', 'With common cause']}
    rows={schemes.map((scheme, position) => [scheme.label, fixed(results[position].rows[0].reliability * 100, 3) + '%', fixed(results[position].reliability * 100, 3) + '%'])}>
    <DualStage>
      <PlotStage formula="R = R_cc · Σᵢ₌ₖⁿ C(n,i) Rᵢ(1 − R)ⁿ⁻ⁱ" status={(meets ? 'MEETS 95% · ' : 'BELOW 95% · ') + percent(chosen.reliability)}
        tone={meets ? 'success' : 'danger'} captionLeft={'Mission ' + fixed(years, 1) + ' years'}>
        <Trace label="Mission reliability estimates with alternative success rules and a shared failure path"
          xLabel="Mission duration (years)" yLabel="Survival (%)" xRange={[0, 10]} yRange={y.domain}
          xTicks={[0, 2, 4, 6, 8, 10]} compactXTicks={[0, 5, 10]} yTicks={y.ticks} cursor={years}
          lines={[...lines, { name: 'Shared-path cap', data: capLine, tone: tone.amber, pattern: 'dotted', width: 1.6 }]}
          limits={[{ name: 'Illustrative 95% goal', value: goal, tone: tone.danger }]} />
      </PlotStage>
      <PlotStage formula="R_sys = R_cc × R_group" status={schemes[index].rule.toUpperCase()} tone="primary">
        <BlockDiagram scheme={schemes[index]} result={chosen} goal={goal} />
      </PlotStage>
    </DualStage>
  </Lab>;
}
