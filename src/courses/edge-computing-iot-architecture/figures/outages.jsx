import React from 'react';
import { Arrow, c, Cross, Device, exchangeTone, Fields, Label, Ladder, ladderHeight, Region, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Axis, Bar, Kind, Limit, Note, plot, Sampler, tone } from './parts.jsx';

function JobsThatWait() {
  const x = hour => 126 + (hour + 2) * 10.9;
  const rows = [['Water sampler', 'on the node'], ['Ridge readings', 'site network'], ['Regional archive', 'cellular link']];
  return <>
    <Note x={8} y={27} anchor="start">Cellular link</Note>
    <Bar x={x(-2)} y={12} w={x(0) - x(-2)} h={22} color={tone.link} /><Bar x={x(0)} y={12} w={x(18) - x(0)} h={22} color={tone.fault} dash="5 3" label="down for 18 hours" /><Bar x={x(18)} y={12} w={x(22) - x(18)} h={22} color={tone.link} />
    {[0, 18].map(hour => <path key={hour} d={`M${x(hour)} 38V190`} stroke={c.axis} strokeDasharray="4 4" />)}
    {rows.map(([name, path], index) => <g key={name}>
      <Note x={8} y={60 + index * 48} anchor="start">{name}</Note><Note x={8} y={77 + index * 48} anchor="start" weight={500} tone={c.muted}>{path}</Note>
      {index < 2 ? <Bar x={x(-2)} y={50 + index * 48} w={x(22) - x(-2)} h={28} color={tone.decision} label="goes on" />
        : <><Bar x={x(-2)} y={146} w={x(0) - x(-2)} h={28} color={tone.decision} /><Bar x={x(0)} y={146} w={x(18) - x(0)} h={28} color={tone.wait} label="waits" /><Bar x={x(18)} y={146} w={x(22) - x(18)} h={28} color={tone.link} /></>}
    </g>)}
    <Axis x={x} y={190} ticks={[0, 6, 12, 18]} from={-2} to={22} unit="hours since the link failed" /><Note x={392} y={139} anchor="end" tone={tone.link}>catches up</Note>
  </>;
}

function BacklogTank() {
  const tank = (x, name, level, out, rate, change, note, color) => <g key={name}>
    <Label x={x} y={20}>{name}</Label>
    <Arrow x1={x - 30} y1={32} x2={x - 30} y2={62} color={tone.link} width={2.4} /><Note x={x - 18} y={49} anchor="start" weight={500}>2 kB/s in</Note>
    <rect x={x - 46} y={150 - level} width="92" height={level} fill={tone.wait} fillOpacity=".4" /><path d={`M${x - 46} 66V150H${x + 46}V66`} fill="none" stroke={c.ink} strokeWidth="2.4" />
    {change !== 0 && <Arrow x1={x} y1={150 - level / 2 + change * 13} x2={x} y2={150 - level / 2 - change * 13} color={c.ink} width={2.4} />}
    {out ? <Arrow x1={x + 26} y1={154} x2={x + 26} y2={190} color={tone.link} width={out} head={out + 6} /> : <Cross x={x + 26} y={166} />}
    <Note x={x + 10} y={176} anchor="end" weight={500}>{rate}</Note><Note x={x} y={212} tone={color}>{note}</Note>
  </g>;
  return <>
    {tank(66, 'Link down', 46, 0, '0 kB/s', 1, 'backlog grows', tone.fault)}
    {tank(200, 'Fast link back', 58, 9, '32 kB/s', -1, 'backlog drains', tone.decision)}
    {tank(334, 'Slow link back', 58, 2.4, '2 kB/s', 0, 'backlog stays', tone.wait)}
  </>;
}

