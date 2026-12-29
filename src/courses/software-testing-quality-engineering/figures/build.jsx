import React from 'react';
import { c, Cross, Device, Label, Tick, Tracks, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Arrow, Bubble, Button, Cell, Heading, Lines, Note, Person, Screen, Step, tone } from '../parts.jsx';

function Clock({ x, y, r = 24, angle = 0, colour = tone.limit }) {
  const turn = angle * Math.PI / 180;
  return <g stroke={colour} strokeWidth="2" fill="none"><circle cx={x} cy={y} r={r} fill={colour} fillOpacity=".12" /><path d={`M${x} ${y}V${y - r * 0.55}M${x} ${y}L${x + Math.sin(turn) * r * 0.75} ${y - Math.cos(turn) * r * 0.75}`} strokeLinecap="round" /></g>;
}

function ExampleOrProperty() {
  const x = depth => 20 + depth * 0.12;
  const drawn = [0, 1, 214, 480, 655, 871, 1000, 1320, 1504, 1777, 2060, 2333, 2590, 2811, 2999, 3000];
  return <>
    <Heading y={20}>Example: one value</Heading><path d="M20 48H380" stroke={c.axis} strokeWidth="2" /><circle cx={x(1200)} cy="48" r="7" fill={tone.spec} /><Label x={x(1200)} y={74} size={13} mono>1200</Label><Label x={x(1200) + 32} y={74} anchor="start" size={13} weight={500}>comes back as 1200</Label>
    <path d="M8 90H392" stroke={c.line} /><Heading y={114}>Property: a rule for every value</Heading><rect x="14" y="128" width="372" height="28" rx="6" fill={tone.spec} fillOpacity=".14" stroke={tone.spec} /><path d="M20 142H380" stroke={c.axis} strokeWidth="2" />
    {drawn.map(depth => <circle key={depth} cx={x(depth)} cy="142" r="4.5" fill={tone.pass} stroke={c.plot} />)}<Label x={20} y={176} size={13} mono>0</Label><Label x={374} y={176} size={13} mono>3000</Label><Label x={200} y={176} size={13} weight={500}>each value comes back unchanged</Label>
  </>;
}

function RoundTrip() {
  return <>
    <Heading y={20}>Round trip</Heading><Cell x={8} y={32} w={62} h={36} tone={tone.spec} strong>1200</Cell><Arrow x1={72} y1={50} x2={136} y2={50} /><Label x={104} y={42} size={13} weight={500}>format</Label><Cell x={140} y={32} w={122} h={36} tone={tone.product} strong mono>LEVEL:1200</Cell><Arrow x1={264} y1={50} x2={326} y2={50} /><Label x={295} y={42} size={13} weight={500}>parse</Label><Cell x={330} y={32} w={62} h={36} tone={tone.pass} strong>1200</Cell>
    <Wire d="M361 72V88H39V78" tone={tone.pass} dash="4 4" /><Label x={200} y={106} size={13} weight={500}>same number as before</Label>
    <path d="M8 118H392" stroke={c.line} /><Heading y={142}>Rejection</Heading>
    {[['level:1200', 'small letters'], ['LEVEL:01', 'leading zero'], ['LEVEL:3001', 'above the range']].map(([text, reason], row) => <g key={text}><Cell x={8} y={152 + row * 38} w={122} h={30} tone={tone.product} mono>{text}</Cell><Arrow x1={132} y1={167 + row * 38} x2={162} y2={167 + row * 38} /><Cross x={178} y={167 + row * 38} /><Label x={200} y={172 + row * 38} anchor="start" size={13} weight={500}>{reason}</Label></g>)}
    <Label x={8} y={282} anchor="start" size={13}>The round trip never sends any of these three.</Label>
  </>;
}

