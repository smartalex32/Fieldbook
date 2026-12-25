import React, { useState } from 'react';
import { c, ControlGroup, Drawing, EvidenceTable, Guide, Key, Legend, Mark, Note, PlotStage, ProjectLab, Slider, Status, tone } from './parts.jsx';
import { events, interval, orderRelation } from './models.js';

const colors = [tone.work, tone.change, c.axis];
const [ingress, worker] = events;

export default function TimelineLab() {
  const [bound, setBound] = useState(4);
  const observed = events.map(event => ({ ...event, bounds: interval(event.time, bound) }));
  const [a, b, receipt] = observed.map(event => event.bounds);
  const same = a[1] >= b[0];
  const reversed = a[1] > b[0];
  const middle = (a[1] + b[0]) / 2;
  const stories = [
    ['A first', a[0], b[1], true],
    ['same time', middle, middle, same],
    ['B first', reversed ? a[1] : ingress.time, reversed ? b[0] : worker.time, reversed],
  ];
  const result = reversed ? 'The bars overlap, so these two records alone cannot tell you which came first.'
    : same ? 'The bars only touch. B cannot be earlier than A, but the two could have happened together.'
      : 'There is a gap between the bars. A happened first, wherever each event falls in its own bar.';
  return <div className="rca-lab"><ProjectLab result={result}
    items={[['A to B', orderRelation(a, b)], ['B to C', orderRelation(b, receipt)]]}
    caption="Each clock can be wrong by up to the bound, early or late, and the two clocks are wrong independently. The times are invented.">
    <PlotStage formula="When could each event have happened?" status={`±${bound} s`}>
      <Drawing height={218} label={`Record A was reported at 12 s and can be anywhere from ${a.join(' to ')} s. Record B was reported at 16 s and can be anywhere from ${b.join(' to ')} s. Record C was reported at 31 s.`}>{width => {
        const x = second => 34 + (second - 5) * (width - 54) / 33;
        return <>
          {reversed && <><rect x={x(b[0])} y="20" width={x(a[1]) - x(b[0])} height="108" fill={tone.limit} fillOpacity=".2" /><Mark x={x(middle)} y={14} color={tone.limit}>either order</Mark></>}
          {same && !reversed && <><Guide d={`M${x(middle)} 20V128`} color={tone.limit} width={2.2} /><Mark x={x(middle)} y={14} color={tone.limit}>they touch</Mark></>}
          {!same && <><path d={`M${x(a[1])} 78H${x(b[0])}`} stroke={tone.proof} strokeWidth="2.4" /><Mark x={x(middle)} y={14} color={tone.proof}>gap</Mark><Guide d={`M${x(a[1])} 42V84M${x(b[0])} 72V104`} color={tone.proof} /></>}
          {observed.map(({ id, time, bounds: [start, end] }, index) => { const y = 42 + index * 62; return <g key={id}>
            <Mark x={14} y={y + 5} color={colors[index]} weight={700}>{id}</Mark><path d={`M${x(5)} ${y}H${x(38)}`} stroke={c.grid} strokeWidth="1.6" />
            <path d={`M${x(start)} ${y}H${x(end)}`} stroke={colors[index]} strokeOpacity=".4" strokeWidth="12" /><path d={`M${x(start)} ${y - 10}V${y + 10}M${x(end)} ${y - 10}V${y + 10}`} stroke={colors[index]} strokeWidth="2.4" /><circle cx={x(time)} cy={y} r="6" fill={c.plot} stroke={colors[index]} strokeWidth="2.6" /></g>; })}
          <path d={`M${x(5)} 188H${x(38)}`} stroke={c.axis} strokeWidth="1.8" />{[5, 15, 25, 35].map(at => <Note key={at} x={x(at)} y={207} mono>{at + ' s'}</Note>)}
        </>;
      }}</Drawing>
      <Key><Legend items={[['circle: time written in the record', c.ink], ['bar: every time it could really be', tone.work]]} /></Key>
    </PlotStage>
    <PlotStage formula="Three stories to test" status={`${stories.filter(story => story[3]).length} of 3 fit`}>
      <Drawing height={148} label={stories.map(([name, first, second, fits]) => fits ? `${name} fits, with A at ${first} s and B at ${second} s.` : `${name} does not fit.`).join(' ')}>{width => stories.map(([name, first, second, fits], index) => {
        const y = 26 + index * 48; const x = second => width * 0.4 + (second - 5) * width * 0.52 / 18;
        return <g key={name}><Status x={18} y={y} is={fits ? 'yes' : 'no'} /><Mark x={36} y={y + 5} anchor="start" color={fits ? c.ink : c.muted}>{name}</Mark><path d={`M${x(5)} ${y}H${x(23)}`} stroke={c.grid} strokeWidth="1.8" />
          {fits ? <><circle cx={x(first)} cy={y - (first === second ? 6 : 0)} r="6" fill={colors[0]} /><circle cx={x(second)} cy={y + (first === second ? 6 : 0)} r="6" fill={colors[1]} />{first === second ? <Mark x={x(first) + 14} y={y + 5} anchor="start" mono>{first + ' s'}</Mark> : <><Mark x={x(first)} y={y + 22} mono>{`A ${first}`}</Mark><Mark x={x(second)} y={y - 11} mono>{`B ${second}`}</Mark></>}</> : <Note x={x(5)} y={y + 18} anchor="start">no times fit this</Note>}</g>;
      })}</Drawing>
    </PlotStage>
    <ControlGroup title="Clock error"><Slider name="Bound per clock" min={0} max={6} value={bound} format={value => value + ' s'} onChange={setBound} /></ControlGroup>
  </ProjectLab>
  <EvidenceTable title="Inspect timestamp evidence" columns={['Record', 'Reported', 'Possible interval', 'Observation']}
    rows={observed.map(({ id, label, time, bounds, evidence }) => [id + ' · ' + label, time + ' s', bounds.join('–') + ' s', evidence])} />
  </div>;
}
