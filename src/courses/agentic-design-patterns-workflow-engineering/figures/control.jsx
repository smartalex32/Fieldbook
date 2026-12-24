import React from 'react';
import { Arrow, c, Cross, Device, Label, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Cell, Disc, Head, Lines, Note, Page, Person, Rule, tone } from '../parts.jsx';

function ThreeFiles() {
  const files = [
    ['File 1', ['station', 'time', 'rain'], ['A12', '08:00', '2']],
    ['File 2', ['station', 'time', null], ['A12', '09:00', null]],
    ['File 3', ['station', 'time', 'rain'], ['B27-N', '08:00', '4']],
  ];
  return <>
    <Note x={318} y={16}>3 columns there?</Note>
    {files.map(([name, columns, values], row) => {
      const y = 28 + row * 74;
      const complete = columns[2] !== null;
      return <g key={name}>
        <Head y={y + 30}>{name}</Head>
        {columns.map((column, index) => <g key={index}>
          <Cell x={58 + index * 66} y={y} w={66} tone={column ? tone.code : tone.stop} dash={column ? undefined : '4 3'}>{column ?? 'no rain'}</Cell>
          <Cell x={58 + index * 66} y={y + 26} w={66} tone={!column ? tone.stop : values[index] === 'B27-N' ? tone.limit : tone.code} strong={values[index] === 'B27-N'} dash={column ? undefined : '4 3'}>{values[index] ?? ''}</Cell>
        </g>)}
        <Arrow x1={262} y1={y + 26} x2={298} y2={y + 26} color={complete ? tone.proof : tone.stop} />
        <Disc x={318} y={y + 26} tone={complete ? tone.proof : tone.stop}>{complete ? <Tick x={318} y={y + 26} size={5} /> : <Cross x={318} y={y + 26} size={5} />}</Disc>
        <Label x={338} y={y + 31} anchor="start" size={13} tone={complete ? tone.proof : tone.stop}>{complete ? 'yes' : 'return'}</Label>
      </g>;
    })}
    <Label x={91} y={246} size={13} tone={tone.limit}>who is this?</Label>
  </>;
}

function TrackAndJunction() {
  return <>
    <Head y={18}>Workflow: code follows one rule</Head>
    <path d="M12 64H250M12 74H250" stroke={tone.code} strokeWidth="2" /><path d="M20 60v18M44 60v18M68 60v18M92 60v18M116 60v18M140 60v18M164 60v18M188 60v18M212 60v18M236 60v18" stroke={tone.code} strokeWidth="2" />
    <Page x={24} y={36} w={62} h={34} tone={tone.code} lines={['File 1']} /><Page x={108} y={36} w={62} h={34} tone={tone.code} lines={['File 2']} />
    <Cell x={196} y={36} w={78} h={34} tone={tone.code} strong>columns?</Cell>
    <Arrow x1={278} y1={46} x2={318} y2={34} color={tone.proof} /><Label x={322} y={38} anchor="start" size={13}>collect</Label>
    <Arrow x1={278} y1={60} x2={318} y2={74} color={tone.stop} /><Label x={322} y={79} anchor="start" size={13}>return</Label>
    <Rule y={100} />
    <Head y={122}>Agent: the model picks a permitted action</Head>
    <Page x={8} y={148} w={76} h={52} tone={tone.limit} title="File 3" lines={['B27-N?']} />
    <Arrow x1={88} y1={174} x2={118} y2={174} color={tone.limit} />
    <Device kind="chip" x={144} y={174} label="model" size={13} />
    {[['read station notes', 150], ['ask a maintainer', 184], ['leave it unresolved', 218]].map(([name, y], index) => <g key={name}>
      <Arrow x1={170} y1={174} x2={226} y2={y} color={index ? tone.code : tone.first} width={index ? 1.6 : 3} dashed={index ? '4 4' : undefined} />
      <Cell x={230} y={y - 13} w={150} tone={index ? tone.code : tone.first} strong={!index}>{name}</Cell>
    </g>)}
    <Wire d="M384 150H392V248H144V218" tone={tone.saved} /><path d="M139 224l5-8 5 8" fill="none" stroke={tone.saved} strokeWidth="2" />
    <Label x={268} y={266} size={13} tone={tone.saved}>the answer shapes the next choice</Label>
  </>;
}

