import React from 'react';
import { Arrow, c, Cross, Device, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Brace, Cell, Disc, Envelope, Eye, Head, KeyShape, Lines, Note, Page, Person, Rule, tone, Verdict } from '../../../components/lab/SecurityFigure.jsx';

function FourPlaces() {
  const x = [52, 151, 250, 348];
  return <>
    {[['SAST', 'source code'], ['dependencies', 'lockfile'], ['container', 'finished image'], ['DAST', 'running copy']].map(([name, where], index) => <g key={name}><Head x={x[index]} y={18} anchor="middle">{name}</Head><Eye x={x[index]} y={40} tone={tone.limit} /><path d={`M${x[index]} 50V64`} stroke={tone.limit} strokeWidth="2" strokeDasharray="3 3" /><Note x={x[index]} y={162} tone={c.ink}>{where}</Note>{index < 3 && <Arrow x1={x[index] + 42} y1={104} x2={x[index + 1] - 44} y2={104} />}</g>)}
    <Page x={14} y={68} w={76} h={72} lines={['read', 'convert', 'send']} mono /><Page x={113} y={68} w={76} h={72} lines={['adapter', 'encoder']} />
    {['program', 'encoder', 'system'].map((text, index) => <Cell key={text} x={212} y={68 + index * 24} w={76} h={24} tone={index === 2 ? tone.limit : tone.sealed}>{text}</Cell>)}
    <Device kind="server" x={348} y={96} /><Note x={348} y={136}>answers</Note>
  </>;
}

function ColourAndContents() {
  const rows = [['source', '0 findings', true], ['packages', '1 finding', false], ['running copy', 'no report', false]];
  return <>
    <Note x={132} y={18}>job</Note><Note x={226} y={18}>report</Note><Note x={336} y={18}>decision for B</Note>
    {rows.map(([name, report, ok], index) => { const y = 28 + index * 44; const missing = index === 2; return <g key={name}><Note x={8} y={y + 21} anchor="start" tone={c.ink}>{name}</Note><circle cx="132" cy={y + 16} r="10" fill={tone.good} fillOpacity=".7" stroke={tone.good} strokeWidth="2" /><Cell x={172} y={y} w={108} h={32} tone={ok ? tone.good : tone.bad} dash={missing ? '5 4' : undefined} strong={!ok && !missing}>{report}</Cell><Arrow x1={286} y1={y + 16} x2={318} y2={y + 16} color={ok ? tone.good : tone.bad} /><Verdict x={336} y={y + 16} ok={ok} /></g>; })}
    <Brace x1={122} x2={142} y={154} tone={tone.good} /><Note x={132} y={180} tone={tone.good}>all green</Note><Label x={312} y={178} size={14} tone={tone.bad}>two reasons to hold</Label>
  </>;
}

function ExceptionExpires() {
  const x = day => 176 + day * 13.6;
  return <>
    <Page x={8} y={10} w={142} h={128} tone={tone.limit} title="Exception" lines={['finding: 17', 'for digest B', 'by: R. Lind', 'meanwhile: no', 'outside access']} />
    <rect x={x(0)} y="44" width={x(10) - x(0)} height="26" fill={tone.good} fillOpacity=".25" stroke={tone.good} /><rect x={x(10)} y="44" width={x(15) - x(10)} height="26" fill={tone.bad} fillOpacity=".2" stroke={tone.bad} />
    <Note x={x(5)} y={62} tone={c.ink}>counts</Note><Note x={x(12.5)} y={62} tone={c.ink}>void</Note><path d={`M${x(10)} 34V82`} stroke={tone.limit} strokeWidth="2.6" /><Note x={x(10)} y={26} tone={tone.limit}>ends: day 10</Note>
    <path d={`M${x(11)} 76V92`} stroke={c.ink} strokeWidth="2" /><Note x={x(11)} y={108} tone={c.ink}>today: day 11</Note><Note x={x(7.5)} y={134} tone={tone.bad}>decide again</Note>
  </>;
}

