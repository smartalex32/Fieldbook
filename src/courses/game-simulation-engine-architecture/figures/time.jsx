import React from 'react';
import { c, Cross, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Curve, FigurePlot } from '../../../components/lab/FigurePlot.jsx';
import { dice, frameLoop, overload } from '../labs/clocks.js';
import { Bar, Bundle, Cart, Depot, Dot, Floor, Head, Line, Ray, Reeds, Scale, Screen, Span, Text, tone, Worker } from '../parts.jsx';

function TickAndFrames() {
  const frames = Array.from({ length: 17 }, (_, index) => index * 25);
  return <FigurePlot x={52} y={40} w={326} h={126} xDomain={[0, 400]} yDomain={[0, 4]} xTicks={[0, 100, 200, 300, 400]} yTicks={[0, 1, 2, 3, 4]} yLabel="Tile" xLabel="Time (ms)">
    {(px, py) => <>
      <path d={[0, 1, 2, 3].map(tile => `M${px(tile * 100)} ${py(tile)}H${px(tile * 100 + 100)}`).join('')} stroke={tone.world} strokeWidth="4" fill="none" />
      {[1, 2, 3, 4].map(tile => <Dot key={tile} x={px(tile * 100)} y={py(tile)} r={6} />)}
      {frames.map(time => <Dot key={time} x={px(time)} y={py(Math.max(0, time / 100 - 1))} r={3.4} tone={tone.view} />)}
      <Text x={px(12)} y={py(3.35)} anchor="start" tone={tone.world}>state: jumps at each tick</Text>
      <Text x={px(212)} y={py(0.45)} anchor="start" tone={tone.view}>pictures: 40 a second</Text>
    </>}
  </FigurePlot>;
}

function StateRecord() {
  const row = (y, patch, loaded, stored) => <g>
    <Floor y={y} /><Reeds x={52} ground={y} count={7} height={34} />
    {Array.from({ length: patch }, (_, k) => <Bundle key={k} x={96} y={y - 8 - k * 13} />)}
    <Worker x={loaded ? 196 : 262} ground={y} loaded={loaded} />
    <Depot x={334} ground={y} />{Array.from({ length: stored }, (_, k) => <Bundle key={k} x={322 + k % 2 * 23} y={y - 7 - Math.floor(k / 2) * 11} scale={0.85} />)}
  </g>;
  return <>
    <Head y={16}>Before the tick</Head>{row(72, 2, true, 3)}
    <Text x={96} y={92}>2 on the patch</Text><Text x={196} y={92}>1 carried</Text><Text x={334} y={92}>3 stored</Text>
    <Head y={126}>After the tick</Head>{row(182, 2, false, 4)}
    <Text x={96} y={202}>2 on the patch</Text><Text x={226} y={202}>0 carried</Text><Text x={334} y={202}>4 stored</Text>
  </>;
}

function TwoPaces() {
  const x = value => 14 + value * 368;
  const marks = (count, y, colour, h) => <path d={Array.from({ length: count + 1 }, (_, k) => `M${x(k / count).toFixed(1)} ${y}v${h}`).join('')} stroke={colour} strokeWidth={count > 20 ? 2 : 5} />;
  return <>
    <Head y={18}>Orchard planner: 4 ticks a second</Head>{marks(4, 28, tone.world, 22)}
    <Head y={80}>Action game: 60 ticks a second</Head>{marks(60, 90, tone.world, 22)}
    <Head y={142}>Pictures for both: 60 a second</Head>{marks(60, 152, tone.view, 22)}
    <Scale at={x} from={0} to={1} y={190} ticks={[0.25, 0.5, 0.75]} label="seconds" />
  </>;
}

