import React from 'react';
import { Arrow, Block, c, Cross, Dots, Guide, Line, Mark, Note, Span, Tick } from '../../../components/lab/ModelParts.jsx';
import { Envelope, Event, Person, Screen, Send, Signal, TimeAxis, tone, Tram } from './parts.jsx';

function OneRun() {
  return <><Mark x={82} y={20} color={tone.tram}>tram program</Mark><Mark x={318} y={20} color={tone.signal}>signal program</Mark>
    <Screen x={14} y={32} w={136} h={96} color={tone.tram}><Line d="M22 112H142" /><Tram x={76} y={112} /></Screen><Screen x={250} y={32} w={136} h={96} color={tone.signal}><Line d="M258 112H378" /><Signal x={346} y={112} /><Tram x={292} y={112} s={0.8} dash="4 3" /></Screen>
    <Arrow x1={158} y1={66} x2={242} y2={66} color={tone.tram} /><Mark x={200} y={56}>tram at 12 m</Mark><Arrow x1={242} y1={104} x2={158} y2={104} color={tone.signal} /><Mark x={200} y={94}>signal: stop</Mark>
    <Mark x={82} y={162}>owns the tram</Mark><Mark x={318} y={162}>owns the signal</Mark><Note x={318} y={182}>dashed tram: a copy</Note></>;
}

function ThreeParallels() {
  const chip = (x, y, color, key) => <rect key={key} x={x} y={y} width="30" height="30" rx="4" fill={color} fillOpacity=".25" stroke={color} strokeWidth="1.8" />;
  return <>{[[66, 'one program,', 'many cores'], [200, 'one run,', 'many programs'], [334, 'many runs,', 'nothing shared']].map(([x, a, b]) => <g key={x}><Mark x={x} y={146}>{a}</Mark><Mark x={x} y={163}>{b}</Mark></g>)}
    <rect x="22" y="26" width="88" height="88" rx="8" fill="none" stroke={tone.tram} strokeWidth="2" />{[0, 1, 2, 3].map(k => chip(32 + 38 * (k % 2), 36 + 38 * Math.floor(k / 2), tone.tram, k))}
    {chip(146, 32, tone.tram, 'a')}{chip(224, 32, tone.signal, 'b')}{chip(185, 86, tone.hub, 'c')}<Span x1={178} y1={47} x2={222} y2={47} /><Span x1={166} y1={66} x2={186} y2={86} /><Span x1={234} y1={66} x2={214} y2={86} />
    {[0, 1, 2, 3, 4, 5].map(k => chip(284 + 36 * (k % 3), 36 + 42 * Math.floor(k / 3), c.axis, k))}</>;
}

function LiveVirtualConstructive() {
  return <><Mark x={66} y={20}>live</Mark><Mark x={200} y={20}>virtual</Mark><Mark x={334} y={20}>constructive</Mark><Line d="M8 126H128M144 126H256M274 126H392" />
    <Signal x={86} y={126} /><path d="M98 126V78h18v48" fill={c.plot} stroke={c.ink} strokeWidth="1.8" /><Person x={42} y={125} color={tone.signal} /><Arrow x1={54} y1={106} x2={74} y2={98} color={tone.signal} width={1.6} />
    <Screen x={196} y={52} w={56} h={42} color={c.axis}><Tram x={224} y={88} s={0.7} /></Screen><Line d="M224 104v21" /><Person x={168} y={125} color={tone.tram} />
    {[[288, 56], [316, 74], [350, 52], [376, 84], [298, 100], [336, 106], [366, 112]].map(([x, y]) => <g key={x}><rect x={x - 9} y={y - 5} width="18" height="10" rx="3" fill={tone.hub} fillOpacity=".3" stroke={tone.hub} strokeWidth="1.6" /></g>)}
    <Mark x={66} y={148}>real person,</Mark><Mark x={66} y={165}>real cabinet</Mark><Mark x={200} y={148}>real person,</Mark><Mark x={200} y={165}>simulated tram</Mark><Mark x={334} y={148}>software moves</Mark><Mark x={334} y={165}>30 vehicles</Mark></>;
}

function StaleCopy() {
  const x = metres => 40 + metres * 20;
  return <><Mark x={12} y={20} anchor="start" color={tone.tram}>Tram program: now at 14 m</Mark><Line d="M20 80H384" /><Tram x={x(14)} y={80} />{[0, 5, 10, 15].map(value => <Mark key={value} x={x(value)} y={100} color={c.muted} mono>{value}</Mark>)}
    <Mark x={12} y={132} anchor="start" color={tone.signal}>Display: last update said 12 m</Mark><Line d="M20 190H384" /><Tram x={x(12)} y={190} color={tone.signal} dash="5 3" />{[0, 5, 10, 15].map(value => <Mark key={value} x={x(value)} y={210} color={c.muted} mono>{value}</Mark>)}
    <Envelope x={374} y={126} /><Arrow x1={374} y1={88} x2={374} y2={114} width={1.6} /><Note x={200} y={230}>Distance along the track (m)</Note></>;
}

