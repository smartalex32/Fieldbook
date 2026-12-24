import React from 'react';
import { normalSampler } from '../labs/noise.js';
import { Arrow, Bell, c, Camera, Curve, Dots, FigurePlot, Ground, Label, Rail, RoverSide, RoverTop, Tag, tone, Turn, Wire } from './parts.jsx';

const at = metre => 40 + metre * 64;

function StateOnRail() {
  return <>
    <Rail at={at} marks={[0, 1, 2, 3, 4, 5]} y={112} />
    <g opacity=".4"><RoverSide x={at(4)} ground={112} mast={false} scale={0.8} /></g>
    <RoverSide x={at(3)} ground={112} mast={false} scale={0.8} />
    <Arrow x1={at(3)} y1={66} x2={at(4)} y2={66} color={tone.truth} width={3} />
    <Label x={at(3.5)} y={54} size={13}>velocity: 1 m/s, forwards</Label>
    <Wire d={`M${at(3)} 142V156`} tone={tone.truth} />
    <Label x={at(3)} y={172} size={13}>position now: 3 m</Label>
    <Label x={at(5) + 20} y={96} anchor="end" size={13} tone={c.muted}>1 s later</Label>
    <Label x={200} y={200} size={13} tone={c.muted}>two numbers are enough to say where it goes next</Label>
  </>;
}

function TwoViews() {
  return <>
    <Rail at={at} marks={[0, 1, 2, 3, 4, 5]} y={150} />
    <Camera x={at(2)} y={40} view={104} />
    <RoverSide x={at(2)} ground={150} mast={false} />
    <Label x={at(2) - 24} y={36} anchor="end" size={13} tone={tone.reading}>camera above</Label>
    <Label x={at(2) - 24} y={53} anchor="end" size={13} mono>2.1 m</Label>
    <circle cx="318" cy="88" r="34" fill={c.plot} stroke={c.ink} strokeWidth="4" />
    <circle cx="318" cy="88" r="4" fill={c.ink} /><line x1="318" y1="88" x2="340" y2="68" stroke={tone.reading} strokeWidth="4" />
    <Turn cx={318} cy={88} r={44} from={150} to={30} color={tone.reading} />
    <Wire d="M189 140L284 96" tone={tone.world} dash="4 4" width={1.6} />
    <Label x={318} y={22} size={13} tone={tone.reading}>wheel sensor</Label>
    <Label x={318} y={38} size={13} mono>1.2 m/s</Label>
    <Label x={200} y={202} size={13} tone={c.muted}>if the wheel slips, it still turns and still reports a speed</Label>
  </>;
}

function EvidenceTogether() {
  const photos = [36, 124, 212, 300];
  const estimate = x => 244 - (x - 36) * 0.17;
  return <>
    <Tag y={18}>CAMERA, EVERY 2 S</Tag><Tag x={214} y={18}>WHEELS, ALL THE TIME</Tag>
    <Dots points={[[22, 90], [62, 76], [102, 62], [142, 48]]} color={tone.reading} r={5} hollow />
    <Label x={12} y={112} anchor="start" size={13}>where, now and then</Label>
    <Curve points={[[0, 0], [1, 0.4], [2, 0.75], [3, 1.3]]} px={v => 226 + v * 46} py={v => 88 - v * 28} tone={tone.reading} dash="6 4" width={3} />
    <Label x={214} y={112} anchor="start" size={13}>how fast, but it drifts</Label>
    <Arrow x1={92} y1={122} x2={160} y2={146} /><Arrow x1={300} y1={122} x2={238} y2={146} />
    {photos.map(x => <path key={x} d={`M${x} ${estimate(x) - 5}L${x + 88} ${estimate(x + 88) - 38}V${estimate(x + 88) + 4}L${x} ${estimate(x) + 5}Z`} fill={tone.after} fillOpacity=".24" />)}
    <Curve points={[[36, estimate(36)], [388, estimate(388)]]} px={v => v} py={v => v} tone={tone.truth} dash="6 4" width={2} />
    <path d={'M' + photos.map(x => `${x} ${estimate(x)}L${x + 88} ${estimate(x + 88) - 17}`).join('L')} fill="none" stroke={tone.after} strokeWidth="3.2" strokeLinejoin="round" />
    <Dots points={photos.map(x => [x, estimate(x)])} color={tone.reading} r={5} hollow />
    <Label x={36} y={188} anchor="start" size={13} tone={tone.after}>solid: estimate</Label><Label x={388} y={236} anchor="end" size={13} tone={tone.truth}>dashed: the cart</Label>
    <Label x={200} y={272} size={13} tone={c.muted}>each photo pulls the estimate back</Label>
  </>;
}

