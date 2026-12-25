import React from 'react';
import { Arrow, c, Cross, Label, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Badge, Bubble, Button, Cell, Field, Heading, Lines, Person, Screen, Step, tone } from '../parts.jsx';
import { paired, pilot } from '../labs/models.js';

function FindOrMeasure() {
  return <>
    <Heading y={20}>Find problems (formative)</Heading><Heading y={132}>Measure a result (summative)</Heading>
    {[0, 1, 2].map(index => { const x = 8 + index * 134; return <g key={index}><Cell x={x} y={34} w={76} h={60} tone={tone.screen} strong={index > 0}>{'draft ' + (index + 1)}</Cell><Person x={x + 98} y={66} />{index < 2 && <Arrow x1={x + 112} y1={84} x2={x + 130} y2={84} />}</g>; })}
    <Label x={200} y={114} size={13} weight={500}>change the design after each round</Label>
    <Cell x={8} y={146} w={96} h={60} tone={tone.screen} strong>fixed design</Cell><Arrow x1={108} y1={176} x2={130} y2={176} />
    {Array.from({ length: 8 }, (_, index) => <Person key={index} x={150 + index * 32} y={174} />)}<Label x={262} y={208} size={13} weight={500}>same script, same rules, then count</Label>
  </>;
}

function FourAttempts() {
  const x = seconds => 92 + seconds * 4.4;
  return <>
    <Label x={x(45)} y={18} size={13} tone={tone.limit}>45 s</Label><path d={`M${x(45)} 26V172`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" />
    {pilot.a.map(({ time, result }, index) => { const y = 34 + index * 34; const good = result === 'Unassisted'; return <g key={index}>
      <Label x={8} y={y + 16} anchor="start" size={13} weight={600}>person {index + 1}</Label>
      <rect x={x(0)} y={y} width={x(time) - x(0)} height="24" rx="3" fill={good ? tone.good : tone.stop} fillOpacity=".3" stroke={good ? tone.good : tone.stop} />
      <Label x={x(0) + 8} y={y + 17} anchor="start" size={13} weight={500} halo="none">{good ? 'done alone' : result.toLowerCase()}</Label>{good ? <Tick x={x(time) - 14} y={y + 12} /> : <Cross x={x(time) + 13} y={y + 12} size={5} />}
    </g>; })}
    {[0, 30, 60].map(value => <Label key={value} x={x(value)} y={190} size={13} mono weight={500}>{value}</Label>)}<Label x={x(15)} y={208} size={13} weight={500}>seconds</Label>
    <Label x={200} y={232} size={13}>2 of 4 in time. The fastest saved the wrong station.</Label>
  </>;
}

function SusContributions() {
  return <>
    <Label x={8} y={24} anchor="start" size={13} weight={700}>item</Label><Label x={8} y={56} anchor="start" size={13} weight={700}>answer</Label><Label x={8} y={104} anchor="start" size={13} weight={700}>points</Label>
    {Array.from({ length: 10 }, (_, index) => { const x = 84 + index * 33; const odd = index % 2 === 0; return <g key={index}>
      <Label x={x} y={24} size={13} mono weight={500}>{index + 1}</Label><Cell x={x - 14} y={38} w={28} h={26} tone={odd ? tone.screen : tone.data}>{odd ? 4 : 2}</Cell>
      {[0, 1, 2, 3].map(step => <rect key={step} x={x - 11} y={112 - step * 11} width="22" height="9" fill={odd ? tone.screen : tone.data} fillOpacity={step < 3 ? 0.55 : 0.05} stroke={odd ? tone.screen : tone.data} strokeOpacity=".7" />)}
    </g>; })}
    <Label x={104} y={146} size={13} tone={tone.screen}>odd item: answer − 1</Label><Label x={296} y={146} size={13} tone={tone.data}>even item: 5 − answer</Label>
    <Label x={200} y={176} size={14}>10 items × 3 points × 2.5 = 75 of 100</Label>
  </>;
}

function Counterbalance() {
  return <>
    <Heading y={20}>Two groups</Heading><Heading x={196} y={20}>Everyone tries both</Heading>
    {[0, 1, 2, 3].map(index => { const y = 48 + index * 42; const first = index < 2 ? 'A' : 'B'; const order = index % 2 ? ['B', 'A'] : ['A', 'B']; return <g key={index}>
      <Person x={30} y={y} /><Cell x={58} y={y - 13} w={80} h={28} tone={first === 'A' ? tone.screen : tone.data} strong>{first}</Cell>
      <Person x={218} y={y} />{order.map((name, position) => <Cell key={name} x={246 + position * 74} y={y - 13} w={66} h={28} tone={name === 'A' ? tone.screen : tone.data} strong>{name}</Cell>)}
    </g>; })}
    <Label x={279} y={210} size={13} weight={500}>first</Label><Label x={353} y={210} size={13} weight={500}>second</Label><Label x={84} y={210} size={13} weight={500}>one version each</Label>
  </>;
}

function PairedSlopes() {
  const y = seconds => 200 - (seconds - 32) * 12;
  return <>
    <Label x={110} y={20} size={13} weight={700}>A, original</Label><Label x={258} y={20} size={13} weight={700}>B, revised</Label>
    <path d="M110 34V204M258 34V204" stroke={c.axis} strokeWidth="1.6" />
    {paired.map(({ a, b }, index) => { const saved = a > b; const end = y(b) + [8, -6, 12, 26][index]; return <g key={index}><path d={`M110 ${y(a)}L258 ${y(b)}`} stroke={saved ? tone.good : tone.stop} strokeWidth="2.4" strokeDasharray={saved ? undefined : '6 4'} /><circle cx="110" cy={y(a)} r="5" fill={tone.screen} /><circle cx="258" cy={y(b)} r="5" fill={tone.data} />
      <Label x={98} y={y(a) + 5} anchor="end" size={13} mono>{a} s</Label><Label x={272} y={end} anchor="start" size={13} tone={saved ? tone.good : tone.stop}>person {index + 1}: {String(a - b).replace('-', '−')} s</Label></g>; })}
    <Label x={184} y={226} size={13}>average saving (−2 + 2 + 4 + 8) ÷ 4 = 3 s</Label>
  </>;
}

function IntervalWithZero() {
  const x = seconds => 96 + seconds * 22;
  return <>
    <rect x="8" y="42" width={x(0) - 8} height="78" fill={tone.stop} fillOpacity=".1" /><rect x={x(0)} y="42" width={392 - x(0)} height="78" fill={tone.good} fillOpacity=".1" />
    <Label x={x(0) - 8} y={32} anchor="end" size={13} tone={tone.stop}>B is slower</Label><Label x={x(0) + 8} y={32} anchor="start" size={13} tone={tone.good}>B is faster</Label><path d={`M${x(0)} 20V130`} stroke={c.ink} strokeWidth="2" />
    {paired.map(({ a, b }, index) => <circle key={index} cx={x(a - b)} cy="62" r="5" fill={tone.data} />)}<Label x={x(6)} y={66} size={13} weight={500}>4 savings</Label>
    <path d={`M${x(-3.62)} 98H${x(9.62)}M${x(-3.62)} 88V108M${x(9.62)} 88V108`} stroke={tone.person} strokeWidth="3" fill="none" /><circle cx={x(3)} cy="98" r="7" fill={tone.person} /><Label x={x(3)} y={86} size={13} tone={tone.person}>mean 3 s</Label>
    {[-3.6, 0, 3, 9.6].map(value => <Label key={value} x={value === -3.6 ? 14 : x(value)} y={148} anchor={value === -3.6 ? 'start' : 'middle'} size={13} mono weight={500}>{String(value).replace('-', '−')}</Label>)}
    <Label x={200} y={172} size={13} weight={500}>mean saving in seconds, 95% interval</Label>
  </>;
}

function Walkthrough() {
  return <>
    <Screen x={8} y={12} w={136} h={168} title="North 07"><Badge x={20} y={48} state="Stale" /><Button x={20} y={88} w={112}>Create note</Button><Label x={20} y={150} anchor="start" size={13} weight={500} halo="none">goal: hand off</Label></Screen>
    {[['wants to hand off?', true], ['sees the button?', true], ['knows it is the one?', false], ['can tell it worked?', true]].map(([text, ok], index) => { const y = 32 + index * 42; return <g key={text}><Step x={178} y={y} n={index + 1} tone={ok ? tone.good : tone.stop} /><Label x={198} y={y + 5} anchor="start" size={13} weight={ok ? 500 : 700}>{text}</Label>{ok ? <Tick x={376} y={y} /> : <Cross x={376} y={y} />}</g>; })}
    <Wire d="M146 103H156V116H165" tone={tone.stop} dash="4 3" />
    <Label x={200} y={204} size={13} tone={tone.stop}>“Create note” does not sound like “Hand off”</Label>
  </>;
}

function VagueOrSpecific() {
  return <>
    <Bubble x={8} y={12} w={150} tail={40}>“The chart is busy.”</Bubble><Person x={40} y={84} tone={tone.rest} /><Lines x={66} y={82} anchor="start" weight={500} tone={c.muted} lines={['Which chart?', 'What to change?']} />
    <Screen x={186} y={10} w={206} h={136} title="4 maps open"><rect x="187" y="36" width="204" height="30" fill={tone.stop} fillOpacity=".3" stroke={tone.stop} /><Label x={246} y={56} size={13} halo="none">toolbar</Label>
      {[0, 1, 2, 3].map(index => <rect key={index} x={194 + (index % 2) * 98} y={72 + Math.floor(index / 2) * 36} width="92" height="31" rx="3" fill={tone.data} fillOpacity=".14" stroke={tone.data} />)}
      <rect x="312" y="40" width="70" height="22" rx="11" fill="none" stroke={tone.limit} strokeWidth="2" strokeDasharray="4 3" /></Screen>
    <Lines x={200} y={176} gap={19} lines={['“With four maps open, selecting a row', 'makes the toolbar cover the age.”']} /><Label x={200} y={218} size={13} tone={tone.good}>when, what happens, what is lost</Label>
  </>;
}

function FixAndRetest() {
  const page = (x, bar, title, ok) => <g><Screen x={x} y={42} w={112} h={136} title="320 px"><Field x={x + 10} y={90} w={92} h={24} name="Note" />{!bar && <Button x={x + 10} y={126} w={76} h={26} focus>Submit</Button>}</Screen>
    {bar && <><rect x={x + 1} y="114" width="110" height="63" fill={c.surface} stroke={c.axis} /><rect x={x + 1} y="114" width="110" height="63" fill={tone.rest} fillOpacity=".28" /><rect x={x + 5} y="121" width="86" height="36" rx="9" fill="none" stroke={tone.person} strokeWidth="1.6" strokeDasharray="3 4" /><Label x={x + 56} y={171} size={13} halo="none">alerts</Label></>}
    {!bar && <Cell x={x + 6} y={160} w={100} h={14} tone={tone.rest} />}<Label x={x + 56} y={200} size={13} weight={600} tone={ok ? tone.good : tone.stop}>{title}</Label></g>;
  return <>
    <Label x={64} y={24} size={13} weight={700}>1 finding</Label><Label x={200} y={24} size={13} weight={700}>2 change</Label><Label x={336} y={24} size={13} weight={700}>3 retest</Label>
    {page(8, true, 'focus hidden', false)}<Arrow x1={122} y1={110} x2={140} y2={110} />{page(144, false, 'panel is lower', true)}<Arrow x1={258} y1={110} x2={276} y2={110} />
    {['Tab reaches all', 'focus visible', 'note saved', '45 s limit'].map((text, index) => <g key={text}>{index < 3 ? <Tick x={290} y={62 + index * 32} /> : <Cross x={290} y={62 + index * 32} size={5} />}<Label x={302} y={67 + index * 32} anchor="start" size={13} weight={500}>{text}</Label></g>)}
    <Label x={336} y={200} size={13} weight={600} tone={tone.limit}>one still open</Label>
  </>;
}

export default {
  'find-or-measure': [220, FindOrMeasure],
  'ux-usability-testing-metrics': [244, FourAttempts],
  'sus-contributions': [190, SusContributions],
  counterbalance: [222, Counterbalance],
  'paired-slopes': [238, PairedSlopes],
  'interval-with-zero': [184, IntervalWithZero],
  walkthrough: [216, Walkthrough],
  'vague-or-specific': [230, VagueOrSpecific],
  'ux-design-critique-and-iteration': [214, FixAndRetest],
};