function LocalAuthority() {
  return <>
    <Region x={8} y={16} w={244} h={132} label="Ridge site" tone={tone.decision} />
    <Device kind="sensor" x={38} y={66} tone={tone.observation} label="N07" size={13} />
    <Arrow x1={56} y1={66} x2={70} y2={66} color={tone.observation} /><Kind kind="decision" x={73} y={46} w={122} h={42} lines={['above 6 mm/min:', 'start']} />
    <Arrow x1={199} y1={66} x2={216} y2={66} color={tone.decision} /><Sampler x={233} y={66} /><Note x={130} y={128} tone={tone.decision}>the site may do this alone</Note>
    <Device kind="cloud" x={350} y={52} tone={tone.compute} label="Cloud" size={13} />
    <path d="M276 12V180" stroke={tone.fault} strokeWidth="2.2" strokeDasharray="7 5" /><Note x={276} y={196} tone={tone.fault}>link is down</Note>
    <rect x="304" y="104" width="88" height="42" fill={c.plot} stroke={tone.wait} strokeWidth="2.2" strokeDasharray="5 3" /><Note x={348} y={122} halo="none">new rule:</Note><Note x={348} y={139} halo="none">5 mm/min</Note>
    <Arrow x1={302} y1={125} x2={284} y2={125} color={tone.fault} /><Note x={348} y={166} tone={tone.wait}>pending</Note>
  </>;
}

function SameShare() {
  const strip = (y, name, unit, from) => <g>
    <Label x={8} y={y} anchor="start">{name}</Label><Note x={8} y={y + 45} anchor="start" weight={500} tone={c.muted}>{unit}</Note>
    <rect x="8" y={y + 8} width="270" height="22" fill={tone.link} fillOpacity=".25" stroke={tone.link} strokeWidth="1.5" /><rect x={from} y={y + 5} width="8.1" height="28" fill={tone.fault} />
  </g>;
  return <>
    {strip(20, 'Site A: 43 minutes, every day', 'the strip is one day', 170)}<Note x={174} y={65} tone={tone.fault}>43 min</Note>
    {strip(104, 'Site B: 3 days in a row', 'the strip is 100 days', 170)}<Note x={174} y={149} tone={tone.fault}>3 days</Note>
    <Note x={340} y={20}>To store</Note>
    <rect x="337" y="36" width="6" height="6" fill={tone.wait} /><Note x={340} y={62}>13 kB</Note>
    <rect x="310" y="78" width="60" height="60" fill={tone.wait} fillOpacity=".5" stroke={tone.wait} /><Note x={340} y={158}>1,296 kB</Note>
    <Note x={8} y={180} anchor="start">The same 3 % of the time, but 100 times as much to store</Note>
  </>;
}

function GapLengths() {
  const bars = [['up to 1', 14], ['1–3', 7], ['3–6', 4], ['6–12', 2], ['12–18', 1], ['over 18', 1]];
  const y = count => 160 - count * 9;
  return <>
    <Note x={8} y={16} anchor="start">Number of outages in a year</Note>
    {[0, 5, 10, 15].map(count => <g key={count}><path d={`M36 ${y(count)}H390`} stroke={count ? c.grid : c.axis} /><Note x={30} y={y(count) + 5} anchor="end" mono weight={500} tone={c.muted}>{count}</Note></g>)}
    {bars.map(([name, count], index) => <g key={name}>
      <rect x={44 + index * 58} y={y(count)} width="46" height={160 - y(count)} fill={index === 5 ? tone.fault : tone.wait} fillOpacity=".45" stroke={index === 5 ? tone.fault : tone.wait} strokeWidth="1.6" />
      <Note x={67 + index * 58} y={178} mono weight={500} tone={c.muted}>{name}</Note>
    </g>)}
    <rect x="334" y={y(2)} width="46" height="9" fill={c.plot} stroke={tone.fault} strokeWidth="1.6" strokeDasharray="3 2" /><Note x={386} y={y(2) - 22} anchor="end" tone={tone.fault}>still</Note><Note x={386} y={y(2) - 6} anchor="end" tone={tone.fault}>open</Note>
    <Limit x={328} top={42} bottom={160} label="store is built for 18 h" anchor="end" /><Note x={217} y={196} tone={c.muted}>length of the outage (h)</Note>
  </>;
}