function Shrink() {
  const steps = [['LEVEL:+2804', 'found by chance', true], ['LEVEL:+28', 'shorter', true], ['LEVEL:+0', 'shortest', true], ['LEVEL:0', 'no plus sign', false]];
  return <>{steps.map(([text, note, fails], row) => <g key={text}><Cell x={8} y={10 + row * 48} w={140} h={34} tone={fails ? tone.fail : tone.pass} strong={row === 2} mono>{text}</Cell><Label x={160} y={32 + row * 48} anchor="start" size={13} weight={500}>{note}</Label>
    <Label x={392} y={32 + row * 48} anchor="end" size={13} tone={fails ? tone.fail : tone.pass}>{fails ? 'wrongly accepted' : 'correctly accepted'}</Label>{row < 3 && <Arrow x1={78} y1={45 + row * 48} x2={78} y2={56 + row * 48} head={6} />}</g>)}
    <Label x={8} y={218} anchor="start" size={13}>Keep LEVEL:+0 as a test. The plus sign is the cause.</Label></>;
}

function ControlledClock() {
  return <>
    <Heading y={20}>Real clock</Heading><Clock x={34} y={62} angle={120} /><Arrow x1={64} y1={62} x2={94} y2={62} /><rect x="98" y="46" width="214" height="32" rx="4" fill={tone.limit} fillOpacity=".18" stroke={tone.limit} strokeDasharray="5 4" /><Label x={205} y={67} size={13} halo="none">wait about 61 seconds</Label><Cell x={322} y={46} w={70} h={32} tone={tone.rest}>check</Cell>
    <path d="M8 104H392" stroke={c.line} /><Heading y={128}>Clock that the test sets</Heading>
    {[['1060', 'Fresh', tone.pass], ['1061', 'Stale', tone.fail]].map(([time, answer, colour], row) => <g key={time}><Clock x={34} y={164 + row * 58} r={20} angle={row ? 30 : 0} colour={tone.spec} /><Label x={60} y={169 + row * 58} anchor="start" size={13} mono>says {time}</Label><Arrow x1={143} y1={164 + row * 58} x2={164} y2={164 + row * 58} /><Cell x={168} y={147 + row * 58} w={128} h={34} tone={tone.product}>{'older than 60 s?'}</Cell><Arrow x1={298} y1={164 + row * 58} x2={322} y2={164 + row * 58} /><Cell x={326} y={147 + row * 58} w={66} h={34} tone={colour} strong>{answer}</Cell></g>)}
    <Label x={200} y={264} size={13} weight={500}>reading measured at 1000 s, no waiting</Label>
  </>;
}

function FourDoubles() {
  const box = (x, y, name, art, note) => <g><rect x={x} y={y} width="188" height="112" rx="8" fill={c.surface} stroke={tone.product} strokeWidth="1.6" /><Label x={x + 12} y={y + 21} anchor="start" size={14} weight={700} halo="none">{name}</Label>{art}<Label x={x + 94} y={y + 101} size={13} weight={500} halo="none">{note}</Label></g>;
  return <>
    {box(8, 8, 'Stub', <Cell x={34} y={42} w={136} h={32} tone={tone.spec} strong>always says 1060</Cell>, 'gives a set answer')}
    {box(204, 8, 'Fake', <Device kind="database" x={298} y={56} scale={0.95} tone={tone.product} />, 'a small one that works')}
    {box(8, 128, 'Spy', <Note x={50} y={166} w={120} h={34} tone={tone.rest} title="audit: 1 call" lines={[]} />, 'writes down calls')}
    {box(204, 128, 'Mock', <g><Label x={298} y={174} size={13} halo="none">expects 1 audit call</Label><Tick x={298} y={194} /></g>, 'checks the calls')}
  </>;
}

function ResultOrCall() {
  const row = (y, title, steps, result, call) => <g><Heading y={y}>{title}</Heading><rect x="8" y={y + 10} width="206" height="56" rx="7" fill={tone.product} fillOpacity=".07" stroke={tone.product} />{steps.map((step, index) => <Cell key={step} x={16 + index * (192 / steps.length)} y={y + 22} w={192 / steps.length - 6} h={32} tone={tone.product}>{step}</Cell>)}
    <Label x={300} y={y + 30} anchor="end" size={13} weight={500}>one record</Label><Label x={300} y={y + 56} anchor="end" size={13} weight={500}>calls check()</Label>{result ? <Tick x={320} y={y + 26} /> : <Cross x={320} y={y + 26} />}{call ? <Tick x={320} y={y + 52} /> : <Cross x={320} y={y + 52} />}{!call && <Label x={336} y={y + 57} anchor="start" size={13} tone={tone.fail}>breaks</Label>}</g>;
  return <>{row(20, 'Before', ['check()', 'save()'], true, true)}{row(110, 'After tidying, same behaviour', ['checkAndSave()'], true, false)}<Lines x={8} y={206} anchor="start" weight={500} lines={['The test of the record still holds. The test of the inner', 'call fails although nothing is wrong for the user.']} /></>;
}