const twoFrames = frameLoop([13, 35]);
function ClockReads() {
  const x = value => 14 + value * 7.3;
  return <>
    <Head y={18}>One update as long as the wait</Head>
    <Bar x={x(0)} y={28} w={x(13) - x(0)} tone={tone.view}>13 ms</Bar><Bar x={x(13)} y={28} w={x(48) - x(13)} tone={tone.view}>35 ms</Bar>
    <Head y={84}>Fixed ticks of 10 ms</Head>
    {[0, 1, 2, 3].map(tick => <Bar key={tick} x={x(tick * 10)} y={94} w={x(10) - x(0)} strong={tick === 0}>{tick === 0 ? 'tick 1' : 'tick ' + (tick + 1)}</Bar>)}
    <Bar x={x(40)} y={94} w={x(8) - x(0)} tone={tone.stock} dash="4 3">8 left</Bar>
    {[0, 13, 48].flatMap(at => [[24, 62], [120, 134]].map(([top, bottom]) => <Line key={at + '-' + top} from={[x(at), top]} to={[x(at), bottom]} tone={tone.view} dash="4 4" />))}
    <Scale at={x} from={0} to={51} y={136} ticks={[0, 13, 48]} format={value => value + ' ms'} label="when the screen asks for a picture" />
  </>;
}

function GateMissed() {
  const row = (y, name, places, colour) => <g>
    <Head y={y - 40}>{name}</Head><Floor y={y} /><rect x="196" y={y - 34} width="7" height="34" fill={tone.rest} />
    {places.map((x, k) => <Cart key={x} x={x} ground={y} tone={colour} faint={k < places.length - 1} />)}
  </g>;
  return <>
    {row(64, 'One long step', [70, 300], tone.bad)}<Ray from={[96, 30]} to={[272, 30]} tone={tone.bad} dash="5 4" /><Cross x={362} y={42} />
    {row(152, 'Four short steps', [70, 122, 176], tone.good)}<Tick x={362} y={130} />
    <Text x={226} y={134} anchor="start" tone={tone.good}>contact is found</Text>
  </>;
}

const steady = frameLoop(Array(9).fill(1000 / 60));
function TicksPerFrame() {
  const x = index => 26 + index * 41;
  return <>
    <Head y={18}>Ticks run in each picture at 60 a second</Head>
    {steady.map((frame, index) => <g key={index}>
      {Array.from({ length: frame.ran }, (_, k) => <rect key={k} x={x(index) - 13} y={74 - k * 26} width="26" height="22" rx="3" fill={tone.world} fillOpacity=".35" stroke={tone.world} strokeWidth="1.6" />)}
      <Text x={x(index)} y={116} tone={c.muted}>{index + 1}</Text>
      <rect x={x(index) - 13} y={160 - frame.residual * 2.6} width="26" height={Math.max(1, frame.residual * 2.6)} fill={tone.stock} fillOpacity=".45" stroke={tone.stock} strokeWidth="1.4" />
    </g>)}
    <Floor y={98} /><Floor y={160} /><Head y={180} tone={tone.stock}>time left over, 0 to 10 ms</Head>
  </>;
}

function UnevenPacing() {
  const x = value => 20 + value * 2.95;
  const row = (y, times, colour, name) => <g>
    <Head y={y - 22}>{name}</Head><Line from={[x(0), y]} to={[x(120), y]} tone={c.grid} />{times.map(at => <Dot key={at} x={x(at)} y={y} r={6} tone={colour} />)}
  </g>;
  const uneven = [0, 5, 30, 35, 60, 65, 90, 95, 120];
  return <>
    {row(40, Array.from({ length: 9 }, (_, k) => k * 15), tone.good, 'A picture every 15 ms')}{row(104, uneven, tone.bad, 'Waits of 5 ms and 25 ms in turn')}
    <Scale at={x} from={0} to={120} y={138} ticks={[0, 30, 60, 90, 120]} format={value => value + ' ms'} />
    <Text x={8} y={184} anchor="start">Eight waits in 120 ms in both rows: 15 ms on average.</Text>
  </>;
}

function Balance() {
  const x = value => 14 + value * 9.2;
  const [first, second] = twoFrames;
  return <>
    <Head y={18}>First picture: 13 ms come in</Head>
    <Bar x={x(0)} y={28} w={x(10) - x(0)} strong>1 tick</Bar><Bar x={x(10)} y={28} w={x(first.residual) - x(0)} tone={tone.stock} /><Text x={x(13) + 8} y={44} anchor="start" tone={tone.stock}>{first.residual} ms stay</Text>
    <Head y={86}>Second picture: 3 ms were there, 35 ms come in</Head>
    <Bar x={x(0)} y={96} w={x(3) - x(0)} tone={tone.stock} strong /><Bar x={x(3)} y={96} w={x(38) - x(3)} tone={tone.view}>35 ms</Bar>
    {[0, 1, 2].map(tick => <Bar key={tick} x={x(tick * 10)} y={126} w={x(10) - x(0)} strong>1 tick</Bar>)}<Bar x={x(30)} y={126} w={x(second.residual) - x(0)} tone={tone.stock}>8 ms stay</Bar>
    <Scale at={x} from={0} to={40} y={162} ticks={[0, 10, 20, 30, 40]} format={value => value + ' ms'} />
  </>;
}

