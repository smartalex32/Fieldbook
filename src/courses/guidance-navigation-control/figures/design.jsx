import React from 'react';
import { feederPlans, observerError, placedPoles, regulatorCost } from '../labs/plants.js';
import { Area, Arrow, Box, c, Curve, FigurePlot, Ground, Label, RoverSide, Route, samples, Tag, Target, Tick, tone, Wire } from './parts.jsx';

function ForceChain() {
  const link = (x, name, points, color) => <g>
    <FigurePlot x={x} y={104} w={92} h={62} xDomain={[0, 4]} yDomain={[0, 1.15]}>{(px, py) => <Curve points={points} px={px} py={py} tone={color} width={3} />}</FigurePlot>
    <Label x={x + 46} y={188} size={13} tone={color}>{name}</Label>
  </g>;
  return <>
    <Ground x1={12} x2={388} y={66} />
    <RoverSide x={150} ground={66} mast={false} />
    <Arrow x1={188} y1={42} x2={262} y2={42} color={tone.wanted} width={3.4} />
    <Label x={272} y={47} anchor="start" size={13} tone={tone.wanted}>one steady push</Label>
    {link(14, 'push', [[0, 0.7], [4, 0.7]], tone.wanted)}
    <Arrow x1={114} y1={136} x2={146} y2={136} />
    {link(154, 'speed', [[0, 0], [4, 1]], tone.body)}
    <Arrow x1={254} y1={136} x2={286} y2={136} />
    {link(294, 'position', samples(t => t * t / 16, 0, 4), tone.second)}
    <Label x={130} y={210} size={13} tone={c.muted}>adds up to</Label><Label x={270} y={210} size={13} tone={c.muted}>adds up to</Label>
  </>;
}

function SpeedFromPositions() {
  return <FigurePlot x={48} y={34} w={332} h={156} xDomain={[0, 3.2]} yDomain={[0, 4.6]} xTicks={[0, 1, 2, 3]} yTicks={[0, 1, 2, 3, 4]} yLabel="Position reading (m)" xLabel="Time (s)">{(px, py) => <>
    <Curve points={[[0, 1], [3.2, 4.2]]} px={px} py={py} dash="6 4" />
    {[0, 1, 2, 3].map(t => <circle key={t} cx={px(t)} cy={py(1 + t)} r="6" fill={c.plot} stroke={tone.sensed} strokeWidth="3" />)}
    <path d={`M${px(1)} ${py(2)}H${px(2)}V${py(3)}`} fill="none" stroke={tone.body} strokeWidth="2.4" />
    <Label x={px(1.5)} y={py(2) + 18} size={13}>1 s later</Label>
    <Label x={px(2) + 9} y={py(2.4)} anchor="start" size={13}>1 m farther</Label>
    <Label x={px(2) + 9} y={py(1.1)} anchor="start" size={13} tone={tone.body}>so about 1 m/s</Label>
    <Label x={px(0.1)} y={py(3.9)} anchor="start" size={13} tone={tone.sensed}>one reading alone</Label>
    <Label x={px(0.1)} y={py(3.45)} anchor="start" size={13} tone={tone.sensed}>shows no speed</Label>
  </>}</FigurePlot>;
}

function QuickOrGentle() {
  const run = (rate, t) => { const state = placedPoles(rate, rate, -1, t); return { position: 1 + state.position, command: state.command }; };
  return <>
    <FigurePlot x={48} y={32} w={332} h={78} xDomain={[0, 6]} yDomain={[0, 1.15]} yTicks={[0, 1]} yLabel="Position (m)">{(px, py) => <>
      <Curve points={[[0, 1], [6, 1]]} px={px} py={py} tone={tone.wanted} dash="5 4" />
      <Curve points={samples(t => run(2.5, t).position, 0, 6)} px={px} py={py} width={3} />
      <Curve points={samples(t => run(1, t).position, 0, 6)} px={px} py={py} tone={tone.second} width={3} dash="8 4" />
      <Label x={px(1.12)} y={py(0.6)} anchor="start" size={13} tone={tone.body}>quick</Label><Label x={px(2.6)} y={py(0.42)} anchor="start" size={13} tone={tone.second}>gentle</Label>
    </>}</FigurePlot>
    <FigurePlot x={48} y={146} w={332} h={86} xDomain={[0, 6]} yDomain={[-1.8, 6.5]} xTicks={[0, 2, 4, 6]} yTicks={[0, 4]} yLabel="Command (m/s²)" xLabel="Time (s)">{(px, py) => <>
      <line x1={px(0)} x2={px(6)} y1={py(4)} y2={py(4)} stroke={tone.limit} strokeWidth="2.2" />
      <Curve points={samples(t => run(2.5, t).command, 0, 6)} px={px} py={py} width={3} />
      <Curve points={samples(t => run(1, t).command, 0, 6)} px={px} py={py} tone={tone.second} width={3} dash="8 4" />
      <Label x={px(2)} y={py(4) + 18} anchor="start" size={13} tone={tone.limit}>a limit rules out the quick one</Label>
    </>}</FigurePlot>
  </>;
}

