import React from 'react';
import { Arrow, c, Label, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Badge, Bubble, Button, Cell, Heading, Lines, Person, Screen, StateMark, Step, stateTone, tone } from '../parts.jsx';
import { contrastRatio, freshness, stationRows } from '../labs/models.js';

function TwoWindows() {
  return <>
    <Screen x={8} y={12} w={176} h={98} title="Station view"><Lines x={96} y={62} halo="none" gap={22} lines={['North 07', 'wind 12 m/s']} /></Screen>
    <Screen x={216} y={12} w={176} h={98} title="Log window"><Lines x={304} y={62} halo="none" gap={22} lines={['North 07', 'last seen 09:01']} /></Screen>
    <Person x={200} y={150} />
    <path d="M182 142Q110 150 98 120" fill="none" stroke={tone.person} strokeWidth="2" strokeDasharray="5 4" /><Step x={112} y={142} n={1} />
    <path d="M218 142Q290 150 302 120" fill="none" stroke={tone.person} strokeWidth="2" strokeDasharray="5 4" /><Step x={288} y={142} n={2} />
    <Label x={8} y={194} anchor="start" size={13} weight={700}>Seen:</Label><Label x={54} y={194} anchor="start" size={13} weight={500}>opens the log to read one time</Label>
    <Label x={8} y={218} anchor="start" size={13} weight={700}>Guess:</Label><Label x={62} y={218} anchor="start" size={13} weight={500} tone={c.muted}>“needs a larger monitor”</Label>
  </>;
}

function TaskTree() {
  const leaf = (x, name) => <Cell x={x} y={82} w={120} h={34} tone={tone.screen}>{name}</Cell>;
  return <>
    <Cell x={96} y={10} w={208} h={36} strong>Check that North 07 is fresh</Cell>
    <Wire d="M200 46V64M66 82V64H334V82M200 64V82" />
    {leaf(6, 'Find the station')}{leaf(140, 'Read its age')}{leaf(274, 'Pass it on')}
    <Step x={66} y={134} n={1} /><Step x={200} y={134} n={2} /><Step x={334} y={134} n={3} />
    <Label x={8} y={176} anchor="start" size={13} weight={700}>What happens at step 2</Label>
    {[['Current', 'keep watching'], ['Stale', 'write the handoff note'], ['Unknown', 'find out why, and say so']].map(([state, action], index) => <g key={state}>
      <Badge x={8} y={188 + index * 34} state={state} /><Arrow x1={112} y1={200 + index * 34} x2={150} y2={200 + index * 34} color={stateTone[state]} />
      <Label x={158} y={205 + index * 34} anchor="start" size={13} weight={500}>{action}</Label>
    </g>)}
  </>;
}

function HandoffJourney() {
  const lanes = [['Station view', 40], ['Log window', 92], ['Handoff form', 144]];
  const stops = [[126, 40, 'alert'], [200, 40, 'inspect'], [274, 92, 'look up time'], [352, 144, 'hand off']];
  return <>
    {lanes.map(([name, y]) => <g key={name}><rect x="8" y={y - 22} width="384" height="44" rx="4" fill={tone.screen} fillOpacity=".06" stroke={c.line} /><Label x={16} y={y + 5} anchor="start" size={13} weight={500} tone={c.muted}>{name}</Label></g>)}
    <Wire d="M126 40H200L274 92L352 144" tone={tone.person} width={2.6} />
    {stops.map(([x, y, name], index) => <g key={name}><Step x={x} y={y} n={index + 1} /><Label x={index === 2 ? 256 : x} y={index === 3 ? 184 : index === 2 ? y + 5 : y - 16} anchor={index === 2 ? 'end' : 'middle'} size={13}>{name}</Label></g>)}
    <path d="M300 74l9 -14 9 14Z" fill={tone.stop} /><Label x={324} y={74} anchor="start" size={13} tone={tone.stop}>time is</Label><Label x={324} y={90} anchor="start" size={13} tone={tone.stop}>not here</Label>
  </>;
}

function FreshnessBoundary() {
  const x = age => 30 + age * 1.42;
  return <>
    <Label x={30} y={20} anchor="start" size={13}>age of the last reading at 09:04 UTC</Label>
    <rect x={x(0)} y="72" width={x(120) - x(0)} height="18" fill={tone.good} fillOpacity=".25" stroke={tone.good} />
    <rect x={x(120)} y="72" width={x(240) - x(120)} height="18" fill={tone.limit} fillOpacity=".25" stroke={tone.limit} strokeDasharray="5 3" />
    <circle cx={x(120)} cy="81" r="7" fill={tone.good} stroke={c.plot} strokeWidth="1.5" />
    {[0, 60, 120, 180, 240].map(age => <g key={age}><path d={`M${x(age)} 92V98`} stroke={c.axis} /><Label x={x(age)} y={114} size={13} mono weight={500} tone={c.muted}>{age} s</Label></g>)}
    {stationRows.filter(row => row.age !== null).map(row => <g key={row.id}><Label x={x(row.age)} y={42} size={13}>{row.id}</Label><path d={`M${x(row.age)} 48V68`} stroke={stateTone[freshness(row.age)]} strokeWidth="2" /></g>)}
    <Label x={x(60)} y={138} size={13} tone={tone.good}>Current, 120 s included</Label><Label x={x(182)} y={138} size={13} tone={tone.limit}>Stale</Label>
    <Badge x={30} y={154} state="Unknown" /><Label x={134} y={171} anchor="start" size={13} weight={500}>South 01 sent no time, so no age</Label>
  </>;
}

