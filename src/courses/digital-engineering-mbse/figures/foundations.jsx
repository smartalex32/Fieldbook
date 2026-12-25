import React from 'react';
import { Arrow, Bar, Cell, Clock, Curve, Device, Dots, FigurePlot, Guide, Lines, Link, Mark, Note, Page, Person, Route, Rule, Span, Status, StreamStation, tone, c } from './parts.jsx';

function OneThread() {
  return <>
    <StreamStation x={14} y={24} /><Mark x={56} y={146}>station ST-01</Mark>
    <Page x={150} y={14} w={150} h={44} color={tone.need} title="R-17" lines={['report within 35 s']} /><Page x={150} y={74} w={150} h={44} color={tone.work} title="P-03" lines={['sample every 30 s']} /><Page x={150} y={134} w={150} h={44} color={tone.proof} title="RUN-17A" lines={['measured 33 s']} />
    <Link x1={225} y1={60} x2={225} y2={72} /><Link x1={225} y1={120} x2={225} y2={132} />
    <Mark x={312} y={40} anchor="start" color={tone.need}>promise</Mark><Mark x={312} y={100} anchor="start" color={tone.work}>setting</Mark><Mark x={312} y={160} anchor="start" color={tone.proof}>result</Mark><Guide d="M116 92H146" />
  </>;
}

function CopiesOrLinks() {
  return <>
    <Mark x={12} y={20} anchor="start" weight={700}>copied by hand</Mark>{[['specification', '20 s', tone.change], ['design report', '35 s', tone.fault], ['field manual', '35 s', tone.fault]].map(([name, value, color], index) => <Page key={name} x={12 + index * 128} y={32} w={120} h={46} color={color} title={name} lines={[value]} />)}<Mark x={12} y={98} anchor="start" color={tone.fault}>two copies missed the change</Mark>
    <Rule y={112} /><Mark x={12} y={134} anchor="start" weight={700}>held once and linked</Mark><Page x={12} y={150} w={120} h={46} color={tone.change} strong title="R-17" lines={['20 s']} /><Link x1={136} y1={166} x2={194} y2={148} /><Link x1={136} y1={180} x2={194} y2={194} /><Cell x={198} y={134} w={180} h={30}>design report shows 20 s</Cell><Cell x={198} y={180} w={180} h={30}>field manual shows 20 s</Cell>
  </>;
}

function ModelInsidePractice() {
  return <>
    <rect x="8" y="28" width="384" height="166" rx="10" fill={tone.proof} fillOpacity=".06" stroke={tone.proof} strokeWidth="1.8" /><Mark x={16} y={20} anchor="start" color={tone.proof}>digital engineering: all the connected records</Mark>
    <rect x="22" y="60" width="216" height="120" rx="8" fill={tone.work} fillOpacity=".1" stroke={tone.work} strokeWidth="2" /><Mark x={32} y={50} anchor="start" color={tone.work}>system model (MBSE)</Mark>
    <Cell x={34} y={72} w={86} h={30}>promise</Cell><Cell x={140} y={72} w={86} h={30}>design</Cell><Cell x={34} y={136} w={86} h={30}>calculation</Cell><Cell x={140} y={136} w={86} h={30}>check</Cell><path d="M120 87H140M77 102V136M183 102V136M120 151H140" stroke={tone.work} strokeWidth="2" />
    {[['firmware', 52], ['test logs', 98], ['repairs', 144]].map(([name, y]) => <g key={name}><Cell x={284} y={y} w={92} h={32} color={tone.proof}>{name}</Cell><Guide d={`M238 ${y + 16}H284`} color={tone.proof} /></g>)}
  </>;
}