function PartsTree() {
  return <>
    <Cell x={8} y={62} w={92} h={34} tone={tone.sealed} strong>image A</Cell><path d="M102 79H116M116 30V128M116 30H128M116 79H128M116 128H128" fill="none" stroke={tone.idle} strokeWidth="2" />
    <Cell x={130} y={15} w={100} h={30}>program</Cell><Cell x={130} y={64} w={100} h={30}>adapter 1.8</Cell><Cell x={130} y={113} w={100} h={30}>base system</Cell>
    <path d="M232 79H258" stroke={tone.idle} strokeWidth="2" /><Cell x={262} y={62} w={130} h={34} tone={tone.bad} strong>encoder-lib 2.3</Cell><Page x={268} y={8} w={118} h={36} tone={tone.bad} lines={['advisory: 2.3']} /><Arrow x1={327} y1={46} x2={327} y2={58} color={tone.bad} />
    <Note x={327} y={118}>nobody chose it</Note><Note x={327} y={134}>directly</Note>
  </>;
}

function LostInExchange() {
  const page = (x, title, lines, colour) => <Page x={x} y={30} w={138} h={92} tone={colour} title={title} lines={lines} />;
  return <>
    <Note x={77} y={20} tone={c.ink}>sent as SPDX</Note><Note x={323} y={20} tone={c.ink}>received as CycloneDX</Note>
    {page(8, 'encoder-lib', ['version: 2.3', 'needed by: adapter', 'from: our mirror'], tone.sealed)}{page(254, 'encoder-lib', ['', 'needed by: adapter', 'from: our mirror'], tone.sealed)}
    {[83, 100].map(y => <g key={y}><path d={`M152 ${y - 5}H222`} stroke={tone.good} strokeWidth="2" /><Tick x={236} y={y - 5} size={5} /></g>)}<path d="M152 61H222" stroke={tone.bad} strokeWidth="2" strokeDasharray="5 4" /><Cross x={236} y={61} size={5} /><rect x="260" y="52" width="122" height="18" rx="2" fill="none" stroke={tone.bad} strokeWidth="1.8" strokeDasharray="4 3" />
    <Note x={200} y={146} tone={tone.bad}>Without the version nobody can match an advisory.</Note>
  </>;
}

function InventoryScope() {
  const parts = [['compiler', tone.limit], ['adapter', tone.sealed], ['encoder', tone.sealed], ['base-lib', tone.open], ['shell', tone.open]];
  return <>
    {parts.map(([name, colour], index) => <Cell key={name} x={8 + index * 78} y={52} w={72} h={34} tone={colour} strong>{name}</Cell>)}
    <Brace x1={8} x2={236} y={42} up tone={tone.sealed} /><Note x={122} y={24} tone={tone.sealed}>recorded during the build</Note><Brace x1={86} x2={392} y={96} tone={tone.good} /><Note x={239} y={122} tone={tone.good}>list made from the finished image</Note>
    <Note x={44} y={142}>build only</Note><Note x={161} y={142}>in both</Note><Note x={317} y={142}>from the base image</Note>
  </>;
}

function ClaimAndSignature() {
  return <>
    <Head x={62} y={18} anchor="middle">File</Head><Cell x={14} y={30} w={96} h={56} tone={tone.good} strong mono>b7e1</Cell><Note x={62} y={112} tone={c.ink}>which file?</Note>
    <Arrow x1={138} y1={58} x2={114} y2={58} /><Head x={200} y={18} anchor="middle">Claim</Head><Page x={142} y={30} w={116} h={56} lines={['about b7e1', 'built by: preview']} /><Note x={200} y={112} tone={c.ink}>what is claimed?</Note>
    <Arrow x1={286} y1={58} x2={262} y2={58} /><Head x={338} y={18} anchor="middle">Signature</Head><Envelope x={338} y={58} w={96} h={56} tone={tone.key} /><KeyShape x={336} y={68} s={0.9} /><Note x={338} y={112} tone={c.ink}>who says so?</Note>
  </>;
}

function TrustedPairs() {
  const x = [166, 296];
  return <>
    <Note x={x[0] + 46} y={18} tone={c.ink}>municipal-release</Note><Note x={x[1] + 46} y={18} tone={c.ink}>preview</Note>
    {[['release-bot', 40, [true, false]], ['test-bot', 98, [false, false]]].map(([signer, y, pair]) => <g key={signer}><KeyShape x={22} y={y + 14} s={0.8} /><Note x={44} y={y + 27} anchor="start" tone={c.ink}>{signer}</Note>{pair.map((ok, index) => <g key={index}><rect x={x[index]} y={y - 6} width="92" height="50" rx="4" fill={ok ? tone.good : tone.bad} fillOpacity={ok ? 0.22 : 0.07} stroke={ok ? tone.good : tone.bad} strokeWidth={ok ? 2.4 : 1.4} /><Verdict x={x[index] + 46} y={y + 19} ok={ok} /></g>)}</g>)}
    <circle cx={x[1] + 46} cy="59" r="19" fill="none" stroke={c.ink} strokeWidth="2.4" /><Note x={x[1] + 46} y={168} tone={c.ink}>circle: this record</Note><Note x={x[0] - 4} y={168} anchor="end">build system: above</Note>
  </>;
}

