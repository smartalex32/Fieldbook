import React from 'react';
import { FigurePlot } from '../../../components/lab/FigurePlot.jsx';
import { c, Cross, Label, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Arrow, Bubble, Cell, Eye, Heading, Lines, Note, Person, Screen, tone } from '../parts.jsx';

function VagueToTestable() {
  return <>
    <Person x={30} y={38} /><Bubble x={62} y={14} w={232} tail={78}>“The dashboard must be reliable.”</Bubble><Cross x={316} y={29} /><Label x={330} y={34} anchor="start" size={13} weight={500}>no test</Label>
    <Arrow x1={200} y1={62} x2={200} y2={86} />
    {[['what happens', 'a late reading', 'arrives'], ['conditions', 'normal', 'service'], ['we see', 'Stale', 'within 2 s']].map(([name, ...lines], index) => { const x = 8 + index * 130; return <g key={name}><Label x={x + 62} y={108} size={13} weight={700}>{name}</Label><Cell x={x} y={118} w={124} h={54} tone={tone.spec} strong /><Lines x={x + 62} y={141} halo="none" lines={lines} /></g>; })}
    <Tick x={74} y={196} /><Label x={200} y={201} size={13} weight={500}>each part can be checked</Label>
  </>;
}

function LateReading() {
  const x = second => 26 + second * 5.2;
  return <>
    <path d={`M${x(60)} 92H${x(68)}`} stroke={c.axis} strokeWidth="2" /><rect x={x(0)} y="80" width={x(60) - x(0)} height="24" fill={tone.pass} fillOpacity=".2" /><Label x={x(30)} y={97} size={13} halo="none">still fresh: up to 60 s</Label>
    <path d={`M${x(60)} 70V114`} stroke={tone.limit} strokeWidth="2.4" /><Label x={x(60) - 6} y={64} anchor="end" size={13} tone={tone.limit}>60 s</Label>
    <circle cx={x(0)} cy="92" r="6" fill={tone.product} /><Lines x={8} y={36} anchor="start" lines={['water measured', '10:00:00']} />
    <circle cx={x(61)} cy="92" r="6" fill={tone.product} /><Lines x={392} y={24} anchor="end" lines={['arrives', '10:01:01']} />
    <path d={`M${x(63)} 80V122`} stroke={tone.fail} strokeWidth="2.4" /><Lines x={392} y={140} anchor="end" tone={tone.fail} lines={['label due by', '10:01:03']} />
    <Screen x={62} y={120} w={196} h={78} title="Dashboard" tone={tone.product}><Label x={74} y={164} anchor="start" size={13} halo="none">1200 mm, 10:00:00</Label><Cell x={74} y={171} w={64} h={22} tone={tone.limit} strong>Stale</Cell></Screen>
  </>;
}

function ProcessProductPeople() {
  const panel = (y, title, art, question) => <g><Heading y={y}>{title}</Heading>{art}<Lines x={392} y={y + 27} anchor="end" weight={500} lines={question} /></g>;
  return <>
    {panel(20, 'The process (QA)', <Note x={8} y={30} w={150} h={62} tone={tone.person} title="Before a change" lines={['clock rule reviewed']} />, ['Do we work in a way', 'that prevents faults?'])}
    <path d="M8 104H392" stroke={c.line} />
    {panel(126, 'The product (QC, verification)', <g><Cell x={8} y={140} w={70} h={34} tone={tone.spec}>61 s old</Cell><Arrow x1={80} y1={157} x2={104} y2={157} /><Cell x={108} y={140} w={64} h={34} tone={tone.product} strong>Stale</Cell><Tick x={190} y={157} /></g>, ['Does it do what', 'was specified?'])}
    <path d="M8 188H392" stroke={c.line} />
    {panel(210, 'The people (validation)', <g><Person x={28} y={246} /><Bubble x={54} y={224} w={138} tail={64} tone={tone.fail}>“Is that low water?”</Bubble></g>, ['Can they use it', 'for their work?'])}
  </>;
}