function StoreCarryForward() {
  const y = hour => 60 + (hour - 7) * 30;
  const lanes = [[60, 'Ridge'], [212, 'Service car'], [350, 'Valley']];
  return <>
    {lanes.map(([x, name], index) => <g key={name}><Label x={x} y={20}>{name}</Label><path d={`M${x} 30V${index ? 222 : 130}`} stroke={c.axis} strokeWidth="1.8" /></g>)}
    <Bar x={50} y={y(7)} w={20} h={30} color={tone.wait} /><Note x={78} y={y(7) + 14} anchor="start" tone={tone.wait}>stored</Note>
    <Arrow x1={72} y1={y(8)} x2={200} y2={y(8) + 8} color={tone.link} width={3} /><Note x={140} y={y(8) + 26} tone={tone.link}>contact at 08:00</Note>
    <Bar x={202} y={y(8) + 8} w={20} h={y(11) - y(8) - 8} color={tone.wait} /><Note x={230} y={y(9.6)} anchor="start" tone={tone.wait}>carried for 3 h</Note>
    <Arrow x1={224} y1={y(11)} x2={338} y2={y(11) + 8} color={tone.link} width={3} /><Note x={276} y={y(11) + 28} tone={tone.link}>contact at 11:00</Note>
    <Tick x={370} y={y(11) + 6} size={8} /><Note x={16} y={y(11) + 6} anchor="start">Each message:</Note><Note x={16} y={y(11) + 23} anchor="start" weight={500}>valid until 20:00</Note>
  </>;
}

function TabletView() {
  const row = (y, title, value, note, color) => <g><Note x={186} y={y} anchor="start" weight={500} tone={c.muted}>{title}</Note><Label x={186} y={y + 19} anchor="start">{value}</Label><Note x={380} y={y + 19} anchor="end" tone={color}>{note}</Note></g>;
  return <>
    <Device kind="cloud" x={50} y={30} tone={tone.compute} label="Cloud" size={13} /><path d="M50 70V96" stroke={tone.fault} strokeWidth="2.2" strokeDasharray="5 4" /><Cross x={50} y={83} size={5} />
    <Device kind="gateway" x={50} y={120} tone={tone.compute} label="Gateway" size={13} /><Note x={50} y={170} weight={500} tone={c.muted}>local copy</Note>
    <Arrow x1={74} y1={120} x2={164} y2={120} color={tone.observation} width={2.6} />
    <rect x="168" y="8" width="224" height="204" rx="12" fill={c.plot} stroke={c.ink} strokeWidth="2.4" />
    <rect x="178" y="18" width="204" height="28" rx="4" fill={tone.wait} fillOpacity=".25" stroke={tone.wait} /><Note x={280} y={37} halo="none">Offline since 09:00</Note>
    {row(66, 'Water level, 09:09', '424 mm', '1 min old', tone.decision)}{row(116, 'Forecast, 08:55', 'steady', '15 min old', tone.wait)}{row(166, 'Your inspection', 'saved', 'upload waiting', tone.wait)}
    <path d="M178 96H382M178 146H382" stroke={c.line} /><Note x={118} y={108} tone={tone.observation}>reads</Note><Note x={86} y={200}>Time: 09:10</Note>
  </>;
}

function LeaseExpiry() {
  const x = hour => 20 + (hour - 8) * 30;
  return <>
    <Note x={8} y={18} anchor="start">Cellular link</Note><Bar x={x(8)} y={26} w={30} h={22} color={tone.link} /><Bar x={x(9)} y={26} w={x(20) - x(9)} h={22} color={tone.fault} dash="5 3" label="down" />
    <Note x={8} y={74} anchor="start">Permission to change the sampling rate</Note>
    <Bar x={x(8)} y={82} w={x(14) - x(8)} h={30} color={tone.decision} strong label="lease, valid for 6 h" /><Bar x={x(14)} y={82} w={x(20) - x(14)} h={30} color={tone.idle} label="safe default: 60 s" />
    <path d={`M${x(14)} 82V128`} stroke={tone.wait} strokeWidth="2.4" strokeDasharray="6 4" /><Note x={x(14)} y={144} tone={tone.wait}>the lease ends, although the link is down</Note>
    <Axis x={x} y={154} ticks={[8, 11, 14, 17, 20]} format={hour => String(hour).padStart(2, '0') + ':00'} />
  </>;
}