function SixGates() {
  const names = ['signature', 'digest', 'type', 'source', 'builder', 'pair'];
  const x = index => 86 + index * 57;
  return <>
    <Cell x={8} y={34} w={40} h={40} tone={tone.sealed} strong size={16}>B</Cell><Arrow x1={52} y1={54} x2={x(4) - 14} y2={54} color={tone.good} width={3} />
    {names.map((name, index) => <g key={name}><path d={`M${x(index)} 14V94`} stroke={index < 4 ? tone.good : index === 4 ? tone.bad : tone.idle} strokeWidth="4" /><rect x={x(index) - 5} y="42" width="10" height="24" fill={index < 4 ? c.plot : index === 4 ? tone.bad : tone.idle} /><Note x={x(index)} y={114} tone={index === 4 ? tone.bad : c.ink}>{name}</Note>{index < 4 ? <Tick x={x(index)} y={130} size={5} /> : index === 4 ? <Cross x={x(index)} y={130} size={5} /> : <Note x={x(index)} y={134}>later</Note>}</g>)}
    <path d={`M${x(0) - 6} 54H${x(4) - 16}`} stroke={tone.good} strokeWidth="3" /><Note x={x(4)} y={156} tone={tone.bad}>built by “preview”</Note>
  </>;
}

function WhatTheJobsNeed() {
  const needs = [['source', 1], ['packages', 1], ['base image', 1], ['build tools', 1], ['scanner', 0], ['advisory data', 1], ['right time', 1], ['trusted keys', 1]];
  return <>
    <rect x="4" y="8" width="392" height="156" rx="8" fill={tone.idle} fillOpacity=".05" stroke={tone.idle} strokeWidth="2.4" /><Note x={200} y={28} tone={c.ink}>closed site, no way out</Note>
    {needs.map(([name, ok], index) => { const left = 14 + (index % 2) * 250; const y = 40 + Math.floor(index / 2) * 30; return <g key={name}><Cell x={left} y={y} w={122} h={24} tone={ok ? tone.good : tone.bad} dash={ok ? undefined : '4 3'} strong={!ok}>{name}</Cell></g>; })}
    <Device kind="server" x={200} y={86} label="jobs" size={13} />{[0, 1, 2, 3].map(index => <g key={index}><path d={`M138 ${52 + index * 30}L172 ${76 + index * 7}`} stroke={index === 2 ? tone.bad : tone.good} strokeWidth="1.8" strokeDasharray={index === 2 ? '4 3' : undefined} /><path d={`M262 ${52 + index * 30}L228 ${76 + index * 7}`} stroke={tone.good} strokeWidth="1.8" /></g>)}
    <Note x={200} y={186} tone={tone.bad}>The scanner image is missing. Its job cannot start.</Note>
  </>;
}

function PackingList() {
  const files = [['adapter', '7d2', '7d2'], ['encoder', '4be', '4be'], ['chart', '90a', 'c15']];
  return <>
    <Page x={8} y={14} w={122} h={90} tone={tone.limit} title="Packing list"><g>{files.map(([name, id], index) => <g key={name}><Note x={16} y={52 + index * 20} anchor="start" tone={c.ink} halo="none">{name}</Note><Note x={122} y={52 + index * 20} anchor="end" mono tone={c.ink} halo="none">{id}</Note></g>)}</g></Page>
    <path d="M150 8V120" stroke={tone.idle} strokeWidth="5" strokeDasharray="30 12" /><Note x={210} y={18} tone={c.ink}>arrived</Note>
    {files.map(([name, id, got], index) => <g key={name}><Cell x={174} y={28 + index * 30} w={72} h={24} tone={id === got ? tone.good : tone.bad} strong mono>{got}</Cell><Verdict x={262} y={40 + index * 30} r={8} ok={id === got} /></g>)}
    <Arrow x1={276} y1={48} x2={302} y2={48} color={tone.good} /><Head x={350} y={18} anchor="middle">Mirror</Head><Cell x={308} y={28} w={84} h={34} tone={tone.good} strong>snapshot 8</Cell><Cell x={308} y={70} w={84} h={28} tone={tone.idle}>snapshot 7</Cell><Note x={350} y={118}>is kept</Note><Note x={210} y={140} tone={tone.bad}>c15 is not 90a: refused</Note>
  </>;
}