function FakeMisses() {
  const side = (x, title, colour, art, lines) => <g><Heading x={x} y={20}>{title}</Heading><rect x={x} y="30" width="184" height="116" rx="8" fill={c.surface} stroke={colour} strokeWidth="1.8" />{art}{lines.map(([ok, text], row) => <g key={text}>{ok ? <Tick x={x + 10} y={164 + row * 24} /> : <Cross x={x + 10} y={164 + row * 24} size={5} />}<Label x={x + 26} y={169 + row * 24} anchor="start" size={13} weight={500}>{text}</Label></g>)}</g>;
  return <>
    {side(8, 'Fake in memory', tone.rest, <g><Label x={100} y={62} size={13} mono halo="none">O17: 1200</Label><Arrow x1={100} y1={72} x2={100} y2={94} /><Label x={112} y={89} anchor="start" size={13} weight={500} halo="none">restart</Label><Cell x={52} y={100} w={96} h={32} tone={tone.fail} dash="4 3">empty</Cell></g>, [[true, 'fast'], [false, 'survives a restart'], [false, 'real unique key']])}
    {side(208, 'Real database', tone.product, <g><Label x={300} y={62} size={13} mono halo="none">O17: 1200</Label><Arrow x1={300} y1={72} x2={300} y2={94} /><Label x={312} y={89} anchor="start" size={13} weight={500} halo="none">restart</Label><Cell x={252} y={100} w={96} h={32} tone={tone.pass} strong mono>O17: 1200</Cell></g>, [[false, 'fast'], [true, 'survives a restart'], [true, 'real unique key']])}
  </>;
}

function RedGreenRefactor() {
  const card = (x, name, colour, code, note) => <g><Cell x={x} y={12} w={118} h={34} tone={colour} strong>{name}</Cell><rect x={x} y="54" width="118" height="66" rx="5" fill={c.surface} stroke={tone.product} strokeWidth="1.5" /><Lines x={x + 9} y={82} anchor="start" gap={20} mono halo="none" lines={code} /><Lines x={x + 59} y={142} weight={500} lines={note} /></g>;
  return <>
    {card(8, '1 red', tone.fail, ['return', 'false'], ['61 s: expected', 'Stale, got Fresh'])}{card(141, '2 green', tone.pass, ['return', 'age > 60'], ['smallest change', 'that passes'])}{card(274, '3 refactor', tone.spec, ['return age', '> LIMIT'], ['clearer code,', 'still green'])}
    <Arrow x1={127} y1={29} x2={139} y2={29} head={6} /><Arrow x1={260} y1={29} x2={272} y2={29} head={6} /><Wire d="M333 170V186H67V176" /><Arrow x1={67} y1={184} x2={67} y2={170} /><Label x={200} y={206} size={13} weight={500}>next behaviour</Label>
  </>;
}

function RightRed() {
  const row = (y, title, lines, note, good) => <g><Note x={8} y={y} w={218} h={64} tone={tone.fail} title={title} lines={lines} mono /><Lines x={240} y={y + 24} anchor="start" lines={note} /><g>{good ? <Tick x={248} y={y + 54} /> : <Cross x={248} y={y + 54} size={5} />}<Label x={264} y={y + 59} anchor="start" size={13} tone={good ? tone.pass : tone.fail}>{good ? 'useful red' : 'not yet useful'}</Label></g></g>;
  return <>{row(8, 'Test failed', ['clock is not defined'], ['the setup is broken'], false)}{row(90, 'Test failed', ['expected Stale, got Fresh'], ['the rule is missing'], true)}</>;
}

