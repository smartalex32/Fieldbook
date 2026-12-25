import React, { useState } from 'react';
import { Bar, c, ControlGroup, Drawing, EvidenceTable, FigurePlot, Guide, Mark, named, Note, PlotStage, ProjectLab, rateText, Select, Slider, tone } from './parts.jsx';
import { baseline, effectiveness, failureRate, followUps } from './models.js';

const runs = value => value.toLocaleString('en-GB');

export default function EffectivenessLab() {
  const [key, setKey] = useState('matched');
  const [ceiling, setCeiling] = useState(1);
  const followUp = followUps[key];
  const result = effectiveness(followUp, ceiling);
  const samples = [baseline, followUp];
  const color = result.rate > ceiling ? tone.fault : tone.proof;
  return <div className="rca-lab"><ProjectLab
    result={result.passes ? 'Same kind of work, enough runs and few enough failures. The rule allows this one to close.' : `The investigation stays open. ${result.reasons.length === 1 ? 'One requirement is' : `${result.reasons.length} requirements are`} not met.${followUp.matched ? '' : ' Most of these runs had only one station, so they could not have failed this way. The runs that count are far fewer than 1,200.'}`}
    items={[['Observed follow-up rate', rateText(result.rate)], ['Follow-up runs', runs(followUp.runs)], ['Follow-up criteria', result.passes ? 'Met in this comparison' : 'Open']]}
    caption="All counts are invented. The rule asks for the same kind of work, at least 1,200 runs and a failure rate at or below the ceiling. Meeting it does not prove that the fix caused the change.">
    <PlotStage formula="How often did it fail?" status={`limit ${rateText(ceiling)}`} tone={result.rate > ceiling ? 'warning' : 'primary'}>
      <Drawing height={226} maxWidth={560} label={`Before the fix 2.00% of runs failed. After it ${rateText(result.rate)} failed. The limit is ${rateText(ceiling)}.`}>{width => <FigurePlot x={48} y={30} w={width - 62} h={160} xDomain={[0, 2]} yDomain={[0, 2.6]} xTicks={[[0.5, 'before'], [1.5, 'after']]} yTicks={[[0, '0'], [1, '1%'], [2, '2%']]} yLabel="share of runs with a wrong row">{(px, py) => <>
        {samples.map((sample, index) => <g key={sample.id}><Bar x={px(index + 0.5)} base={py(0)} h={py(0) - py(failureRate(sample))} w={Math.min(76, width * 0.2)} color={index ? color : c.axis} />{index > 0 && result.rate === 0 && <circle cx={px(1.5)} cy={py(0)} r="6" fill={c.plot} stroke={color} strokeWidth="2.4" />}</g>)}
        <Guide d={`M${px(0)} ${py(ceiling)}H${px(2)}`} color={tone.limit} width={2.6} /><Mark x={px(1)} y={py(ceiling) + (ceiling > 2 ? 18 : -6)} color={tone.limit}>limit</Mark>
        <Mark x={px(0.5)} y={py(0) - 10} mono>24</Mark><Mark x={px(1.5)} y={py(0) - 10} mono>{followUp.failures}</Mark></>}</FigurePlot>}</Drawing>
    </PlotStage>
    <PlotStage formula="How many runs were followed?" status={`${runs(followUp.runs)} runs${followUp.matched ? '' : ', few count'}`} tone={followUp.runs < 1200 || !followUp.matched ? 'warning' : 'primary'}>
      <Drawing height={150} label={`Before: 24 failures in 1,200 runs of two-station work. After: ${followUp.failures} failures in ${runs(followUp.runs)} runs of ${followUp.matched ? 'the same' : 'different'} work. The rule needs 1,200 runs.`}>{width => { const scale = (width - 28) / 1300; const end = 12 + 1200 * scale; return <>
        {samples.map((sample, index) => { const y = 26 + index * 58; const shade = sample.matched ? tone.work : tone.change; return <g key={sample.id}><Mark x={12} y={y - 8} anchor="start">{index ? 'after' : 'before'}</Mark><Note x={62} y={y - 8} anchor="start">{sample.matched ? 'two stations a day' : 'mostly one station'}</Note><rect x="12" y={y} width={sample.runs * scale} height="24" fill={shade} fillOpacity=".2" stroke={shade} strokeWidth="1.8" strokeDasharray={sample.matched ? undefined : '5 4'} />
          {Array.from({ length: sample.failures }, (_, at) => <path key={at} d={`M${12 + (at + 0.5) * sample.runs * scale / sample.failures} ${y + 3}V${y + 21}`} stroke={tone.fault} strokeWidth="2.6" />)}</g>; })}
        <Guide d={`M${end} 16V118`} color={tone.limit} width={2.4} /><Mark x={end} y={137} anchor="end" color={tone.limit}>1,200 runs needed</Mark></>; }}</Drawing>
      <div className="project-key"><p className="project-note">Each rose line is one wrong report. They are spread out evenly, because the records do not say when each one happened.</p></div>
    </PlotStage>
    {result.reasons.length > 0 && <ul className="rca-reasons" aria-live="polite">{result.reasons.map(reason => <li key={reason}>{reason}</li>)}</ul>}
    <ControlGroup title="Evidence and rule">
      <Select name="Follow-up window" value={key} options={named(followUps)} onChange={setKey} />
      <Slider name="Maximum observed rate" min={0.25} max={2.5} step={0.05} value={ceiling} format={rateText} onChange={setCeiling} />
    </ControlGroup>
  </ProjectLab>
  <EvidenceTable title="Inspect comparison denominators" columns={['Window', 'Failures', 'Runs followed', 'Rate', 'Workload', 'Evidence ID']}
    rows={samples.map(sample => [sample.label, sample.failures, sample.runs, rateText(failureRate(sample)),
      sample === baseline ? 'Reference' : sample.matched ? 'Matched' : 'Changed', sample.id])} />
  </div>;
}