function ReachPlane() {
  return <FigurePlot x={56} y={34} w={318} h={170} xDomain={[-0.1, 1.2]} yDomain={[-0.2, 1.3]} xTicks={[0, [0.5, '0.5'], 1]} yTicks={[0, 1]} yLabel="Speed (m/s)" xLabel="Position (m)">{(px, py) => <>
    <Curve points={samples(t => t, 0, 1).map(([t]) => [t * t / 2, t])} px={px} py={py} tone={tone.wanted} width={3.2} />
    <Curve points={samples(t => t, 0, 1).map(([t]) => [0.5 + t - t * t / 2, 1 - t])} px={px} py={py} tone={tone.fault} width={3.2} />
    <circle cx={px(0)} cy={py(0)} r="6" fill={c.ink} /><Target x={px(1)} y={py(0)} r={6} />
    <circle cx={px(0.5)} cy={py(1)} r="4.5" fill={c.ink} />
    <Label x={px(0.03)} y={py(1.02)} anchor="start" size={13} tone={tone.wanted}>push for 1 s</Label>
    <Label x={px(0.86)} y={py(0.82)} anchor="start" size={13} tone={tone.fault}>brake for 1 s</Label>
    <Label x={px(0.06)} y={py(0.08)} anchor="start" size={13}>start at rest</Label>
    <Label x={px(0.9)} y={py(0.08)} anchor="end" size={13} tone={tone.wanted}>1 m on, at rest</Label>
  </>}</FigurePlot>;
}

function WhichSensor() {
  const panel = (x, title, first, second, note, color, domain, ticks) => <g>
    <Tag x={x} y={18} tone={color}>{title}</Tag>
    <FigurePlot x={x + 22} y={34} w={146} h={112} xDomain={[0, 3]} yDomain={domain} xTicks={[0, 3]} yTicks={ticks} xLabel="Time (s)">{(px, py) => <>
      <Curve points={first} px={px} py={py} width={3.4} />
      <Curve points={second} px={px} py={py} tone={tone.second} width={3} dash="7 5" />
    </>}</FigurePlot>
    <Label x={x + 95} y={206} size={13} tone={color}>{note}</Label>
  </g>;
  return <>
    {panel(8, 'POSITION SENSOR (m)', [[0, 0], [3, 3]], [[0, 2], [3, 5]], 'the starts look different', tone.sensed, [0, 6], [0, 2, 5])}
    {panel(212, 'SPEED SENSOR (m/s)', [[0, 1], [3, 1]], [[0, 1], [3, 1]], 'the starts look the same', tone.fault, [0, 2], [0, 1, 2])}
    <Label x={200} y={230} size={13}>two carts at 1 m/s: one starts at 0 m, one at 2 m</Label>
  </>;
}

function WeakSignal() {
  const noise = [0.6, -0.8, 0.3, 0.9, -0.5, -0.9, 0.7, 0.1, -0.7, 0.8, -0.2, 0.5, -0.6, 0.4];
  const panel = (x, title, size, note, color) => <g>
    <Tag x={x} y={18} tone={color}>{title}</Tag>
    <FigurePlot x={x + 4} y={32} w={174} h={112} xDomain={[0, 13]} yDomain={[-1.5, 5]}>{(px, py) => <>
      <rect x={px(0)} y={py(1)} width={px(13) - px(0)} height={py(-1) - py(1)} fill={c.muted} fillOpacity=".2" />
      <Curve points={[[0, 0], [13, size * 13]]} px={px} py={py} tone={tone.body} width={2.6} />
      {noise.map((n, i) => <circle key={i} cx={px(i)} cy={py(size * i + n)} r="3.4" fill={tone.sensed} />)}
    </>}</FigurePlot>
    <Label x={x + 91} y={168} size={13} tone={color}>{note}</Label>
  </g>;
  return <>
    {panel(8, 'STRONG EFFECT', 0.32, 'stands out from noise', tone.sensed)}
    {panel(212, 'WEAK EFFECT', 0.04, 'lost in the noise', tone.fault)}
    <Label x={200} y={194} size={13} tone={c.muted}>line: the change to find. Dots: readings. Band: noise.</Label>
  </>;
}