function SharedExample() {
  return <>
    <Person x={36} y={40} /><Label x={40} y={74} size={13}>engineer</Label><Bubble x={66} y={14} w={176} tail={76}>“Is 60 s still fresh?”</Bubble>
    <Person x={364} y={90} /><Label x={360} y={124} size={13}>operator</Label><Bubble x={104} y={64} w={232} tail={326}>“Yes. Stale starts after 60 s.”</Bubble>
    <Arrow x1={200} y1={108} x2={200} y2={132} color={tone.person} />
    <Note x={52} y={136} w={296} h={84} title="Example that both agree on" lines={[]} />{[['Given', 'measured at 1000 s'], ['When', 'it arrives at 1060 s'], ['Then', 'the reading says Fresh']].map(([word, text], row) => <g key={word}><Label x={64} y={174 + row * 18} anchor="start" size={13} weight={700} tone={tone.spec} halo="none">{word}</Label><Label x={114} y={174 + row * 18} anchor="start" size={13} weight={500} halo="none">{text}</Label></g>)}
  </>;
}

function ThreePlaces() {
  const row = (y, name, art, note) => <g><Label x={8} y={y + 22} anchor="start" size={13} weight={700}>{name}</Label>{art}<Label x={392} y={y + 22} anchor="end" size={13} weight={500}>{note}</Label></g>;
  return <>
    <Cell x={90} y={8} w={220} h={32} tone={tone.spec} strong>61 s old, so Stale</Cell><Arrow x1={200} y1={42} x2={200} y2={58} />
    {row(62, 'unit', <Cell x={90} y={62} w={132} h={34} tone={tone.product} mono>isStale(61)</Cell>, 'is the rule right?')}{row(110, 'API', <Cell x={90} y={110} w={132} h={34} tone={tone.product} mono>stale: true</Cell>, 'is it passed on?')}{row(158, 'UI', <g><rect x="90" y="158" width="132" height="34" rx="5" fill={c.surface} stroke={tone.product} strokeWidth="1.6" /><Cell x={98} y={163} w={58} h={24} tone={tone.limit} strong>Stale</Cell></g>, 'can people see it?')}
  </>;
}

function SameShape() {
  const row = (y, title, depth, unit, height, good) => <g><Heading y={y}>{title}</Heading><Cell x={8} y={y + 10} w={136} h={34} tone={tone.product} mono>{'depth: ' + depth}</Cell><Tick x={160} y={y + 27} /><Label x={174} y={y + 32} anchor="start" size={13} weight={500}>is a number</Label><Arrow x1={260} y1={y + 27} x2={284} y2={y + 27} />
    <rect x="292" y={y - 8} width="22" height="62" fill={c.surface} stroke={c.axis} strokeWidth="1.6" /><rect x="293" y={y + 53 - height} width="20" height={height} fill={tone.person} fillOpacity=".5" /><Label x={322} y={y + 32} anchor="start" size={13} tone={good ? tone.pass : tone.fail}>{unit}</Label></g>;
  return <>{row(22, 'Old provider, in millimetres', '1200', '1200 mm', 24, true)}<path d="M8 88H392" stroke={c.line} />{row(112, 'New provider, in metres', '1.2', '1.2 mm', 2, false)}<Label x={200} y={188} size={13} weight={500}>same shape, same kind of value, wrong water level</Label></>;
}

function BothSides() {
  return <>
    <Heading y={20}>1 The dashboard states its needs</Heading><Cell x={8} y={32} w={104} h={40} tone={tone.product} strong>dashboard</Cell><Arrow x1={114} y1={52} x2={148} y2={52} /><Cell x={152} y={32} w={104} h={40} tone={tone.rest} dash="5 4">stand-in</Cell><Arrow x1={258} y1={52} x2={280} y2={52} color={tone.spec} />
    <Note x={284} y={12} w={108} h={80} title="Record" lines={['ask: O17', 'get: 1200 mm']} />
    <path d="M8 108H392" stroke={c.line} /><Heading y={132}>2 The new provider must meet them</Heading><Note x={8} y={144} w={108} h={80} title="Record" lines={['ask: O17', 'get: 1200 mm']} /><Arrow x1={118} y1={184} x2={148} y2={184} color={tone.spec} /><Cell x={152} y={164} w={118} h={40} tone={tone.product} strong>new provider</Cell><Arrow x1={272} y1={184} x2={296} y2={184} /><Cell x={300} y={164} w={92} h={40} tone={tone.pass}>1200 mm</Cell><Tick x={346} y={220} />
  </>;
}

