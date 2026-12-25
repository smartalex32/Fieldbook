import React from 'react';
import { Arrow, Block, c, Cross, FigurePlot, Guide, Line, Mark, Note, Span } from '../../../components/lab/ModelParts.jsx';
import { drawWaves, intakeExperiment, intakeTrace, queueAt, simulateIntake } from '../labs/models.js';
import { Bay, tone, Truck } from './parts.jsx';

function Simplify() {
  return <>
    <Mark x={92} y={22}>the real depot</Mark><Mark x={306} y={22}>the model</Mark>
    <rect x="8" y="34" width="168" height="126" rx="6" fill="none" stroke={tone.frame} strokeWidth="1.6" />
    <Truck x={40} y={82} color={c.danger} /><Truck x={88} y={82} color={c.secondary} /><Bay x={144} y={82} w={50} h={38} color={c.ink} />
    <Line d="M8 82H176" /><rect x="70" y="118" width="48" height="8" fill={tone.input} fillOpacity=".4" stroke={tone.input} strokeWidth="1.8" /><path d="M94 118V110M82 110H106" stroke={tone.input} strokeWidth="2" /><Note x={94} y={146}>one shared scale</Note>
    <Arrow x1={184} y1={96} x2={216} y2={96} color={c.ink} />
    <rect x="224" y="34" width="168" height="126" rx="6" fill="none" stroke={tone.one} strokeWidth="1.8" strokeDasharray="5 3" />
    {[[30, 45], [80, 40]].map(([arrival, service], k) => <g key={arrival}><circle cx={246} cy={62 + 32 * k} r="7" fill={tone.input} fillOpacity=".4" stroke={tone.input} strokeWidth="1.8" /><Mark x={262} y={67 + 32 * k} anchor="start" mono>{`${arrival} s, ${service} s`}</Mark></g>)}
    <Note x={308} y={122}>arrival, time in bay</Note><Note x={308} y={146}>no colour, no scale</Note>
    <Note x={200} y={186}>Colour cannot change a wait. The shared scale could.</Note>
  </>;
}

function Boundary() {
  return <>
    <rect x="92" y="32" width="208" height="150" rx="10" fill={tone.one} fillOpacity=".04" stroke={tone.one} strokeWidth="1.8" strokeDasharray="6 4" /><Mark x={196} y={22} color={tone.one}>inside the model</Mark>
    <Line d="M8 118H392" /><Truck x={44} y={118} color={c.muted} /><Note x={44} y={78}>public road</Note>
    <Truck x={126} y={118} name="3" color={tone.wait} /><Truck x={174} y={118} name="2" color={tone.wait} /><Bay x={254} y={118} w={62} h={52} name="intake bay"><Truck x={252} y={118} name="1" color={tone.one} /></Bay>
    <Arrow x1={306} y1={106} x2={336} y2={106} color={c.muted} /><Note x={362} y={92}>next</Note><Note x={362} y={110}>process</Note>
    <Guide d="M104 122V152M220 122V152" /><Span x1={104} y1={148} x2={220} y2={148} color={tone.wait} /><Mark x={162} y={172} color={tone.wait}>the wait we count</Mark>
    <Note x={46} y={148}>clock not</Note><Note x={46} y={165}>started</Note>
  </>;
}

// The eighth wave of the lab’s baseline run: one long delay among short waits.
const [wave] = drawWaves({ ...intakeExperiment, replications: 8 }).slice(-1);
const waits = wave.one.trucks.map(({ wait }) => wait);
const mean = waits.reduce((sum, value) => sum + value, 0) / waits.length;

function LongestWait() {
  return <FigurePlot x={46} y={36} w={340} h={128} xDomain={[0.4, 8.6]} yDomain={[0, 100]} xTicks={[1, 2, 3, 4, 5, 6, 7, 8]} yTicks={[0, 50, 100]} xLabel="Truck" yLabel="Wait (s)">{(px, py) => <>
    {waits.map((wait, k) => wait > 0 ? <Block key={k} x={px(k + 1) - 13} y={py(wait)} w={26} h={py(0) - py(wait)} color={wait > 60 ? tone.limit : tone.wait} /> : <Mark key={k} x={px(k + 1)} y={py(0) - 6} mono>0</Mark>)}
    <Guide d={`M${px(0.4)} ${py(60)}H${px(8.6)}`} color={tone.limit} width={2} dash="7 4" /><Mark x={px(0.5)} y={py(60) - 7} anchor="start" color={tone.limit}>limit 60 s</Mark>
    <Guide d={`M${px(0.4)} ${py(mean)}H${px(8.6)}`} color={c.ink} width={1.8} dash="2 4" /><Mark x={px(0.5)} y={py(mean) - 7} anchor="start">{`mean ${mean} s`}</Mark>
    <Mark x={px(8)} y={py(80) - 7} color={tone.limit}>80 s</Mark></>}</FigurePlot>;
}