function ReadBeforeRun() {
  return <>
    <Heading y={20}>Static: read it</Heading><Heading x={210} y={20}>Dynamic: run it</Heading>
    <Note x={8} y={32} w={180} h={104} title="Requirement 7" lines={['Old readings are', 'marked stale within', '2 s.']} /><rect x="13" y="58" width="30" height="18" rx="3" fill={tone.fail} fillOpacity=".25" stroke={tone.fail} />
    <Eye x={30} y={160} /><Lines x={50} y={156} anchor="start" lines={['how old? by', 'which clock?']} />
    <Cell x={210} y={32} w={182} h={32} tone={tone.spec}>send a 61 s old reading</Cell><Arrow x1={301} y1={66} x2={301} y2={84} /><Cell x={210} y={88} w={182} h={32} tone={tone.product} strong>running dashboard</Cell><Arrow x1={301} y1={122} x2={301} y2={140} /><Cell x={250} y={144} w={102} h={30} tone={tone.pass}>Stale, 1.4 s</Cell>
  </>;
}

function RiskGrid() {
  const x = 94; const y = 24;
  return <>
    {[0, 1, 2].map(row => [0, 1, 2].map(col => { const weight = row === 0 ? 3 : col + (2 - row); return <rect key={row * 3 + col} x={x + col * 98} y={y + row * 52} width="96" height="50" rx="3" fill={weight >= 3 ? tone.fail : weight === 2 ? tone.limit : tone.pass} fillOpacity={weight >= 3 ? 0.24 : 0.15} stroke={c.line} />; }))}
    {['severe', 'medium', 'small'].map((name, row) => <Label key={name} x={x - 8} y={y + 30 + row * 52} anchor="end" size={13} weight={500}>{name}</Label>)}{['rare', 'possible', 'likely'].map((name, col) => <Label key={name} x={x + 48 + col * 98} y={y + 174} size={13} weight={500}>{name}</Label>)}
    <Label x={8} y={16} anchor="start" size={13} weight={700}>harm</Label><Label x={x + 146} y={y + 194} size={13} weight={700}>how likely</Label>
    <Lines x={x + 48} y={y + 21} halo="none" lines={['record lost', 'silently']} /><Lines x={x + 146} y={y + 21} halo="none" lines={['wrong', 'Stale label']} /><Lines x={x + 244} y={y + 125} halo="none" lines={['clipped', 'heading']} />
  </>;
}

function BasisToTestware() {
  return <>
    <Note x={8} y={12} w={176} h={84} title="1 Test basis" lines={['stale after 60 s', 'risk: operator misled']} /><Arrow x1={188} y1={54} x2={212} y2={54} />
    <Note x={216} y={12} w={176} h={84} title="2 Conditions" lines={['just fresh, just stale', 'time is missing']} /><Arrow x1={304} y1={100} x2={304} y2={118} />
    <Note x={216} y={122} w={176} h={84} title="3 Cases" lines={['60 s: expect Fresh', '61 s: expect Stale']} /><Arrow x1={212} y1={164} x2={188} y2={164} />
    <Note x={8} y={122} w={176} h={84} tone={tone.product} title="4 Testware" lines={['set clock, sample data', 'and a script']} />
    <Arrow x1={96} y1={210} x2={96} y2={228} /><Cell x={8} y={232} w={384} h={32} tone={tone.pass}>5 run, compare, report what is still open</Cell>
  </>;
}

function TesterDays() {
  const day = (y, name, blocks) => { let hour = 0; return <g><Label x={8} y={y + 26} anchor="start" size={13} weight={700}>{name}</Label>{blocks.map(([label, hours, colour, strong]) => { const left = 66 + hour * 40.7; hour += hours; return <Cell key={label} x={left} y={y} w={hours * 40.7 - 3} h={42} tone={colour} strong={strong}>{label}</Cell>; })}</g>; };
  return <>
    {day(14, 'day 1', [['build a test clock', 4, tone.limit, true], ['stale check', 2, tone.spec, true], ['explore', 2, tone.person, true]])}
    {day(70, 'day 2', [['lost reply test', 5, tone.spec, true], ['fix, run again', 3, tone.pass]])}
    <path d="M66 124H391" stroke={c.axis} />{[0, 2, 4, 6, 8].map(hour => <Label key={hour} x={66 + hour * 40.7 - (hour === 8 ? 5 : 0)} y={142} size={13} mono weight={500}>{hour}</Label>)}<Label x={228} y={161} size={13} weight={500}>hours</Label>
    <Lines x={8} y={186} anchor="start" weight={500} lines={['Severe risks come first. The clipped heading waits,', 'and the report says so.']} />
  </>;
}