function ChooseCheckStop() {
  return <>
    {[[70, 'chooses', 'the model'], [200, 'checks', 'code'], [328, 'can stop it', 'a maintainer']].map(([x, role, who]) => <g key={role}>
      <Label x={x} y={20} weight={700}>{role}</Label><Note x={x} y={150}>{who}</Note>
    </g>)}
    <Device kind="chip" x={32} y={62} /><Cell x={14} y={84} w={116} h={30} strong>B27-N = B27</Cell>
    <Arrow x1={134} y1={99} x2={158} y2={99} color={tone.first} />
    <Cell x={162} y={84} w={78} h={30} tone={tone.code} strong>B27 exists?</Cell><Disc x={200} y={62} tone={tone.proof}><Tick x={200} y={62} size={5} /></Disc>
    <Arrow x1={244} y1={99} x2={268} y2={99} color={tone.proof} />
    <Cell x={272} y={84} w={116} h={30} tone={tone.proof} strong>B27-N = B27</Cell><Person x={328} y={58} tone={tone.proof} />
    <Arrow x1={328} y1={160} x2={328} y2={180} color={tone.saved} /><Cell x={250} y={184} w={142} h={30} tone={tone.saved} strong>station list + B27-N</Cell>
    <Note x={8} y={204} anchor="start">three different hands</Note>
  </>;
}

function SameRowThreeTimes() {
  return <>
    <Head y={62}>One row</Head><Page x={8} y={72} w={92} h={74} tone={tone.code} strong lines={['A12', '2 mm', 'count: –']} />
    <Arrow x1={104} y1={92} x2={134} y2={52} color={tone.code} /><Arrow x1={104} y1={126} x2={134} y2={160} color={tone.first} />
    <Head x={184} y={20} anchor="middle">Rule</Head><Cell x={138} y={30} w={92} h={36} tone={tone.code} strong>blank? return</Cell>
    <Head x={184} y={132} anchor="middle">Model</Head><Cell x={138} y={142} w={92} h={36} strong>reads it</Cell>
    {[40, 48, 56].map(y => <path key={y} d={`M234 ${y}H282`} stroke={tone.code} strokeWidth="2.2" />)}<Cell x={286} y={30} w={106} h={36} tone={tone.proof} strong>3 × returned</Cell>
    {[110, 118].map((y, index) => <path key={y} d={`M234 ${150 + index * 8}L282 ${y}`} stroke={tone.first} strokeWidth="2.2" />)}<Cell x={286} y={96} w={106} h={36} tone={tone.proof} strong>2 × returned</Cell>
    <Arrow x1={234} y1={168} x2={282} y2={192} color={tone.stop} width={2.6} /><Page x={286} y={158} w={106} h={64} tone={tone.stop} strong title="Day report" lines={['0 samples']} />
    <Label x={228} y={204} size={13} tone={tone.stop}>run 3: count = 0</Label>
  </>;
}

function WhatRainTotalMeans() {
  const values = [2, 2, 5];
  const bars = (left, heights, bases, colour) => heights.map((height, index) => <g key={index}>
    <rect x={left + index * 46} y={196 - (bases[index] + height) * 11} width="36" height={Math.max(1.5, height * 11)} fill={colour} fillOpacity=".3" stroke={colour} strokeWidth="1.6" />
    {bases[index] > 0 && <rect x={left + index * 46} y={196 - bases[index] * 11} width="36" height={bases[index] * 11} fill="none" stroke={colour} strokeDasharray="3 3" />}
  </g>);
  return <>
    <Label x={112} y={27} anchor="end" size={13} mono>rain_total</Label>
    {values.map((value, index) => <Cell key={index} x={122 + index * 62} y={10} w={62} mono tone={tone.code} strong>{value} mm</Cell>)}
    <Arrow x1={160} y1={40} x2={112} y2={58} color={c.muted} /><Arrow x1={260} y1={40} x2={300} y2={58} color={c.muted} />
    <Head x={96} y={76} anchor="middle">total since midnight</Head><Head x={304} y={76} anchor="middle">rain in that hour</Head>
    <path d="M200 66V236M24 196H176M228 196H380" stroke={c.axis} />
    {bars(30, [2, 0, 3], [0, 2, 2], tone.first)}{bars(236, [2, 2, 5], [0, 2, 4], tone.second)}
    {[1, 2, 3].map(hour => <g key={hour}><Note x={2 + hour * 46} y={213}>h{hour}</Note><Note x={208 + hour * 46} y={213}>h{hour}</Note></g>)}
    <Label x={96} y={236} tone={tone.first}>day: 5 mm</Label><Label x={304} y={236} tone={tone.second}>day: 9 mm</Label>
  </>;
}

