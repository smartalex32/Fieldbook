import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { c, Cross, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Disc, Link, Node, Note, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { partVerdicts } from './rule-models.js';

const verdictTone = { follows: tone.test, open: tone.derived, 'ruled out': tone.stop };

function Verdict({ y, width, text, verdict }) {
  const colour = verdictTone[verdict];
  return <g>
    <rect x="4" y={y} width={width - 8} height="40" rx="6" fill={colour} fillOpacity=".12" stroke={colour} strokeWidth="1.8" strokeDasharray={verdict === 'open' ? '6 4' : undefined} />
    <Disc x={26} y={y + 20} tone={colour}>{verdict === 'follows' ? <Tick x={26} y={y + 20} size={5} /> : verdict === 'open' ? '?' : <Cross x={26} y={y + 20} size={4} />}</Disc>
    <Label x={46} y={y + 25} anchor="start" size={13}>{text}</Label>
    <Label x={width - 16} y={y + 25} anchor="end" size={13} weight={700}>{verdict}</Label>
  </g>;
}

function PartsDrawing({ pump, filter, complete, verdicts }) {
  return <Drawing height={286} maxWidth={520} label={`Loop1 with ${[pump && 'Pump17', filter && 'Filter9'].filter(Boolean).join(' and ') || 'no recorded part'}. ${complete ? 'The list is complete.' : 'There may be more parts.'} Some pump: ${verdicts.some}. Only pumps: ${verdicts.only}.`}>
    {width => {
      const loop = { kind: 'thing', label: 'Loop1', w: 66, strong: true, x: 40, y: 90 };
      const slots = [
        { kind: 'pump', label: 'Pump17', shown: pump }, { kind: 'thing', label: 'Filter9', shown: filter },
      ].map((part, index) => ({ ...part, w: 92, x: width - 66, y: 38 + index * 52 }));
      const more = { x: width - 66, y: 142, w: 92, kind: 'value', label: 'more parts?', icon: false };
      return <>
        <rect x={width - 126} y="8" width="122" height="162" rx="8" fill="none" stroke={complete ? c.ink : c.axis} strokeWidth={complete ? 2.4 : 1.4} strokeDasharray={complete ? undefined : '3 6'} />
        <Note x={(73 + width - 126) / 2} y={22}>hasPart</Note>
        {slots.map(({ shown, ...part }) => shown ? <g key={part.label}><Link from={loop} to={part} tone={c.ink} /><Node {...part} /></g>
          : <rect key={part.label} x={part.x - 46} y={part.y - 15} width="92" height="30" rx="6" fill="none" stroke={c.axis} strokeDasharray="3 4" />)}
        {complete ? <Note x={more.x} y={147}>nothing else</Note> : <><Link from={loop} to={more} {...{ tone: tone.derived, dash: '4 5' }} /><Node {...more} dash="4 4" tone={tone.derived} /></>}
        <Node {...loop} />
        <Verdict y={186} width={width} text="some pump" verdict={verdicts.some} />
        <Verdict y={234} width={width} text="only pumps" verdict={verdicts.only} />
      </>;
    }}
  </Drawing>;
}

function explain({ pump, filter, complete }) {
  if (filter) {
    return (pump ? 'Pump17 proves “some pump”, whatever else the loop contains. ' : complete ? 'The complete list has no pump. ' : 'An unrecorded part could still be a pump. ')
      + 'Filter9 is not a pump, so “only pumps” is false.';
  }
  if (complete) {
    return pump ? 'The complete list holds one part, and it is a pump. Both statements follow.'
      : 'Loop1 has no parts at all. “Some pump” is false, but “only pumps” holds, because no part breaks it.';
  }
  return pump ? 'One pump proves “some pump”. It cannot prove “only pumps”, because an unrecorded part could be something else.'
    : 'Nothing is recorded, and there may be parts nobody wrote down. Neither statement can be decided.';
}

export default function PartsLab() {
  const [pump, setPump] = useState(true);
  const [filter, setFilter] = useState(false);
  const [list, setList] = useState('open');
  const complete = list === 'complete';
  const verdicts = partVerdicts({ pumps: Number(pump), others: Number(filter), complete });
  return <Bench>
    <PlotStage formula="what follows about Loop1?" status={`${Object.values(verdicts).filter(verdict => verdict !== 'open').length} of 2 decided`}>
      <PartsDrawing pump={pump} filter={filter} complete={complete} verdicts={verdicts} />
    </PlotStage>
    <ControlGroup title="Recorded parts of Loop1">
      <ChipToggle label="Pump17" checked={pump} onChange={setPump} />
      <ChipToggle label="Filter9, known not to be a pump" checked={filter} onChange={setFilter} />
      <Segmented label="List of parts" value={list} onChange={setList} options={[['open', 'May have more'], ['complete', 'Declared complete']]} />
    </ControlGroup>
    <Result items={[['hasPart some Pump', verdicts.some], ['hasPart only Pump', verdicts.only]]}>{explain({ pump, filter, complete })}</Result>
  </Bench>;
}