function Pyramid() {
  const layers = [['browser flow', 'a few tests, minutes each', 100, tone.limit], ['adapter and contract', 'dozens of tests, seconds each', 190, tone.product], ['small rules in code', 'hundreds, milliseconds each', 280, tone.pass]];
  return <>
    {layers.map(([name, count, w, colour], row) => { const y = 14 + row * 58; const top = w - 74; return <g key={name}><path d={`M${150 - top / 2} ${y}H${150 + top / 2}L${150 + w / 2} ${y + 50}H${150 - w / 2}Z`} fill={colour} fillOpacity=".18" stroke={colour} strokeWidth="1.8" />{row > 0 && <Label x={150} y={y + 31} size={13} halo="none">{name}</Label>}{row === 0 && <Label x={150} y={y + 40} size={13} halo="none">browser</Label>}<Lines x={392} y={y + 23} anchor="end" weight={500} lines={row === 2 ? [] : count.split(/(?<=,) /)} /></g>; })}
    <Label x={150} y={200} size={13} weight={500}>hundreds, milliseconds each</Label>
  </>;
}

function Assembly() {
  const bracket = (from, to, y, name, colour) => <g><Wire d={`M${from} ${y - 7}V${y}H${to}V${y - 7}`} tone={colour} /><Label x={(from + to) / 2} y={y + 17} size={13} tone={colour}>{name}</Label></g>;
  return <>
    <rect x="8" y="12" width="294" height="78" rx="8" fill={tone.product} fillOpacity=".06" stroke={tone.product} strokeDasharray="5 3" /><Label x={155} y={29} size={13} weight={700} halo="none">our station software</Label>
    <Cell x={16} y={40} w={82} h={42} tone={tone.product} strong>depth rule</Cell><Arrow x1={100} y1={61} x2={110} y2={61} head={6} /><Cell x={114} y={40} w={76} h={42} tone={tone.product}>storage</Cell><Arrow x1={192} y1={61} x2={202} y2={61} head={6} /><Cell x={206} y={40} w={88} h={42} tone={tone.product}>dashboard</Cell><Arrow x1={296} y1={61} x2={314} y2={61} /><Cell x={318} y={40} w={74} h={42} tone={tone.rest}>flood app</Cell>
    {bracket(16, 98, 112, 'component', tone.pass)}{bracket(16, 190, 152, 'component integration', tone.spec)}{bracket(16, 294, 192, 'system', tone.limit)}{bracket(16, 392, 232, 'system integration', tone.person)}
  </>;
}

function TwoQuestions() {
  return <>
    <Cell x={8} y={62} w={96} h={40} tone={tone.spec}>1200 mm</Cell><Arrow x1={106} y1={82} x2={130} y2={82} /><Cell x={134} y={52} w={112} h={60} tone={tone.product} strong>ingest</Cell>
    <Arrow x1={248} y1={70} x2={274} y2={48} color={tone.pass} /><Arrow x1={248} y1={94} x2={274} y2={118} color={tone.limit} />
    <Lines x={280} y={30} anchor="start" lines={['What does it do?', 'stored 1200 mm']} /><Label x={280} y={65} anchor="start" size={13} tone={tone.pass}>functional</Label>
    <Lines x={280} y={114} anchor="start" lines={['How well?', 'answer in 180 ms']} /><Label x={280} y={149} anchor="start" size={13} tone={tone.limit}>non-functional</Label>
    <path d="M8 168H392" stroke={c.line} />
    <rect x="8" y="184" width="72" height="48" rx="5" fill={c.muted} fillOpacity=".35" stroke={c.ink} strokeWidth="1.8" /><Label x={44} y={215} size={18} weight={700} halo="none">?</Label><Lines x={90} y={204} anchor="start" lines={['black box: cases', 'from the rule']} />
    <rect x="210" y="184" width="72" height="48" rx="5" fill={c.plot} stroke={c.ink} strokeWidth="1.8" /><Label x={246} y={213} size={13} mono halo="none">{'d<=3000'}</Label><Lines x={292} y={204} anchor="start" lines={['white box:', 'from the code']} />
  </>;
}