function TwoClocks() {
  const x = day => 104 + day * 20;
  return <>
    <Note x={8} y={43} anchor="start" tone={c.ink}>packages</Note><Cell x={x(0)} y={26} w={280} h={26} tone={tone.good} strong /><Note x={x(4.5)} y={44} tone={c.ink} halo="none">same digests</Note>
    <Note x={8} y={85} anchor="start" tone={c.ink}>advisories</Note><Cell x={x(0)} y={68} w={140} h={26} tone={tone.good} strong>recent</Cell><Cell x={x(7)} y={68} w={140} h={26} tone={tone.bad}>too old</Cell>
    <path d={`M${x(9)} 18V110`} stroke={c.ink} strokeWidth="2.4" /><Note x={x(9)} y={12} tone={c.ink}>today</Note><path d={`M${x(0)} 116H${x(14)}`} stroke={c.axis} strokeWidth="1.8" />
    {[0, 7, 9, 14].map(day => <g key={day}><path d={`M${x(day)} 111v10`} stroke={c.axis} strokeWidth="1.6" /><Note x={x(day)} y={138} mono>{day}</Note></g>)}<Note x={x(3.5)} y={138}>days</Note>
  </>;
}

function ThreeSignals() {
  const px = minute => 100 + minute * 27;
  const py = age => 62 - age * 0.16;
  return <>
    <Head y={24}>Metric</Head><Note x={8} y={42} anchor="start">age of the</Note><Note x={8} y={58} anchor="start">newest reading</Note><path d={`M${px(1)} ${py(0)}${[2, 3, 4, 5].map(minute => `L${px(minute)} ${py(60)}V${py(0)}`).join('')}L${px(9)} ${py(240)}`} fill="none" stroke={tone.bad} strokeWidth="2.4" /><path d={`M${px(1)} 66H${px(9.6)}`} stroke={c.axis} strokeWidth="1.6" /><Note x={px(9)} y={14} anchor="end" tone={tone.bad}>240 s</Note><Rule y={78} />
    <Head y={98}>Log</Head><Note x={8} y={116} anchor="start">single events</Note><Note x={px(1)} y={98} anchor="start" mono tone={c.ink}>08:03  reading 42 kept</Note><Note x={px(1)} y={118} anchor="start" mono tone={tone.bad}>08:03  no connection</Note><Rule y={130} />
    <Head y={150}>Trace</Head><Note x={8} y={168} anchor="start">one request</Note><Cell x={px(1)} y={138} w={70} h={18} tone={tone.good} /><Cell x={px(1) + 72} y={160} w={150} h={18} tone={tone.bad} /><Note x={px(1) + 78} y={152} anchor="start">read</Note><Note x={px(1) + 228} y={174} anchor="start">send</Note>
  </>;
}

function FollowTheDigest() {
  const stops = [['built', 'B', 1], ['admitted', 'B', 1], ['running', 'B', 1], ['at ingest', '41', 0]];
  return <>
    <path d="M50 52H284" stroke={tone.good} strokeWidth="3" /><path d="M284 52H350" stroke={tone.bad} strokeWidth="2.4" strokeDasharray="5 4" />
    {stops.map(([name, value, ok], index) => <g key={name}><circle cx={50 + index * 100} cy="52" r="24" fill={c.plot} /><Disc x={50 + index * 100} y={52} r={24} tone={ok ? tone.good : tone.bad} strong={Boolean(ok)} /><Label x={50 + index * 100} y={57} size={15}>{value}</Label><Note x={50 + index * 100} y={18} tone={c.ink}>{name}</Note><Note x={50 + index * 100} y={96} mono>{['09:00', '09:02', '09:06', '09:08'][index]}</Note></g>)}
    <Cross x={300} y={52} /><Note x={296} y={124} anchor="middle" tone={tone.bad}>reading 42 is still</Note><Note x={296} y={140} tone={tone.bad}>at the station</Note>
  </>;
}

