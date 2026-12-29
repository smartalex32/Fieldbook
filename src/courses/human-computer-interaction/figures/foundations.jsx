import React from 'react';
import { Arrow, c, Cross, Device, Label, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Curve, FigurePlot, samples } from '../../../components/lab/FigurePlot.jsx';
import { Badge, Bubble, Button, Cell, Eye, Heading, Lines, Person, Screen, StateMark, tone } from '../parts.jsx';
import { discoveryChance } from '../labs/models.js';

function GroupingRules() {
  const dot = (x, y, key) => <circle key={key} cx={x} cy={y} r="7" fill={tone.screen} />;
  const panel = (x, y, name) => <g><rect x={x} y={y} width="186" height="104" rx="6" fill="none" stroke={c.line} /><Label x={x + 93} y={y + 94} size={13}>{name}</Label></g>;
  return <>
    {panel(8, 8, 'close together')}{panel(206, 8, 'alike')}{panel(8, 122, 'inside one border')}{panel(206, 122, 'along one line')}
    {[0, 1, 2].flatMap(pair => [0, 1].map(part => dot(38 + pair * 58 + part * 20, 48, pair + '-' + part)))}
    {[0, 1, 2].flatMap(row => [0, 1, 2, 3, 4].map(column => row === 1
      ? <path key={row + '-' + column} d={`M${239 + column * 30} ${39}l8 14h-16Z`} fill={tone.data} />
      : dot(239 + column * 30, 26 + row * 21, row + '-' + column)))}
    {[0, 1, 2, 3, 4, 5].map(index => dot(26 + index * 30, 162, index))}
    <rect x="73" y="143" width="56" height="38" rx="8" fill="none" stroke={tone.person} strokeWidth="2.4" />
    {[...Array(11)].map((_, index) => dot(222 + index * 15.5, 194 - 56 * index / 10, 'up' + index))}
    {[...Array(11)].filter((_, index) => index !== 5).map((_, place) => { const index = place < 5 ? place : place + 1; return <circle key={'down' + index} cx={222 + index * 15.5} cy={138 + 56 * index / 10} r="4" fill={tone.data} />; })}
  </>;
}

function AgeBesideName() {
  const stations = [['North 07', '180 s'], ['East 04', '120 s'], ['West 02', '40 s']];
  return <>
    <Heading y={20}>Ages in a separate list</Heading><Heading x={212} y={20}>Age beside its name</Heading>
    {stations.map(([name, age], index) => <g key={name}>
      <Cell x={8} y={32 + index * 40} w={74} tone={tone.screen}>{name}</Cell>
      <Cell x={124} y={32 + [2, 0, 1][index] * 40} w={62} tone={tone.data}>{age}</Cell>
      <Wire d={`M86 ${46 + index * 40}L120 ${46 + [2, 0, 1][index] * 40}`} tone={tone.person} width={1.8} dash="4 3" />
      <Cell x={212} y={32 + index * 40} w={74} tone={tone.screen}>{name}</Cell>
      <Cell x={290} y={32 + index * 40} w={56} tone={tone.data}>{age}</Cell>
      {index === 0 && <StateMark x={366} y={46} state="Stale" size={8} />}
    </g>)}
    <Label x={97} y={174} size={13} tone={tone.stop}>the eyes must find the match</Label>
    <Label x={300} y={174} size={13} tone={tone.good}>they arrive together</Label>
  </>;
}

function Search() {
  return ['Unique shape', 'Shape and shade'].map((label, panel) => <g transform={`translate(${panel * 200} 0)`} key={label}>
    <Label x={100} y={22}>{label}</Label>
    {Array.from({ length: 12 }, (_, index) => {
      const x = 34 + (index % 4) * 44;
      const y = 58 + Math.floor(index / 4) * 44;
      const triangle = index === 9 || (panel === 1 && [1, 4, 7, 11].includes(index));
      const look = { fill: index === 9 || (panel === 1 && index % 3 === 0) ? tone.screen : 'none', stroke: tone.screen, strokeWidth: 2.5 };
      return triangle ? <polygon key={index} points={`${x},${y - 12} ${x - 12},${y + 10} ${x + 12},${y + 10}`} {...look} />
        : <circle key={index} cx={x} cy={y} r="10" {...look} />;
    })}
  </g>);
}