function FixAndNeighbours() {
  return <>
    <Cell x={128} y={14} w={144} h={38} tone={tone.product} strong>fix: 3000 accepted</Cell>
    <Arrow x1={170} y1={54} x2={92} y2={90} color={tone.pass} /><Arrow x1={230} y1={54} x2={300} y2={90} color={tone.limit} />
    <Heading y={84}>Confirm</Heading><Cell x={8} y={96} w={142} h={34} tone={tone.pass} strong>3000 again</Cell><Lines x={8} y={150} anchor="start" weight={500} lines={['Is the reported', 'fault gone?']} />
    <Label x={392} y={84} anchor="end" size={13} weight={700}>Regress</Label>{['2999 and 3001', 'low end: −1 and 0', 'export file', 'alarm at 3000'].map((name, index) => <Cell key={name} x={210} y={96 + index * 38} w={182} h={32} tone={tone.limit}>{name}</Cell>)}
    <Lines x={8} y={214} anchor="start" weight={500} lines={['What else might', 'have changed?']} /><Arrow x1={116} y1={214} x2={204} y2={200} color={tone.limit} />
  </>;
}

const depthLine = (y, from, to) => <path d={`M${from} ${y}H${to}`} stroke={c.axis} strokeWidth="2" />;

function ThreeGroups() {
  const zones = [[8, 92, 'below 0', 'reject', '−20', tone.fail], [104, 192, '0 to 3000 mm', 'accept', '1500', tone.pass], [300, 92, 'above 3000', 'reject', '4000', tone.fail]];
  return <>{depthLine(96, 8, 392)}
    {zones.map(([x, w, name, decision, sample, colour]) => <g key={name}><rect x={x} y="36" width={w} height="46" rx="5" fill={colour} fillOpacity=".15" stroke={colour} strokeWidth="1.6" /><Label x={x + w / 2} y={56} size={13} halo="none">{name}</Label><Label x={x + w / 2} y={74} size={13} weight={500} halo="none">{decision}</Label>
      <circle cx={x + w / 2} cy="96" r="7" fill={tone.spec} stroke={c.plot} strokeWidth="2" /><Label x={x + w / 2} y={122} size={13} mono>{sample}</Label></g>)}
    {[100, 298].map(x => <path key={x} d={`M${x} 28V106`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="4 3" />)}
    <Label x={200} y={150} size={13} weight={500}>one sample for each group, none near an edge</Label>
  </>;
}

function UpperEdge() {
  const x = value => 134 + (value - 2999) * 70;
  const row = (y, name, rule, accepted) => <g><Lines x={8} y={y - 3} anchor="start" lines={[name]} /><Label x={8} y={y + 15} anchor="start" size={13} mono weight={500}>{rule}</Label>{[2999, 3000, 3001, 3002].map(value => <g key={value}>{accepted(value) ? <Tick x={x(value)} y={y + 2} size={8} /> : <Cross x={x(value)} y={y + 2} size={7} />}</g>)}</g>;
  return <>
    <rect x={x(3000) - 30} y="16" width="60" height="150" rx="8" fill={tone.limit} fillOpacity=".2" stroke={tone.limit} strokeWidth="2" />
    {[2999, 3000, 3001, 3002].map(value => <Label key={value} x={x(value)} y={38} size={14} mono>{value}</Label>)}<Label x={8} y={38} anchor="start" size={13} weight={500}>depth, mm</Label>
    <path d="M8 50H392" stroke={c.line} />{row(76, 'agreed', 'd <= 3000', value => value <= 3000)}<path d="M8 104H392" stroke={c.line} />{row(132, 'built', 'd < 3000', value => value < 3000)}
    <Label x={x(3000)} y={188} size={13} tone={tone.limit}>only 3000 tells them apart</Label>
  </>;
}

function CopiedOracle() {
  return <>
    <Heading y={20}>Expected value from the rule</Heading><Note x={8} y={30} w={132} h={58} title="Requirement" lines={['3000 is accepted']} /><Arrow x1={142} y1={59} x2={168} y2={59} color={tone.spec} /><Cell x={172} y={42} w={84} h={34} tone={tone.spec} strong>accept</Cell><Cross x={278} y={59} size={8} /><Cell x={300} y={42} w={92} h={34} tone={tone.product} strong>reject</Cell>
    <Label x={278} y={92} size={13} tone={tone.fail}>fault found</Label><path d="M8 106H392" stroke={c.line} />
    <Heading y={130}>Expected value copied from the code</Heading><Note x={8} y={140} w={132} h={58} tone={tone.product} title="Code" lines={['d < 3000']} mono /><Arrow x1={142} y1={169} x2={168} y2={169} color={tone.product} /><Cell x={172} y={152} w={84} h={34} tone={tone.product}>reject</Cell><Tick x={278} y={169} size={8} /><Cell x={300} y={152} w={92} h={34} tone={tone.product} strong>reject</Cell>
    <Label x={278} y={202} size={13} weight={500}>agree, and both are wrong</Label>
  </>;
}

function OneAssertion() {
  return <>
    <Cell x={8} y={34} w={58} h={38} tone={tone.spec} strong>3000</Cell><Arrow x1={68} y1={53} x2={90} y2={53} /><Cell x={94} y={24} w={136} h={58} tone={tone.product} /><Lines x={162} y={48} halo="none" mono lines={['acceptsDepth', 'd < 3000']} /><Arrow x1={232} y1={53} x2={254} y2={53} /><Cell x={258} y={34} w={64} h={38} tone={tone.product} strong>false</Cell><Label x={328} y={58} anchor="start" size={13} weight={500}>observed</Label>
    <Arrow x1={290} y1={74} x2={290} y2={100} /><Label x={290} y={122} size={15} weight={700} tone={tone.fail}>not equal</Label><Arrow x1={290} y1={156} x2={290} y2={130} /><Cell x={258} y={160} w={64} h={38} tone={tone.spec} strong>true</Cell><Label x={328} y={184} anchor="start" size={13} weight={500}>expected</Label>
    <Note x={8} y={112} w={230} h={80} tone={tone.fail} title="Test failed" lines={['expected true', 'observed false']} mono />
  </>;
}

function FourRules() {
  const cells = [[0, 0, 'Publish', tone.pass], [1, 0, 'Hold', tone.limit], [0, 1, 'Mark stale', tone.fail], [1, 1, 'Mark stale', tone.fail]];
  return <>
    <Label x={176} y={24} size={13} weight={700}>calibration valid</Label><Label x={316} y={24} size={13} weight={700}>not valid</Label><Label x={8} y={64} anchor="start" size={13} weight={700}>fresh</Label><Label x={8} y={124} anchor="start" size={13} weight={700}>not fresh</Label>
    {cells.map(([col, row, name, colour]) => <Cell key={col + '-' + row} x={110 + col * 140} y={36 + row * 60} w={132} h={48} tone={colour} strong={name === 'Publish'}>{name}</Cell>)}
    <rect x="104" y="90" width="284" height="60" rx="8" fill="none" stroke={c.axis} strokeDasharray="5 4" strokeWidth="1.8" /><Label x={246} y={172} size={13} weight={500}>same action, so one rule could cover both</Label>
  </>;
}

const State = ({ x, y, w = 96, name, tint = tone.product, strong = true }) => <g><rect x={x} y={y} width={w} height="42" rx="21" fill={c.plot} /><rect x={x} y={y} width={w} height="42" rx="21" fill={tint} fillOpacity={strong ? 0.2 : 0.05} stroke={tint} strokeWidth="2" /><Label x={x + w / 2} y={y + 26} halo="none">{name}</Label></g>;

function ObservationStates() {
  const loop = x => <g><Wire d={`M${x - 16} 78V54H${x + 16}V68`} tone={c.axis} /><Arrow x1={x + 16} y1={62} x2={x + 16} y2={77} /></g>;
  return <>
    <State x={8} y={80} name="Pending" /><State x={152} y={80} name="Stored" /><State x={296} y={80} name="Published" />
    <Arrow x1={106} y1={101} x2={149} y2={101} color={tone.pass} /><Arrow x1={250} y1={101} x2={293} y2={101} color={tone.pass} />{loop(200)}{loop(344)}{loop(56)}
    <Label x={128} y={146} size={13}>commit</Label><Label x={272} y={146} size={13}>confirm</Label>
    <Lines x={56} y={24} lines={['confirm', 'is refused']} tone={tone.fail} /><Lines x={200} y={24} lines={['send fails,', 'stays stored']} /><Lines x={344} y={24} lines={['confirm again,', 'no new record']} />
  </>;
}

function EdgesNotNodes() {
  const run = (y, title, repeat, verdict, colour) => <g><Heading y={y}>{title}</Heading><State x={8} y={y + 40} name="Pending" /><State x={152} y={y + 40} name="Stored" /><State x={296} y={y + 40} name="Published" /><Arrow x1={106} y1={y + 61} x2={149} y2={y + 61} color={tone.pass} width={3} /><Arrow x1={250} y1={y + 61} x2={293} y2={y + 61} color={tone.pass} width={3} />
    <Wire d={`M328 ${y + 38}V${y + 18}H360V${y + 28}`} tone={repeat ? tone.pass : c.axis} width={repeat ? 3 : 2} dash={repeat ? undefined : '3 4'} /><Arrow x1={360} y1={y + 24} x2={360} y2={y + 38} color={repeat ? tone.pass : c.axis} /><Label x={318} y={y + 26} anchor="end" size={13} tone={colour}>{verdict}</Label></g>;
  return <>{run(20, 'Three states, 2 of 5 arrows', false, 'repeat not tried', tone.fail)}<path d="M8 118H392" stroke={c.line} />{run(142, 'Three states, 3 of 5 arrows', true, 'repeat tried', tone.pass)}</>;
}

function CodeLines({ x, y, lines, run }) {
  return lines.map((line, index) => <g key={line}>{run?.includes(index) && <rect x={x - 6} y={y - 15 + index * 24} width="178" height="21" rx="3" fill={tone.pass} fillOpacity=".22" />}<Label x={x} y={y + index * 24} anchor="start" size={13} mono weight={550} halo="none">{line}</Label></g>);
}

function Denominator() {
  return <>
    <Heading y={20}>One test, depth 1200</Heading><rect x="8" y="30" width="186" height="96" rx="6" fill={c.surface} stroke={tone.product} strokeWidth="1.6" /><CodeLines x={18} y={52} run={[0, 1, 2]} lines={['if (d > 1000)', '\u00a0\u00a0d = d + 10', 'return d']} />
    <Label x={214} y={54} anchor="start" size={13} weight={700}>Statements</Label>{['if', 'add 10', 'return'].map((name, index) => <Cell key={name} x={214 + index * 60} y={62} w={55} h={24} tone={tone.pass} strong>{name}</Cell>)}<Label x={214} y={106} anchor="start" size={13} tone={tone.pass}>3 of 3 = 100%</Label>
    <Label x={214} y={140} anchor="start" size={13} weight={700}>Branches</Label><Cell x={214} y={148} w={84} h={24} tone={tone.pass} strong>true</Cell><Cell x={304} y={148} w={84} h={24} tone={tone.rest} dash="4 3">false</Cell><Label x={214} y={192} anchor="start" size={13} tone={tone.limit}>1 of 2 = 50%</Label>
    <Lines x={8} y={154} anchor="start" weight={500} lines={['Every statement ran.', 'No test has a depth', 'of 1000 or less.']} />
  </>;
}

function ThresholdPlot() {
  return <FigurePlot x={64} y={34} w={310} h={156} xDomain={[996.5, 1003.5]} yDomain={[994, 1016]} xTicks={[997, 999, 1000, 1001, 1003]} yTicks={[1000, 1010]} xLabel="raw depth, mm" yLabel="corrected depth, mm">
    {(px, py) => <>
      <rect x={px(999.5)} y="34" width={px(1000.5) - px(999.5)} height="156" fill={tone.limit} fillOpacity=".18" />
      {[997, 998, 999, 1000, 1001, 1002, 1003].map(depth => <circle key={depth} cx={px(depth)} cy={py(depth > 1000 ? depth + 10 : depth)} r="6" fill={tone.spec} />)}
      <path d={`M${px(1000) - 8} ${py(1010) - 8}h16v16h-16Z`} fill="none" stroke={tone.fail} strokeWidth="3" /><Label x={px(1000) - 14} y={py(1010) + 1} anchor="end" size={13} tone={tone.fail}>with ≥: 1010</Label><Label x={px(1000) + 12} y={py(1000) + 20} anchor="start" size={13} tone={tone.spec}>agreed: 1000</Label>
    </>}
  </FigurePlot>;
}

function FourSteps() {
  const steps = ['reach it', 'change', 'pass it on', 'look at it'];
  const row = (y, name, upTo, note) => <g><Label x={8} y={y - 8} anchor="start" size={13} weight={600}>{name}</Label>{steps.map((step, index) => <g key={step}><Cell x={8 + index * 98} y={y} w={90} h={28} tone={index < upTo ? tone.pass : index === upTo ? tone.fail : tone.rest} dash={index > upTo ? '4 3' : undefined} strong={index <= upTo}>{step}</Cell></g>)}<Label x={392} y={y + 45} anchor="end" size={13} weight={500} tone={upTo === 4 ? tone.pass : tone.fail}>{note}</Label></g>;
  return <>{row(26, 'Depth 999, exact check', 1, 'the fault gives the same answer here')}{row(104, 'Depth 1000, “is it a whole number?”', 3, 'wrong answer, nobody compares it')}{row(182, 'Depth 1000, exact check', 4, 'the test fails, so the fault is caught')}</>;
}

function ThreeMutants() {
  const row = (y, code, change, catcher) => <g><Cell x={8} y={y} w={166} h={34} tone={tone.product} mono>{code}</Cell><Arrow x1={176} y1={y + 17} x2={200} y2={y + 17} /><Cell x={204} y={y} w={98} h={34} tone={catcher ? tone.fail : tone.pass}>{catcher ? 'test fails' : 'all pass'}</Cell><Label x={312} y={y + 22} anchor="start" size={13} tone={catcher ? tone.pass : tone.fail}>{catcher ? 'killed' : 'survives'}</Label><Label x={8} y={y - 8} anchor="start" size={13} weight={500}>{change}</Label></g>;
  return <>{row(30, 'd > 1000 ? d + 9', 'adds one too few', true)}{row(94, 'd > 1000 ? d − 10', 'subtracts', true)}{row(158, 'd ≥ 1000 ? d + 10', 'starts one too early', false)}<Label x={200} y={218} size={13} weight={500}>tests: 999 and 1001 with exact answers, so 2 of 3 killed</Label></>;
}

export default {
  'vague-to-testable': [214, VagueToTestable], 'quality-claims': [208, LateReading], 'process-product-people': [270, ProcessProductPeople], 'read-before-run': [186, ReadBeforeRun],
  'risk-strategy': [226, RiskGrid], 'basis-to-testware': [272, BasisToTestware], 'tester-days': [212, TesterDays], 'test-pyramid': [210, Pyramid],
  'test-levels-types': [258, Assembly], 'two-questions': [242, TwoQuestions], 'fix-and-neighbours': [252, FixAndNeighbours],
  'three-groups': [162, ThreeGroups], 'partitions-boundaries': [200, UpperEdge], 'copied-oracle': [212, CopiedOracle], 'one-assertion': [206, OneAssertion],
  'four-rules': [184, FourRules], 'decisions-and-states': [158, ObservationStates], 'edges-not-nodes': [252, EdgesNotNodes],
  denominator: [202, Denominator], 'coverage-and-mutation': [240, ThresholdPlot], 'four-steps': [236, FourSteps], 'three-mutants': [230, ThreeMutants],
};