function SameNumber() {
  return <><path d="M30 150H130Q200 150 220 104T300 44H384" fill="none" stroke={tone.frame} strokeWidth="8" strokeOpacity=".5" />
    <circle cx="130" cy="150" r="5" fill={c.ink} /><Mark x={130} y={176}>marker M</Mark><Tram x={232} y={82} s={0.8} /><Mark x={250} y={112} anchor="start" color={tone.tram}>12 m along the</Mark><Mark x={250} y={129} anchor="start" color={tone.tram}>track from M</Mark>
    <path d="M30 34V106M30 34l-4 8M30 34l4 8" fill="none" stroke={c.ink} strokeWidth="1.8" /><Mark x={40} y={44} anchor="start">north</Mark><Line d="M30 106H140" color={c.ink} width={1.8} /><Mark x={36} y={124} anchor="start">origin</Mark><Tram x={142} y={106} s={0.8} color={tone.fault} dash="4 3" /><Mark x={108} y={66} anchor="start" color={tone.fault}>12 m east</Mark></>;
}

function StateAndEvent() {
  return <><Mark x={12} y={20} anchor="start">State: only the newest counts</Mark>{[[60, '10', 40], [150, '12', 42], [280, '11', 41]].map(([x, value, number]) => <g key={x}><Envelope x={x} y={48} color={number === 41 ? tone.late : tone.tram} dash={number === 41 ? '4 3' : undefined} /><Mark x={x} y={78}>{`no. ${number}`}</Mark><Mark x={x} y={95}>{`${value} m`}</Mark></g>)}<Tick x={184} y={48} /><Cross x={314} y={48} tone={tone.late} /><Mark x={330} y={53} anchor="start">too old</Mark>
    <Guide d="M12 112H388" /><Mark x={12} y={136} anchor="start">Event: every crossing counts once</Mark>{[[60, 'C6'], [150, 'C7'], [280, 'C7']].map(([x, id], k) => <g key={x}><Envelope x={x} y={164} color={k === 2 ? tone.late : tone.signal} dash={k === 2 ? '4 3' : undefined} /><Mark x={x} y={194} mono>{id}</Mark></g>)}<Mark x={90} y={169}>+1</Mark><Mark x={180} y={169}>+1</Mark><Mark x={300} y={169} anchor="start">a repeat, +0</Mark></>;
}

function TwoClocks() {
  const wall = time => 60 + time * 700;
  const model = time => 60 + time * 40;
  return <><Mark x={12} y={20} anchor="start">Wall time: when the programs ran</Mark><TimeAxis at={wall} y={70} from={0} to={0.45} ticks={[0, 0.1, 0.3]} unit=" s" /><Envelope x={wall(0.1)} y={50} /><Envelope x={wall(0.3)} y={50} color={tone.signal} /><Arrow x1={wall(0.1) + 14} y1={50} x2={wall(0.3) - 14} y2={50} color={c.muted} /><Mark x={wall(0.2)} y={42}>0.2 s apart</Mark>
    <Mark x={12} y={214} anchor="start">Simulation time: when it happens in the scenario</Mark><TimeAxis at={model} y={170} from={0} to={8} ticks={[0, 5, 8]} unit=" s" color={tone.hub} /><Event x={model(5)} y={170} color={tone.hub} h={22} /><Guide d={`M${wall(0.1)} 98L${model(5) - 4} 138M${wall(0.3)} 98L${model(5) + 4} 138`} color={tone.hub} /><Mark x={model(5) + 14} y={153} anchor="start">crossing C7</Mark></>;
}

function CounterOrder() {
  const lines = { tram: 46, signal: 106, recorder: 166 };
  const dot = (x, name, value, color) => <g key={name + x}><circle cx={x} cy={lines[name]} r="12" fill={c.plot} stroke={color} strokeWidth="2" /><Mark x={x} y={lines[name] + 4.5} mono>{value}</Mark></g>;
  return <>{Object.entries(lines).map(([name, y]) => <g key={name}><Mark x={74} y={y + 5} anchor="end">{name}</Mark><Line d={`M84 ${y}H388`} width={1.8} /></g>)}
    <Arrow x1={166} y1={57} x2={218} y2={95} color={tone.tram} /><Arrow x1={286} y1={117} x2={338} y2={155} color={tone.signal} />
    {dot(110, 'tram', 1, tone.tram)}{dot(158, 'tram', 2, tone.tram)}{dot(122, 'signal', 1, tone.signal)}{dot(226, 'signal', 3, tone.signal)}{dot(278, 'signal', 4, tone.signal)}{dot(136, 'recorder', 1, tone.hub)}{dot(346, 'recorder', 5, tone.hub)}
    <Note x={236} y={204}>Receiving 2 when the own count is 1 gives 3</Note></>;
}