function FixedRoute() {
  const texts = [['“14 mm fell', 'on 3 March.”'], ['“3 March was', 'wet: 14 mm.”']];
  return texts.map((lines, run) => {
    const y = 14 + run * 82;
    return <g key={run}>
      <Head y={y + 29}>Run {run + 1}</Head>
      <Cell x={62} y={y + 8} w={62} h={34} tone={tone.code} strong>check</Cell><Arrow x1={128} y1={y + 25} x2={152} y2={y + 25} color={tone.code} width={3} />
      <Cell x={156} y={y + 8} w={62} h={34} strong>model</Cell><Arrow x1={222} y1={y + 25} x2={246} y2={y + 25} color={tone.code} width={3} />
      <Page x={250} y={y} w={138} h={52} tone={tone.first} lines={lines} />
      {run === 0 && <><Label x={140} y={y + 74} size={13} tone={c.muted}>same route</Label><Label x={318} y={y + 74} size={13} tone={tone.first}>different words</Label></>}
    </g>;
  });
}

function WaitingUntilUpload() {
  const x = minute => 20 + minute * 11.4;
  return <>
    <rect x={x(0)} y="52" width={x(20) - x(0)} height="36" fill={tone.limit} fillOpacity=".2" stroke={tone.limit} strokeWidth="1.6" />
    <rect x={x(20)} y="52" width={x(32.5) - x(20)} height="36" fill={tone.first} fillOpacity=".22" stroke={tone.first} strokeWidth="1.6" />
    <Label x={(x(0) + x(20)) / 2 + 30} y={75} halo="none" size={13}>Waiting for file</Label><Label x={(x(20) + x(32.5)) / 2} y={75} halo="none" size={13}>Ready to validate</Label>
    {[[0, '9:00'], [5, '9:05'], [20, '9:20']].map(([minute, name]) => <Note key={name} x={x(minute)} y={110} mono>{name}</Note>)}
    <Person x={x(5)} y={26} tone={c.muted} /><path d={`M${x(5)} 44V88`} stroke={c.muted} strokeWidth="2" strokeDasharray="4 3" />
    <Note x={x(5) + 20} y={28} anchor="start">worker assigned</Note>
    <Page x={x(20) - 20} y={8} w={40} h={32} tone={tone.proof} /><Arrow x1={x(20)} y1={42} x2={x(20)} y2={54} color={tone.proof} width={3} />
    <Label x={x(20) + 28} y={28} anchor="start" size={13} tone={tone.proof}>upload recorded</Label>
  </>;
}

function AllowedMoves() {
  const state = (x, y, w, name, colour, end) => <g>
    <rect x={x} y={y} width={w} height="38" rx="19" fill={c.plot} /><rect x={x} y={y} width={w} height="38" rx="19" fill={colour} fillOpacity=".16" stroke={colour} strokeWidth="2" />
    {end && <rect x={x + 4} y={y + 4} width={w - 8} height="30" rx="15" fill="none" stroke={colour} strokeWidth="1.2" />}
    <Label x={x + w / 2} y={y + 24} size={13} halo="none">{name}</Label>
  </g>;
  return <>
    {state(8, 86, 126, 'Waiting for file', tone.limit)}{state(236, 86, 134, 'Ready to validate', tone.first)}
    {state(30, 200, 90, 'Done', tone.proof, true)}{state(236, 200, 134, 'Needs correction', tone.stop)}
    <Arrow x1={138} y1={105} x2={232} y2={105} color={c.ink} width={2.4} /><Label x={185} y={82} size={13}>Upload</Label><Label x={185} y={97} size={13}>recorded</Label>
    <Arrow x1={256} y1={128} x2={112} y2={198} color={tone.proof} width={2.4} /><Label x={150} y={160} size={13} tone={tone.proof} anchor="end">Valid result</Label>
    <Arrow x1={304} y1={128} x2={304} y2={196} color={tone.stop} width={2.4} /><Label x={312} y={167} anchor="start" size={13} tone={tone.stop}>Invalid</Label><Label x={312} y={183} anchor="start" size={13} tone={tone.stop}>result</Label>
    <Page x={24} y={8} w={96} h={34} tone={tone.stop} dash="4 3" lines={['Valid result']} /><Wire d="M71 44V62" tone={tone.stop} dash="4 3" /><Cross x={71} y={72} />
    <Label x={128} y={30} anchor="start" size={13} tone={tone.stop}>too early: no such row</Label>
  </>;
}

