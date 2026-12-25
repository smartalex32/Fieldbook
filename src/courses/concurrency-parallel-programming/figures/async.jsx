import React from 'react';
import { Arrow, Cross, Curve, FigurePlot, Knot, Lanes, Mark, Moment, Note, Slot, Slots, Span, tone } from './parts.jsx';

function QueueWithLimit() {
  return <>
    <Slot x={8} y={52} w={78} h={40} tone={tone.a} mono={false}>stations</Slot><Arrow x1={88} y1={72} x2={112} y2={72} color={tone.a} />
    <Slots x={118} y={56} w={21} h={32} items={Array.from({ length: 8 }, () => ({ v: '', tone: tone.a, strong: true }))} /><rect x="116" y="53" width="172" height="38" rx="4" fill="none" stroke={tone.hold} strokeWidth="2.6" />
    <Mark x={202} y={42} color={tone.hold}>8 places, all full</Mark><Arrow x1={291} y1={72} x2={313} y2={72} color={tone.good} /><Slot x={318} y={52} w={74} h={40} tone={tone.good} strong mono={false}>writer</Slot>
    <path d="M202 94v34H47V100" fill="none" stroke={tone.hold} strokeWidth="2.4" strokeDasharray="6 4" /><path d="M47 94l-6 10h12Z" fill={tone.hold} />
    <Mark x={124} y={146} color={tone.hold}>full: wait, or be refused</Mark><Note x={47} y={42}>offer</Note><Note x={355} y={42}>takes</Note>
  </>;
}

function OneOwner() {
  return <>
    <Slot x={8} y={30} w={72} h={32} tone={tone.a} mono={false}>worker A</Slot><Slot x={8} y={92} w={72} h={32} tone={tone.b} mono={false}>worker B</Slot>
    <Arrow x1={82} y1={46} x2={116} y2={68} color={tone.a} /><Arrow x1={82} y1={108} x2={116} y2={86} color={tone.b} />
    <Mark x={176} y={48}>mailbox</Mark><Slots x={122} y={62} w={36} h={30} items={[{ v: 14, tone: tone.b }, { v: 13, tone: tone.a }, { v: 12, tone: tone.a }]} /><Arrow x1={234} y1={77} x2={262} y2={77} color={tone.good} />
    <rect x="268" y="30" width="124" height="94" rx="8" fill={tone.good} fillOpacity=".08" stroke={tone.good} strokeWidth="2.2" /><Mark x={330} y={20} color={tone.good}>station North</Mark>
    <Knot x={330} y={62} r={17} tone={tone.good} strong>1</Knot><Mark x={330} y={98}>newest: 11</Mark><Note x={330} y={115}>only it writes here</Note>
    <Note x={176} y={112}>one message</Note><Note x={176} y={129}>at a time</Note>
  </>;
}

function BurstBudget() {
  return <FigurePlot x={50} y={26} w={334} h={134} xDomain={[0, 2]} yDomain={[0, 130]} xTicks={[0, 0.5, 1, 1.5, 2]} yTicks={[0, 40, 80, 120]} xLabel="seconds of the burst" yLabel="records waiting">
    {(px, py) => <>
      <path d={`M${px(80 / 60)} ${py(80)}L${px(2)} ${py(120)}V${py(80)}Z`} fill={tone.bad} fillOpacity=".25" />
      <Curve points={[[0, 0], [2, 120]]} px={px} py={py} tone={tone.a} /><line x1={px(0)} x2={px(2)} y1={py(80)} y2={py(80)} stroke={tone.hold} strokeWidth="2.2" strokeDasharray="6 4" />
      <Mark x={px(0.04)} y={py(80) - 7} anchor="start" color={tone.hold}>the queue holds 80</Mark><Mark x={px(1.38)} y={py(108)} anchor="end" color={tone.bad}>40 do not fit</Mark>
      <Mark x={px(0.98)} y={py(26)} anchor="start">160 in, 100 out</Mark><Note x={px(0.98)} y={py(26) + 17} anchor="start">60 more each second</Note>
    </>}
  </FigurePlot>;
}

function FreshestOrEvery() {
  const message = (name, color, extra) => ({ v: name, tone: color, ...extra });
  return <>
    <Mark x={8} y={18} anchor="start">Messages, first on the left (N is North, S is South)</Mark><Slots x={8} y={28} w={56} gap={8} items={[message('N 12', tone.a), message('S 4', tone.b), message('N 13', tone.a), message('N 14', tone.a)]} />
    <Mark x={8} y={98} anchor="start">Live view keeps the newest of each</Mark><Slots x={8} y={108} w={56} gap={8} items={[message('N 12', tone.rest, { dash: true }), message('S 4', tone.b, { strong: true }), message('N 13', tone.rest, { dash: true }), message('N 14', tone.a, { strong: true })]} />
    <Note x={272} y={128} anchor="start">2 shown, 2 skipped</Note>
    <Mark x={8} y={168} anchor="start">Archive keeps every accepted message</Mark><Slots x={8} y={178} w={56} gap={8} items={[message('N 12', tone.a, { strong: true }), message('S 4', tone.b, { strong: true }), message('N 13', tone.a, { strong: true }), message('N 14', tone.a, { strong: true })]} /><Note x={272} y={198} anchor="start">4 written</Note>
  </>;
}

