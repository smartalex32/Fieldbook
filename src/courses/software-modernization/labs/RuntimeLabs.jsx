import React, { useState } from 'react';
import { Bench, Result } from '../../../components/lab/Bench.jsx';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { Arrow, Cell, Lines, tone } from '../parts.jsx';
import { noticeAnswer, noticePayloads, openDoor, roundFee } from './models.js';

const amount = thousandths => (thousandths / 1000).toFixed(3);

export function RoundingCases() {
  const [fee, setFee] = useState(12345);
  const [reading, setReading] = useState('text');
  const up = roundFee(fee, 'up', reading);
  const even = roundFee(fee, 'even', reading);
  const agree = up.cents === even.cents;
  // A double cannot hold these amounts, so the stored value is no longer halfway.
  const tieLost = fee % 10 === 5 && !up.tie;
  return <Bench caption="The line shows whole cents from 12.33 to 12.37. Both rules get the same amount.">
    <PlotStage formula={`fee ${amount(fee)}`} status={tieLost ? 'Tie lost' : agree ? 'Rules agree' : 'Rules differ'} tone={tieLost ? 'signal' : agree ? 'success' : 'danger'}>
      <Drawing height={190} maxWidth={620} label={`${amount(fee)} becomes ${up.text} with half up and ${even.text} with half even.`}>
        {width => {
          const x = value => 30 + (value - 12330) * (width - 60) / 40;
          // The names stay on the side that the amount and its arrows do not use.
          const nameSide = fee < 12350 ? { x: width - 14, anchor: 'end' } : { x: 14, anchor: 'start' };
          const jump = (y, target, colour, name) => <g><circle cx={x(fee)} cy={y} r="4" fill={colour} />{Math.abs(x(target) - x(fee)) > 9 ? <Arrow x1={x(fee)} y1={y} x2={x(target)} y2={y} color={colour} /> : <path d={`M${x(target)} ${y - 7}v14`} stroke={colour} strokeWidth="3" />}<Label {...nameSide} y={y - 13} size={13} tone={colour}>{name}</Label></g>;
          return <>
            <path d={`M${x(fee)} 26V132`} stroke={tone.limit} strokeWidth="1.6" strokeDasharray="4 4" />
            {jump(38, up.cents * 10, tone.good, `half up: ${up.text}`)}{jump(92, even.cents * 10, tone.next, `half even: ${even.text}`)}
            <path d={`M${x(12330)} 132H${x(12370)}`} stroke={c.axis} strokeWidth="2" />{[0, 1, 2, 3, 4].map(cent => <g key={cent}><path d={`M${x(12330 + cent * 10)} 122v20`} stroke={c.axis} strokeWidth="2" /><Label x={x(12330 + cent * 10)} y={160} size={13} mono weight={500}>{(12.33 + cent / 100).toFixed(2)}</Label></g>)}
            <circle cx={x(fee)} cy="132" r="7" fill={tone.limit} /><Label x={Math.min(width - 60, Math.max(60, x(fee)))} y={182} size={13} tone={tone.limit}>{up.tie ? 'exactly halfway' : 'not halfway'}</Label>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Amount">
      <Slider name="Fee" value={fee} min={12330} max={12370} step={1} format={amount} onChange={setFee} />
      <Segmented label="Read the amount as" value={reading} onChange={setReading} options={[['text', 'Decimal text'], ['binary', 'Binary number']]} />
    </ControlGroup>
    <Result items={[['Half up', up.text], ['Half even', even.text], ['Value that is rounded', reading === 'text' ? amount(fee) : (fee / 1000).toFixed(18)]]}>
      {!agree ? 'The amount is exactly halfway, and the lower cent has the even digit. Here the rules part.'
        : up.tie ? 'The amount is exactly halfway, but the upper cent has the even digit. Both rules go up.'
          : tieLost ? 'A binary number cannot store this amount exactly. Here the stored value lies slightly above the middle. For 1.005 it lies slightly below, so half up would give 1.00 instead of 1.01. Read money from decimal text.' : 'One cent is clearly nearer, so the rule for ties is not used.'}
    </Result>
  </Bench>;
}

const show = value => value === 'invalid' ? 'refused' : typeof value === 'string' ? `text "${value}"` : value + ' days';

export function DefaultOperators() {
  const [payload, setPayload] = useState('zero');
  const [operator, setOperator] = useState('||');
  const [checked, setChecked] = useState(true);
  const { value, label, agreed } = noticePayloads[payload];
  const answer = noticeAnswer(value, operator, checked);
  const refused = answer === 'invalid';
  const right = answer === agreed;
  const replaced = !refused && answer !== value;
  return <Bench caption="The payload travels from the top to the bottom. The type check accepts the code with either operator.">
    <PlotStage formula={`days ${operator} 7`} status={right ? 'As agreed' : 'Not as agreed'} tone={right ? 'success' : 'danger'}>
      <Drawing height={256} maxWidth={460} label={`Payload ${label}: the answer is ${show(answer)}. Agreed is ${show(agreed)}.`}>
        {width => {
          const middle = width / 2;
          return <>
            <Cell x={middle - 60} y={8} w={120} h={32} tone={tone.person} strong>{label}</Cell><Arrow x1={middle} y1={42} x2={middle} y2={60} />
            <Cell x={middle - 110} y={64} w={220} h={36} tone={checked ? tone.limit : tone.rest} dash={checked ? undefined : '5 4'}>{checked ? 'empty, or whole 0 to 30?' : 'no check on arrival'}</Cell>
            {refused ? <Cross x={middle} y={122} /> : <Arrow x1={middle} y1={102} x2={middle} y2={128} />}
            <Cell x={middle - 110} y={132} w={220} h={36} tone={refused ? tone.rest : tone.next} dash={refused ? '5 4' : undefined}>{refused ? 'not reached' : replaced ? 'replaced by 7' : 'kept'}</Cell>
            {!refused && <Arrow x1={middle} y1={170} x2={middle} y2={188} />}
            <Cell x={middle - 60} y={192} w={120} h={34} tone={right ? tone.good : tone.stop} strong>{show(answer)}</Cell><Label x={middle} y={248} size={13} weight={500}>agreed: {show(agreed)}</Label>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Code and payload">
      <Segmented label="Default operator" value={operator} onChange={setOperator} options={[['||', '||'], ['??', '??']]} />
      <Select name="Payload" value={payload} onChange={setPayload} options={Object.entries(noticePayloads).map(([id, item]) => [id, item.label])} />
      <ChipToggle label="Check on arrival" checked={checked} onChange={setChecked} />
    </ControlGroup>
    <Result items={[['Answer', show(answer)], ['Agreed', show(agreed)], ['Type check', 'passes']]}>
      {refused ? right ? 'The arrival check stops this payload before the default is chosen.' : 'The arrival check refuses it.'
        : !right ? !checked && agreed === 'invalid' ? 'Nothing checked the payload when it arrived, so a value that should be refused gets through.' : 'Zero counts as false, so || throws away the choice of the operator.'
          : replaced ? 'No value was given, so the usual seven days apply.' : 'The chosen value is kept.'}
    </Result>
  </Bench>;
}

const callers = [
  { id: 'require', name: 'older job', lines: ['require(', '"workshop-notice")'] },
  { id: 'import', name: 'notice runner', lines: ['import', '"workshop-notice"'] },
  { id: 'rules', name: 'report script', lines: ['require(', '"workshop-notice/rules")'] },
];

export function PackageDoors() {
  const [files, setFiles] = useState('both');
  const [map, setMap] = useState('none');
  const [node, setNode] = useState('18');
  const doors = callers.map(caller => ({ ...caller, ...openDoor(caller.id, { files, map, node }) }));
  const locked = doors.filter(door => !door.ok);
  return <Bench caption="Each row is one program that loads the package. The inner file rules is a CommonJS file.">
    <PlotStage formula={`Node.js ${node}, ${files === 'both' ? '.cjs and .mjs' : '.' + files}`} status={locked.length ? `${locked.length} locked out` : 'All get in'} tone={locked.length ? 'danger' : 'success'}>
      <Drawing height={250} maxWidth={620} label={doors.map(door => `${door.name}: ${door.note}`).join('. ') + '.'}>
        {width => {
          const wall = width * 0.56;
          return <>
            {doors.map((door, index) => { const y = 12 + index * 80; const colour = door.ok ? tone.good : tone.stop; return <g key={door.id}>
              <Label x={8} y={y + 14} anchor="start" size={13} weight={700}>{door.name}</Label><Lines x={8} y={y + 33} anchor="start" gap={16} mono weight={500} size={13} lines={width < 420 ? [door.id === 'import' ? 'import' : 'require', door.id === 'rules' ? '…/rules' : 'main entrance'] : door.lines} />
              <Arrow x1={width < 420 ? 118 : 190} y1={y + 32} x2={door.ok ? wall + 20 : wall - 20} y2={y + 32} color={colour} />{!door.ok && <Cross x={wall - 6} y={y + 32} />}
              <Lines x={width - 10} y={y + 28} anchor="end" gap={17} tone={colour} lines={door.note === 'loads the .cjs file' || door.note === 'loads the .mjs file' ? ['gets the', door.note.slice(10)] : door.note === 'cannot require .mjs' ? ['cannot load', 'an .mjs file'] : door.note === 'path not listed' ? ['path is', 'not listed'] : ['gets the', 'inner file']} /></g>; })}
            {[0, 1, 2, 3].map(piece => <path key={piece} d={`M${wall} ${piece ? piece * 80 - 22 : 6}V${piece < 3 ? piece * 80 + 28 : 244}`} stroke={c.axis} strokeWidth="5" />)}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Package and runtime">
      <Segmented label="Main file" value={files} onChange={setFiles} options={[['cjs', '.cjs'], ['mjs', '.mjs'], ['both', 'Both']]} />
      <Select name="Exports map" value={map} onChange={setMap} options={[['none', 'No map'], ['main', 'Only "."'], ['rules', '"." and "./rules"']]} />
      <Segmented label="Runtime" value={node} onChange={setNode} options={[['18', 'Node.js 18'], ['24', 'Node.js 24']]} />
    </ControlGroup>
    <Result items={[['Programs that load', `${3 - locked.length} of 3`], ['Older job', doors[0].note], ['Notice runner', doors[1].note]]}>
      {locked.length ? [locked.some(door => door.id === 'rules') && 'The map lists only the main entrance. The inner file is still there, and callers can no longer reach it.',
        locked.some(door => door.id === 'require') && 'Node.js 18 refuses to load an ES module with require. Keep a .cjs file until the older job has moved.'].filter(Boolean).join(' ')
          : files === 'mjs' ? 'Node.js 24 can load this ES module with require. The job receives an object with the exports, so test how it uses them.' : 'Every program finds an entrance that fits the way it loads the package.'}
    </Result>
  </Bench>;
}