function ThreeModes() {
  const marks = [[96, 'link lost'], [238, 'link back'], [318, 'checks passed']];
  return <>
    <Note x={8} y={27} anchor="start">Link</Note><Bar x={64} y={12} w={32} h={22} color={tone.link} /><Bar x={96} y={12} w={142} h={22} color={tone.fault} dash="5 3" label="down" /><Bar x={238} y={12} w={154} h={22} color={tone.link} label="up" />
    <Note x={8} y={69} anchor="start">Mode</Note><Bar x={8 + 56} y={50} w={32} h={30} color={tone.decision} /><Bar x={96} y={50} w={142} h={30} color={tone.wait} strong label="isolated" /><Bar x={238} y={50} w={80} h={30} color={tone.link} strong label="recovery" /><Bar x={318} y={50} w={74} h={30} color={tone.decision} strong label="connected" />
    <Note x={8} y={120} anchor="start">Stored</Note><Note x={8} y={137} anchor="start">records</Note>
    <path d="M64 170H96L238 104L300 170H392" fill="none" stroke={tone.wait} strokeWidth="3" /><path d="M64 170L96 170L238 104L300 170Z" fill={tone.wait} fillOpacity=".2" /><path d="M64 96V170H392" fill="none" stroke={c.axis} />
    {marks.map(([x, name], index) => <g key={name}><path d={`M${x} 38V176`} stroke={index === 2 ? tone.decision : c.ink} strokeWidth="1.8" strokeDasharray="4 4" /><Note x={x + (index === 2 ? 14 : 0)} y={192} tone={index === 2 ? tone.decision : c.ink}>{name}</Note></g>)}
  </>;
}

const receiptLadder = { step: 44, bottomPad: 26 };
function ReleaseCopy() {
  return <Ladder {...receiptLadder} actors={[{ x: 66, label: 'Gateway' }, { x: 206, label: 'Broker' }, { x: 346, label: 'Archive' }]} messages={[
    { from: 0, to: 1, label: 'record 861', tone: exchangeTone.request },
    { from: 1, to: 0, label: 'received', tone: exchangeTone.reply, side: 'keep the copy' },
    { from: 1, to: 2, label: 'record 861', tone: exchangeTone.request },
    { from: 2, to: 0, label: 'saved in the archive', tone: exchangeTone.reply, side: 'now delete it' },
  ]} />;
}

function WhatSurvives() {
  const x = hour => 20 + hour * 30;
  const strip = (y, from, to, name) => <g>
    {from > 0 && <Bar x={x(0)} y={y} w={x(from) - x(0)} h={22} color={tone.fault} dash="5 3" label="lost" />}<Bar x={x(from)} y={y} w={x(to) - x(from)} h={22} color={tone.observation} label={name} />
    {to < 12 && <Bar x={x(to)} y={y} w={x(12) - x(to)} h={22} color={tone.fault} dash="5 3" label="lost" />}
  </g>;
  return <>
    <Note x={8} y={17} anchor="start">Drop the newest</Note>{strip(24, 0, 8.87, 'the first 8.9 hours')}
    <Note x={8} y={71} anchor="start">Drop the oldest</Note>{strip(78, 3.13, 12, 'the last 8.9 hours')}
    <Note x={8} y={125} anchor="start">Evict images first</Note>{strip(132, 0, 12, 'all alerts and readings')}{strip(158, 3.14, 12, 'the last 8.9 hours of images')}
    <Axis x={x} y={186} ticks={[0, 3, 6, 9, 12]} unit="hours since the link failed" />
  </>;
}

function DrainShare() {
  const scale = 372 / 32_000;
  return <>
    <Label x={8} y={20} anchor="start">Restored link: 32,000 B/s</Label>
    <Bar x={14} y={32} w={2005 * scale} h={44} color={tone.observation} strong /><Bar x={14 + 2005 * scale} y={32} w={372 - 2005 * scale} h={44} color={tone.wait} label="29,995 B/s for the backlog" />
    <path d="M25 80V94" stroke={tone.observation} strokeWidth="1.8" /><Note x={14} y={110} anchor="start" tone={tone.observation}>2,005 B/s of new data come first</Note>
    <Note x={14} y={138} anchor="start">64 MB ÷ 29,995 B/s = 2,134 s, about 36 minutes</Note>
    <path d="M8 152H392" stroke={c.line} />
    <Label x={8} y={176} anchor="start">Restored link: 2,005 B/s</Label>
    <Bar x={14} y={188} w={2005 * scale} h={44} color={tone.observation} strong /><Note x={48} y={207} anchor="start" tone={tone.fault}>nothing is left for the backlog</Note><Note x={48} y={224} anchor="start" weight={500} tone={c.muted}>it never gets smaller</Note>
  </>;
}