function VirtualSpring() {
  const zig = 'M34 74H54L60 62L72 86L84 62L96 86L108 62L114 74H146';
  return <>
    <rect x="22" y="44" width="12" height="104" fill={tone.world} fillOpacity=".4" stroke={tone.world} />
    <Wire d={zig} tone={tone.wanted} width={2.6} />
    <Wire d="M34 116H80M80 104V128M80 104H106M80 128H106M94 108V124M94 116H146" tone={tone.sensed} width={2.6} />
    <rect x="146" y="58" width="84" height="72" rx="6" fill={tone.body} fillOpacity=".2" stroke={tone.body} strokeWidth="2.2" />
    <Label x={188} y={98} size={13}>carriage</Label>
    <line x1="14" x2="392" y1="148" y2="148" stroke={tone.world} strokeWidth="2" />
    {[168, 208].map(x => <circle key={x} cx={x} cy="139" r="8" fill={c.plot} stroke={c.ink} strokeWidth="2.4" />)}
    <Label x={90} y={48} size={13} tone={tone.wanted}>spring: 2 × offset</Label>
    <Label x={88} y={143} size={13} tone={tone.sensed}>damper: 3 × speed</Label>
    <Wire d="M146 160V186M116 160V186" tone={tone.fault} width={1.6} dash="4 3" />
    <Arrow x1={116} y1={194} x2={146} y2={194} color={tone.fault} doubleEnded width={2} head={6} />
    <Label x={156} y={199} anchor="start" size={13} tone={tone.fault}>0.1 m from where it should be</Label>
    <Box x={256} y={46} w={136} h={84} lines={['Command', '−2 × 0.1 − 3 × 0', '= −0.2 m/s²']} tone={tone.wanted} />
  </>;
}

function ObserverLoop() {
  return <>
    <Label x={36} y={84} size={13} tone={tone.wanted}>applied</Label><Label x={36} y={101} size={13} tone={tone.wanted}>input</Label>
    <Route points={[[64, 92], [84, 92], [84, 42], [110, 42]]} color={tone.wanted} /><Route points={[[84, 92], [84, 152], [110, 152]]} color={tone.wanted} />
    <Box x={114} y={18} w={118} h={48} lines={['Real cart', 'speed not seen']} tone={tone.body} />
    <Box x={114} y={128} w={118} h={48} lines={['Copy in software', 'has every state']} tone={tone.sensed} size={13} />
    <Route points={[[234, 42], [336, 42], [336, 68]]} color={tone.body} /><Route points={[[234, 152], [336, 152], [336, 122]]} color={tone.sensed} />
    <Label x={284} y={32} size={13}>reading 3.2 m</Label><Label x={288} y={172} size={13}>predicted 3.0 m</Label>
    <Box x={282} y={72} w={110} h={46} lines={['Gap 0.2 m']} tone={tone.fault} size={13} />
    <Route points={[[280, 95], [173, 95], [173, 124]]} color={tone.fault} />
    <Label x={226} y={86} size={13} tone={tone.fault}>nudge the copy</Label>
    <Label x={200} y={202} size={13} tone={tone.sensed}>the copy’s speed becomes the speed estimate</Label>
  </>;
}