function LoopOrder() {
  return <>
    <Mark x={72} y={18}>ready tasks</Mark><Slot x={12} y={28} w={120} h={30} tone={tone.b}>timer</Slot><Slot x={12} y={62} w={120} h={30} tone={tone.rest} dash mono={false}>next click</Slot>
    <Mark x={200} y={18} color={tone.a}>running</Mark><Knot x={200} y={62} r={32} tone={tone.a} strong>packet</Knot>
    <Mark x={328} y={18}>microtasks</Mark><Slot x={268} y={28} w={120} h={30} tone={tone.hold} strong>reaction</Slot><Slot x={268} y={62} w={120} h={30} tone={tone.rest} dash />
    <Mark x={8} y={128} anchor="start">Order on the one thread</Mark>
    <Lanes x={8} w={384} y={138} end={9} lanes={[['', tone.a, [[0, 3, 'packet']]]]} /><Span x={137} y={138} w={126} color={tone.hold} strong>reaction</Span><Span x={265} y={138} w={126} color={tone.b}>timer</Span>
    <Note x={200} y={184}>the timer waits until the microtask list is empty</Note>
  </>;
}

function ResultHandle() {
  return <>
    <Lanes x={62} w={328} y={28} end={8} row={74} lanes={[['caller', tone.a, [[0, 1.5, 'start'], [1.5, 5, 'other work'], [6, 8, 'use 290 K', 'good']]], ['worker', tone.b, [[1.5, 5.5, 'decodes the packet']]]]} />
    <Span x={150} y={62} w={136} h={24} color={tone.hold} wait>promise: pending</Span><Span x={290} y={62} w={100} h={24} color={tone.good}>290 K</Span>
    <Arrow x1={288} y1={102} x2={302} y2={88} color={tone.good} /><Arrow x1={322} y1={62} x2={332} y2={56} color={tone.good} /><Note x={200} y={148}>the caller holds a promise until the value is there</Note>
  </>;
}

function ClickWaits() {
  return <>
    <Mark x={8} y={14} anchor="start">Parse on the main thread</Mark>
    <Lanes x={62} w={320} y={48} end={120} lanes={[['main', tone.a, [[0, 90, 'parse for 90 ms'], [90, 105, 'click', 'good']]]]} /><Moment x={62 + 20 * 320 / 120} y1={42} y2={76} color={tone.bad} anchor="start" dx={-4}>click at 20 ms</Moment><Mark x={390} y={92} anchor="end" color={tone.bad}>handled after 70 ms</Mark>
    <Mark x={8} y={118} anchor="start">Parse in a worker</Mark>
    <Lanes x={62} w={320} y={152} end={120} row={32} lanes={[['main', tone.a, [[0, 4, ''], [20, 35, 'click', 'good']]], ['worker', tone.b, [[4, 94, 'parse for 90 ms']]]]} ticks={[0, 30, 60, 90, 120]} unit="milliseconds" /><Moment x={62 + 20 * 320 / 120} y1={146} y2={178} color={tone.good} anchor="start" dx={-4}>click at 20 ms: handled at once</Moment>
  </>;
}

function ScopeWaits() {
  return <>
    <rect x="62" y="30" width="262" height="112" rx="8" fill={tone.hold} fillOpacity=".06" stroke={tone.hold} strokeWidth="2.2" /><Mark x={66} y={20} anchor="start" color={tone.hold}>scope</Mark>
    <Lanes x={68} w={320} y={44} end={10} row={46} lanes={[['North', tone.a, [[0, 3, 'fetches'], [3, 4.4, 'fails', 'bad']]], ['South', tone.b, [[0, 4.4, 'fetches'], [4.4, 7.6, 'cleans up', 'hold']]]]} />
    <Arrow x1={209} y1={72} x2={209} y2={88} color={tone.bad} /><Note x={218} y={84} anchor="start">asks it to stop</Note>
    <Arrow x1={326} y1={86} x2={350} y2={86} color={tone.good} /><Mark x={374} y={66} color={tone.good}>caller</Mark><Mark x={374} y={96} color={tone.good}>hears</Mark>
    <Note x={194} y={162}>the scope ends only after both children have ended</Note>
  </>;
}

function AskThenEnd() {
  return <>
    <Lanes x={62} w={328} y={34} end={2200} lanes={[['child', tone.b, [[0, 100, ''], [100, 2000, 'still using the buffer', 'hold']]], ['buffer', tone.a, [[0, 2000, 'must stay'], [2000, 2200, '', 'good']]]]} ticks={[0, 1000, 2000]} unit="milliseconds" />
    <Moment x={62 + 100 * 0.149} y1={26} y2={96} color={tone.bad} anchor="start" dx={-10}>100: asked to stop</Moment><Moment x={62 + 2000 * 0.149} y1={26} y2={96} color={tone.good} anchor="end" dx={26}>2000: has stopped</Moment>
  </>;
}

function LateAnswer() {
  return <>
    <Moment x={62 + 2 * 32.8} y1={22} y2={66} color={tone.b}>user picks South</Moment>
    <Lanes x={62} w={328} y={28} end={10} lanes={[['North', tone.a, [[0, 8, 'asked first, answers late']]], ['South', tone.b, [[2, 5, 'asked second']]], ['screen', tone.b, [[0, 5, 'loading', 'wait'], [5, 10, 'South data', 'good']]]]} />
    <Arrow x1={226} y1={82} x2={226} y2={98} color={tone.good} />
    <Cross x={336} y={80} /><Arrow x1={325} y1={56} x2={333} y2={70} color={tone.bad} /><Note x={348} y={84} anchor="start">too old</Note>
  </>;
}

export default {
  'conc-message-passing-backpressure': [156, QueueWithLimit],
  'one-owner': [138, OneOwner],
  'burst-budget': [204, BurstBudget],
  'freshest-or-every': [218, FreshestOrEvery],
  'conc-async-event-loops': [194, LoopOrder],
  'result-handle': [158, ResultHandle],
  'click-waits': [256, ClickWaits],
  'conc-structured-concurrency': [172, ScopeWaits],
  'ask-then-end': [148, AskThenEnd],
  'late-answer': [142, LateAnswer],
};