function Rules() {
  return <>
    <Line d="M8 128H252" /><Truck x={36} y={128} name="4" color={tone.wait} /><Truck x={90} y={128} name="3" color={tone.wait} />
    <Bay x={318} y={78} w={92} h={46} name="bay 1: busy" color={tone.one}><Truck x={316} y={78} name="1" color={tone.one} /></Bay><Line d="M266 78H370" />
    <Bay x={318} y={184} w={92} h={46} name="bay 2: just freed" color={tone.two} /><Line d="M266 184H370" /><Arrow x1={330} y1={168} x2={388} y2={168} color={c.muted} dashed="4 3" /><Note x={320} y={204}>truck 2 has left</Note>
    <path d="M114 118C170 112 196 166 252 168" fill="none" stroke={tone.two} strokeWidth="2.6" /><Arrow x1={250} y1={168} x2={268} y2={168} color={tone.two} width={2.6} />
    <path d="M114 106C176 96 200 64 236 62" fill="none" stroke={c.muted} strokeWidth="1.8" strokeDasharray="4 4" /><Cross x={250} y={62} />
    <Mark x={90} y={94}>first in line</Mark><Note x={64} y={152}>one shared line</Note>
  </>;
}

function Snapshot() {
  return <>
    <rect x="118" y="30" width="274" height="162" rx="10" fill={tone.one} fillOpacity=".04" stroke={tone.one} strokeWidth="1.8" strokeDasharray="6 4" /><Mark x={256} y={22} color={tone.one}>state at 30 s: what the model remembers</Mark>
    <Mark x={56} y={22} color={tone.input}>input</Mark><Truck x={52} y={98} name="3" color={tone.input} /><Mark x={56} y={120} color={tone.input}>due at 45 s</Mark><Arrow x1={82} y1={88} x2={112} y2={88} color={tone.input} dashed="4 3" />
    <Line d="M126 98H384" /><Truck x={172} y={98} name="2" color={tone.wait} /><Mark x={172} y={120}>arrived at 30 s</Mark>
    <Bay x={316} y={98} w={70} h={50}><Truck x={314} y={98} name="1" color={tone.one} /></Bay><Mark x={316} y={120}>free at 80 s</Mark>
    <Mark x={256} y={148}>first in line: truck 2</Mark>
    <g><circle cx="150" cy="172" r="10" fill={c.plot} stroke={c.ink} strokeWidth="2" /><path d="M150 172V165M150 172H155" stroke={c.ink} strokeWidth="1.8" /></g><Mark x={168} y={177} anchor="start">clock 30 s</Mark>
    <Note x={56} y={156}>parameter</Note><Mark x={56} y={176} color={tone.input}>1 bay staffed</Mark>
  </>;
}

const trace = simulateIntake(intakeTrace.arrivals, intakeTrace.durations, 1);
const counts = [0, 30, 80, 125, 165].map(time => [time, queueAt(trace.trucks, time, 1).waiting.length]);

function CountOrTimes() {
  const x = time => 46 + time * 1.7;
  return <>
    <Mark x={12} y={20} anchor="start">How many are in line</Mark>
    {[0, 1, 2].map(n => <g key={n}><Guide d={`M46 ${84 - 24 * n}H386`} color={c.grid} dash="none" width={1.2} /><Mark x={38} y={89 - 24 * n} anchor="end" mono>{n}</Mark></g>)}
    <Line d={`M${x(0)} ${84 - 24 * counts[0][1]}` + counts.map(([, n], k) => `V${84 - 24 * n}H${x(counts[k + 1]?.[0] ?? 200)}`).join('')} color={c.ink} width={2.6} />
    <Mark x={12} y={118} anchor="start">Who waited, and how long</Mark>
    {trace.trucks.map(({ arrival, start, wait }, k) => <g key={k}><Mark x={38} y={143 + 22 * k} anchor="end" mono>{k + 1}</Mark>{wait > 0 ? <><Block x={x(arrival)} y={130 + 22 * k} w={x(start) - x(arrival)} h={16} color={tone.wait} dash="4 3" open /><Mark x={x(start) + 8} y={143 + 22 * k} anchor="start">{`${wait} s`}</Mark></> : <Mark x={x(arrival) + 2} y={143 + 22 * k} anchor="start">no wait</Mark>}</g>)}
    {[0, 50, 100, 150, 200].map(time => <Mark key={time} x={x(time)} y={234} color={c.muted} mono>{time}</Mark>)}<Line d={`M${x(0)} 216H${x(200)}`} width={1.5} /><Note x={216} y={254}>Time (s)</Note>
  </>;
}

export default {
  'purposeful-simplification': [200, Simplify],
  'intended-use': [196, Boundary],
  'longest-wait': [212, LongestWait],
  'depot-rules': [216, Rules],
  'conceptual-models': [204, Snapshot],
  'count-or-times': [264, CountOrTimes],
};