function ContractGap() {
  const layers = [['messages and units', true, 'contract test'], ['finding the address (DNS)', false, ''], ['network and time limits', false, 'integration'], ['storage after a restart', false, 'and acceptance'], ['the whole task', false, 'tests']];
  return <>{layers.map(([name, covered], row) => <Cell key={name} x={8} y={12 + row * 36} w={226} h={30} tone={covered ? tone.pass : tone.rest} strong={covered} dash={covered ? undefined : '5 4'}>{name}</Cell>)}
    <Wire d="M242 14H250V40H242" tone={tone.pass} /><Label x={260} y={32} anchor="start" size={13} tone={tone.pass}>contract test</Label><Wire d="M242 50H250V184H242" tone={tone.limit} /><Lines x={260} y={102} anchor="start" lines={['needs a test with', 'the real parts', 'connected']} /></>;
}

function WhatOperatorSees() {
  const view = (x, title, words, note, colour) => <g><Screen x={x} y={12} w={186} h={96} title="Station 4" tone={tone.product}><Label x={x + 12} y={62} anchor="start" size={13} halo="none">1200 mm</Label>{words ? <Cell x={x + 12} y={72} w={62} h={26} tone={tone.limit} strong>Stale</Cell> : <circle cx={x + 24} cy="84" r="8" fill={tone.fail} />}</Screen><Label x={x} y={132} anchor="start" size={13} weight={700}>{title}</Label><Lines x={x} y={151} anchor="start" weight={500} lines={note} /><Label x={x} y={190} anchor="start" size={13} tone={colour}>{words ? 'finds what people read' : 'passes, says little'}</Label></g>;
  return <>{view(8, 'Looks for a CSS class', false, ['.badge-red is there'], tone.fail)}{view(206, 'Looks for the status', true, ['the text “Stale”'], tone.pass)}</>;
}

function PauseOrWait() {
  return <>
    <Heading y={20}>Fixed pause of 3 s</Heading>
    <Tracks x={88} y={34} w={290} domain={[0, 8]} ticks={[]} rowHeight={26} gap={8} tracks={[{ label: 'fast run', spans: [{ from: 0, to: 3, tone: tone.limit }], marks: [{ at: 1, tone: tone.pass }] }, { label: 'slow run', spans: [{ from: 0, to: 3, label: 'pause', tone: tone.fail }], marks: [{ at: 6, tone: tone.pass }] }]} />
    <Label x={206} y={53} anchor="start" size={13} weight={500}>2 s wasted</Label><Label x={206} y={87} anchor="start" size={13} tone={tone.fail}>too soon</Label>
    <Heading y={132}>Wait for the record</Heading>
    <Tracks x={88} y={146} w={290} domain={[0, 8]} ticks={[0, 2, 4, 6, 8]} rowHeight={26} gap={8} unit="seconds after sending" tracks={[{ label: 'fast run', spans: [{ from: 0, to: 1, tone: tone.pass }], marks: [{ at: 1, tone: tone.pass }] }, { label: 'slow run', spans: [{ from: 0, to: 6, label: 'waiting', tone: tone.pass }], marks: [{ at: 6, tone: tone.pass }] }]} />
    <Label x={134} y={165} anchor="start" size={13} weight={500}>goes on at once</Label><Label x={314} y={199} anchor="start" size={13} tone={tone.pass}>passes</Label>
  </>;
}

