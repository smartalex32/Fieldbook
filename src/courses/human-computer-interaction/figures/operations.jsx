import React from 'react';
import { Arrow, c, Label, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Curve, FigurePlot } from '../../../components/lab/FigurePlot.jsx';
import { Button, Cell, Heading, Lines, Person, Screen, Step, tone } from '../parts.jsx';
import { alarmEvents, chatter, gust, onsets, windowMeans } from '../labs/models.js';

function ThreeScreens() {
  return <>
    <Cell x={50} y={12} w={300} h={34} tone={tone.rest}>wall: 2 current, 1 stale, 1 unknown</Cell>
    <Screen x={134} y={70} w={132} h={92} title="Triage"><Cell x={142} y={100} w={116} h={24} tone={tone.limit} strong>North 07</Cell><Cell x={142} y={130} w={116} h={24} tone={tone.rest}>East 04</Cell></Screen>
    <Screen x={6} y={78} w={118} h={84} title="Map" tone={tone.data}><path d="M12 146C40 120 60 150 82 130S110 112 118 120" fill="none" stroke={tone.data} strokeWidth="2" /></Screen>
    <Screen x={276} y={78} w={118} h={84} title="Procedures" tone={tone.rest}><path d="M288 118H380M288 132H366M288 146H374" stroke={c.axis} strokeWidth="4" strokeOpacity=".5" /></Screen>
    <Person x={200} y={214} /><Wire d="M190 196L140 168M210 196L260 168" tone={tone.person} dash="5 4" />
    <Label x={65} y={188} size={13} weight={500}>look closer</Label><Label x={335} y={188} size={13} weight={500}>look up</Label><Label x={230} y={222} anchor="start" size={13}>decides and types here</Label>
  </>;
}

function TwoTimes() {
  const x = minute => 40 + minute * 80;
  return <>
    <Label x={8} y={20} anchor="start" size={13} weight={700}>Station</Label><Label x={8} y={122} anchor="start" size={13} weight={700}>Platform</Label>
    <path d="M40 50H386M40 150H386" stroke={c.axis} strokeWidth="2" />
    <circle cx={x(1)} cy="50" r="7" fill={tone.data} /><Label x={x(1)} y={38} size={13} tone={tone.data}>observed 09:01</Label>
    <Arrow x1={x(1)} y1={57} x2={x(3)} y2={143} color={tone.data} dash="6 4" /><circle cx={x(3)} cy="150" r="7" fill={tone.rest} /><Label x={x(3) - 14} y={172} anchor="end" size={13} tone={c.muted}>received 09:03</Label>
    <path d={`M${x(4)} 30V172`} stroke={tone.person} strokeWidth="2" /><Label x={x(4)} y={20} size={13} tone={tone.person}>now 09:04</Label>
    <Arrow x1={x(1) + 8} y1={80} x2={x(4) - 4} y2={80} color={tone.limit} /><Label x={x(2.9)} y={72} size={13} tone={tone.limit}>age 3 min</Label>
    <path d={`M${x(3)} 180H${x(4)}`} stroke={c.muted} strokeWidth="2" /><Label x={x(3.5)} y={198} size={13} weight={500}>arrived 1 min ago</Label>
  </>;
}

function RollupPeak() {
  const means = windowMeans(gust, 5);
  return <FigurePlot x={48} y={34} w={330} h={150} xDomain={[0, 15]} yDomain={[0, 20]} xTicks={[[0, '09:00'], [5, '09:05'], [10, '09:10'], [15, '09:15']]} yTicks={[0, 10, 20]} yLabel="wind (m/s)">
    {(px, py) => <>
      {means.map(({ mean, low, high }, index) => <g key={index}><rect x={px(index * 5) + 2} y={py(high)} width={px(5) - px(0) - 4} height={py(low) - py(high)} fill={tone.data} fillOpacity=".12" /><path d={`M${px(index * 5) + 2} ${py(mean)}H${px(index * 5 + 5) - 2}`} stroke={tone.screen} strokeWidth="3.4" /></g>)}
      {gust.map((value, index) => <circle key={index} cx={px(index + 0.5)} cy={py(value)} r="4" fill={value > 15 ? tone.stop : tone.data} />)}
      <path d={`M${px(0)} ${py(15)}H${px(15)}`} stroke={tone.limit} strokeWidth="2" strokeDasharray="6 4" /><Label x={px(0) + 6} y={py(15) - 7} anchor="start" size={13} tone={tone.limit}>limit 15</Label>
      <Label x={px(7.5) + 14} y={py(18) + 5} anchor="start" size={13} tone={tone.stop}>18 m/s</Label><Label x={px(12.5)} y={py(means[2].mean) + 34} size={13} tone={tone.screen}>5-minute mean</Label>
    </>}
  </FigurePlot>;
}