function ObserverCatchesUp() {
  // The real cart rolls at 1 m/s and brakes to 0.5 m/s between 3 s and 4 s. Both copies of the motion get that brake.
  const real = t => 1 - 0.5 * Math.max(0, Math.min(1, t - 3));
  const error = t => observerError(2, t);
  return <>
    <FigurePlot x={48} y={32} w={332} h={96} xDomain={[0, 5]} yDomain={[0, 1.2]} yTicks={[0, [0.5, '0.5'], 1]} yLabel="Speed (m/s)">{(px, py) => <>
      <Curve points={samples(real, 0, 5, 100)} px={px} py={py} width={3} />
      <Curve points={samples(t => real(t) - error(t).speed, 0, 5, 100)} px={px} py={py} tone={tone.sensed} width={3} dash="7 4" />
      <Label x={px(0.1)} y={py(1) - 7} anchor="start" size={13} tone={tone.body}>real speed, never measured</Label>
      <Label x={px(1.15)} y={py(0.42)} anchor="start" size={13} tone={tone.sensed}>the copy’s speed</Label>
      <Label x={px(1.15)} y={py(0.22)} anchor="start" size={13} tone={tone.sensed}>starts at a wrong guess, 0</Label>
    </>}</FigurePlot>
    <FigurePlot x={48} y={166} w={332} h={60} xDomain={[0, 5]} yDomain={[0, 0.22]} xTicks={[0, 1, 2, 3, 4, 5]} yTicks={[0, [0.2, '0.2']]} yLabel="Position gap that nudges the copy (m)" xLabel="Time (s)">{(px, py) => <>
      <Area points={samples(t => error(t).position, 0, 5, 100)} px={px} py={py} tone={tone.fault} opacity={0.3} />
      <Curve points={samples(t => error(t).position, 0, 5, 100)} px={px} py={py} tone={tone.fault} width={3} />
      <Label x={px(2.4)} y={py(0.09)} anchor="start" size={13} tone={tone.fault}>no gap, no more nudges</Label>
    </>}</FigurePlot>
  </>;
}

function WrongInput() {
  return <FigurePlot x={48} y={34} w={332} h={156} xDomain={[0, 2]} yDomain={[0, 4.4]} xTicks={[0, 1, 2]} yTicks={[0, 2, 4]} yLabel="Distance (m)" xLabel="Time (s)">{(px, py) => <>
    <Curve points={samples(t => t * t, 0, 2)} px={px} py={py} tone={tone.fault} width={3} dash="7 4" />
    <Curve points={samples(t => t * t / 2, 0, 2)} px={px} py={py} width={3} />
    <Arrow x1={px(1.9)} y1={py(1.9)} x2={px(1.9)} y2={py(3.5)} color={tone.fault} doubleEnded width={2} />
    <Label x={px(1.87)} y={py(2.35)} anchor="end" size={13} tone={tone.fault}>gap</Label>
    <Label x={px(1.5)} y={py(3.5)} anchor="end" size={13} tone={tone.fault}>predicted from the request, 2 m/s²</Label>
    <Label x={px(1.98)} y={py(0.18)} anchor="end" size={13} tone={tone.body}>real cart, given 1 m/s²</Label>
  </>}</FigurePlot>;
}

function TwoActions() {
  const panel = (x, title, weight, wins) => <g>
    <Label x={x + 88} y={18} size={13}>{title}</Label>
    <FigurePlot x={x} y={34} w={176} h={132} xDomain={[0, 2]} yDomain={[0, 1.4]} yTicks={x < 100 ? [0, [0.5, '0.5'], 1] : []}>{(px, py) => {
      const bar = (i, base, value, color) => <rect x={px(i + 0.24)} y={py(base + value)} width={px(0.52) - px(0)} height={py(0) - py(value)} fill={color} fillOpacity=".6" />;
      const costs = [1, 0.25 + weight * 0.25];
      return <>{bar(0, 0, 1, tone.body)}{bar(1, 0, 0.25, tone.body)}{bar(1, 0.25, weight * 0.25, tone.limit)}
        {costs.map((cost, i) => <g key={i}><Label x={px(i + 0.5)} y={py(cost) - 7} size={13} mono>{cost.toFixed(2)}</Label>
          <Label x={px(i + 0.5)} y={py(0) + 20} size={13}>{i ? 'brake' : 'coast'}</Label></g>)}
        <Tick x={px(wins + 0.5)} y={py(0) + 36} /></>;
    }}</FigurePlot>
  </g>;
  return <>
    {panel(36, 'effort is cheap (× 1)', 1, 1)}{panel(220, 'effort is dear (× 4)', 4, 0)}
    <rect x="66" y="224" width="13" height="13" fill={tone.body} fillOpacity=".6" /><Label x={86} y={235} anchor="start" size={13}>price of error left</Label>
    <rect x="232" y="224" width="13" height="13" fill={tone.limit} fillOpacity=".6" /><Label x={252} y={235} anchor="start" size={13}>price of effort</Label>
  </>;
}

