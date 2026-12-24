import React, { useState } from 'react';
import { ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../parts.jsx';
import { Bench, plural, Result } from './bench.jsx';
import { teamMinutes, teamRun } from './models.js';

const maxHelpers = 4;
const lastMinute = 48;

function TeamDrawing({ run, parts }) {
  const { read, part, split, join } = teamMinutes;
  const height = 116 + maxHelpers * 30 + 40;
  return <Drawing height={height} maxWidth={640} label={`One worker finishes after ${run.alone.elapsed} minutes. The team finishes after ${run.team.elapsed} minutes.`}>
    {width => {
      const left = 72;
      const px = minute => left + minute * (width - left - 12) / lastMinute;
      const block = (y, from, length, colour, dashed) => <rect key={y + '-' + from} x={px(from) + 0.8} y={y} width={px(from + length) - px(from) - 1.6} height="22" rx="2"
        fill={colour} fillOpacity={dashed ? 0.5 : 0.22} stroke={colour} strokeWidth="1.4" />;
      const works = (y, from, count) => Array.from({ length: count }, (_, index) => block(y, from + index * part, part, tone.first));
      const finish = (minute, y1, y2) => <><path d={`M${px(minute)} ${y1}V${y2}`} stroke={c.ink} strokeWidth="2.2" />
        <Label x={px(minute) + (minute > 36 ? -5 : 5)} y={y1 + 11} anchor={minute > 36 ? 'end' : 'start'} size={13}>{minute} min</Label></>;
      const helperY = lane => 104 + lane * 30;
      const bottom = helperY(maxHelpers) + 4;
      return <>
        {[0, 12, 24, 36, 48].map(minute => <g key={minute}><path d={`M${px(minute)} 8V${bottom}`} stroke={c.grid} />
          <Label x={px(minute)} y={bottom + 16} size={13} mono tone={c.muted}>{minute}</Label></g>)}
        <Label x={(left + width) / 2} y={bottom + 33} size={13} tone={c.muted}>minutes</Label>
        <Label x={left - 6} y={33} anchor="end" size={13}>alone</Label>
        {block(18, 0, read, tone.limit, true)}{works(18, read, parts)}{finish(run.alone.elapsed, 12, 46)}
        <path d={`M4 58H${width - 4}`} stroke={c.line} />
        <Label x={left - 6} y={87} anchor="end" size={13}>lead</Label>
        {block(72, 0, split, tone.code, true)}{Array.from({ length: parts }, (_, index) => block(72, run.joinStart + index * join, join, tone.code, true))}
        {run.lanes.map(({ count, from }, lane) => <g key={lane}>
          <Label x={left - 6} y={helperY(lane) + 15} anchor="end" size={13}>helper {lane + 1}</Label>
          {count ? <>{block(helperY(lane), from, read, tone.limit, true)}{works(helperY(lane), from + read, count)}</>
            : <Label x={px(split) + 4} y={helperY(lane) + 15} anchor="start" size={13} tone={c.muted}>nothing to do</Label>}
        </g>)}
        {finish(run.team.elapsed, 66, bottom)}
      </>;
    }}
  </Drawing>;
}

export default function TeamLab() {
  const [parts, setParts] = useState(4);
  const [helpers, setHelpers] = useState(2);
  const run = teamRun({ parts, helpers });
  const saved = run.alone.elapsed - run.team.elapsed;
  const extra = run.team.work - run.alone.work;
  return <Bench>
    <PlotStage formula="the same parts, two ways" status={saved > 0 ? `Team is ${saved} min faster` : saved < 0 ? `Team is ${-saved} min slower` : 'Same finish'} tone={saved > 0 ? 'success' : 'signal'}>
      <TeamDrawing run={run} parts={parts} />
    </PlotStage>
    <Legend items={[['Work on a part', tone.first, 'band'], ['Reading the ticket', tone.limit, 'band'], ['Splitting and joining', tone.code, 'band']]} />
    <ControlGroup title="The request">
      <Slider name="Separate parts" min={1} max={6} value={parts} onChange={setParts} />
      <Slider name="Helpers" min={1} max={maxHelpers} value={helpers} onChange={setHelpers} />
    </ControlGroup>
    <Result items={[['Alone', `${run.alone.elapsed} min, ${run.alone.work} min of work`], ['Team', `${run.team.elapsed} min, ${run.team.work} min of work`], ['Extra work', extra + ' min']]}>
      {saved > 0 ? `The team finishes ${saved} minutes sooner and pays for it with ${extra} minutes of extra work.`
        : saved < 0 ? `Splitting, reading and joining cost more time than the helpers save. The team also does ${extra} minutes of extra work.`
          : `Both finish together, but the team does ${extra} minutes of extra work.`}
      {helpers > parts && ` ${plural(helpers - parts, 'helper')} had nothing to do.`}
    </Result>
    <p className="lab-caption">The times are invented: {teamMinutes.split} minutes to split the ticket, {teamMinutes.read} for each helper to read it, {teamMinutes.part} for each part and {teamMinutes.join} to join each result. Every part is independent.</p>
  </Bench>;
}