function RunningNotRecovered() {
  const x = minute => 100 + minute * 22;
  return <>
    <Note x={8} y={33} anchor="start" tone={c.ink}>program</Note><Cell x={x(0)} y={16} w={88} tone={tone.bad} dash="4 3">stopped</Cell><Cell x={x(4)} y={16} w={196} tone={tone.good} strong>running</Cell>
    <Note x={8} y={77} anchor="start" tone={c.ink}>at ingest</Note><path d={`M${x(0)} 72H${x(13)}`} stroke={c.axis} strokeWidth="1.8" />{[[0, '41'], [8, '42'], [9, '43'], [10, '44'], [12, '45']].map(([minute, id]) => <g key={id}><circle cx={x(minute)} cy="72" r="6" fill={tone.good} /><Note x={x(minute)} y={96} mono tone={c.ink}>{id}</Note></g>)}
    <path d={`M${x(4)} 46V112`} stroke={c.ink} strokeWidth="2" strokeDasharray="4 3" /><Note x={x(4)} y={130} tone={c.ink}>started again</Note><path d={`M${x(12)} 104V114`} stroke={tone.good} strokeWidth="2" /><Note x={x(12)} y={130} tone={tone.good}>recovered</Note>
    <Brace x1={x(8) - 6} x2={x(10) + 6} y={106} tone={tone.limit} /><Note x={x(9)} y={152} tone={tone.limit}>late readings arrive first</Note>
  </>;
}

function FiveMeasures() {
  return <>
    <Head y={18}>How fast</Head><circle cx="20" cy="46" r="6" fill={tone.open} /><path d="M26 46H150" stroke={tone.limit} strokeWidth="5" /><Cell x={150} y={33} w={26} h={26} tone={tone.good} strong /><Note x={88} y={38} tone={tone.limit}>lead time</Note><Note x={8} y={74} anchor="start">commit</Note><Note x={163} y={74}>installed</Note>
    <Cell x={228} y={33} w={26} h={26} tone={tone.bad} strong /><path d="M254 46H354" stroke={tone.limit} strokeWidth="5" /><Cell x={354} y={33} w={26} h={26} tone={tone.good} strong /><Note x={304} y={38} tone={tone.limit}>recovery time</Note><Note x={241} y={74}>failed</Note><Note x={367} y={74}>repaired</Note>
    <Rule y={88} /><Head y={108}>How often, and how well</Head>{Array.from({ length: 20 }, (_, index) => <rect key={index} x={10 + index * 19} y="120" width="14" height="24" rx="2" fill={[4, 11, 16].includes(index) ? tone.bad : [5, 12].includes(index) ? tone.limit : tone.good} fillOpacity={[4, 11, 16, 5, 12].includes(index) ? 0.7 : 0.2} stroke={[4, 11, 16].includes(index) ? tone.bad : [5, 12].includes(index) ? tone.limit : tone.good} />)}
    <Note x={10} y={168} anchor="start" tone={c.ink}>20 installations</Note><Note x={222} y={168} tone={tone.bad}>3 failed</Note><Note x={390} y={168} anchor="end" tone={tone.limit}>2 unplanned</Note>
  </>;
}

const perDay = ['g', 'gg', 'g', '', 'gx', 'r', 'gg', 'g', 'gg', 'g', 'xr', 'g', 'xg', 'gg'];

function StationLedger() {
  const colour = { g: tone.good, x: tone.bad, r: tone.limit };
  return <>
    <path d="M12 74H390" stroke={c.axis} strokeWidth="1.8" />{perDay.map((day, index) => <g key={index}>{[...day].map((kind, row) => <rect key={row} x={16 + index * 27} y={48 - row * 26} width="21" height="22" rx="3" fill={colour[kind]} fillOpacity={kind === 'g' ? 0.22 : 0.7} stroke={colour[kind]} strokeWidth="1.6" />)}<Note x={26.5 + index * 27} y={92} mono>{index + 1}</Note></g>)}<Note x={200} y={110}>day</Note>
    {[[66, '20 / 14 days', '1.43 a day', tone.good], [200, '3 failed / 20', '15%', tone.bad], [334, '2 unplanned / 20', '10%', tone.limit]].map(([x, formula, value, tint]) => <g key={formula}><Note x={x} y={138} tone={c.ink}>{formula}</Note><Label x={x} y={160} size={15} tone={tint}>{value}</Label></g>)}
  </>;
}