function AtomicCommit() {
  const bolt = (x, y) => <path d={`M${x + 5} ${y}L${x - 6} ${y + 24}H${x + 3}L${x - 4} ${y + 46}`} fill="none" stroke={tone.fault} strokeWidth="2.8" strokeLinejoin="round" />;
  return <>
    <Label x={8} y={20} anchor="start">Two separate writes</Label>
    <Bar x={14} y={32} w={78} h={34} color={tone.observation} strong label="reading" />{bolt(112, 26)}<Bar x={132} y={32} w={96} h={34} color={tone.fault} dash="5 3" label="“to upload”" />
    <Arrow x1={236} y1={49} x2={260} y2={49} color={c.muted} /><Note x={268} y={44} anchor="start" tone={tone.fault}>saved, but it is</Note><Note x={268} y={61} anchor="start" tone={tone.fault}>never uploaded</Note>
    <path d="M8 84H392" stroke={c.line} />
    <Label x={8} y={108} anchor="start">One transaction</Label>
    <rect x="8" y="116" width="226" height="46" rx="6" fill={tone.decision} fillOpacity=".08" stroke={tone.decision} strokeWidth="2.2" /><Bar x={14} y={122} w={78} h={34} color={tone.idle} dash="5 3" label="reading" />{bolt(112, 116)}<Bar x={132} y={122} w={96} h={34} color={tone.idle} dash="5 3" label="“to upload”" />
    <Arrow x1={240} y1={139} x2={262} y2={139} color={c.muted} /><Note x={268} y={134} anchor="start">neither is saved,</Note><Note x={268} y={151} anchor="start">so do both again</Note>
    <Arrow x1={121} y1={166} x2={121} y2={186} color={tone.decision} /><Bar x={14} y={190} w={78} h={34} color={tone.observation} strong label="reading" /><Bar x={132} y={190} w={96} h={34} color={tone.observation} strong label="“to upload”" /><Tick x={256} y={207} size={8} /><Note x={272} y={212} anchor="start" tone={tone.decision}>both are there</Note>
  </>;
}

function SyncModes() {
  const panel = (left, name, saved, note) => <g>
    <Label x={left + 84} y={18}>{name}</Label>
    <rect x={left} y="28" width="168" height="44" rx="6" fill={tone.idle} fillOpacity=".08" stroke={tone.idle} strokeWidth="1.5" strokeDasharray="5 3" /><rect x={left} y="104" width="168" height="44" rx="6" fill={tone.decision} fillOpacity=".08" stroke={tone.decision} strokeWidth="1.8" />
    {[1, 2, 3, 4, 5].map(commit => {
      const x = left + 7 + (commit - 1) * 32;
      const safe = commit <= saved;
      return <g key={commit}><Bar x={x} y={36} w={26} h={28} color={safe ? tone.observation : tone.fault} dash={safe ? '3 3' : undefined} strong={!safe} label={commit} />{safe ? <><Arrow x1={x + 13} y1={76} x2={x + 13} y2={100} color={tone.link} width={1.8} /><Bar x={x} y={112} w={26} h={28} color={tone.observation} strong label={commit} /></> : <Cross x={x + 13} y={88} size={5} />}</g>;
    })}
    <Note x={left + 84} y={170} tone={saved === 5 ? tone.decision : tone.fault}>{note}</Note>
  </g>;
  return <><Note x={8} y={55} anchor="start">RAM</Note><Note x={8} y={131} anchor="start">Flash</Note>{panel(48, 'FULL', 5, 'all five survive')}{panel(226, 'NORMAL', 3, '4 and 5 are lost')}<Note x={221} y={194} tone={c.muted}>power is cut right after commit 5</Note></>;
}