function InformationScent() {
  const door = (x, y, name, strength) => <g>
    <rect x={x} y={y} width="104" height="44" rx="5" fill={tone.screen} fillOpacity=".1" stroke={tone.screen} strokeWidth="1.6" /><circle cx={x + 94} cy={y + 24} r="2.6" fill={tone.screen} />
    <Label x={x + 48} y={y + 27} size={13} halo="none">{name}</Label>
    {[0, 1, 2].map(wave => <path key={wave} d={`M${x + 34 + wave * 14} ${y - 6}q5 -6 0 -12q-5 -6 0 -12`} fill="none" stroke={wave < strength ? tone.person : c.grid} strokeWidth="2.6" strokeLinecap="round" />)}
  </g>;
  return <>
    <Bubble x={64} y={8} w={272} tail={200}>When did North 07 last report?</Bubble>
    <Label x={8} y={82} anchor="start" size={13} weight={700}>The team’s own words</Label>
    {door(26, 126, 'Assets', 1)}{door(148, 126, 'Documents', 1)}{door(270, 126, 'Streams', 1)}
    <Label x={8} y={204} anchor="start" size={13} weight={700}>The operator’s words</Label>
    {door(26, 248, 'Stations', 3)}{door(148, 248, 'Handoffs', 1)}{door(270, 248, 'Trends', 1)}
  </>;
}

function CardSort() {
  const piles = [['Stations', ['Last report', 'Sensor type']], ['Handoffs', ['Shift note', 'Open faults']]];
  return <>
    {[0, 1, 2].map(person => {
      const y = 12 + person * 84;
      const home = person === 2 ? 0 : 1;
      return <g key={person}>
        <Person x={26} y={y + 38} /><Label x={26} y={y + 68} size={13}>{['A', 'B', 'C'][person]}</Label>
        {piles.map(([name, cards], pile) => <g key={name}>
          <rect x={58 + pile * 168} y={y} width="162" height="72" rx="6" fill="none" stroke={c.line} />
          <Label x={66 + pile * 168} y={y + 17} anchor="start" size={13} weight={700}>{name}</Label>
          <Cell x={64 + pile * 168} y={y + 24} w={86} h={20} tone={tone.rest}>{cards[0]}</Cell>
          <Cell x={64 + pile * 168} y={y + 47} w={86} h={20} tone={tone.rest}>{cards[1]}</Cell>
          {pile === home && <Cell x={154 + pile * 168} y={y + 24} w={62} h={43} tone={tone.person} strong>Log</Cell>}
        </g>)}
      </g>;
    })}
    <Label x={226} y={276} size={13} tone={tone.person}>two say Handoffs, one says Stations</Label>
  </>;
}

function RecoveryFlow() {
  return <>
    <Button x={8} y={20} w={80}>Stations</Button><Arrow x1={90} y1={35} x2={116} y2={35} /><Button x={118} y={20} w={84}>North 07</Button><Arrow x1={204} y1={35} x2={230} y2={35} />
    <Cell x={232} y={16} w={160} h={38} tone={tone.data}>How old is the reading?</Cell>
    <Wire d="M312 54V206" /><Arrow x1={312} y1={82} x2={282} y2={82} color={tone.good} /><Arrow x1={312} y1={138} x2={282} y2={138} color={tone.limit} /><Arrow x1={312} y1={206} x2={282} y2={206} color={tone.rest} />
    <Badge x={186} y={70} state="Current" /><Badge x={204} y={126} state="Stale" /><Badge x={182} y={194} state="Unknown" />
    <Label x={176} y={87} anchor="end" size={13} weight={500}>keep watching</Label>
    <Arrow x1={200} y1={138} x2={172} y2={138} /><Button x={88} y={123} w={82}>Handoff</Button><Arrow x1={86} y1={138} x2={62} y2={138} color={tone.good} /><Label x={34} y={143} size={13} tone={tone.good}>saved</Label>
    <Lines x={172} y={203} anchor="end" weight={500} lines={['say the time is missing', 'and check the station']} />
  </>;
}