function KeepWhatMatters() {
  return <>
    <Mark x={62} y={20}>the real station</Mark><StreamStation x={16} y={32} /><Note x={12} y={152} anchor="start">colour, bolts, seals,</Note><Note x={12} y={169} anchor="start">antenna, battery …</Note>
    <Arrow x1={124} y1={82} x2={168} y2={82} color={tone.change} width={3} /><Mark x={146} y={66} color={tone.change}>keep</Mark>
    <Mark x={284} y={20}>the timing model</Mark><path d="M184 92H388" stroke={c.axis} strokeWidth="1.8" />{[190, 266, 342].map((x, index) => <g key={x}><path d={`M${x} 60V92`} stroke={tone.work} strokeWidth="3" /><Note x={x} y={112} mono>{index * 30}</Note></g>)}<rect x="342" y="66" width="13" height="26" fill={tone.limit} fillOpacity=".4" stroke={tone.limit} /><Mark x={228} y={50} color={tone.work}>sample every 30 s</Mark><Mark x={388} y={50} anchor="end" color={tone.limit}>+ 5 s</Mark><Note x={284} y={134}>seconds</Note>
    <Mark x={284} y={160}>Two facts answer the question</Mark><Note x={284} y={178}>“How long can a report take?”</Note>
  </>;
}

function ThreeModels() {
  return <>
    <Mark x={12} y={20} anchor="start" weight={700}>descriptive: what is connected?</Mark><Cell x={12} y={30} w={84} h={28}>controller</Cell><Mark x={122} y={49}>owns</Mark><Cell x={148} y={30} w={96} h={28}>local store</Cell>
    <Rule y={72} /><Mark x={12} y={94} anchor="start" weight={700}>analytical: how are values related?</Mark><Mark x={12} y={120} anchor="start" mono>power = 0.80 + 6 ÷ period</Mark><Note x={230} y={120} anchor="start">watts, joules, seconds</Note>
    <Rule y={134} /><Mark x={12} y={156} anchor="start" weight={700}>simulation: what happens over time?</Mark><path d="M40 170V226H380" fill="none" stroke={c.axis} strokeWidth="1.8" /><rect x="110" y="168" width="110" height="58" fill={tone.fault} fillOpacity=".12" /><Note x={165} y={182} color={tone.fault}>link down</Note><path d="M40 226H110L220 190L270 226H380" fill="none" stroke={tone.work} strokeWidth="2.8" /><Mark x={276} y={200} anchor="start">reports waiting</Mark><Note x={380} y={244} anchor="end">time</Note>
  </>;
}

function DetailThatMatters() {
  const x = seconds => 40 + (seconds - 14) * 30;
  const row = (y, first, second, text, color) => <g><Mark x={12} y={y - 20} anchor="start">{text}</Mark>{[[first, 'A', tone.work], [second, 'B', tone.change]].map(([[low, mid, high], name, shade], index) => <g key={name}><path d={`M${x(low)} ${y + index * 20}H${x(high)}M${x(low)} ${y - 5 + index * 20}v10M${x(high)} ${y - 5 + index * 20}v10`} stroke={shade} strokeWidth="2.4" /><circle cx={x(mid)} cy={y + index * 20} r="5" fill={shade} /><Mark x={x(high) + 10} y={y + 5 + index * 20} anchor="start" color={shade}>{name}</Mark></g>)}</g>;
  return <>
    {row(44, [15, 18, 21], [16.5, 19.5, 22.5], 'rough estimate: the two overlap')}{row(120, [17.4, 18, 18.6], [18.9, 19.5, 20.1], 'send time measured: now they differ')}
    <path d={`M${x(14)} 162H${x(25)}`} stroke={c.axis} strokeWidth="1.8" />{[15, 18, 21, 24].map(at => <Note key={at} x={x(at)} y={182} mono>{at + ' s'}</Note>)}
  </>;
}