function ThreeLevels() {
  return <>
    {[['Notice', 'North 07: 180 s old', tone.person], ['Understand', 'no basis for “calm”', tone.limit], ['Look ahead', 'next handoff at risk', tone.data]].map(([name, text, colour], index) => { const y = 16 + index * 72; return <g key={name}>
      <Step x={26} y={y + 25} n={index + 1} tone={colour} /><Label x={48} y={y + 30} anchor="start" size={14} weight={700}>{name}</Label>
      <Cell x={152} y={y + 4} w={240} h={42} tone={colour} strong={index === 0}>{text}</Cell>
      {index < 2 && <Arrow x1={272} y1={y + 50} x2={272} y2={y + 72} />}
    </g>; })}
  </>;
}

function ModeVisible() {
  return <>
    <Heading y={20} tone={tone.stop}>Verdict only</Heading><Heading x={182} y={20} tone={tone.good}>Verdict you can check</Heading>
    <Screen x={8} y={32} w={152} h={164} title="South 01"><Cell x={20} y={92} w={128} h={36} tone={tone.good}>quality: good</Cell></Screen>
    <Screen x={182} y={32} w={210} h={164} title="South 01"><Cell x={192} y={64} w={190} h={28} tone={tone.good}>quality: good</Cell>
      <Lines x={194} y={112} anchor="start" gap={19} weight={500} halo="none" lines={['set by: automatic check', 'used: range, last change', 'updated: 08:40']} /><Button x={192} y={160} w={90} h={28}>Raw data</Button><Button x={290} y={160} w={92} h={28}>Override</Button></Screen>
    <Label x={84} y={218} size={13} weight={500}>says who? since when?</Label><Label x={287} y={218} size={13} weight={500}>its clock was never checked</Label>
  </>;
}

function FreezeProbe() {
  return <>
    <path d="M14 38H386" stroke={c.axis} strokeWidth="3" /><path d="M14 38H196" stroke={tone.data} strokeWidth="5" />
    <Label x={14} y={24} anchor="start" size={13} weight={500}>replay starts</Label><path d="M196 26V50" stroke={tone.stop} strokeWidth="3" /><Label x={196} y={18} size={13} tone={tone.stop}>freeze</Label><Label x={386} y={24} anchor="end" size={13} weight={500}>goes on</Label>
    <Screen x={8} y={66} w={176} h={104} title="Before"><Lines x={20} y={112} anchor="start" gap={22} halo="none" weight={500} lines={['North 07   09:01', 'East 04   09:02']} /></Screen>
    <Arrow x1={188} y1={118} x2={212} y2={118} color={tone.stop} />
    <rect x="216" y="66" width="176" height="104" rx="7" fill={c.ink} fillOpacity=".12" stroke={c.axis} strokeWidth="1.8" /><Lines x={304} y={100} gap={20} halo="none" lines={['Screen hidden.', 'When was North 07', 'last seen?']} />
    <Label x={304} y={194} size={13}>answer: 09:01</Label><Tick x={376} y={189} /><Label x={96} y={194} size={13} weight={500} tone={c.muted}>what was really shown</Label>
  </>;
}

function EventsAndAlarms() {
  return <>
    <Label x={8} y={20} anchor="start" size={13} weight={700}>40 messages in one minute</Label>
    {alarmEvents.map((event, index) => <rect key={index} x={10 + index * 9.5} y={event.action ? 32 : 44} width="6" height={event.action ? 34 : 22} rx="1.5" fill={event.key === 'north-outage' ? tone.stop : event.key === 'south-clock' ? tone.limit : tone.rest} fillOpacity={event.action ? 1 : 0.4} />)}
    <Arrow x1={142} y1={70} x2={142} y2={100} color={tone.stop} /><Arrow x1={250.5} y1={70} x2={250.5} y2={150} color={tone.limit} />
    <Cell x={8} y={104} w={234} h={36} tone={tone.stop} strong>North 07 outage · 10 times</Cell><Cell x={170} y={154} w={222} h={36} tone={tone.limit} strong>South 01 clock · once</Cell>
    <Label x={392} y={126} anchor="end" size={13} weight={500}>needs a person</Label><Label x={8} y={178} anchor="start" size={13} weight={500}>needs a person</Label>
    <Label x={200} y={216} size={13} weight={500} tone={c.muted}>29 grey messages report routine success: log only</Label>
  </>;
}