const free = overload({ cost: 12 });
const capped = overload({ cost: 12, limit: 2 });
function Overload() {
  return <FigurePlot x={52} y={36} w={324} h={134} xDomain={[0.4, 8.6]} yDomain={[0, 150]} xTicks={[1, 2, 3, 4, 5, 6, 7, 8]} yTicks={[0, 50, 100, 150]} xLabel="Picture" yLabel="Time for one picture (ms)">
    {(px, py) => <>{free.map((frame, k) => <g key={k}>
      <rect x={px(k + 1) - 14} y={py(frame.length)} width="13" height={py(0) - py(frame.length)} fill={tone.bad} fillOpacity=".5" stroke={tone.bad} />
      <rect x={px(k + 1) + 1} y={py(capped[k].length)} width="13" height={py(0) - py(capped[k].length)} fill={tone.good} fillOpacity=".5" stroke={tone.good} />
    </g>)}<Text x={px(0.7)} y={py(118)} anchor="start" tone={tone.bad}>every tick is caught up</Text><Text x={px(0.7)} y={py(96)} anchor="start" tone={tone.good}>at most 2 ticks</Text></>}
  </FigurePlot>;
}

function BlendSamples() {
  const x = value => 30 + (value - 15) * 17;
  return <>
    <Floor y={92} /><Worker x={x(20)} ground={92} faint /><Worker x={x(30)} ground={92} /><Worker x={x(25)} ground={92} tone={tone.view} />
    <Text x={x(20)} y={34} tone={tone.world}>tick 2</Text><Text x={x(30)} y={34} tone={tone.world}>tick 3</Text><Text x={x(25)} y={18} tone={tone.view}>drawn</Text>
    <Line from={[x(25), 24]} to={[x(25), 42]} tone={tone.view} />
    <Scale at={x} from={15} to={36} y={104} ticks={[20, 25, 30]} format={value => value + ' mm'} />
    <Span x1={x(20)} x2={x(25)} y={146} tone={tone.view} label="half of the way" below />
    <Text x={8} y={186} anchor="start">5 ms are left of a 10 ms tick, so the blend is 0.5.</Text>
  </>;
}

function Overshoot() {
  const real = [[0, 0], [30, 30], [60, 30]];
  return <FigurePlot x={52} y={36} w={326} h={130} xDomain={[0, 60]} yDomain={[0, 50]} xTicks={[0, 10, 20, 30, 40, 50, 60]} yTicks={[0, 20, 40]} xLabel="Time (ms)" yLabel="Position (mm)">
    {(px, py) => <>
      <Curve points={real} px={px} py={py} tone={tone.world} width={3} /><Curve points={[[30, 30], [40, 40], [40, 30]]} px={px} py={py} tone={tone.view} width={2.6} dash="5 4" />
      {[0, 10, 20, 30, 40, 50, 60].map(at => <Dot key={at} x={px(at)} y={py(Math.min(30, at))} r={4.5} />)}
      <Dot x={px(40)} y={py(40)} r={5} tone={tone.view} open /><Text x={px(41.5)} y={py(43)} anchor="start" tone={tone.view}>guess goes on</Text><Text x={px(42)} y={py(20)} anchor="start" tone={tone.world}>worker stopped</Text>
    </>}
  </FigurePlot>;
}

