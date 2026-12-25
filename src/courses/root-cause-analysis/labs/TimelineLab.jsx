import React, { useState } from 'react';
import { c, ControlGroup, Drawing, EvidenceTable, Guide, Mark, Note, PlotStage, ProjectLab, Slider, Status, tone } from './parts.jsx';
import { events, interval } from './models.js';

const colors = [tone.need, c.ink, c.axis];
const names = ['ingress', 'worker', 'receipt'];
const [ingress, worker] = events;
const order = (first, second, before, after) => {
  if (before[1] < after[0]) return `${first} was first`;
  if (before[1] === after[0]) return after[1] === before[0] ? 'Same time' : `${first} was first, or both together`;
  return 'Either could be first, or both together';
};

export default function TimelineLab() {
  const [bound, setBound] = useState(4);
  const observed = events.map(event => ({ ...event, bounds: interval(event.time, bound) }));
  const [a, b, receipt] = observed.map(event => event.bounds);
  const same = a[1] >= b[0];
  const reversed = a[1] > b[0];
  const middle = (a[1] + b[0]) / 2;
  const stories = [
    ['ingress first', a[0], b[1], true],
    ['same time', middle, middle, same],
    ['worker first', reversed ? a[1] : ingress.time, reversed ? b[0] : worker.time, reversed],
  ];
  const result = reversed ? 'The bars overlap, so these two records alone cannot tell you which came first.'
    : same ? 'The bars only touch. The worker’s lookup cannot be earlier than ingress, but the two could have happened together.'
      : 'There is a gap between the bars. Ingress happened first, wherever each event falls in its own bar.';
  return <div className="rca-lab"><ProjectLab result={result}
    items={[['Ingress and worker', order('Ingress', 'Worker', a, b)], ['Worker and receipt', order('Worker', 'Receipt', b, receipt)]]}
    caption="Each clock can be wrong by up to the bound, early or late, and each clock is wrong independently of the others. Ingress is the moment the request came in. The worker record is its lookup, and the receipt is the report arriving. The times are invented.">
    <PlotStage formula="When could each event have happened?" status={`±${bound} s`}>
      <Drawing height={228} label={`Ingress was reported at 12 s and can be anywhere from ${a.join(' to ')} s. The worker’s lookup was reported at 16 s and can be anywhere from ${b.join(' to ')} s. The receipt was reported at 31 s and can be anywhere from ${receipt.join(' to ')} s.`}>{width => {
        const x = second => 16 + (second - 5) * (width - 32) / 33;
        return <>
          {reversed && <><rect x={x(b[0])} y="22" width={x(a[1]) - x(b[0])} height="116" fill={tone.limit} fillOpacity=".2" /><Mark x={x(middle)} y={14} color={tone.limit}>either order</Mark></>}
          {same && !reversed && <><Guide d={`M${x(middle)} 22V138`} color={tone.limit} width={2.2} /><Mark x={x(middle)} y={14} color={tone.limit}>they touch</Mark></>}
          {!same && <><path d={`M${x(a[1])} 86H${x(b[0])}`} stroke={tone.proof} strokeWidth="2.4" /><Mark x={x(middle)} y={14} color={tone.proof}>gap</Mark><Guide d={`M${x(a[1])} 52V94M${x(b[0])} 78V90`} color={tone.proof} /></>}
          {observed.map(({ id, time, bounds: [start, end] }, index) => { const y = 52 + index * 62; return <g key={id}>
            <Mark x={x(time)} y={y - 15} color={colors[index]} weight={700}>{names[index]}</Mark><path d={`M${x(5)} ${y}H${x(38)}`} stroke={c.grid} strokeWidth="1.6" />
            <path d={`M${x(start)} ${y}H${x(end)}`} stroke={colors[index]} strokeOpacity=".4" strokeWidth="12" /><path d={`M${x(start)} ${y - 10}V${y + 10}M${x(end)} ${y - 10}V${y + 10}`} stroke={colors[index]} strokeWidth="2.4" /><circle cx={x(time)} cy={y} r="6" fill={c.plot} stroke={colors[index]} strokeWidth="2.6" /></g>; })}
          <path d={`M${x(5)} 198H${x(38)}`} stroke={c.axis} strokeWidth="1.8" />{[5, 15, 25, 35].map(at => <Note key={at} x={x(at)} y={217} mono>{at + ' s'}</Note>)}
        </>;
      }}</Drawing>
      <div className="project-key"><p className="project-note">Circle: the time written in the record. Bar: every time it could really be.</p></div>
    </PlotStage>
    <PlotStage formula="Three stories to test" status={`${stories.filter(story => story[3]).length} of 3 fit`}>
      <Drawing height={148} label={stories.map(([name, first, second, fits]) => fits ? `${name} fits, with ingress at ${first} s and the worker at ${second} s.` : `${name} does not fit.`).join(' ')}>{width => stories.map(([name, first, second, fits], index) => {
        const y = 26 + index * 48; const left = Math.max(width * 0.4, 138); const x = second => left + (second - 5) * (width - 16 - left) / 18; const inside = at => Math.min(at, width - 40);
        return <g key={name}><Status x={18} y={y} is={fits ? 'yes' : 'no'} /><Mark x={36} y={y + 5} anchor="start" color={fits ? c.ink : c.muted}>{name}</Mark><path d={`M${x(5)} ${y}H${x(23)}`} stroke={c.grid} strokeWidth="1.8" />
          {fits ? <><circle cx={x(first)} cy={y - (first === second ? 6 : 0)} r="6" fill={colors[0]} /><circle cx={x(second)} cy={y + (first === second ? 6 : 0)} r="6" fill={colors[1]} />{first === second ? <Mark x={x(first) + 14} y={y + 5} anchor="start" mono>{first + ' s'}</Mark> : <><Mark x={inside(x(first))} y={y + 22} mono>{`ingress ${first}`}</Mark><Mark x={inside(x(second))} y={y - 11} mono>{`worker ${second}`}</Mark></>}</> : <Note x={x(5)} y={y + 18} anchor="start">no times fit this</Note>}</g>;
      })}</Drawing>
    </PlotStage>
    <ControlGroup title="Clock error"><Slider name="Bound per clock" min={0} max={6} value={bound} format={value => value + ' s'} onChange={setBound} /></ControlGroup>
  </ProjectLab>
  <EvidenceTable title="Inspect timestamp evidence" columns={['Record', 'Reported', 'Possible interval', 'Observation']}
    rows={observed.map(({ label, time, bounds, evidence }) => [label, time + ' s', bounds.join('–') + ' s', evidence])} />
  </div>;
}