function ChangeWhileReading() {
  return <>
    <Screen x={8} y={10} w={384} h={164} title="OpenSky at 09:03 UTC" />
    {['North 07', 'East 04', 'West 02'].map((name, index) => <g key={name}>
      <Label x={24} y={64 + index * 38} anchor="start" size={13}>{name}</Label>
      <Badge x={90} y={47 + index * 38} state={index ? 'Current' : 'Stale'} />
    </g>)}
    <Cell x={216} y={46} w={160} h={106} tone={tone.rest} />
    <Lines x={228} y={72} anchor="start" gap={20} weight={500} halo="none" lines={['Note from night shift', 'Rain at West 02.', 'Gauge cleaned 07:40.', 'No open faults.']} />
    <rect x="207" y="38" width="178" height="122" rx="16" fill="none" stroke={tone.person} strokeWidth="2.6" strokeDasharray="6 4" />
    <Eye x={292} y={190} /><Label x={312} y={195} anchor="start" size={13} tone={tone.person}>attention</Label>
    <Wire d="M186 192V59" tone={tone.limit} /><Arrow x1={187} y1={59} x2={164} y2={59} color={tone.limit} /><Label x={136} y={208} size={13} tone={tone.limit}>turned stale just now</Label>
  </>;
}

function RecallOrRecognise() {
  return <>
    <Heading y={20}>Recall</Heading><Heading x={208} y={20}>Recognise</Heading>
    <Screen x={8} y={112} w={180} h={96} title="Handoff"><Label x={22} y={158} anchor="start" size={13} weight={500} halo="none">Station</Label><rect x="22" y="166" width="152" height="28" rx="4" fill={c.plot} stroke={c.axis} /></Screen>
    <Bubble x={40} y={30} w={148} h={30} tail={56}>North 0… 7 or 8?</Bubble><Person x={34} y={90} />
    <Screen x={208} y={56} w={184} h={152} title="Handoff"><Label x={222} y={102} anchor="start" size={13} weight={500} halo="none">Station</Label>
      {['North 07', 'North 08', 'East 04'].map((name, index) => <Cell key={name} x={222} y={112 + index * 30} w={156} h={27} tone={index ? tone.rest : tone.screen} strong={!index}>{name + (index ? '' : ' · chosen')}</Cell>)}
    </Screen>
  </>;
}

function RefreshFromCache() {
  return <>
    <Device kind="sensor" x={44} y={70} label="North 07" sub="sent 08:58" tone={tone.data} labelY={36} />
    <Device kind="database" x={200} y={70} label="Store" sub="holds 08:58" tone={tone.data} labelY={36} />
    <Screen x={294} y={26} w={98} h={82} title="View"><Lines x={343} y={72} halo="none" gap={20} lines={['refreshed', '09:04']} /></Screen>
    <Wire d="M72 70H168" tone={tone.rest} dash="4 4" /><Cross x={120} y={70} /><Label x={120} y={52} size={13} tone={tone.stop}>nothing new</Label>
    <Arrow x1={292} y1={54} x2={222} y2={54} color={tone.person} /><Arrow x1={222} y1={84} x2={292} y2={84} color={tone.data} />
    <Label x={258} y={44} size={13} tone={tone.person}>ask</Label><Label x={258} y={104} size={13} tone={tone.data}>08:58</Label>
    <path d="M176 150V160H386V150" fill="none" stroke={tone.person} strokeWidth="1.8" />
    <Label x={281} y={180} size={13}>“Refresh view” only goes this far</Label>
  </>;
}

function TwoGulfs() {
  return <>
    <Person x={46} y={98} /><Label x={46} y={134} size={13}>operator</Label>
    <Screen x={278} y={46} w={114} h={104} title="North 07"><Button x={290} y={80} w={90}>Refresh</Button><Label x={335} y={136} size={13} weight={500} halo="none">seen 08:58</Label></Screen>
    <path d="M72 78Q170 14 272 84" fill="none" stroke={tone.person} strokeWidth="2.4" strokeDasharray="7 5" /><Arrow x1={262} y1={77} x2={274} y2={86} color={tone.person} />
    <path d="M272 126Q170 186 74 112" fill="none" stroke={tone.data} strokeWidth="2.4" strokeDasharray="7 5" /><Arrow x1={82} y1={118} x2={72} y2={110} color={tone.data} />
    <Label x={166} y={26} size={13} tone={tone.person}>gulf of execution</Label><Label x={166} y={78} size={13} weight={500}>“Which control?”</Label>
    <Label x={172} y={112} size={13} weight={500}>“Did anything change?”</Label><Label x={166} y={184} size={13} tone={tone.data}>gulf of evaluation</Label>
  </>;
}