const token = (x, y, number, tile, colour = tone.ask) => <g><rect x={x} y={y} width="104" height="28" rx="14" fill={colour} fillOpacity=".15" stroke={colour} strokeWidth="1.8" /><circle cx={x + 15} cy={y + 14} r="10.5" fill={c.plot} stroke={colour} strokeWidth="1.6" /><Text x={x + 15} y={y + 18.5}>{number}</Text><Text x={x + 63} y={y + 18.5}>to tile {tile}</Text></g>;
function CommandOrder() {
  return <>
    <Head y={18}>As they arrive</Head>{token(8, 30, 7, 23)}{token(8, 66, 4, 25)}
    <Head x={148} y={18}>At tick 4, sorted</Head>{token(148, 30, 4, 25, tone.rest)}{token(148, 66, 7, 23)}
    <Ray from={[114, 44]} to={[146, 76]} /><Ray from={[114, 80]} to={[146, 48]} />
    <Text x={262} y={49} anchor="start" tone={c.muted}>replaced</Text><Text x={262} y={85} anchor="start" tone={tone.ask}>this one counts</Text>
    <Floor x1={60} x2={340} y={168} />{[23, 24, 25].map((tile, k) => <g key={tile}><path d={`M${106 + k * 94} 162v12`} stroke={c.axis} strokeWidth="2" /><Text x={106 + k * 94} y={190}>{tile}</Text></g>)}
    <Worker x={200} ground={168} /><Ray from={[182, 146]} to={[116, 146]} tone={tone.world} width={3} />
  </>;
}

function EventFans() {
  return <>
    <Depot x={62} ground={112} scale={1.15} /><Bundle x={62} y={100} /><Worker x={110} ground={112} /><Text x={70} y={136}>bundle stored</Text>
    <Dot x={176} y={86} r={7} tone={tone.good} /><Line from={[130, 86]} to={[168, 86]} tone={tone.good} />
    {[34, 92, 150].map(y => <Ray key={y} from={[184, 86]} to={[246, y]} tone={tone.good} />)}
    <Screen x={256} y={14} w={54} h={38}><Text x={27} y={24} size={15}>13</Text></Screen><Text x={320} y={38} anchor="start">counter</Text>
    <path d="M262 85h9l12 -9v32l-12 -9h-9Z" fill={tone.view} fillOpacity=".3" stroke={tone.view} strokeWidth="2" strokeLinejoin="round" /><path d="M290 84q7 8 0 16M297 79q12 13 0 26" fill="none" stroke={tone.view} strokeWidth="2" strokeLinecap="round" /><Text x={320} y={97} anchor="start">sound</Text>
    <path d="M260 130h34l10 10v32h-44Z" fill={c.plot} stroke={tone.view} strokeWidth="2" /><path d="M268 146h26M268 154h26M268 162h18" stroke={c.axis} strokeWidth="2" /><Text x={320} y={156} anchor="start">log</Text>
  </>;
}

const roll = dice(7);
const rolls = Array.from({ length: 6 }, roll);
function SeparateDice() {
  const die = (x, y, value, colour, key) => <g key={key}><rect x={x} y={y} width="28" height="28" rx="5" fill={colour} fillOpacity=".22" stroke={colour} strokeWidth="1.8" /><Text x={x + 14} y={y + 19} size={15}>{value}</Text></g>;
  return <>
    <Head y={18}>No splash on the screen</Head>{rolls.slice(0, 4).map((value, k) => die(14 + k * 36, 28, value, tone.world, k))}<Text x={250} y={47} anchor="start" tone={tone.world}>all for harvests</Text>
    <Head y={84}>Splash takes from the same list</Head>{rolls.map((value, k) => die(14 + k * 36, 94, value, k % 2 ? tone.view : tone.world, k))}<Text x={250} y={113} anchor="start" tone={tone.bad}>harvests changed</Text>
    <Head y={150}>Splash has its own list</Head>{rolls.slice(0, 4).map((value, k) => die(14 + k * 36, 160, value, tone.world, k))}<Text x={250} y={179} anchor="start" tone={tone.good}>harvests the same</Text>
  </>;
}

export default {
  'why-a-world-needs-a-clock': [212, TickAndFrames],
  'state-record': [212, StateRecord],
  'two-paces': [232, TwoPaces],
  'ticks-and-frames': [180, ClockReads],
  'gate-missed': [162, GateMissed],
  'ticks-per-frame': [190, TicksPerFrame],
  'uneven-pacing': [194, UnevenPacing],
  'clock-accumulator': [190, Balance],
  'overload-spiral': [214, Overload],
  'blend-samples': [196, BlendSamples],
  'predict-overshoot': [212, Overshoot],
  'commands-and-events': [198, CommandOrder],
  'event-fans-out': [184, EventFans],
  'separate-dice': [198, SeparateDice],
};