function ScanAndPerson() {
  return <>
    <Screen x={8} y={12} w={208} h={176} title="Filter stations" tone={tone.product}><rect x="22" y="50" width="120" height="28" rx="4" fill={c.plot} stroke={tone.fail} strokeWidth="2" strokeDasharray="4 3" /><Button x={22} y={92} w={82}>Apply</Button><Button x={118} y={92} w={82}>Clear</Button><Label x={22} y={176} anchor="start" size={13} halo="none">3 stations</Label></Screen>
    <Step x={82} y={64} n="3" /><Step x={63} y={138} n="1" /><Step x={159} y={138} n="2" />
    <Label x={234} y={30} anchor="start" size={13} weight={700}>A scan finds</Label><Lines x={234} y={50} anchor="start" weight={500} lines={['the field has', 'no name']} />
    <Label x={234} y={108} anchor="start" size={13} weight={700}>A person finds</Label><Lines x={234} y={128} anchor="start" weight={500} lines={['the Tab key reaches', 'the buttons before', 'the field']} />
  </>;
}

function LoadShapes() {
  const plot = (x, title, d, note) => <g><Label x={x + 60} y={20} size={13} weight={700}>{title}</Label><path d={`M${x} 32V122H${x + 120}`} fill="none" stroke={c.axis} strokeWidth="1.6" /><path d={`M${x} 82H${x + 120}`} stroke={tone.limit} strokeDasharray="5 4" strokeWidth="1.8" /><Wire d={d} tone={tone.spec} width={2.6} /><Lines x={x + 60} y={144} weight={500} lines={note} /></g>;
  return <>{plot(8, 'load', 'M8 122L28 82H110L126 122', ['the rate that', 'you expect'])}{plot(140, 'stress', 'M140 122L190 82L222 44L236 82H258', ['beyond it, and', 'back again'])}{plot(272, 'soak', 'M272 122L280 82H392', ['expected rate', 'for many hours'])}<Label x={200} y={190} size={13} weight={500}>up: requests per second, across: time</Label><Label x={200} y={209} size={13} tone={tone.limit}>dashed: the expected rate</Label></>;
}

function OpenClosed() {
  const run = (y, title, rows) => <g><Heading y={y}>{title}</Heading><rect x={x(3)} y={y + 8} width="1.8" height="98" fill={tone.limit} />{rows.map(([name, offer, start, finish], row) => { const top = y + 14 + row * 31; return <g key={name}><Label x={8} y={top + 18} anchor="start" size={13} weight={700}>{name}</Label>{start > offer && <rect x={x(offer)} y={top} width={x(start) - x(offer)} height="25" fill={tone.limit} fillOpacity=".18" stroke={tone.limit} strokeDasharray="4 3" />}<Cell x={x(start)} y={top} w={x(finish) - x(start)} h={25} tone={tone.product} strong /><circle cx={x(offer)} cy={top + 12.5} r="5.5" fill={tone.spec} stroke={c.plot} /></g>; })}</g>;
  const x = second => 40 + second * 57;
  return <>{run(20, 'Open loop: one offer every second', [['A', 0, 0, 2], ['B', 1, 2, 4], ['C', 2, 4, 6]])}{run(150, 'Closed loop: offer after each reply', [['A', 0, 0, 2], ['B', 2, 2, 4], ['C', 4, 4, 6]])}
    <path d={`M${x(0)} 260H${x(6)}`} stroke={c.axis} />{[0, 1, 2, 3, 4, 5, 6].map(second => <Label key={second} x={x(second)} y={278} size={13} mono weight={500}>{second}</Label>)}<Label x={x(3)} y={296} size={13} weight={500}>seconds</Label>
    <circle cx="20" cy="316" r="5.5" fill={tone.spec} /><Label x={32} y={321} anchor="start" size={13} weight={500}>offered</Label><rect x="104" y="309" width="20" height="14" fill={tone.limit} fillOpacity=".18" stroke={tone.limit} strokeDasharray="4 3" /><Label x={130} y={321} anchor="start" size={13} weight={500}>in the queue</Label><Cell x={228} y={309} w={20} h={14} tone={tone.product} strong /><Label x={254} y={321} anchor="start" size={13} weight={500}>being served</Label>
  </>;
}