function DesignCycle() {
  const spot = (x, y, name) => <Label x={x} y={y} size={13} weight={700}>{name}</Label>;
  return <>
    {spot(92, 20, '1 Context')}<Person x={50} y={62} /><Screen x={76} y={34} w={54} h={46} title="07" /><Screen x={114} y={46} w={54} h={46} title="Log" />
    {spot(308, 20, '2 Requirement')}<Cell x={236} y={36} w={146} h={52} tone={tone.limit} /><Lines x={309} y={58} halo="none" gap={19} lines={['older than 120 s', 'must read “Stale”']} />
    {spot(308, 256, '3 Design')}<Screen x={236} y={166} w={146} h={74} title="North 07"><Badge x={250} y={202} state="Stale" /></Screen>
    {spot(92, 256, '4 Evaluation')}<Person x={36} y={212} /><Screen x={58} y={176} w={66} h={52} title="07" /><Eye x={146} y={188} /><Lines x={132} y={216} anchor="start" size={13} weight={500} lines={['watch a', 'handoff']} />
    <Arrow x1={176} y1={60} x2={230} y2={60} /><Arrow x1={309} y1={94} x2={309} y2={160} /><Arrow x1={230} y1={222} x2={194} y2={222} />
    <Arrow x1={66} y1={170} x2={66} y2={98} color={tone.person} dashed="6 4" /><Arrow x1={128} y1={172} x2={236} y2={94} color={tone.person} dashed="6 4" />
    <Label x={74} y={140} anchor="start" size={13} tone={tone.person}>what we</Label><Label x={74} y={156} anchor="start" size={13} tone={tone.person}>learned</Label>
  </>;
}

function MemoryAndMenu() {
  return <>
    <Heading y={20}>The memory experiment</Heading><Heading x={212} y={20}>A menu on the screen</Heading>
    <Cell x={8} y={34} w={176} h={34} tone={tone.rest} mono>4 8 1 6 3 9 2</Cell><Label x={96} y={88} size={13} tone={c.muted}>shown, then taken away</Label>
    <Person x={34} y={128} /><Bubble x={58} y={104} w={126} tail={64}>4 8 1 6 …?</Bubble>
    <Label x={96} y={172} size={13} tone={tone.stop}>every item is held in mind</Label>
    <Screen x={212} y={32} w={122} h={122} title="Menu">{['Stations', 'Handoffs', 'Trends', 'Reports', 'Alerts'].map((name, index) => <Label key={name} x={224} y={74 + index * 18} anchor="start" size={13} weight={index === 2 ? 700 : 500} halo="none">{name}</Label>)}</Screen>
    <Eye x={362} y={106} /><Wire d="M348 106H282" tone={tone.person} dash="4 3" />
    <Label x={302} y={172} size={13} tone={tone.good}>every item stays in view</Label>
  </>;
}

function SessionsAndIssues() {
  return <>
    <Label x={52} y={18} anchor="start" size={13}>chance that at least one session shows the issue</Label>
    <FigurePlot x={52} y={32} w={324} h={158} xDomain={[0, 12]} yDomain={[0, 1]} xTicks={[1, 5, 10]} yTicks={[[0, '0%'], [0.5, '50%'], [1, '100%']]} xLabel="test sessions">
      {(px, py) => <>
        <line x1={px(5)} x2={px(5)} y1={py(1)} y2={py(0)} stroke={tone.limit} strokeWidth="1.8" strokeDasharray="5 4" />
        {[[0.31, tone.screen, undefined, '84%', 'shows in 31% of sessions', 6.2, 0.78], [0.05, tone.person, '7 4', '23%', 'shows in 5% of sessions', 5.6, 0.12]].map(([p, colour, dash, value, name, textX, textY]) => <g key={p}>
          <Curve points={samples(n => discoveryChance(p, n), 0, 12, 48)} px={px} py={py} tone={colour} dash={dash} />
          <circle cx={px(5)} cy={py(discoveryChance(p, 5))} r="5" fill={colour} />
          <Label x={px(5) - 10} y={py(discoveryChance(p, 5)) - 9} anchor="end" size={14} weight={700} tone={colour}>{value}</Label>
          <Label x={px(textX)} y={py(textY)} anchor="start" size={13} tone={colour}>{name}</Label>
        </g>)}
      </>}
    </FigurePlot>
  </>;
}

export default {
  'grouping-rules': [234, GroupingRules],
  'age-beside-name': [184, AgeBesideName],
  'ux-perception-gestalt-attention': [172, Search],
  'change-while-reading': [220, ChangeWhileReading],
  'recall-or-recognise': [218, RecallOrRecognise],
  'ux-working-memory-cognitive-load': [190, RefreshFromCache],
  'two-gulfs': [192, TwoGulfs],
  'ux-hcd-iso9241-myths': [266, DesignCycle],
  'memory-and-menu': [184, MemoryAndMenu],
  'sessions-and-issues': [238, SessionsAndIssues],
};