function LogThenFile() {
  const entries = items => items.map(label => ({ size: 1, label, tone: tone.observation, strong: true }));
  return <>
    <Note x={8} y={18} anchor="start">1. Each change is added to the end of the log</Note><Fields x={14} y={28} w={160} items={entries(['861', '862', '863', '864'])} /><Bar x={180} y={28} w={40} h={34} color={tone.observation} dash="4 3" label="865" /><Arrow x1={262} y1={45} x2={226} y2={45} color={tone.link} /><Note x={268} y={50} anchor="start" tone={tone.link}>new</Note>
    <Note x={8} y={92} anchor="start">2. The checkpoint moves them into the main file</Note>
    {[34, 74, 114, 154, 200].map(x => <Arrow key={x} x1={x} y1={68} x2={x} y2={76} color={tone.link} width={1.4} head={5} />)}
    <path d="M14 116V158C14 172 220 172 220 158V116" fill={tone.compute} fillOpacity=".14" stroke={tone.compute} strokeWidth="2" /><ellipse cx="117" cy="116" rx="103" ry="11" fill={c.plot} stroke={tone.compute} strokeWidth="2" /><Label x={117} y={150} halo="none">main database</Label>
    <Note x={238} y={124} anchor="start">3. Then the log can</Note><Note x={238} y={141} anchor="start">start again at the front</Note>
  </>;
}

function ExtraWrites() {
  return <>
    <Note x={8} y={18} anchor="start">The gateway saves one block</Note><Bar x={14} y={28} w={60} h={36} color={tone.link} strong label="new" /><Arrow x1={44} y1={68} x2={44} y2={92} color={tone.link} />
    <Note x={8} y={110} anchor="start">The flash writes three</Note>
    {[['log', tone.link], ['main file', tone.wait], ['moved data', tone.wait]].map(([name, color], index) => <Bar key={name} x={14 + index * 100} y={120} w={90} h={36} color={color} strong label={name} />)}
    <Label x={352} y={143} size={18}>× 3</Label>
    <Note x={59} y={176} weight={500} tone={c.muted}>first copy</Note><Note x={159} y={176} weight={500} tone={c.muted}>second copy</Note><Note x={264} y={176} weight={500} tone={c.muted}>flash tidies up</Note>
  </>;
}

function ModeChanges() {
  const mode = (x, y, title, line, color) => <g><Bar x={x} y={y} w={138} h={54} color={color} strong /><Label x={x + 69} y={y + 23} halo="none" weight={700}>{title}</Label><Note x={x + 69} y={y + 42} halo="none" weight={500}>{line}</Note></g>;
  return <>
    {mode(8, 28, 'Connected', 'sends each record', tone.decision)}{mode(254, 28, 'Isolated', 'stores records', tone.wait)}{mode(131, 154, 'Recovery', 'sends the backlog', tone.link)}
    <Arrow x1={148} y1={55} x2={250} y2={55} color={tone.fault} width={2.6} /><Note x={199} y={46} tone={tone.fault}>link lost</Note>
    <Arrow x1={340} y1={84} x2={250} y2={150} color={tone.link} width={2.6} /><Note x={312} y={130} anchor="start" tone={tone.link}>link back</Note>
    <Arrow x1={210} y1={150} x2={284} y2={86} color={tone.fault} dashed="5 4" /><Note x={196} y={106} tone={tone.fault}>lost again</Note>
    <Arrow x1={160} y1={150} x2={76} y2={86} color={tone.decision} width={2.6} /><Note x={8} y={130} anchor="start" tone={tone.decision}>checks passed</Note>
  </>;
}

export default {
  'mode-changes': [216, ModeChanges],
  'connectivity-orientation': [232, JobsThatWait],
  'backlog-tank': [222, BacklogTank],
  'local-authority': [206, LocalAuthority],
  'intermittent-connectivity': [190, SameShare],
  'gap-lengths': [206, GapLengths],
  'store-carry-forward': [228, StoreCarryForward],
  'offline-first-architecture': [202, ThreeModes],
  'tablet-view': [220, TabletView],
  'lease-expiry': [182, LeaseExpiry],
  'store-and-forward': [228, WhatSurvives],
  'release-copy': [ladderHeight(4, receiptLadder), ReleaseCopy],
  'drain-share': [242, DrainShare],
  'atomic-commit': [234, AtomicCommit],
  'local-persistence': [202, SyncModes],
  'log-then-file': [180, LogThenFile],
  'flash-block': [186, ExtraWrites],
};