function StateWithFile() {
  const run = (x, title, saved, colour) => <g>
    <Head x={x + 90} y={18} anchor="middle">{title}</Head>
    <Cell x={x + 20} y={30} w={140} h={saved ? 48 : 30} tone={tone.saved} strong />
    <Lines x={x + 90} y={50} lines={['Ready to validate', ...(saved ? ['rain-0304.csv'] : [])]} halo="none" gap={18} />
    <Page x={x + 2} y={126} w={84} h={44} tone={tone.code} lines={['rain-', '0303.csv']} gap={16} /><Page x={x + 94} y={126} w={84} h={44} tone={saved ? tone.proof : tone.code} strong={saved} lines={['rain-', '0304.csv']} gap={16} />
    {saved ? <Arrow x1={x + 90} y1={82} x2={x + 134} y2={122} color={colour} width={2.6} />
      : <><Arrow x1={x + 82} y1={64} x2={x + 46} y2={122} color={colour} dashed="4 4" /><Arrow x1={x + 98} y1={64} x2={x + 134} y2={122} color={colour} dashed="4 4" /><Label x={x + 90} y={104} size={16} tone={colour}>?</Label></>}
    <Label x={x + 90} y={194} size={13} tone={colour}>{saved ? 'the same file again' : 'a guess'}</Label>
  </g>;
  return <>{run(8, 'State alone', false, tone.stop)}{run(210, 'State and file', true, tone.proof)}<path d="M200 8V200" stroke={c.line} /></>;
}

function LoopWithMemory() {
  const step = (y, number, title, now, colour) => <g>
    <Cell x={236} y={y} w={156} h={52} tone={colour} strong /><Disc x={236} y={y + 26} r={11} tone={colour}><Label x={236} y={y + 31} size={13} halo="none">{number}</Label></Disc>
    <Label x={254} y={y + 21} anchor="start" size={13} weight={700} halo="none">{title}</Label><Label x={254} y={y + 40} anchor="start" size={13} weight={500} halo="none">{now}</Label>
  </g>;
  return <>
    <Page x={8} y={8} w={150} h={220} tone={tone.saved} strong title="State" />
    <Lines x={18} y={50} anchor="start" lines={['goal: ID of B27', 'catalog: no record']} gap={24} halo="none" />
    <rect x="14" y="84" width="138" height="24" rx="3" fill={tone.saved} fillOpacity=".3" /><Label x={18} y={101} anchor="start" size={13} weight={700} halo="none">note: no ID</Label>
    <Label x={18} y={180} anchor="start" size={13} halo="none">attempt 2 of 3</Label>{[0, 1, 2].map(index => <Cell key={index} x={18 + index * 34} y={190} w={28} h={24} tone={tone.limit} strong={index < 2} dash={index < 2 ? undefined : '4 3'} />)}
    <Arrow x1={162} y1={34} x2={220} y2={34} color={tone.saved} width={2.8} /><Label x={190} y={26} size={13} tone={tone.saved}>1 read</Label>
    {step(8, 2, 'Model proposes', 'read the note', tone.first)}<Arrow x1={314} y1={62} x2={314} y2={90} color={c.ink} />
    {step(92, 3, 'Code checks', 'may read it: yes', tone.code)}<Arrow x1={314} y1={146} x2={314} y2={174} color={c.ink} />
    {step(176, 4, 'Tool runs', 'finds no ID', tone.code)}<Wire d="M222 202H190V96H172" tone={tone.saved} width={2.8} /><path d="M178 90l-10 6l10 6" fill="none" stroke={tone.saved} strokeWidth="2.8" />
    <Label x={190} y={222} size={13} tone={tone.saved}>write</Label>
  </>;
}