function WhereTheTimeGoes() {
  const bar = (y, parts, total) => { let left = 8; return <g>{parts.map(([name, minutes, colour]) => { const x = left; left += minutes * 3.8; return <Cell key={name} x={x} y={y} w={minutes * 3.8} h={36} tone={colour} strong={name === 'pipeline'}>{minutes}</Cell>; })}<Label x={388} y={y - 9} anchor="end" size={14}>{total} min</Label></g>; };
  return <>
    <Head y={18}>Now</Head>{bar(27, [['review', 50, tone.limit], ['pipeline', 15, tone.sealed], ['approval', 25, tone.limit]], 90)}<Lines x={103} y={82} lines={['wait for review']} tone={tone.limit} /><Note x={226} y={82} tone={tone.sealed}>pipeline</Note><Note x={302} y={82} tone={tone.limit}>approval</Note><Rule y={98} />
    <Head y={122}>Faster pipeline</Head>{bar(131, [['review', 50, tone.limit], ['pipeline', 12, tone.sealed], ['approval', 25, tone.limit]], 87)}<path d="M338.6 128v42M350 128v42" stroke={tone.good} strokeWidth="2" /><Note x={344} y={188} tone={tone.good}>3 min saved</Note>
  </>;
}

function RecordChain() {
  const records = [['reviewed', 'C'], ['built', 'C to B'], ['checked', 'reports'], ['approved', 'rules 4'], ['running', 'ingest']];
  return <>
    <path d="M40 104H120" stroke={tone.sealed} strokeWidth="4" /><path d="M120 104H360" stroke={tone.good} strokeWidth="4" />{records.map(([name, line], index) => <g key={name}><Note x={40 + index * 80} y={18} tone={c.ink}>{name}</Note><Page x={4 + index * 80} y={26} w={72} h={48} lines={[line]} /><path d={`M${40 + index * 80} 76V90`} stroke={index ? tone.good : tone.sealed} strokeWidth="2" /><Disc x={40 + index * 80} y={104} r={13} tone={index ? tone.good : tone.sealed} strong>{index ? 'B' : 'C'}</Disc></g>)}
    <Note x={200} y={142} tone={tone.good}>the build record joins C to B</Note>
  </>;
}

function ThreePeople() {
  return <>
    {[[60, 'Ada', 'writes the change'], [200, 'Ravi', 'approves it'], [340, 'Mina', 'keeps the record']].map(([x, name, task], index) => <g key={name}><Person x={x} y={36} tone={tone.sealed} label={name} /><Note x={x} y={86} tone={c.ink}>{task}</Note>{index < 2 && <Arrow x1={x + 28} y1={36} x2={x + 112} y2={36} color={tone.good} />}</g>)}
    <path d="M60 96V128H168" fill="none" stroke={tone.bad} strokeWidth="2.2" strokeDasharray="5 4" /><Verdict x={182} y={128} ok={false} /><Note x={200} y={133} anchor="start" tone={tone.bad}>Ada approves the same change</Note><Note x={200} y={158}>The refusal is kept as well.</Note>
  </>;
}

function OneOfForty() {
  return <>
    {Array.from({ length: 40 }, (_, index) => { const x = 12 + (index % 10) * 38; const y = 12 + Math.floor(index / 10) * 32; const seen = index === 24; return <Cell key={index} x={x} y={y} w={32} h={26} tone={seen ? tone.good : tone.idle} strong={seen} dash={seen ? undefined : '4 3'}>{seen ? undefined : '?'}</Cell>; })}
    <Tick x={12 + 4 * 38 + 16} y={12 + 64 + 13} size={6} /><Note x={12} y={164} anchor="start" tone={tone.good}>1 looked at: complete</Note><Note x={390} y={164} anchor="end" tone={c.ink}>39 not looked at</Note>
  </>;
}

export default {
  'four-places-to-look': [172, FourPlaces],
  'defensive-checks': [190, ColourAndContents],
  'exception-expires': [148, ExceptionExpires],
  'software-inventory': [156, PartsTree],
  'one-part-two-formats': [156, LostInExchange],
  'inventory-scope': [152, InventoryScope],
  'claim-and-signature': [122, ClaimAndSignature],
  'signing-and-provenance': [178, TrustedPairs],
  'six-gates': [166, SixGates],
  'what-the-jobs-need': [196, WhatTheJobsNeed],
  'restricted-delivery': [150, PackingList],
  'two-clocks': [148, TwoClocks],
  'three-signals': [186, ThreeSignals],
  'release-observability': [150, FollowTheDigest],
  'running-is-not-recovered': [162, RunningNotRecovered],
  'five-measures': [178, FiveMeasures],
  'station-ledger': [170, StationLedger],
  'delivery-metrics': [198, WhereTheTimeGoes],
  'release-evidence': [152, RecordChain],
  'three-people': [168, ThreePeople],
  'one-of-forty': [174, OneOfForty],
};
