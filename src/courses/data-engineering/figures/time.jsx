import React from 'react';
import { Arrow, c, Cross, Device, Label, Region, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { sensorTimeline, timelineTimes } from '../labs/models.js';
import { Bolt, Cell, File, Gear, Lines, tone } from '../parts.jsx';

function ThreeClocks() {
  const px = second => 34 + (second - 5) * 21;
  return <>
    <line x1="20" x2="388" y1="94" y2="94" stroke={c.axis} strokeWidth="2" />
    {[5, 10, 15, 20].map(second => <g key={second}><line x1={px(second)} x2={px(second)} y1="88" y2="100" stroke={c.axis} /><Label x={px(second)} y={118} size={13} mono tone={c.muted}>{second}</Label></g>)}
    <Label x={200} y={140} size={13} tone={c.muted}>second</Label>
    <Device kind="sensor" x={px(7)} y={50} tone={tone.source} /><Device kind="database" x={px(19) - 14} y={50} tone={tone.lookup} scale={0.8} /><Device kind="chip" x={px(20) + 20} y={50} tone={tone.reading} scale={0.8} />
    {[[7, tone.source], [19, tone.lookup], [20, tone.reading]].map(([second, colour]) => <circle key={second} cx={px(second)} cy="94" r="7" fill={colour} stroke={c.plot} strokeWidth="2" />)}
    <Label x={px(7)} y={20} size={13} tone={tone.source}>measured at 7</Label>
    <Label x={392} y={20} anchor="end" size={13}>received 19, checked 20</Label>
    <Arrow x1={px(7) + 26} y1={62} x2={px(19) - 34} y2={62} color={tone.limit} /><Label x={px(12.4)} y={52} size={13} tone={tone.limit}>12 s on the way</Label>
  </>;
}

function WindowTypes() {
  const events = [2, 7, 8, 10, 17, 19];
  const quiet = 6;
  const px = second => 96 + second * 11.8;
  const count = (from, to) => events.filter(second => second >= from && second < to).length;
  const row = (y, name, note) => <><Label x={6} y={y + 18} anchor="start" size={13} weight={700}>{name}</Label><Label x={6} y={y + 36} anchor="start" size={13} tone={c.muted}>{note}</Label></>;
  const span = (y, from, to, shade) => <g>
    <rect x={px(from)} y={y} width={px(to) - px(from)} height="20" rx="3" fill={tone.reading} fillOpacity={shade} stroke={tone.reading} strokeWidth="1.5" />
    <Label x={px(from + 4)} y={y + 15} size={13} mono halo="none">{count(from, to)}</Label>
  </g>;
  return <>
    <Label x={6} y={29} anchor="start" size={13} weight={700}>Readings</Label>
    {events.map(second => <circle key={second} cx={px(second)} cy="24" r="5.5" fill={tone.source} stroke={c.plot} strokeWidth="1.5" />)}
    {events.map(second => <line key={second} x1={px(second)} x2={px(second)} y1="32" y2="232" stroke={c.grid} strokeWidth="1.4" strokeDasharray="2 4" />)}
    {row(48, 'Tumbling', 'side by side')}{span(48, 0, 10, 0.14)}{span(48, 10, 20, 0.3)}
    {row(104, 'Sliding', 'overlapping')}{span(104, 0, 10, 0.14)}{span(128, 5, 15, 0.3)}{span(104, 10, 20, 0.14)}
    {row(170, 'Session', '6 s of quiet')}
    {[[2, 10], [17, 19]].map(([first, last]) => <g key={first}>
      <rect x={px(last)} y="180" width={quiet * 11.8} height="20" fill={tone.limit} fillOpacity=".1" stroke={tone.limit} strokeWidth="1.4" strokeDasharray="4 3" />
      <rect x={px(first)} y="180" width={px(last) - px(first)} height="20" rx="3" fill={tone.reading} fillOpacity=".3" stroke={tone.reading} strokeWidth="1.5" />
      <Label x={px(first === 2 ? 4.5 : 18)} y={195} size={13} mono halo="none">{count(first, last + 1)}</Label>
      <Label x={px(last + quiet / 2)} y={218} size={13} tone={tone.limit}>quiet</Label>
    </g>)}
    <line x1={px(0)} x2={px(25)} y1="232" y2="232" stroke={c.axis} />
    {[0, 5, 10, 15, 20].map(second => <Label key={second} x={px(second)} y={250} size={13} mono tone={c.muted}>{second}</Label>)}
    <Label x={px(25)} y={250} anchor="end" size={13} tone={c.muted}>s</Label>
  </>;
}

function WatermarkSteps() {
  const trace = sensorTimeline(timelineTimes, 5);
  const px = index => 74 + index * 54;
  const py = second => 186 - (second + 5) * 6.2;
  const steps = pick => trace.map((row, index) => `${index ? 'L' : 'M'}${px(index)} ${py(pick(row))}${index < trace.length - 1 ? `H${px(index + 1)}` : 'H372'}`).join('');
  return <>
    {[0, 10, 20].map(second => <g key={second}><line x1="46" x2="372" y1={py(second)} y2={py(second)} stroke={second === 10 ? tone.limit : c.grid} strokeWidth={second === 10 ? 2 : 1} strokeDasharray={second === 10 ? '6 4' : undefined} /><Label x={38} y={py(second) + 5} anchor="end" size={13} mono tone={c.muted}>{second}</Label></g>)}
    <Label x={8} y={18} anchor="start" size={13} tone={c.muted}>measured at (s)</Label>
    <Label x={38} y={py(-5) + 5} anchor="end" size={13} mono tone={c.muted}>−5</Label><line x1="46" x2="372" y1={py(-5)} y2={py(-5)} stroke={c.grid} />
    <Label x={49} y={py(10) - 8} anchor="start" size={13} tone={tone.limit}>[0, 10) ends</Label>
    <path d={steps(row => row.watermark + 5)} fill="none" stroke={tone.reading} strokeWidth="2.4" />
    <path d={steps(row => row.watermark)} fill="none" stroke={tone.lookup} strokeWidth="2.8" />
    {trace.map((row, index) => row.late
      ? <Cross key={index} x={px(index)} y={py(row.eventTime)} />
      : <circle key={index} cx={px(index)} cy={py(row.eventTime)} r="5.5" fill={tone.source} stroke={c.plot} strokeWidth="1.5" />)}
    <Label x={286} y={69} size={13} tone={tone.reading}>latest so far</Label>
    <Label x={135} y={py(5) + 18} anchor="start" size={13} tone={tone.lookup}>watermark, −5 s</Label>
    <Label x={px(4)} y={py(7) + 22} size={13} tone={tone.stop}>7 s: late</Label>
    {trace.map((_, index) => <Label key={index} x={px(index)} y={208} size={13} mono tone={c.muted}>{index + 1}</Label>)}
    <Label x={210} y={228} size={13} tone={c.muted}>order of arrival</Label>
  </>;
}

function TwoSaves() {
  const lane = (y, title, first, second, result, colour, rows) => <g>
    <Label x={8} y={y} anchor="start" size={13} weight={700}>{title}</Label>
    <Cell x={8} y={y + 12} w={92} h={34} tone={first === 'write row' ? tone.reading : tone.lookup}>{first}</Cell>
    <Arrow x1={102} y1={y + 29} x2={118} y2={y + 29} color={c.axis} />
    <Bolt x={130} y={y + 29} />
    <Arrow x1={142} y1={y + 29} x2={160} y2={y + 29} color={c.axis} />
    <Cell x={162} y={y + 12} w={100} h={34} tone={tone.rest} dash="4 3">{second}</Cell>
    <Arrow x1={264} y1={y + 29} x2={290} y2={y + 29} color={colour} />
    {rows ? [0, 1].map(row => <Cell key={row} x={296} y={y + 2 + row * 28} w={92} tone={row ? tone.stop : tone.reading}>A/1 · 292 K</Cell>) : <Cell x={296} y={y + 16} w={92} tone={tone.stop} dash="4 3">no row</Cell>}
    <Label x={200} y={y + 76} size={13} tone={colour}>{result}</Label>
  </g>;
  return <>
    {lane(20, 'Write first, then note the position', 'write row', 'save 13', 'restart at 12 writes it again: twice', tone.stop, true)}
    <path d="M8 112H392" stroke={c.line} />
    {lane(136, 'Note the position first, then write', 'save 13', 'write row', 'restart at 13 skips it: lost', tone.stop, false)}
  </>;
}

function CommitTogether() {
  const envelope = (x, title, colour, committed) => <g>
    <Label x={x + 90} y={18} size={13} weight={700}>{title}</Label>
    <rect x={x} y="32" width="180" height="88" rx="8" fill={colour} fillOpacity=".07" stroke={colour} strokeWidth="2.2" strokeDasharray={committed ? undefined : '6 4'} />
    <Cell x={x + 20} y={42} w={140} h={30} dash={committed ? undefined : '4 3'}>output row</Cell>
    <Cell x={x + 20} y={80} w={140} h={30} tone={tone.lookup} dash={committed ? undefined : '4 3'}>next offset 13</Cell>
    {committed ? <Tick x={x + 90} y={140} size={8} /> : <Bolt x={x + 90} y={138} />}
    <Label x={x + 90} y={176} size={13}>{committed ? 'both become visible' : 'neither is visible'}</Label>
    <Label x={x + 90} y={194} size={13} tone={c.muted}>{committed ? 'next read starts at 13' : 'next read starts at 12'}</Label>
  </g>;
  return <>{envelope(8, 'Commit', tone.good, true)}{envelope(212, 'Crash before commit', tone.stop, false)}</>;
}

function OutsideBoundary() {
  return <>
    <Device kind="chip" x={36} y={108} /><Label x={36} y={144} size={13}>worker</Label>
    <Arrow x1={58} y1={96} x2={104} y2={62} /><Arrow x1={60} y1={114} x2={122} y2={134} color={tone.stop} /><Arrow x1={52} y1={124} x2={120} y2={182} color={tone.stop} />
    <Region x={108} y={20} w={284} h={76} tone={tone.lookup} label="one Kafka transaction" />
    <Cell x={122} y={38} w={90} h={32}>output row</Cell><Cell x={218} y={38} w={90} h={32} tone={tone.lookup}>next offset</Cell>
    <Lines x={350} y={51} lines={['undone', 'together']} tone={tone.lookup} />
    <Device kind="database" x={144} y={138} tone={tone.reading} /><Label x={168} y={143} anchor="start" size={13}>row in another database</Label>
    <rect x="126" y="174" width="36" height="25" rx="2" fill={c.plot} stroke={tone.source} strokeWidth="1.8" /><path d="M126 174L144 189L162 174" fill="none" stroke={tone.source} strokeWidth="1.8" /><Label x={172} y={191} anchor="start" size={13}>email that was sent</Label>
    <Wire d="M322 128H330V198H322" tone={tone.stop} /><Lines x={362} y={160} lines={['not', 'undone']} tone={tone.stop} />
  </>;
}

function IntervalThenRun() {
  const step = (x, name, colour) => <Cell x={x} y={128} w={78} h={34} tone={colour}>{name}</Cell>;
  return <>
    <line x1="16" x2="384" y1="72" y2="72" stroke={c.axis} strokeWidth="2" />
    <rect x="30" y="44" width="216" height="28" fill={tone.source} fillOpacity=".2" stroke={tone.source} strokeWidth="1.8" /><Label x={138} y={63} size={13} halo="none">readings of 4 December</Label>
    <line x1="246" x2="246" y1="32" y2="84" stroke={tone.limit} strokeWidth="2.6" />
    <Label x={246} y={22} size={13} tone={tone.limit}>day is over</Label>
    <Label x={30} y={92} anchor="start" size={13} mono tone={c.muted}>4 Dec 00:00</Label><Label x={240} y={92} anchor="end" size={13} mono tone={c.muted}>5 Dec 00:00</Label>
    <circle cx="282" cy="72" r="7" fill={tone.reading} stroke={c.plot} strokeWidth="2" /><Label x={296} y={62} anchor="start" size={13} tone={tone.reading}>run starts</Label>
    <Wire d="M282 80V112H47V124" tone={tone.reading} />
    {step(8, 'collect', tone.source)}{step(106, 'stage', tone.reading)}{step(204, 'check', tone.lookup)}{step(302, 'publish', tone.good)}
    {[86, 184, 282].map(x => <Arrow key={x} x1={x + 1} y1={145} x2={x + 19} y2={145} color={c.axis} />)}
    <Tick x={243} y={176} /><Label x={200} y={204} size={13} tone={c.muted}>publish waits until the check has passed</Label>
  </>;
}

function RetryAndBackfill() {
  const days = [1, 2, 3, 4, 5, 6];
  const row = (y, name, chosen, colour, note) => <g>
    <Label x={8} y={y - 10} anchor="start" size={13} weight={700}>{name}</Label>
    {days.map(day => <Cell key={day} x={8 + (day - 1) * 64} y={y} w={60} h={30} tone={chosen.includes(day) ? colour : tone.rest} strong={chosen.includes(day)}>{day} Dec</Cell>)}
    <Label x={8} y={y + 48} anchor="start" size={13} tone={colour}>{note}</Label>
  </g>;
  return <>
    {row(34, 'Retry', [4], tone.reading, 'the failed day once more, with the same input')}
    {row(124, 'Backfill', [2, 3, 4], tone.reading, 'three past days, each reading its own day')}
    {row(214, 'Backfill that asks for “today”', [6], tone.stop, 'three runs, and all of them read 6 December')}
  </>;
}

function GuardedPublish() {
  const version = (x, number, colour, strong) => <Cell x={x} y={78} w={64} h={32} tone={colour} strong={strong}>v{number}</Cell>;
  return <>
    <line x1="72" x2="384" y1="94" y2="94" stroke={tone.lookup} strokeWidth="2" />
    {version(12, 41, tone.lookup)}{version(170, 42, tone.good, true)}
    <Cell x={12} y={16} w={120} h={30} tone={tone.reading}>today’s run</Cell>
    <Wire d="M44 76V48M132 31H202" /><Arrow x1={202} y1={31} x2={202} y2={74} /><Tick x={220} y={52} />
    <Label x={236} y={36} anchor="start" size={13}>expects 41, finds 41</Label>
    <Cell x={12} y={148} w={120} h={30} tone={tone.reading}>slow backfill</Cell>
    <Wire d="M44 112V146M132 163H316V130" tone={tone.stop} dash="5 4" /><Cross x={316} y={118} size={8} />
    <Label x={224} y={184} size={13} tone={tone.stop}>expects 41, finds 42: refused</Label>
    <Label x={200} y={212} size={13} tone={c.muted}>it has to start again from version 42</Label>
  </>;
}

function RepeatedHour() {
  const px = minute => 40 + minute * 2.6;
  const stops = [[30, '00:30', '+02:00'], [90, '01:30', '+01:00']];
  return <>
    <Label x={8} y={18} anchor="start" size={13} weight={700}>UTC, 25 October 2026: never jumps</Label>
    <line x1={px(0)} x2={px(120)} y1="54" y2="54" stroke={c.axis} strokeWidth="2" />
    {[0, 60, 120].map(minute => <g key={minute}><line x1={px(minute)} x2={px(minute)} y1="48" y2="60" stroke={c.axis} /><Label x={px(minute)} y={40} size={13} mono tone={c.muted}>0{minute / 60}:00</Label></g>)}
    {stops.map(([minute, time]) => <g key={minute}><circle cx={px(minute)} cy="54" r="7" fill={tone.source} stroke={c.plot} strokeWidth="2" /><Label x={px(minute)} y={40} size={13} mono tone={tone.source}>{time}</Label><Arrow x1={px(minute)} y1={66} x2={px(minute)} y2={119} color={tone.source} /></g>)}
    <Label x={8} y={90} anchor="start" size={13} weight={700}>Paris</Label>
    <line x1={px(60)} x2={px(60)} y1="66" y2="166" stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" />
    <Label x={px(60)} y={86} size={13} tone={tone.limit}>clocks go back</Label>
    {[[0, '02:00 to 03:00'], [60, '02:00 to 03:00']].map(([from, name], index) => <g key={from}>
      <Cell x={px(from) + 3} y={122} w={150} h={30} tone={tone.lookup} strong={index === 1} mono>{name}</Cell>
    </g>)}
    <path d="M8 178H392" stroke={c.line} />
    <Label x={8} y={204} anchor="start" size={13}>stored without offset</Label>{stops.map(([minute]) => <Cell key={minute} x={minute === 30 ? 170 : 286} y={188} w={104} tone={tone.stop} mono>02:30</Cell>)}<Label x={280} y={206} size={16} weight={700} tone={tone.stop}>=</Label>
    <Label x={8} y={240} anchor="start" size={13}>stored with offset</Label>{stops.map(([minute, , offset]) => <Cell key={minute} x={minute === 30 ? 170 : 286} y={224} w={104} tone={tone.good} mono>{'02:30' + offset}</Cell>)}<Label x={280} y={242} size={16} weight={700} tone={tone.good}>≠</Label>
    <Label x={200} y={266} size={13} tone={c.muted}>two readings, one hour apart</Label>
  </>;
}

function OwnStaging() {
  const run = (y, name, strong) => <Cell x={8} y={y} w={104} h={32} strong={strong}>{name}</Cell>;
  return <>
    <Label x={8} y={18} anchor="start" size={13} weight={700}>One staging folder for both runs</Label>
    {run(30, 'backfill 4 Dec')}{run(76, 'run for 5 Dec', true)}
    <Arrow x1={114} y1={46} x2={160} y2={62} /><Arrow x1={114} y1={92} x2={160} y2={78} />
    <File x={164} y={34} w={100} h={70} tone={tone.stop} /><Cell x={174} y={44} w={66} h={22}>4 Dec</Cell><Cell x={174} y={74} w={66} h={22} strong>5 Dec</Cell>
    <Arrow x1={268} y1={69} x2={296} y2={69} color={tone.stop} /><Cross x={308} y={69} /><Lines x={324} y={65} anchor="start" lines={['two days', 'mixed']} tone={tone.stop} />
    <path d="M8 122H392" stroke={c.line} />
    <Label x={8} y={146} anchor="start" size={13} weight={700}>A folder for each run</Label>
    {[[158, 'backfill 4 Dec', '4 Dec', false], [212, 'run for 5 Dec', '5 Dec', true]].map(([y, name, day, strong]) => <g key={day}>
      {run(y + 4, name, strong)}<Arrow x1={114} y1={y + 20} x2={160} y2={y + 20} />
      <File x={164} y={y} w={76} h={40} strong={strong} lines={[day]} />
      <Arrow x1={244} y1={y + 20} x2={262} y2={y + 20} /><Gear x={280} y={y + 20} r={11} /><Tick x={302} y={y + 20} />
      <Arrow x1={314} y1={y + 20} x2={330} y2={y + 20} color={tone.good} /><Cell x={332} y={y + 5} w={60} h={30} tone={tone.good} strong>{day}</Cell>
    </g>)}
    <Label x={280} y={268} size={13} tone={c.muted}>check</Label><Label x={362} y={268} size={13} tone={c.muted}>publish</Label>
  </>;
}

export default {
  'repeated-hour': [270, RepeatedHour],
  'own-staging': [276, OwnStaging],
  'de-event-time': [150, ThreeClocks],
  'window-types': [258, WindowTypes],
  'watermark-steps': [238, WatermarkSteps],
  'two-saves': [222, TwoSaves],
  'de-delivery': [206, CommitTogether],
  'outside-boundary': [212, OutsideBoundary],
  'de-orchestration': [214, IntervalThenRun],
  'retry-and-backfill': [272, RetryAndBackfill],
  'guarded-publish': [222, GuardedPublish],
};