function WaysToEnd() {
  const runs = [
    ['Run 1', ['miss', 'found'], 'Done', tone.proof], ['Run 2', ['miss', 'miss'], 'Needs review', tone.limit], ['Run 3', ['miss', 'miss', 'miss', 'miss'], 'Needs review', tone.stop],
  ];
  const x = index => 72 + index * 48;
  return <>
    {[1, 2, 3, 4].map(attempt => <Note key={attempt} x={x(attempt - 1)} y={18}>{attempt}</Note>)}<Note x={8} y={18} anchor="start">attempt</Note>
    <path d="M243 8V168" stroke={tone.stop} strokeWidth="2.4" strokeDasharray="6 4" /><Label x={251} y={18} anchor="start" size={13} tone={tone.stop}>limit: 4</Label>
    {runs.map(([name, answers, end, colour], row) => {
      const y = 48 + row * 48;
      return <g key={name}>
        <Label x={8} y={y + 5} anchor="start" size={13}>{name}</Label>
        <path d={`M${x(0)} ${y}H${answers.length === 4 ? 240 : x(answers.length - 1) + 26}`} stroke={c.axis} strokeWidth="2" />
        {answers.map((answer, index) => <Disc key={index} x={x(index)} y={y} tone={answer === 'found' ? tone.proof : tone.code}>{answer === 'found' ? <Tick x={x(index)} y={y} size={5} /> : <path d={`M${x(index) - 5} ${y}h10`} stroke={tone.code} strokeWidth="2.4" />}</Disc>)}
        <Label x={answers.length === 4 ? 251 : x(answers.length - 1) + 32} y={y + 5} anchor="start" size={13} tone={colour}>{end}</Label>
        <Note x={392} y={y + (row === 2 ? 21 : 5)} anchor="end">{['ID found', 'nothing new left', 'cut off by the limit'][row]}</Note>
      </g>;
    })}
  </>;
}

function CodeHoldsTheDoor() {
  return <>
    <Note x={64} y={18}>model proposes</Note><Note x={200} y={18}>permitted list</Note><Note x={334} y={18}>tools</Note>
    <rect x="186" y="28" width="28" height="42" fill={tone.code} fillOpacity=".3" stroke={tone.code} /><rect x="186" y="98" width="28" height="80" fill={tone.code} fillOpacity=".3" stroke={tone.code} />
    <Cell x={8} y={68} w={112} h={32} strong>read the note</Cell><Arrow x1={124} y1={84} x2={276} y2={84} color={tone.proof} width={2.8} />
    <Page x={280} y={52} w={108} h={60} tone={tone.proof} title="Install note" lines={['is read']} />
    <Cell x={8} y={128} w={112} h={32} strong>edit catalog</Cell><Wire d="M124 144H170" tone={tone.stop} width={2.8} dash="6 4" /><Cross x={180} y={144} />
    <Page x={280} y={124} w={108} h={60} tone={tone.saved} title="Catalog" lines={['unchanged']} />
    <Label x={200} y={202} size={13} tone={tone.stop}>stops at the wall, whatever reason the model gives</Label>
  </>;
}

export default {
  'three-files': [256, ThreeFiles],
  'who-decides-next': [276, TrackAndJunction],
  'choose-check-stop': [222, ChooseCheckStop],
  'workflow-or-agent': [230, SameRowThreeTimes],
  'what-rain-total-means': [246, WhatRainTotalMeans],
  'fixed-route-varied-text': [156, FixedRoute],
  'waiting-until-upload': [120, WaitingUntilUpload],
  'state-transition-table': [248, AllowedMoves],
  'state-with-file': [204, StateWithFile],
  'bounded-agent-loop': [236, LoopWithMemory],
  'ways-to-end': [178, WaysToEnd],
  'code-holds-the-door': [212, CodeHoldsTheDoor],
};