function ReadingOrder() {
  return <>
    <Screen x={92} y={12} w={216} h={166} title="North 07">
      <StateMark x={116} y={68} state="Stale" size={11} /><Label x={136} y={75} anchor="start" size={22} weight={750} halo="none">Stale</Label>
      <Label x={106} y={106} anchor="start" size={15} weight={650} halo="none">180 s old</Label><Label x={106} y={126} anchor="start" size={14} weight={500} halo="none">last seen 09:01 UTC</Label>
      <Label x={106} y={160} anchor="start" size={13} weight={450} tone={c.muted} halo="none">channel N7-A</Label>
    </Screen>
    <Step x={56} y={68} n={1} /><Step x={56} y={114} n={2} /><Step x={56} y={156} n={3} />
    <Wire d="M56 80V102M56 126V144" tone={tone.person} width={1.6} />
    <Wire d="M68 68H88M68 114H88M68 156H88" tone={tone.person} width={1.6} dash="3 3" />
    <Label x={318} y={73} anchor="start" size={13}>what</Label><Label x={318} y={119} anchor="start" size={13}>why</Label><Label x={318} y={161} anchor="start" size={13}>source</Label>
  </>;
}

function SharedGrid() {
  const rows = [['North 07', '180 s'], ['East 04', '120 s'], ['West 02', '40 s']];
  return <>
    <Heading y={20}>Each card has its own layout</Heading><Heading x={226} y={20}>One shared line</Heading>
    {rows.map(([name, age], index) => <g key={name}>
      <rect x="8" y={32 + index * 42} width="190" height="36" rx="5" fill="none" stroke={c.axis} />
      <Label x={[16, 104, 62][index]} y={55 + index * 42} anchor="start" size={13} weight={500}>{name}</Label><Label x={[124, 18, 16][index]} y={55 + index * 42} anchor="start" size={13} weight={700} mono>{age}</Label>
      <rect x="226" y={32 + index * 42} width="166" height="36" rx="5" fill="none" stroke={c.axis} />
      <Label x={234} y={55 + index * 42} anchor="start" size={13} weight={500}>{name}</Label><Label x={380} y={55 + index * 42} anchor="end" size={13} weight={700} mono>{age}</Label>
    </g>)}
    <Wire d="M120 56L66 90L56 130" tone={tone.person} width={1.8} dash="4 3" /><Wire d="M386 36V154" tone={tone.person} width={2} />
    <Label x={103} y={180} size={13} tone={tone.stop}>the eye hunts</Label><Label x={309} y={180} size={13} tone={tone.good}>the eye drops straight down</Label>
  </>;
}

function MeasuredContrast() {
  const pairs = ['#a0a0a0', '#777777', '#595959'].map(colour => [colour, contrastRatio(colour, '#ffffff')]);
  const x = ratio => 122 + (ratio - 1) * 34;
  return <>
    {pairs.map(([colour, ratio], index) => <g key={colour}>
      <rect x="8" y={34 + index * 44} width="98" height="32" rx="4" fill="#ffffff" stroke={c.axis} /><text x="57" y={55 + index * 44} textAnchor="middle" fontSize="15" fontWeight="600" fill={colour} fontFamily="var(--font-sans)">Stale</text>
      <rect x={x(1)} y={38 + index * 44} width={x(ratio) - x(1)} height="24" rx="3" fill={ratio >= 4.5 ? tone.good : tone.stop} fillOpacity=".3" stroke={ratio >= 4.5 ? tone.good : tone.stop} />
      <Label x={x(Math.max(ratio, 4.5)) + 10} y={55 + index * 44} anchor="start" size={13} mono>{ratio.toFixed(2)}:1</Label>
    </g>)}
    <path d={`M${x(4.5)} 24V166`} stroke={tone.limit} strokeWidth="2" strokeDasharray="5 4" /><Label x={x(4.5)} y={18} size={13} tone={tone.limit}>normal text needs 4.5:1</Label>
    <path d={`M${x(3)} 30V166`} stroke={tone.limit} strokeWidth="1.6" strokeDasharray="2 4" /><Label x={x(3)} y={184} size={13} tone={tone.limit}>large text needs 3:1</Label>
  </>;
}

export default {
  'two-windows': [230, TwoWindows],
  'ux-user-research-task-analysis': [290, TaskTree],
  'handoff-journey': [196, HandoffJourney],
  'freshness-boundary': [190, FreshnessBoundary],
  'information-scent': [304, InformationScent],
  'card-sort': [286, CardSort],
  'ux-information-architecture-nav': [232, RecoveryFlow],
  'ux-visual-hierarchy-color-type': [190, ReadingOrder],
  'shared-grid': [190, SharedGrid],
  'measured-contrast': [194, MeasuredContrast],
};