function PacingLine() {
  const x = wall => 60 + wall * 52;
  const y = simulation => 180 - simulation * 14;
  return <><Line d="M60 34V180H380" width={1.6} />{[0, 5, 10].map(value => <Mark key={value} x={52} y={y(value) + 5} anchor="end" color={c.muted} mono>{value}</Mark>)}{[0, 1, 2, 3, 4, 5, 6].map(value => <Mark key={value} x={x(value)} y={198} color={c.muted} mono>{value}</Mark>)}
    <Mark x={12} y={20} anchor="start">Simulation time (s)</Mark><Note x={216} y={218}>Wall time (s)</Note><Line d={`M${x(0)} ${y(0)}L${x(5)} ${y(10)}`} color={tone.hub} width={2.6} /><Dots points={[[x(5), y(10)]]} color={tone.hub} /><Dots points={[[x(5.18), y(10)]]} open color={tone.late} r={5} />
    <Mark x={x(2.4)} y={y(3.1)} anchor="start" color={tone.hub}>2 s for each wall second</Mark><Mark x={x(5.18) + 10} y={y(10) + 5} anchor="start" color={tone.late}>0.18 s</Mark><Mark x={x(5.18) + 10} y={y(10) + 22} anchor="start" color={tone.late}>late</Mark></>;
}

function PollOrEvent() {
  const at = time => 40 + time * 80;
  return <><Mark x={12} y={20} anchor="start" color={tone.signal}>Event queue: runs at 2.3 s</Mark><TimeAxis at={at} y={72} from={0} to={4.2} ticks={[0, 1, 2, 3, 4]} /><Event x={at(2.3)} y={72} />
    <Mark x={12} y={124} anchor="start" color={tone.tram}>Stepped: looks once a second</Mark><TimeAxis at={at} y={176} from={0} to={4.2} ticks={[0, 1, 2, 3, 4]} />{[0, 1, 2, 3, 4].map(time => <Event key={time} x={at(time)} y={176} h={20} open={time !== 3} color={tone.tram} />)}<Guide d={`M${at(2.3)} 78V174`} color={tone.signal} /><Span x1={at(2.3)} y1={146} x2={at(3) - 8} y2={146} color={tone.late} /><Mark x={at(3) + 12} y={150} anchor="start" color={tone.late}>0.7 s later</Mark><Note x={200} y={218}>Simulation time (s)</Note></>;
}

function PhaseOrder() {
  const row = (y, title, first, second, state) => { const color = text => text === 'tram enters' ? tone.tram : tone.signal; return <g><Mark x={12} y={y} anchor="start">{title}</Mark><Block x={12} y={y + 12} w={122} h={30} color={color(first)} /><Mark x={73} y={y + 32}>{first}</Mark><Arrow x1={138} y1={y + 27} x2={158} y2={y + 27} color={c.muted} /><Block x={162} y={y + 12} w={122} h={30} color={color(second)} /><Mark x={223} y={y + 32}>{second}</Mark><Signal x={318} y={y + 50} state={state} /><Mark x={336} y={y + 32} anchor="start" color={state === 'go' ? tone.fault : c.ink}>{state === 'go' ? 'go!' : 'stop'}</Mark></g>; };
  return <>{row(22, 'Occupancy first', 'tram enters', 'signal reads', 'stop')}{row(106, 'Signal first', 'signal reads', 'tram enters', 'go')}<Note x={200} y={178}>All four happen at 3 s. Only the order differs.</Note></>;
}

function SilenceLooksTheSame() {
  return <>{[[68, 'request lost'], [200, 'reply lost'], [332, 'just slow']].map(([x, title], k) => { const [a, b] = [x - 36, x + 36]; return <g key={title}><Mark x={x} y={20}>{title}</Mark><Line d={`M${a} 36V150M${b} 36V150`} width={1.8} /><Send x1={a} y1={46} x2={b} y2={62} lost={k === 0} />{k > 0 && <><circle cx={b} cy="70" r="5" fill={tone.signal} /><Send x1={b} y1={k === 1 ? 78 : 118} x2={a} y2={k === 1 ? 94 : 142} color={tone.signal} lost={k === 1} /></>}<Guide d={`M${a - 14} 112H${a + 14}`} color={tone.late} width={2.4} dash="5 3" /></g>; })}
    <Mark x={200} y={176} color={tone.late}>timeout at the dashed mark, all three times</Mark><Note x={200} y={196}>Filled dot: the receiver did the work</Note></>;
}

export default {
  'federation-basics': [192, OneRun],
  'three-parallels': [174, ThreeParallels],
  'live-virtual-constructive': [176, LiveVirtualConstructive],
  'stale-copy': [240, StaleCopy],
  'same-number': [188, SameNumber],
  'state-and-event': [204, StateAndEvent],
  'two-clocks': [226, TwoClocks],
  'counter-order': [214, CounterOrder],
  'pacing-line': [228, PacingLine],
  'poll-or-event': [228, PollOrEvent],
  'phase-order': [188, PhaseOrder],
  'silence-looks-the-same': [206, SilenceLooksTheSame],
};