function StationContext() {
  return <>
    <rect x="124" y="26" width="128" height="140" rx="10" fill={tone.work} fillOpacity=".08" stroke={tone.work} strokeWidth="2.4" /><Mark x={188} y={18} color={tone.work}>inside: ST-01</Mark><StreamStation x={146} y={44} s={0.9} />
    <path d="M10 118q10 -7 20 0t20 0t20 0t20 0" fill="none" stroke={tone.need} strokeWidth="2.6" /><path d="M36 60a12 12 0 0 1 4 -23a15 15 0 0 1 28 -2a11 11 0 0 1 4 25Z" fill={tone.need} fillOpacity=".14" stroke={tone.need} strokeWidth="1.8" /><path d="M40 68l-4 10M54 68l-4 10M68 68l-4 10" stroke={tone.need} strokeWidth="2" /><Arrow x1={88} y1={92} x2={120} y2={92} color={tone.need} /><Note x={50} y={146}>stream and rain</Note>
    <Device kind="server" x={336} y={66} tone={tone.proof} /><Mark x={336} y={104}>service</Mark><Arrow x1={256} y1={56} x2={312} y2={56} color={tone.work} /><Arrow x1={312} y1={76} x2={256} y2={76} color={tone.proof} dashed="5 4" /><Mark x={284} y={46}>IF-02</Mark><Note x={284} y={96}>receipt</Note>
    <Arrow x1={336} y1={110} x2={336} y2={132} /><Person x={336} y={156} /><Mark x={336} y={190}>operator</Mark>
  </>;
}

function ClosedAndOpen() {
  return <>
    <Mark x={12} y={20} anchor="start" weight={700}>closed box: what it does</Mark><Arrow x1={20} y1={56} x2={116} y2={56} color={tone.need} /><Note x={66} y={46}>level</Note><rect x="122" y="32" width="156" height="50" rx="6" fill={c.ink} fillOpacity=".78" /><text x="200" y="62" textAnchor="middle" fontSize="14" fontWeight="700" fill={c.plot}>ST-01</text><Arrow x1={284} y1={46} x2={380} y2={46} color={tone.work} /><Note x={332} y={36}>report</Note><Arrow x1={380} y1={68} x2={284} y2={68} color={tone.proof} /><Note x={332} y={88}>receipt</Note>
    <Rule y={104} /><Mark x={12} y={126} anchor="start" weight={700}>open box: which part does it</Mark><rect x="74" y="138" width="252" height="66" rx="6" fill="none" stroke={c.ink} strokeWidth="2.4" /><Arrow x1={20} y1={172} x2={80} y2={172} color={tone.need} />{[['sensor', 84], ['controller', 158], ['modem', 248]].map(([name, x]) => <Cell key={name} x={x} y={156} w={name === 'controller' ? 78 : 66} h={32}>{name}</Cell>)}<path d="M150 172H158M236 172H248" stroke={c.ink} strokeWidth="2" /><Arrow x1={318} y1={172} x2={380} y2={172} color={tone.work} />
  </>;
}

function ReportUseCase() {
  const stops = [[42, 'stream rises'], [150, 'station reports'], [258, 'service confirms'], [358, 'operator sees']];
  return <>
    <path d="M42 44H358" stroke={tone.proof} strokeWidth="3" />{stops.map(([x, name], index) => <g key={name}><Status x={x} y={44} is={index === 0 ? '1' : String(index + 1)} color={tone.proof} /><Mark x={x} y={74}>{name.split(' ')[0]}</Mark><Mark x={x} y={91}>{name.split(' ')[1]}</Mark></g>)}
    <Mark x={12} y={20} anchor="start" color={tone.proof}>usual path</Mark><Route points={[[204, 48], [204, 128], [150, 128], [150, 100]]} color={tone.limit} dash="6 4" /><Mark x={214} y={124} anchor="start" color={tone.limit}>no receipt: keep the</Mark><Mark x={214} y={141} anchor="start" color={tone.limit}>report and try again</Mark>
  </>;
}