function CostAreas() {
  const panel = (x, gain, title) => { const { error, effort, total } = regulatorCost(gain, 4, 1); return <g>
    <Label x={x + 50} y={43} size={13} weight={650} mono tone={c.muted}>{title}</Label>
    <FigurePlot x={x} y={52} w={100} h={108} xDomain={[0, 1.5]} yDomain={[0, 17]} xTicks={[0, 1]} yTicks={x < 50 ? [0, 8, 16] : []} xLabel="Time (s)">{(px, py) => { const cost = t => 4 * Math.exp(-2 * gain * t); const effortNow = t => gain ** 2 * Math.exp(-2 * gain * t); return <>
      <Area points={samples(cost, 0, 1.5)} px={px} py={py} tone={tone.body} opacity={0.5} />
      <Area points={samples(effortNow, 0, 1.5)} px={px} py={py} tone={tone.limit} opacity={0.45} />
      <Curve points={samples(cost, 0, 1.5)} px={px} py={py} width={2.2} /><Curve points={samples(effortNow, 0, 1.5)} px={px} py={py} tone={tone.limit} width={2.2} dash={gain === 2 ? '6 6' : undefined} /></>; }}</FigurePlot>
    <Label x={x + 50} y={222} size={13} tone={tone.body}>{`error ${error.toFixed(1)}`}</Label>
    <Label x={x + 50} y={240} size={13} tone={tone.limit}>{`effort ${effort.toFixed(1)}`}</Label>
    <Label x={x + 50} y={263} size={14}>{`total ${total.toFixed(1)}`}</Label>
  </g>; };
  return <><Label x={8} y={18} anchor="start" size={13}>Cost per second</Label>{panel(36, 1, 'GAIN 1')}{panel(160, 2, 'GAIN 2')}{panel(284, 4, 'GAIN 4')}
    <rect x="158" y="248" width="104" height="21" rx="5" fill="none" stroke={tone.sensed} strokeWidth="2.2" /></>;
}

function PriceOrLimit() {
  return <FigurePlot x={52} y={34} w={328} h={160} xDomain={[0, 1]} yDomain={[0, 2.1]} xTicks={[0, [0.5, '0.5'], 1]} yTicks={[0, 1, 2]} yLabel="Size of the command" xLabel="Size of the error">{(px, py) => <>
    <Curve points={[[0, 0], [1, 2]]} px={px} py={py} tone={tone.wanted} width={3} />
    <Curve points={[[0, 0], [1, 1]]} px={px} py={py} tone={tone.second} width={3} dash="8 4" />
    <Curve points={[[0, 0], [0.5, 1], [1, 1]]} px={px} py={py} tone={tone.limit} width={6} dash="2 7" />
    <Label x={px(0.7)} y={py(1.66)} anchor="end" size={13} tone={tone.wanted}>effort price 1: gain 2</Label>
    <Label x={px(0.98)} y={py(1.13)} anchor="end" size={13} tone={tone.limit}>gain 2, cut off at 1</Label>
    <Label x={px(0.98)} y={py(0.42)} anchor="end" size={13} tone={tone.second}>effort price 4: gain 1</Label>
  </>}</FigurePlot>;
}

function CandidateFan() {
  const plans = feederPlans({ position: 0, goal: 1.2, speeds: [0, 0.6, 1.2], cap: 0.6, steps: 2 });
  return <FigurePlot x={52} y={34} w={300} h={176} xDomain={[0, 2]} yDomain={[0, 2.5]} xTicks={[0, 1, 2]} yTicks={[0, [0.6, '0.6'], [1.2, '1.2'], [2.4, '2.4']]} yLabel="Feeder position (m)" xLabel="Time (s)">{(px, py) => <>
    {plans.map(({ plan, allowed }) => <Curve key={plan.join()} points={[[0, 0], [1, plan[0]], [2, plan[0] + plan[1]]]} px={px} py={py} tone={allowed ? tone.body : tone.fault} dash={allowed ? undefined : '3 5'} width={allowed ? 2.2 : 1.6} />)}
    <Curve points={[[0, 0], [1, 0.6]]} px={px} py={py} tone={tone.wanted} width={6} />
    <Curve points={[[1, 0.6], [2, 1.2]]} px={px} py={py} tone={tone.wanted} width={3.4} dash="8 5" />
    <Target x={px(2)} y={py(1.2)} r={7} />
    <Label x={px(0.04)} y={py(2.12)} anchor="start" size={13} tone={tone.fault}>dotted: over the speed cap</Label>
    <Label x={px(0.04)} y={py(1.66)} anchor="start" size={13} tone={tone.wanted}>thick: the only</Label><Label x={px(0.04)} y={py(1.43)} anchor="start" size={13} tone={tone.wanted}>move it makes</Label>
    <Label x={px(2) + 14} y={py(1.2) + 4} anchor="start" size={13} tone={tone.wanted}>goal</Label>
  </>}</FigurePlot>;
}