function SlowTail() {
  const x = ms => 34 + ms * 0.36;
  return <>
    <rect x={x(100) - 10} y="24" width="20" height="126" rx="3" fill={tone.product} fillOpacity=".25" stroke={tone.product} strokeWidth="1.8" /><rect x={x(900) - 10} y="143.4" width="20" height="6.6" rx="1" fill={tone.product} fillOpacity=".25" stroke={tone.product} strokeWidth="1.8" />
    <path d={`M20 150H392`} stroke={c.axis} strokeWidth="1.6" /><Label x={x(100) + 22} y={42} anchor="start" size={13}>95 requests</Label><Label x={x(900)} y={134} size={13}>5 requests</Label>{[100, 500, 900].map(ms => <Label key={ms} x={x(ms)} y={170} size={13} mono weight={500}>{ms}</Label>)}<Label x={214} y={190} size={13} weight={500}>milliseconds</Label>
    <path d={`M${x(140)} 82V150`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="5 3" /><Label x={x(140) + 8} y={94} anchor="start" size={13} tone={tone.limit}>average 140</Label><Label x={x(140) + 8} y={114} anchor="start" size={13} weight={500}>describes nobody</Label>
    <Label x={8} y={214} anchor="start" size={13}>p95 is 100 ms</Label><Label x={392} y={214} anchor="end" size={13}>p99 is 900 ms</Label>
  </>;
}

function Cutoff() {
  const x = second => 96 + second * 88;
  const rows = [['1', 0.1, 0.7, 'success', tone.pass], ['2', 0.4, 1.5, 'success', tone.pass], ['3', 0.8, 1.7, 'error', tone.fail], ['4', 1.3, 3, 'no answer', tone.limit]];
  return <>
    <rect x={x(0)} y="26" width={x(2) - x(0)} height="138" fill={tone.spec} fillOpacity=".08" /><Label x={x(1)} y={18} size={13} weight={700}>window of 2 s</Label><path d={`M${x(2)} 26V170`} stroke={tone.spec} strokeWidth="2.4" /><path d={`M${x(3)} 26V170`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="5 4" /><Label x={388} y={18} anchor="end" size={13} tone={tone.limit}>deadline of 4</Label>
    {rows.map(([name, from, to, label, colour], row) => <g key={name}><Label x={8} y={52 + row * 34} anchor="start" size={13} weight={500}>{'request ' + name}</Label><Cell x={x(from)} y={34 + row * 34} w={x(to) - x(from)} h={26} tone={colour} dash={row === 3 ? '5 4' : undefined} strong={row !== 3}>{row === 0 ? '' : label}</Cell>{row === 0 && <Label x={x(to) + 8} y={52} anchor="start" size={13}>success</Label>}</g>)}
    {[0, 1, 2, 3].map(second => <Label key={second} x={x(second)} y={188} size={13} mono weight={500}>{second}</Label>)}<Label x={x(1.5)} y={207} size={13} weight={500}>seconds</Label>
    <Lines x={8} y={230} anchor="start" lines={['At 2 s: 2 successes, 1 error, 1 open', 'At the deadline: 2 of 4 failed or timed out']} gap={19} />
  </>;
}

export default {
  'example-or-property': [186, ExampleOrProperty], 'properties-and-parser-inputs': [292, RoundTrip], shrink: [228, Shrink],
  'doubles-and-isolation': [272, ControlledClock], 'four-doubles': [248, FourDoubles], 'result-or-call': [232, ResultOrCall], 'fake-misses': [226, FakeMisses],
  'tdd-and-bdd': [214, RedGreenRefactor], 'right-red': [162, RightRed], 'shared-example': [228, SharedExample], 'three-places': [200, ThreePlaces],
  'contracts-and-integration': [198, SameShape], 'both-sides': [234, BothSides], 'contract-gap': [198, ContractGap],
  'ui-and-accessibility': [200, WhatOperatorSees], 'pause-or-wait': [256, PauseOrWait], 'scan-and-person': [196, ScanAndPerson],
  'load-shapes': [218, LoadShapes], 'performance-and-load': [330, OpenClosed], 'slow-tail': [224, SlowTail], cutoff: [258, Cutoff],
};