function WhenClockStarts() {
  const x = seconds => 30 + seconds * 9;
  return <>
    <path d={`M${x(0)} 92H${x(39)}`} stroke={c.axis} strokeWidth="1.8" />{[0, 30].map(at => <g key={at}><path d={`M${x(at)} 58V92`} stroke={tone.work} strokeWidth="3.2" /><Mark x={x(at) + (at ? 0 : 2)} y={50} anchor={at ? 'middle' : 'start'} color={tone.work}>sample</Mark></g>)}{[0, 10, 20, 30].map(at => <Note key={at} x={x(at)} y={112} mono>{at + ' s'}</Note>)}
    <circle cx={x(0.8)} cy="78" r="6" fill={tone.need} /><Mark x={x(2.2)} y={82} anchor="start" color={tone.need}>water crosses the line</Mark><circle cx={x(35)} cy="78" r="6" fill={tone.proof} /><Mark x={x(35)} y={30} color={tone.proof}>receipt</Mark><Guide d={`M${x(35)} 36V72`} color={tone.proof} />
    <Span x1={x(0.8)} y1={136} x2={x(35)} y2={136} color={tone.proof} /><Mark x={x(18)} y={130} color={tone.proof}>what R-17 times: almost 35 s</Mark><Span x1={x(30)} y1={166} x2={x(35)} y2={166} color={tone.fault} /><Mark x={x(29)} y={171} anchor="end" color={tone.fault}>starting at the sample hides the wait</Mark>
  </>;
}

function TraceChain() {
  return <>
    <Person x={34} y={34} /><Page x={66} y={12} w={150} h={42} color={tone.need} title="N-01" lines={['tell me in good time']} /><Arrow x1={141} y1={56} x2={141} y2={80} /><Note x={150} y={74} anchor="start">made exact</Note><Page x={66} y={84} w={150} h={42} color={tone.need} strong title="R-17" lines={['receipt within 35 s']} />
    <Arrow x1={220} y1={105} x2={260} y2={105} /><Page x={264} y={84} w={124} h={42} title="D-17" lines={['delivery design']} /><Note x={326} y={76}>meant to meet it</Note><Arrow x1={326} y1={128} x2={326} y2={152} /><Note x={334} y={146} anchor="start">sets</Note><Page x={264} y={156} w={124} h={42} title="P-03" lines={['30 s period']} />
    <Arrow x1={141} y1={128} x2={141} y2={152} /><Note x={150} y={146} anchor="start">checked by</Note><Page x={66} y={156} w={150} h={42} color={tone.proof} title="VC-17" lines={['how to time it']} /><Arrow x1={141} y1={200} x2={141} y2={224} /><Note x={150} y={218} anchor="start">carried out as</Note><Page x={66} y={228} w={150} h={42} color={tone.proof} strong title="RUN-17A" lines={['33 s on baseline A']} />
  </>;
}

function ClaimAndMeasurement() {
  return <>
    <Mark x={100} y={20} weight={700}>a design claim</Mark><Page x={24} y={32} w={152} h={62} title="D-17 satisfies R-17" lines={['“This design should', 'take 35 s at most.”']} /><Status x={100} y={122} is="open" /><Note x={100} y={154}>nothing has been timed</Note><path d="M200 10V160" stroke={c.line} />
    <Mark x={300} y={20} weight={700} color={tone.proof}>a measurement</Mark><Clock x={300} y={62} r={26} turn={0.55} color={tone.proof} /><Mark x={300} y={108} mono>33 s</Mark><Status x={300} y={126} r={9} /><Note x={300} y={154}>on baseline A, one run</Note>
  </>;
}

export default {
  'digital-engineering': [190, OneThread],
  'copies-or-links': [220, CopiesOrLinks],
  'model-inside-practice': [204, ModelInsidePractice],
  'model-abstraction': [190, KeepWhatMatters],
  'three-kinds-of-model': [252, ThreeModels],
  'detail-that-matters': [192, DetailThatMatters],
  'system-context': [202, StationContext],
  'closed-and-open-box': [216, ClosedAndOpen],
  'report-use-case': [156, ReportUseCase],
  'when-the-clock-starts': [182, WhenClockStarts],
  'requirements-and-traceability': [282, TraceChain],
  'claim-and-measurement': [166, ClaimAndMeasurement],
};