function CartAndMap() {
  const m = ([x, y]) => [74 + x * 46, 194 - y * 46];
  const [cx, cy] = m([1, 1]);
  const [tx, ty] = m([1, 3]);
  return <>
    <g stroke={c.grid} strokeWidth="1.4">{[1, 2, 3].map(v => <g key={v}><line x1="74" x2="230" y1={194 - v * 46} y2={194 - v * 46} /><line x1={74 + v * 46} x2={74 + v * 46} y1="38" y2="194" /></g>)}</g>
    <Arrow x1={74} y1={194} x2={240} y2={194} /><Arrow x1={74} y1={194} x2={74} y2={30} />
    <Label x={236} y={214} size={13} tone={c.muted}>east</Label><Label x={62} y={28} anchor="end" size={13} tone={c.muted}>north</Label>
    <RoverTop x={cx} y={cy} heading={90} />
    <Arrow x1={cx} y1={cy - 28} x2={tx} y2={ty + 9} color={tone.reading} width={2.8} />
    <circle cx={tx} cy={ty} r="7" fill={c.ink} />
    <Label x={tx + 14} y={ty + 5} anchor="start" size={13}>marker</Label>
    <Tag x={252} y={74}>CART SAYS</Tag><Label x={252} y={94} anchor="start" size={14} tone={tone.reading}>2 m ahead,</Label><Label x={252} y={112} anchor="start" size={14} tone={tone.reading}>0 m to the left</Label>
    <Tag x={252} y={150}>MAP SAYS</Tag><Label x={252} y={170} anchor="start" size={14}>1 m east,</Label><Label x={252} y={188} anchor="start" size={14}>3 m north</Label>
  </>;
}

function TakenThenArrived() {
  const x = metre => 60 + metre * 120;
  return <>
    <Ground x1={10} x2={390} y={112} />
    <g opacity=".45"><RoverSide x={x(0.3)} ground={112} mast={false} color={tone.reading} /></g>
    <RoverSide x={x(1.8)} ground={112} mast={false} />
    <Label x={x(0.3)} y={42} size={13} tone={tone.reading}>photo taken</Label><Label x={x(0.3)} y={60} size={13} mono>10.0 s</Label>
    <Label x={x(1.8)} y={42} size={13}>photo arrives</Label><Label x={x(1.8)} y={60} size={13} mono>10.4 s</Label>
    <Arrow x1={x(0.3)} y1={138} x2={x(1.8)} y2={138} color={tone.fault} width={2.6} />
    <Label x={x(1.05)} y={160} size={13} tone={tone.fault}>the cart moved 0.4 m meanwhile, at 1 m/s</Label>
    <Label x={200} y={188} size={13} tone={c.muted}>the reading belongs to 10.0 s, not to 10.4 s</Label>
  </>;
}

function CloudShapes() {
  const next = normalSampler(17);
  const pairs = Array.from({ length: 70 }, () => [next(), next()]);
  const plot = (x, points, title, note) => <g>
    <Label x={x} y={20} size={13}>{title}</Label>
    <Arrow x1={x - 72} y1={110} x2={x + 76} y2={110} width={1.4} /><Arrow x1={x} y1={182} x2={x} y2={34} width={1.4} />
    <Dots points={points.map(([a, b]) => [x + a, 110 - b])} color={tone.reading} />
    <circle cx={x} cy="110" r="4.5" fill={tone.truth} />
    <Label x={x} y={206} size={13} tone={c.muted}>{note}</Label>
  </g>;
  return <>
    {plot(104, pairs.map(([a, b]) => [a * 21, b * 21]), 'errors unrelated', 'round cloud')}
    {plot(300, pairs.map(([a, b]) => [a * 24 + b * 6, a * 24 - b * 6]), 'errors grow together', 'cloud along a diagonal')}
    <Label x={200} y={228} size={13} tone={c.muted}>across: east error. up: north error.</Label>
  </>;
}

function WheelOffset() {
  const wobble = [0.05, -0.06, 0.02, 0.07, -0.04, -0.03, 0.06, -0.05, 0.03];
  return <FigurePlot x={48} y={34} w={330} h={132} xDomain={[0, 8]} yDomain={[0.8, 1.6]} xTicks={[0, 2, 4, 6, 8]} yTicks={[1, 1.2, 1.4]} yLabel="Speed (m/s)" xLabel="Time (s)">{(px, py) => <>
    <Curve points={[[0, 1], [8, 1]]} px={px} py={py} tone={tone.truth} width={3} />
    <Dots points={wobble.map((v, k) => [px(k), py(1.2 + v)])} color={tone.reading} r={4.5} hollow />
    <Arrow x1={px(6.5)} y1={py(1)} x2={px(6.5)} y2={py(1.2)} color={tone.fault} doubleEnded width={2.2} />
    <Label x={px(0.2)} y={py(0.87)} anchor="start" size={13}>real speed</Label>
    <Label x={px(0.2)} y={py(1.41)} anchor="start" size={13} tone={tone.reading}>wheel readings</Label>
    <Label x={px(8)} y={py(0.87)} anchor="end" size={13} tone={tone.fault}>steady offset: a third unknown</Label>
  </>}</FigurePlot>;
}