function Deadband() {
  const row = (y, deadband, name) => { const states = chatter.map(([, value]) => value); const active = onsets(states, 15, deadband); const px = index => 104 + index * 278 / (states.length - 1); return <g>
    <Label x={8} y={y + 15} anchor="start" size={13} weight={600}>{name}</Label><rect x="104" y={y} width="278" height="22" fill="none" stroke={c.axis} />
    <g opacity=".6">{active.states.map((on, index) => on && index < states.length - 1 && <rect key={index} x={px(index)} y={y} width={px(1) - px(0) + 0.5} height="22" fill={tone.stop} />)}</g>
    <Label x={382} y={y + 38} anchor="end" size={13} tone={tone.stop}>{active.count === 1 ? 'raised once' : `raised ${active.count} times`}</Label></g>; };
  return <>
    <FigurePlot x={104} y={28} w={278} h={100} xDomain={[0, chatter.length - 1]} yDomain={[12, 17]} yTicks={[12, 17]} yLabel="wind (m/s)">
      {(px, py) => <><rect x={px(0)} y={py(15)} width="278" height={py(13.5) - py(15)} fill={tone.limit} fillOpacity=".16" /><path d={`M${px(0)} ${py(15)}H${px(chatter.length - 1)}`} stroke={tone.limit} strokeWidth="2" strokeDasharray="6 4" /><Curve points={chatter} px={px} py={py} tone={tone.data} />
        <Label x={98} y={py(15) + 5} anchor="end" size={13} tone={tone.limit}>raise 15</Label><Label x={98} y={py(13.5) + 5} anchor="end" size={13} tone={tone.limit}>clear 13.5</Label></>}
    </FigurePlot>
    {row(146, 0, 'one limit')}{row(200, 1.5, 'deadband')}
  </>;
}

function AckedNotFixed() {
  const x = minute => 100 + minute * 28;
  return <>
    <Label x={8} y={54} anchor="start" size={13} weight={700}>feed silent</Label><rect x={x(0)} y="36" width={x(9) - x(0)} height="28" fill={tone.stop} fillOpacity=".45" stroke={tone.stop} /><rect x={x(9)} y="36" width={x(10) - x(9)} height="28" fill={tone.good} fillOpacity=".4" stroke={tone.good} />
    <Label x={8} y={110} anchor="start" size={13} weight={700}>seen by</Label><rect x={x(0)} y="92" width={x(2) - x(0)} height="28" fill={tone.limit} fillOpacity=".35" stroke={tone.limit} /><rect x={x(2)} y="92" width={x(10) - x(2)} height="28" fill={tone.person} fillOpacity=".2" stroke={tone.person} />
    <Label x={x(1)} y={111} size={13} halo="none">nobody</Label><Label x={x(6)} y={111} size={13} halo="none">the operator</Label><Label x={x(4.5)} y={55} size={13} halo="none">still active</Label>
    <path d={`M${x(2)} 24V136`} stroke={tone.person} strokeWidth="2.4" /><Label x={x(2)} y={18} size={13} tone={tone.person}>Acknowledge</Label><path d={`M${x(9)} 24V136`} stroke={tone.good} strokeWidth="2.4" /><Label x={x(9)} y={18} size={13} tone={tone.good}>data returns</Label>
    <Label x={200} y={160} size={13} weight={500}>the button changes the lower row only</Label>
  </>;
}

export default {
  'ux-multimonitor-operator-consoles': [236, ThreeScreens],
  'two-times': [208, TwoTimes],
  'rollup-peak': [214, RollupPeak],
  'ux-situation-awareness-endsley': [216, ThreeLevels],
  'mode-visible': [228, ModeVisible],
  'freeze-probe': [206, FreezeProbe],
  'ux-alert-prioritization-isa182': [226, EventsAndAlarms],
  deadband: [246, Deadband],
  'acked-not-fixed': [170, AckedNotFixed],
};
