import React from 'react';
import { Arrow, c, Cross, Label, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { reviewRounds, scheduleChecks } from '../labs/models.js';
import { Cell, Head, Lines, Note, Page, Rule, tone } from '../parts.jsx';

function MeetInTheReport() {
  return <>
    <Page x={132} y={8} w={136} h={52} tone={tone.code} title="Ticket W-27" lines={['handle blanks']} />
    <Arrow x1={150} y1={64} x2={104} y2={92} color={tone.first} width={2.6} /><Arrow x1={250} y1={64} x2={296} y2={92} color={tone.second} width={2.6} />
    <Page x={14} y={96} w={164} h={56} tone={tone.first} title="Release note" lines={['blank = no reading']} />
    <Page x={222} y={96} w={164} h={56} tone={tone.second} title="Fixture" lines={['2, blank, 0 → 1 mm']} />
    <Arrow x1={104} y1={156} x2={150} y2={184} color={tone.first} width={2.6} /><Arrow x1={296} y1={156} x2={250} y2={184} color={tone.second} width={2.6} />
    <Page x={96} y={188} w={208} h={74} tone={tone.proof} strong title="Report" lines={['mean 1 mm over 2 readings,', '1 missing']} />
  </>;
}

function ThreeShapes() {
  const px = seconds => 88 + seconds * 25;
  const bar = (y, from, to, colour, label, dash) => <g key={label + y + from}>
    <rect x={px(from) + 1} y={y} width={(to - from) * 25 - 2} height="22" rx="3" fill={colour} fillOpacity={dash ? 0.03 : 0.24} stroke={colour} strokeWidth="1.6" strokeDasharray={dash} />
    <Label x={(px(from) + px(to)) / 2} y={y + 16} size={13} halo="none" tone={dash ? c.muted : c.ink}>{label}</Label>
  </g>;
  return <>
    <Head y={34}>Chain</Head>
    {bar(18, 0, 4, tone.first, 'read')}{bar(18, 4, 9, tone.first, 'test')}{bar(18, 9, 12, tone.code, 'report')}
    <Rule y={58} />
    <Head y={114}>Router</Head>
    {bar(72, 0, 2, tone.code, 'pick')}{bar(72, 2, 6, tone.code, 'unused', '4 3')}{bar(98, 2, 7, tone.first, 'test')}{bar(124, 2, 5, tone.code, 'unused', '4 3')}
    <path d={`M${px(1)} 96V109H${px(2) - 4}`} fill="none" stroke={tone.first} strokeWidth="2.4" />
    <Rule y={164} />
    <Head y={208}>Fan-out</Head>
    {bar(178, 0, 4, tone.first, 'read')}{bar(204, 0, 5, tone.second, 'test')}{bar(178, 4, 5, tone.limit, '…', '3 3')}{bar(178, 5, 8, tone.code, 'report')}
    <path d={`M${px(5)} 172V232`} stroke={c.ink} strokeWidth="1.6" strokeDasharray="4 3" />
    <Note x={px(5) + 8} y={222} anchor="start">both are there</Note>
    <Arrow x1={88} y1={246} x2={390} y2={246} color={c.muted} /><Note x={238} y={264}>time (sketch)</Note>
  </>;
}

function OneDayThreeWays() {
  return <>
    <Page x={132} y={6} w={136} h={34} tone={tone.code} lines={['station: 0.55 in']} />
    {[64, 200, 336].map(x => <Arrow key={x} x1={x === 64 ? 160 : x === 336 ? 240 : 200} y1={44} x2={x} y2={72} color={c.muted} />)}
    {['One call', 'Chain', 'Router'].map((name, index) => <Head key={name} x={64 + index * 136} y={90} anchor="middle">{name}</Head>)}
    <path d="M132 80V304M268 80V304" stroke={c.line} />
    <Cell x={14} y={102} w={100} h={30}>read + write</Cell><Arrow x1={64} y1={136} x2={64} y2={250} color={tone.stop} />
    <Cell x={150} y={102} w={100} h={30}>read</Cell><Arrow x1={200} y1={136} x2={200} y2={156} />
    <Note x={208} y={151} anchor="start">0.55 in</Note>
    <Cell x={150} y={160} w={100} h={30} tone={tone.code} strong>unit on list?</Cell><Cross x={200} y={206} /><Cell x={150} y={222} w={100} h={26} tone={tone.code} dash="4 3">write</Cell>
    <Cell x={286} y={102} w={100} h={30} tone={tone.code} strong>which unit?</Cell><Arrow x1={336} y1={136} x2={336} y2={156} color={tone.proof} />
    <Note x={344} y={151} anchor="start">in</Note>
    <Cell x={286} y={160} w={100} h={30} tone={tone.code}>× 25.4</Cell><Arrow x1={336} y1={194} x2={336} y2={218} /><Cell x={286} y={222} w={100} h={26}>write</Cell>
    <Page x={14} y={256} w={100} h={34} tone={tone.stop} strong lines={['“0.55 mm”']} /><Page x={150} y={256} w={100} h={34} tone={tone.limit} lines={['held: in']} /><Page x={286} y={256} w={100} h={34} tone={tone.proof} strong lines={['“14 mm”']} />
    <Label x={64} y={312} size={13} tone={tone.stop}>wrong, unseen</Label><Label x={200} y={312} size={13} tone={tone.limit}>stopped, visible</Label><Label x={336} y={312} size={13} tone={tone.proof}>right</Label>
  </>;
}

function TwentyTickets() {
  const lanes = [['Data change', 12, tone.first, 'fixture review'], ['Docs', 6, tone.second, 'source review'], ['no usable label', 2, tone.limit, 'triage']];
  return <>
    <Head x={48} y={20} anchor="middle">20 tickets</Head>
    {Array.from({ length: 20 }, (_, index) => {
      // A fixed shuffle, so the classes arrive mixed.
      const kind = '01000102001000121000'[index];
      return <circle key={index} cx={18 + index % 4 * 20} cy={46 + Math.floor(index / 4) * 28} r="7" fill={lanes[kind][2]} fillOpacity=".55" stroke={lanes[kind][2]} strokeWidth="1.6" />;
    })}
    <path d="M118 74L144 102L118 130L92 102Z" transform="translate(16 0)" fill={c.plot} stroke={tone.code} strokeWidth="2" /><Label x={134} y={107} size={13} halo="none">rule</Label>
    {lanes.map(([name, count, colour, target], lane) => {
      const y = 34 + lane * 62;
      return <g key={name}>
        <Arrow x1={158} y1={102 + (lane - 1) * 6} x2={184} y2={y + 14} color={colour} width={2.4} />
        <rect x="188" y={y - 16} width="204" height="54" rx="5" fill={colour} fillOpacity=".07" stroke={colour} strokeWidth="1.5" />
        <Label x={196} y={y + 2} anchor="start" size={13} tone={colour}>{name}</Label><Note x={384} y={y + 2} anchor="end">{target}</Note>
        {Array.from({ length: count }, (_, index) => <circle key={index} cx={202 + index * 14} cy={y + 22} r="5.5" fill={colour} fillOpacity=".55" stroke={colour} strokeWidth="1.4" />)}
        <Label x={384} y={y + 27} anchor="end" size={13}>{count}</Label>
      </g>;
    })}
  </>;
}

function ErrorTravels() {
  const steps = [['read', '0.55'], ['add unit', '0.55 mm'], ['judge', 'almost dry'], ['send', 'to 4 people']];
  const run = (y, title, gate) => <g>
    <Head y={y}>{title}</Head>
    {steps.map(([name, result], index) => {
      const x = 8 + index * 98;
      const reached = !gate || index === 0;
      return <g key={name}>
        <Cell x={x} y={y + 12} w={88} h={28} tone={tone.code} dash={reached ? undefined : '4 3'}>{name}</Cell>
        {reached ? <Cell x={x} y={y + 46} w={88} h={28} tone={tone.stop} strong={index === 0}>{result}</Cell> : <Note x={x + 44} y={y + 65}>not run</Note>}
        {index > 0 && !gate && <Arrow x1={x - 9} y1={y + 60} x2={x - 1} y2={y + 60} color={tone.stop} head={6} />}
      </g>;
    })}
    {gate && <><path d={`M101 ${y + 6}V${y + 80}`} stroke={tone.code} strokeWidth="5" /><Label x={112} y={y + 92} anchor="start" size={13} tone={tone.proof}>gate: “unit missing”</Label></>}
  </g>;
  return <>
    {run(18, 'No gate: 4 results to repair', false)}
    <Label x={8} y={110} anchor="start" size={13} tone={tone.stop}>“in” is lost here</Label><Rule y={124} />
    {run(146, 'Gate after the first step: 1 result to repair', true)}
  </>;
}

function GateSeesOneThing() {
  const px = value => 30 + value * 22;
  return <>
    <Head y={18}>The gate asks: is the unit on the list?</Head>
    <Cell x={8} y={30} w={90} h={30} tone={tone.stop}>0.55 mm</Cell><Arrow x1={102} y1={45} x2={156} y2={45} color={tone.code} />
    <Cell x={160} y={30} w={90} h={30} tone={tone.code} strong>mm, m</Cell><Arrow x1={254} y1={45} x2={296} y2={45} color={tone.code} /><Label x={304} y={50} anchor="start" size={13}>lets it through</Label>
    <Rule y={78} />
    <Head y={100}>The known sample asks: is it the right amount?</Head>
    <path d={`M${px(0)} 146H${px(16)}`} stroke={c.axis} strokeWidth="2" />
    {[0, 5, 10, 15].map(value => <g key={value}><path d={`M${px(value)} 142v8`} stroke={c.axis} strokeWidth="2" /><Note x={px(value)} y={168} mono>{value}</Note></g>)}
    <Note x={378} y={190} anchor="end">rain (mm)</Note>
    <circle cx={px(0.55)} cy="146" r="6" fill={tone.stop} /><Label x={px(0.55) - 8} y={130} anchor="start" size={13} tone={tone.stop}>result 0.55</Label>
    <circle cx={px(13.97)} cy="146" r="6" fill={tone.proof} /><Label x={px(13.97)} y={130} size={13} tone={tone.proof}>expected 14.0</Label>
    <Arrow x1={px(1.2)} y1={146} x2={px(13.4)} y2={146} color={tone.stop} dashed="5 4" />
  </>;
}

function JoinCases() {
  const cases = [
    ['Both succeed', 6, 'proof', 'done 8 s'], ['Fixture check fails', 3, 'stop', 'held at 3 s'], ['Fixture check is silent', 12, 'limit', 'gap reported'],
  ];
  return cases.map(([title, end, kind, outcome], index) => {
    const y = 22 + index * 92;
    const colour = tone[kind];
    const px = seconds => 78 + seconds * 24;
    const joinAt = kind === 'limit' ? 10 : 6;
    return <g key={title}>
      <Head y={y}>{title}</Head>
      <Label x={72} y={y + 26} anchor="end" size={13} tone={c.muted}>source</Label><Label x={72} y={y + 52} anchor="end" size={13} tone={c.muted}>fixture</Label>
      <Cell x={px(0)} y={y + 10} w={px(4) - px(0)} h={22} tone={tone.first}>4 s</Cell>
      <Cell x={px(0)} y={y + 36} w={px(end) - px(0)} h={22} tone={tone.second} dash={kind === 'limit' ? '4 3' : undefined}>{kind === 'limit' ? 'no answer yet' : end + ' s'}</Cell>
      {kind === 'stop' ? <><Cross x={px(3) + 12} y={y + 47} /><Label x={px(3) + 26} y={y + 52} anchor="start" size={13} tone={colour}>nothing to join: {outcome}</Label></>
        : <><path d={`M${px(joinAt)} ${y + 4}V${y + 64}`} stroke={kind === 'limit' ? tone.limit : c.ink} strokeWidth="2.4" strokeDasharray={kind === 'limit' ? '5 4' : undefined} />
          {kind === 'proof' ? <><Label x={px(6)} y={y} size={13}>join starts 6 s</Label><Cell x={px(6)} y={y + 10} w={48} h={48} tone={tone.code} strong>join</Cell><Label x={px(8) + 8} y={y + 39} anchor="start" size={13} tone={colour}>{outcome}</Label></>
            : <><Label x={px(10) - 6} y={y + 26} anchor="end" size={13} tone={colour}>deadline 10 s</Label><Label x={392} y={y + 80} anchor="end" size={13} tone={colour}>{outcome}: only the source check answered</Label></>}</>}
    </g>;
  });
}

function TwoPens() {
  const file = (x, y, lines, colour) => <Page x={x} y={y} w={84} h={52} tone={colour} lines={lines} />;
  return <>
    <Head y={18}>One file</Head>
    {file(8, 50, [], tone.code)}<Note x={50} y={120}>empty</Note>
    <Arrow x1={96} y1={76} x2={148} y2={76} color={tone.first} width={2.6} /><Label x={122} y={64} size={13} tone={tone.first}>save 1</Label>
    {file(152, 50, ['line 1'], tone.first)}
    <Arrow x1={240} y1={76} x2={292} y2={76} color={tone.second} width={2.6} /><Label x={266} y={64} size={13} tone={tone.second}>save 2</Label>
    {file(296, 50, ['line 2'], tone.second)}<Label x={338} y={120} size={13} tone={tone.stop}>line 1 is gone</Label>
    <Wire d="M62 48V34H266V50" tone={tone.second} dash="4 3" /><Note x={166} y={28}>worker 2 still had the empty copy</Note>
    <Rule y={136} />
    <Head y={158}>One file each</Head>
    {file(100, 170, ['line 1'], tone.first)}{file(216, 170, ['line 2'], tone.second)}
    <Tick x={320} y={196} size={8} /><Label x={334} y={201} anchor="start" size={13} tone={tone.proof}>both</Label>
  </>;
}

const blocks = { source: ['S', tone.first], fixture: ['F', tone.second], join: ['J', tone.code] };

function SameWork() {
  const plan = workers => scheduleChecks({ sourceSeconds: 4, fixtureSeconds: 6, joinSeconds: 2, workers });
  const px = seconds => 74 + seconds * 26;
  const lane = (segments, y) => segments.flatMap(({ task, start, end }) => blocks[task]
    ? Array.from({ length: end - start }, (_, index) => <Cell key={task + index} x={px(start + index) + 1} y={y} w={24} h={26} tone={blocks[task][1]}>{blocks[task][0]}</Cell>) : []);
  const finish = (seconds, from, to) => <><path d={`M${px(seconds)} ${from}V${to}`} stroke={c.ink} strokeWidth="2.4" /><Label x={px(seconds)} y={from - 5} size={13}>{seconds} s</Label></>;
  return <>
    <Head y={42}>1 worker</Head>{lane(plan(1).lanes[0].segments, 24)}{finish(12, 20, 54)}
    <Head y={104}>2 workers</Head>{lane(plan(2).lanes[0].segments, 86)}{lane(plan(2).lanes[1].segments, 116)}{finish(8, 82, 146)}
    <Label x={px(5)} y={104} size={13} tone={tone.limit}>waits</Label>
    <Note x={px(8) + 12} y={134} anchor="start">also 12 blocks</Note>
  </>;
}

function UsefulFinding() {
  const row = (y, finding, revision, good) => <g>
    <Page x={8} y={y} w={96} h={62} tone={tone.first} title="Draft 1" lines={['14 mm fell']} />
    <Arrow x1={108} y1={y + 31} x2={130} y2={y + 31} color={c.muted} />
    <path d={`M134 ${y}H268V${y + 50}H206L192 ${y + 62}V${y + 50}H134Z`} fill={good ? tone.proof : tone.stop} fillOpacity=".1" stroke={good ? tone.proof : tone.stop} strokeWidth="1.6" />
    <Lines x={201} y={y + (finding.length > 1 ? 21 : 30)} lines={finding} halo="none" gap={18} />
    <Arrow x1={272} y1={y + 31} x2={290} y2={y + 31} color={c.muted} />
    <Page x={294} y={y} w={98} h={62} tone={good ? tone.second : tone.first} title="Draft 2" lines={revision} />
  </g>;
  return <>
    {row(12, ['“Make it better.”'], ['Rainy: 14 mm'], false)}
    <Label x={392} y={94} anchor="end" size={13} tone={tone.stop}>changed, no closer</Label><Rule y={106} />
    {row(120, ['1 hour is missing.', 'Call it partial.'], ['14 mm, partial', '23 of 24 h'], true)}
    <Label x={392} y={204} anchor="end" size={13} tone={tone.proof}>passes both points</Label>
  </>;
}

function ToleranceBand() {
  const px = value => 30 + (value - 13.8) * 400;
  return <>
    <rect x={px(13.9)} y="52" width={px(14.1) - px(13.9)} height="70" fill={tone.proof} fillOpacity=".16" stroke={tone.proof} strokeDasharray="4 3" />
    <Label x={px(14)} y={44} size={13} tone={tone.proof}>accepted: 13.9 to 14.1</Label>
    <path d={`M${px(13.8)} 122H${px(14.7)}`} stroke={c.axis} strokeWidth="2" /><path d={`M${px(14)} 52V122`} stroke={tone.proof} strokeWidth="2" />
    {[13.8, 14, 14.2, 14.4, 14.6].map(value => <g key={value}><path d={`M${px(value)} 118v8`} stroke={c.axis} strokeWidth="2" /><Note x={px(value)} y={144} mono>{value.toFixed(1)}</Note></g>)}
    <circle cx={px(14.04)} cy="96" r="7" fill={tone.first} /><Label x={px(14.04)} y={82} size={13} tone={tone.first}>A</Label>
    <circle cx={px(14.6)} cy="96" r="7" fill={tone.second} /><Label x={px(14.6)} y={82} size={13} tone={tone.second}>B</Label>
    <Arrow x1={px(14.13)} y1={96} x2={px(14.57)} y2={96} color={tone.stop} dashed="4 3" doubleEnded /><Label x={px(14.35)} y={86} size={13} tone={tone.stop}>too far</Label>
    <Head y={18}>Total in each draft</Head><Note x={200} y={166}>rain (mm)</Note>
  </>;
}

function LevelsOff() {
  const caps = [1, 2, 3, 4, 5];
  const px = cap => 24 + cap * 62;
  const py = share => 176 - share * 140;
  const shares = caps.map(rounds => reviewRounds({ passProbability: 0.6, rounds }).success);
  return <>
    <Label x={8} y={16} anchor="start" size={13} tone={tone.proof}>runs that pass (%)</Label><Label x={392} y={16} anchor="end" size={13} tone={tone.limit}>rounds paid</Label>
    <path d={`M48 176H372`} stroke={c.axis} strokeWidth="2" /><path d={`M48 ${py(1)}H372`} stroke={c.grid} /><Note x={42} y={py(1) + 5} anchor="end" mono>100</Note><Note x={42} y={181} anchor="end" mono>0</Note>
    {caps.map((cap, index) => <g key={cap}>
      {Array.from({ length: cap }, (_, block) => <rect key={block} x={px(cap) - 14} y={161 - block * 15} width="28" height="13" fill={tone.limit} fillOpacity=".25" stroke={tone.limit} strokeWidth="1.2" />)}
      <Label x={px(cap)} y={157 - (cap - 1) * 15} size={13} tone={tone.limit}>{cap}</Label><Note x={px(cap)} y={195} mono>{cap}</Note>
      {index > 0 && <path d={`M${px(cap - 1)} ${py(shares[index - 1])}L${px(cap)} ${py(shares[index])}`} stroke={tone.proof} strokeWidth="2.4" />}
    </g>)}
    {caps.map((cap, index) => <g key={cap}><circle cx={px(cap)} cy={py(shares[index])} r="5" fill={tone.proof} stroke={c.plot} strokeWidth="1.5" />
      <Label x={px(cap)} y={py(shares[index]) + (index ? 20 : -10)} size={13} tone={tone.proof}>{(shares[index] * 100).toFixed(1)}</Label></g>)}
    <Note x={210} y={216}>cap on the number of rounds</Note>
  </>;
}

export default {
  'separate-the-work': [270, MeetInTheReport],
  'three-shapes': [272, ThreeShapes],
  'chains-and-routes': [322, OneDayThreeWays],
  'twenty-tickets': [206, TwentyTickets],
  'error-travels': [248, ErrorTravels],
  'gate-sees-one-thing': [200, GateSeesOneThing],
  'parallel-join': [292, JoinCases],
  'two-pens-one-file': [232, TwoPens],
  'same-work-shorter-day': [156, SameWork],
  'bounded-review-loop': [214, UsefulFinding],
  'tolerance-band': [176, ToleranceBand],
  'levels-off': [226, LevelsOff],
};