function Contract() {
  const row = (y, name, picture, rows) => <g>
    <Label x={12} y={y} anchor="start" size={14} tone={tone.reading}>{name}</Label>{picture}
    {rows.map(([key, value], k) => <g key={key}><Label x={118} y={y + k * 19} anchor="start" size={13} tone={c.muted}>{key}</Label><Label x={196} y={y + k * 19} anchor="start" size={13}>{value}</Label></g>)}
  </g>;
  return <>
    {row(26, 'Camera', <Camera x={40} y={58} view={36} />, [['reports', 'position along the rail, m'], ['when', 'middle of the exposure'], ['expects', 'p'], ['scatter', '0.2 m']])}
    <line x1="8" x2="392" y1="104" y2="104" stroke={c.grid} strokeWidth="2" />
    {row(130, 'Wheel', <g><circle cx="40" cy="166" r="19" fill={c.plot} stroke={c.ink} strokeWidth="3" /><line x1="40" y1="166" x2="52" y2="154" stroke={tone.reading} strokeWidth="3" /></g>, [['reports', 'velocity, + is forwards, m/s'], ['when', 'end of each turn count'], ['expects', 'v + known offset'], ['scatter', '0.05 m/s']])}
  </>;
}

function BiasAndScatter() {
  const px = metre => 40 + (metre - 1.6) * 260;
  const reads = [2.21, 2.27, 2.3, 2.34, 2.41, 2.25, 2.32, 2.36, 2.29, 2.25];
  return <>
    <Rail at={px} marks={[1.6, 1.8, 2, 2.2, 2.4, 2.6, 2.8]} y={128} />
    <path d={`M${px(2)} 40V128`} stroke={tone.truth} strokeWidth="3" />
    <Label x={px(2)} y={32} size={13} tone={tone.truth}>surveyed: 2.0 m</Label>
    <Dots points={reads.map((v, k) => [px(v), 118 - (k % 3) * 13])} color={tone.reading} r={4.5} />
    <path d={`M${px(2.3)} 62V84`} stroke={tone.reading} strokeWidth="2.4" strokeDasharray="4 3" />
    <Label x={px(2.3) + 8} y={62} anchor="start" size={13} tone={tone.reading}>readings centre on 2.3 m</Label>
    <Arrow x1={px(2)} y1={74} x2={px(2.3)} y2={74} color={tone.fault} width={2.4} />
    <Label x={px(2) - 8} y={79} anchor="end" size={13} tone={tone.fault}>bias 0.3 m</Label>
    <Label x={200} y={178} size={13} tone={c.muted}>averaging more readings shrinks the scatter, not the bias</Label>
  </>;
}

function SameReading() {
  const cart = (y, sign) => <g>
    <Rail at={at} marks={[0, 1, 2, 3, 4, 5]} y={y} unit />
    <RoverSide x={at(3)} ground={y} mast={false} scale={0.72} flip={sign < 0} />
    <Arrow x1={at(3) + sign * 30} y1={y - 18} x2={at(3 + sign * 1.2)} y2={y - 18} color={tone.truth} width={3} />
    <Label x={14} y={y - 34} anchor="start" size={13} mono>{sign > 0 ? '+1 m/s' : '−1 m/s'}</Label>
  </g>;
  return <>
    <Label x={at(3)} y={18} size={13} tone={tone.reading}>camera reads 3 m both times</Label>
    <path d={`M${at(3)} 24V168`} stroke={tone.reading} strokeWidth="2" strokeDasharray="5 4" />
    {cart(76, 1)}{cart(168, -1)}
    <Label x={200} y={218} size={13} tone={c.muted}>only a signed speed reading tells these two apart</Label>
  </>;
}

function SpeedFromPositions() {
  return <FigurePlot x={44} y={34} w={330} h={140} xDomain={[0, 3]} yDomain={[0, 6]} xTicks={[0, 1, 2, 3]} yTicks={[0, 3, 6]} yLabel="Position (m)" xLabel="Time (s)">{(px, py) => <>
    <Curve points={[[0, 3], [3, 0]]} px={px} py={py} tone={tone.world} dash="5 4" />
    <Curve points={[[0, 3], [3, 6]]} px={px} py={py} tone={tone.truth} width={3} />
    <Dots points={[[px(0), py(3)], [px(1), py(4)], [px(2), py(5)]]} color={tone.reading} r={6} hollow />
    <Label x={px(0.12)} y={py(5)} anchor="start" size={13} tone={tone.reading}>first reading:</Label><Label x={px(0.12)} y={py(4.3)} anchor="start" size={13} tone={tone.reading}>either way</Label>
    <Label x={px(1.12)} y={py(3.3)} anchor="start" size={13}>second reading: 1 m farther</Label>
    <Label x={px(1.12)} y={py(2.6)} anchor="start" size={13}>in 1 s, so it goes forwards</Label>
  </>}</FigurePlot>;
}

export default {
  'state-on-rail': [212, StateOnRail],
  'what-sensor-fusion-estimates': [214, TwoViews],
  'evidence-together': [282, EvidenceTogether],
  'cart-and-map': [224, CartAndMap],
  'taken-then-arrived': [200, TakenThenArrived],
  'cloud-shapes': [238, CloudShapes],
  'wheel-offset': [216, WheelOffset],
  'state-and-measurements': [200, Contract],
  'bias-and-scatter': [192, BiasAndScatter],
  'two-states-one-reading': [230, SameReading],
  'speed-from-positions': [224, SpeedFromPositions],
};