function Replan() {
  return <FigurePlot x={52} y={34} w={312} h={170} xDomain={[0, 3]} yDomain={[0, 1.6]} xTicks={[0, 1, 2, 3]} yTicks={[0, [0.6, '0.6'], [0.8, '0.8'], [1.2, '1.2']]} yLabel="Feeder position (m)" xLabel="Time (s)">{(px, py) => <>
    <Curve points={[[0, 1.2], [3, 1.2]]} px={px} py={py} tone={tone.wanted} dash="5 4" width={1.8} />
    <Curve points={[[0, 0], [1, 0.6], [2, 1.2]]} px={px} py={py} tone={c.muted} dash="4 5" />
    <Curve points={[[0, 0], [1, 0.8]]} px={px} py={py} width={3.4} />
    <Curve points={[[1, 0.8], [2, 1.2], [3, 1.2]]} px={px} py={py} tone={tone.wanted} width={3} dash="8 5" />
    <circle cx={px(1)} cy={py(0.8)} r="6" fill={c.plot} stroke={tone.sensed} strokeWidth="3" />
    <Label x={px(0.93)} y={py(1.03)} anchor="end" size={13} tone={tone.sensed}>measured</Label><Label x={px(0.93)} y={py(0.88)} anchor="end" size={13} tone={tone.sensed}>0.8 m</Label>
    <Label x={px(1.5)} y={py(1.38)} size={13} tone={tone.wanted}>new plan starts here</Label>
    <Label x={px(1.35)} y={py(0.55)} anchor="start" size={13} tone={c.muted}>old plan expected 0.6 m</Label>
  </>}</FigurePlot>;
}

function EmptySet() {
  const at = value => 40 + value * 150;
  return <>
    <line x1={at(0)} x2={at(2.2)} y1="76" y2="76" stroke={c.ink} strokeWidth="2" />
    <rect x={at(0)} y="60" width={at(1.2) - at(0)} height="32" fill={tone.sensed} fillOpacity=".28" />
    {[0, 0.6, 1.2, 2].map(v => <g key={v}><Wire d={`M${at(v)} 70V82`} tone={c.ink} /><Label x={at(v)} y={112} size={13} mono>{v === 0 ? '0' : v.toFixed(1)}</Label></g>)}
    <Arrow x1={at(0)} y1={46} x2={at(0.6)} y2={46} color={tone.body} width={2.6} /><Arrow x1={at(0.6)} y1={46} x2={at(1.2)} y2={46} color={tone.body} width={2.6} />
    <Label x={at(0.3)} y={34} size={13}>step 1</Label><Label x={at(0.9)} y={34} size={13}>step 2</Label>
    <Target x={at(2)} y={76} r={8} />
    <Label x={at(2)} y={50} size={13} tone={tone.wanted}>must be here</Label>
    <Label x={at(0.6)} y={136} size={13} tone={tone.sensed}>every place it can reach</Label>
    <Arrow x1={at(1.22)} y1={128} x2={at(1.98)} y2={128} color={tone.fault} doubleEnded width={2.2} />
    <Label x={at(1.62)} y={150} size={13} tone={tone.fault}>0.8 m short</Label>
    <Label x={200} y={184} size={13}>no plan fits, so a fallback command must be ready</Label>
  </>;
}

export default {
  'force-chain': [220, ForceChain], 'speed-from-positions': [236, SpeedFromPositions], 'quick-or-gentle': [278, QuickOrGentle],
  'reach-plane': [250, ReachPlane], 'which-sensor': [240, WhichSensor], 'weak-signal': [204, WeakSignal],
  'virtual-spring': [212, VirtualSpring], 'observer-loop': [212, ObserverLoop], 'observer-catches-up': [274, ObserverCatchesUp], 'wrong-input': [236, WrongInput],
  'two-actions': [246, TwoActions], 'cost-areas': [278, CostAreas], 'price-or-limit': [240, PriceOrLimit],
  'candidate-fan': [256, CandidateFan], replan: [250, Replan], 'empty-set': [196, EmptySet],
};
