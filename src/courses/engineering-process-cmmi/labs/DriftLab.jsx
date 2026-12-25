import React, { useState } from 'react';
import { c, ControlGroup, Drawing, FigurePlot, Guide, Mark, PlotStage, ProjectLab, Segmented, show, Slider, tone } from './parts.jsx';
import { changes, controlLimits, firstSignals, usualWeeks, weeks } from './drift-model.js';

const limits = controlLimits(usualWeeks);
const learned = usualWeeks.length;
const when = week => week === null ? 'No signal' : `Week ${week}`;

export default function DriftLab() {
  const [change, setChange] = useState('drift');
  const [size, setSize] = useState(6);
  const values = weeks(change, size);
  const { outside, sameSide } = firstSignals(values, limits);
  const first = Math.min(outside ?? Infinity, sameSide ?? Infinity);
  const seen = Number.isFinite(first);
  const result = change === 'none' ? 'The weeks go up and down, but nothing has changed. There is no reason to act on a single high week.'
    : !seen ? `The waiting time did change, by ${size} h. It is hidden in the usual ups and downs, and neither rule notices it in twelve weeks.`
      : `The change began in week 13. The chart first shows it in week ${first}, ${first === outside ? `when a point (${show(values[first - 1])} h) leaves the usual range` : 'after eight weeks in a row above the average'}.`;
  return <ProjectLab result={result}
    items={[['Usual range', `${limits.lower.toFixed(2)} to ${limits.upper.toFixed(2)} h`], ['First point outside', when(outside)], ['Eight in a row on one side', when(sameSide)]]}
    caption="The range comes from the first twelve weeks only: the average, plus and minus 2.66 times the average step from one week to the next. It describes what the process does. It is not a target. The waiting times are invented.">
    <PlotStage formula="Hours of waiting, week by week" status={seen ? `signal in week ${first}` : 'no signal'} tone={seen ? 'warning' : 'primary'}>
      <Drawing height={284} label={`Waiting time for 24 weeks: ${values.map(value => show(value)).join(', ')} hours. Usual range ${limits.lower.toFixed(2)} to ${limits.upper.toFixed(2)} hours. ${seen ? `First signal in week ${first}.` : 'No signal.'}`}>{width => <FigurePlot x={38} y={30} w={width - 52} h={204} xDomain={[0, 25]} yDomain={[8, 42]} xTicks={[[1, '1'], [6, '6'], [12, '12'], [18, '18'], [24, '24']]} yTicks={[10, 20, 30, 40]} xLabel="week" yLabel="hours">{(px, py) => <>
        <rect x={px(0)} y={py(limits.upper)} width={px(25) - px(0)} height={py(limits.lower) - py(limits.upper)} fill={tone.proof} fillOpacity=".1" />{[limits.lower, limits.upper].map(limit => <Guide key={limit} d={`M${px(0)} ${py(limit)}H${px(25)}`} color={tone.limit} width={2.2} />)}<path d={`M${px(0)} ${py(limits.centre)}H${px(25)}`} stroke={tone.proof} strokeWidth="1.8" />
        <Guide d={`M${px(learned + 0.5)} ${py(42)}V${py(8)}`} color={c.axis} /><Mark x={px(6.2)} y={py(39)}>learn</Mark><Mark x={px(18.7)} y={py(39)}>watch</Mark>
        <path d={`M${values.map((value, index) => `${px(index + 1)} ${py(value)}`).join('L')}`} fill="none" stroke={tone.work} strokeWidth="1.8" />{values.map((value, index) => { const beyond = value > limits.upper || value < limits.lower; return <circle key={index} cx={px(index + 1)} cy={py(value)} r="4" fill={beyond ? tone.fault : tone.work} />; })}{seen && <circle cx={px(first)} cy={py(values[first - 1])} r="9" fill="none" stroke={tone.fault} strokeWidth="2.6" />}</>}</FigurePlot>}</Drawing>
      <div className="project-key"><p className="project-note">Shaded: the usual range. Solid level line: the average of the first twelve weeks. Ring: the first signal.</p></div>
    </PlotStage>
    <ControlGroup title="From week 13 on">
      <Segmented label="What happens" value={change} options={Object.entries(changes).map(([id, item]) => [id, item.label])} onChange={setChange} />
      {change !== 'none' && <Slider name={change === 'drift' ? 'Extra waiting by week 24' : 'Extra waiting from week 13'} value={size} min={2} max={12} onChange={setSize} format={value => value + ' h'} />}
    </ControlGroup>
  </ProjectLab>;
}
