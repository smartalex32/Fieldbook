import React from 'react';
import { extendedUpdate, particleUpdate, weightedHistogram } from '../labs/nonlinear.js';
import { Arrow, Bell, c, Curve, Dots, FigurePlot, Label, Rail, RoverTop, samples, Tag, tone, Turn, Wire } from './parts.jsx';

function RangeSlope() {
  const px = x => 200 + x * 44;
  const range = x => Math.hypot(x, 1.5);
  return <>
    <path d="M200 26l9 15h-18z" fill={tone.reading} /><Label x={216} y={38} anchor="start" size={13} tone={tone.reading}>beacon, measures distance</Label>
    <line x1="16" x2="384" y1="92" y2="92" stroke={tone.world} strokeWidth="2" />
    {[-3, 0, 3].map(x => <g key={x}><Wire d={`M200 42L${px(x)} 82`} tone={tone.reading} dash="5 4" width={1.8} /><RoverTop x={px(x)} y={92} scale={0.6} /></g>)}
    <Curve points={samples(range, -4, 4, 80)} px={px} py={v => 236 - v * 24} tone={tone.truth} width={3} />
    {[[-3, -0.894], [0, 0], [3, 0.894]].map(([x, slope]) => <Curve key={x} points={[[x - 0.9, range(x) - 0.9 * slope], [x + 0.9, range(x) + 0.9 * slope]]} px={px} py={v => 236 - v * 24} tone={tone.after} width={4} />)}
    <Label x={px(-3)} y={136} size={13} tone={tone.after}>falling</Label><Label x={200} y={186} size={13} tone={tone.after}>flat: no change</Label><Label x={px(3)} y={136} size={13} tone={tone.after}>rising</Label>
    <Label x={200} y={234} size={13} tone={c.muted}>the distance reading as the cart drives past</Label>
  </>;
}

function CurvedCloud() {
  const inputs = [0.4, 0.6, 0.8, 1, 1.2, 1.4, 1.6];
  return <FigurePlot x={52} y={30} w={326} h={164} xDomain={[0, 2.3]} yDomain={[0, 3.6]} xTicks={[0, 1, 2]} yTicks={[0, 1, 2, 3]} yLabel="Reading p² (m²)" xLabel="Position p (m)">{(px, py) => <>
    <Curve points={samples(p => p * p, 0, 1.72, 40)} px={px} py={py} tone={tone.truth} width={2.8} />
    {inputs.map(p => <path key={p} d={`M${px(p)} ${py(0)}V${py(p * p)}H${px(0)}`} fill="none" stroke={tone.reading} strokeWidth="1.3" strokeDasharray="3 3" />)}
    <Dots points={inputs.map(p => [px(p), py(0)])} color={tone.before} r={5} /><Dots points={inputs.map(p => [px(0), py(p * p)])} color={tone.reading} r={5} />
    <Label x={px(2.28)} y={py(0.75)} anchor="end" size={13} tone={tone.before}>even steps</Label><Label x={px(2.28)} y={py(0.4)} anchor="end" size={13} tone={tone.before}>go in</Label>
    <Label x={px(0.08)} y={py(3.3)} anchor="start" size={13} tone={tone.reading}>squeezed at one end,</Label><Label x={px(0.08)} y={py(2.95)} anchor="start" size={13} tone={tone.reading}>stretched at the other</Label>
  </>}</FigurePlot>;
}

function EitherSide() {
  const at = m => 200 + m * 52;
  return <>
    <Rail at={at} marks={[-3, -2, -1, 0, 1, 2, 3]} y={118} />
    <path d="M200 88l10 24h-20z" fill={tone.reading} /><Label x={200} y={78} size={13} tone={tone.reading}>beacon says 2 m</Label>
    <Arrow x1={190} y1={96} x2={at(-2)} y2={96} color={tone.reading} width={2} /><Arrow x1={210} y1={96} x2={at(2)} y2={96} color={tone.reading} width={2} />
    <RoverTop x={at(-2)} y={118} scale={0.62} /><RoverTop x={at(2)} y={118} scale={0.62} />
    <Label x={at(-2)} y={164} size={13}>here?</Label><Label x={at(2)} y={164} size={13}>or here?</Label>
    <Label x={200} y={186} size={13} tone={tone.fault}>the average, 0 m, is where it cannot be</Label>
  </>;
}

function ThreeApproximations() {
  const f = p => p * p;
  const panel = (x, title, note, draw) => {
    const px = p => x - 50 + p * 46;
    const py = v => 128 - v * 20;
    return <g key={x}><Tag x={x - 52} y={18}>{title}</Tag><path d={`M${x - 52} 30V130H${x + 54}`} fill="none" stroke={tone.world} strokeWidth="1.6" /><Curve points={samples(f, 0, 2.15, 30)} px={px} py={py} tone={tone.truth} width={2.4} />{draw(px, py)}{note.map((line, k) => <Label key={k} x={x} y={152 + k * 17} size={13}>{line}</Label>)}</g>;
  };
  return <>
    {panel(68, 'EXTENDED', ['one point and', 'its slope'], (px, py) => <><Curve points={[[0.6, 0], [2, 3.36]]} px={px} py={py} tone={tone.after} dash="5 3" width={2.6} /><circle cx={px(1.2)} cy={py(1.44)} r="5" fill={tone.after} /></>)}
    {panel(200, 'UNSCENTED', ['a few chosen', 'points'], (px, py) => <Dots points={[0.4, 1.2, 2].map(p => [px(p), py(f(p))])} color={tone.after} r={6} />)}
    {panel(332, 'PARTICLES', ['many weighted', 'samples'], (px, py) => <>{[0.2, 0.45, 0.6, 0.8, 0.9, 1.05, 1.15, 1.25, 1.4, 1.5, 1.7, 1.95].map((p, k) => <circle key={p} cx={px(p)} cy={py(f(p))} r={2 + (k % 4)} fill={tone.after} fillOpacity=".75" />)}</>)}
  </>;
}

function FunctionAndSlope() {
  const { mean } = extendedUpdate(1, 1, 4, 1);
  return <FigurePlot x={50} y={34} w={328} h={170} xDomain={[0, 3]} yDomain={[-1, 6]} xTicks={[0, 1, 2, 3]} yTicks={[0, 1, 4]} yLabel="Reading (m²)" xLabel="Position (m)">{(px, py) => <>
    <Curve points={samples(p => p * p, 0, 2.42, 50)} px={px} py={py} tone={tone.truth} width={3} />
    <Curve points={[[0.05, -0.9], [2.9, 4.8]]} px={px} py={py} tone={tone.after} dash="6 4" />
    <path d={`M${px(0)} ${py(4)}H${px(3)}`} stroke={tone.reading} strokeWidth="2.2" strokeDasharray="2 4" /><Label x={px(0.08)} y={py(4.25)} anchor="start" size={13} tone={tone.reading}>reading 4 m²</Label>
    <circle cx={px(1)} cy={py(1)} r="6" fill={tone.before} /><Label x={px(0.9)} y={py(1.55)} anchor="end" size={13} tone={tone.before}>predicts 1 m²</Label>
    <Arrow x1={px(1)} y1={py(-0.45)} x2={px(mean)} y2={py(-0.45)} color={tone.after} width={3} /><Label x={px(mean) + 8} y={py(-0.45) + 5} anchor="start" size={13} tone={tone.after}>2.2 m</Label>
    <Label x={px(1.72)} y={py(1.55)} anchor="start" size={13} tone={tone.after}>slope at 1 m: 2 m</Label>
    <Label x={px(1.55)} y={py(5.5)} anchor="start" size={13}>real curve</Label>
  </>}</FigurePlot>;
}

function ZeroSlope() {
  return <FigurePlot x={50} y={34} w={328} h={140} xDomain={[-3, 3]} yDomain={[-0.6, 6]} xTicks={[-2, 0, 2]} yTicks={[0, 4]} yLabel="Reading (m²)" xLabel="Position (m)">{(px, py) => <>
    <Curve points={samples(p => p * p, -2.4, 2.4, 60)} px={px} py={py} tone={tone.truth} width={3} />
    <path d={`M${px(-3)} ${py(4)}H${px(3)}`} stroke={tone.reading} strokeWidth="2.2" strokeDasharray="2 4" />
    <Curve points={[[-1.5, 0], [1.5, 0]]} px={px} py={py} tone={tone.after} dash="6 4" width={3} /><circle cx={px(0)} cy={py(0)} r="6" fill={tone.before} />
    <Dots points={[[px(-2), py(4)], [px(2), py(4)]]} color={tone.truth} r={6} />
    <Label x={px(0)} y={py(4.4)} size={13} tone={tone.reading}>reading 4 m²</Label><Label x={px(0)} y={py(2.95)} size={13} tone={tone.after}>flat slope at 0 m:</Label><Label x={px(0)} y={py(2.2)} size={13} tone={tone.after}>the filter stays put</Label>
  </>}</FigurePlot>;
}

function LineOfSight() {
  const s = 40;
  const [x0, y0] = [40, 182];
  const [x, y] = [x0 + 4 * s, y0 - 3 * s];
  return <>
    <Arrow x1={x0} y1={y0} x2={x0 + 214} y2={y0} width={1.6} /><Arrow x1={x0} y1={y0} x2={x0} y2={28} width={1.6} />
    <path d={`M${x0} ${y0 - 9}l9 15h-18z`} fill={tone.reading} /><Wire d={`M${x0} ${y0}L${x} ${y}`} tone={tone.reading} dash="6 4" /><Label x={x0 + 66} y={y0 - 72} anchor="end" size={13} tone={tone.reading}>5 m</Label>
    <RoverTop x={x} y={y} heading={0} scale={0.7} />
    <Arrow x1={x} y1={y} x2={x + 0.8 * 52} y2={y - 0.6 * 52} color={tone.after} width={3} /><Turn cx={x0} cy={y0} r={200} from={29} to={10} color={c.muted} dash="4 3" />
    <Label x={262} y={36} anchor="start" size={13} tone={tone.after}>this way the reading</Label><Label x={262} y={53} anchor="start" size={13} tone={tone.after}>grows 1 m per metre</Label>
    <Label x={262} y={88} anchor="start" size={13}>split into axes:</Label><Label x={262} y={105} anchor="start" size={13} mono>[0.8, 0.6]</Label>
    <Label x={262} y={144} anchor="start" size={13} tone={c.muted}>round the circle</Label><Label x={262} y={161} anchor="start" size={13} tone={c.muted}>it does not change</Label>
    <Label x={x} y={202} size={13} tone={c.muted}>cart at 4 m east, 3 m north</Label>
  </>;
}

function AngleWrap() {
  const [cx, cy, r] = [96, 118, 62];
  const at = angle => [cx + r * Math.cos(angle * Math.PI / 180), cy - r * Math.sin(angle * Math.PI / 180)];
  const dial = (x, title, from, to, note, amount, color) => <g transform={`translate(${x} 0)`}>
    <Tag y={18} tone={color}>{title}</Tag>
    <circle cx={cx} cy={cy} r={r} fill="none" stroke={tone.world} strokeWidth="1.4" />
    <Arrow x1={cx} y1={cy} x2={at(165)[0]} y2={at(165)[1]} color={tone.before} width={3} />
    <Arrow x1={cx} y1={cy} x2={at(195)[0]} y2={at(195)[1]} color={tone.reading} width={3} dashed="6 4" />
    <Turn cx={cx} cy={cy} r={from < to ? r + 11 : r - 26} from={from} to={to} color={color} width={3} />
    <Label x={cx} y={214} size={13} tone={color}>{note}</Label><Label x={cx} y={232} size={13} mono tone={color}>{amount}</Label>
  </g>;
  return <>
    {dial(0, 'PLAIN SUBTRACTION', 165, -165, 'almost a whole turn', '−165 − 165 = −330°', tone.fault)}
    {dial(204, 'THE SHORT WAY', 165, 195, 'the right innovation', '−330 + 360 = 30°', tone.after)}
    <Label x={8} y={256} anchor="start" size={13} tone={tone.before}>solid: predicted 165°</Label>
    <Label x={392} y={256} anchor="end" size={13} tone={tone.reading}>dashed: reads −165°</Label>
  </>;
}

function WrongBranch() {
  const at = m => 200 + m * 58;
  const right = extendedUpdate(1, 1, 4, 1);
  return <>
    <Rail at={at} marks={[-3, -2, -1, 0, 1, 2, 3]} y={140} />
    <Bell mean={right.mean} variance={right.variance} px={at} base={132} scale={82} color={tone.after} width={3} reach={2.6} /><Bell mean={1} variance={1} px={at} base={132} scale={82} color={tone.before} dash="6 4" reach={2.4} />
    <path d={`M${at(-2)} 74V132`} stroke={tone.truth} strokeWidth="4" /><Label x={at(-2)} y={62} size={13} tone={tone.truth}>the cart is here</Label>
    <Label x={at(1.9)} y={42} size={13} tone={tone.after}>the filter is sure of here</Label><Label x={at(0.3)} y={82} anchor="end" size={13} tone={tone.before}>started here</Label>
    <Label x={200} y={188} size={13} tone={c.muted}>both places give the same reading, 4 m²</Label>
  </>;
}

const sigma = [[1, 2 / 3], [1 + Math.sqrt(3), 1 / 6], [1 - Math.sqrt(3), 1 / 6]];

function SigmaPoints() {
  const at = m => 146 + m * 54;
  return <>
    <Rail at={at} marks={[-2, -1, 0, 1, 2, 3, 4]} y={150} />
    <Bell mean={1} variance={1} px={at} base={142} scale={230} color={tone.before} dash="6 4" />
    {sigma.map(([p, w]) => <g key={p}><circle cx={at(p)} cy="142" r={8 * Math.sqrt(w * 3)} fill={tone.after} /><Label x={at(p)} y={122} size={13} tone={tone.after}>{w > 0.5 ? 'weight 2/3' : '1/6'}</Label></g>)}
    <Arrow x1={at(1)} y1={28} x2={at(1 + Math.sqrt(3))} y2={28} doubleEnded width={2} /><Label x={at(1 + Math.sqrt(3)) + 10} y={33} anchor="start" size={13}>√3 spreads</Label>
    <Label x={200} y={200} size={13} tone={c.muted}>same mean and variance as the whole bell</Label>
  </>;
}

function SigmaThroughCurve() {
  return <FigurePlot x={52} y={34} w={326} h={186} xDomain={[-1.2, 3.2]} yDomain={[-0.4, 8.4]} xTicks={[-1, 0, 1, 2, 3]} yTicks={[0, 2, 4, 6, 8]} yLabel="Reading p² (m²)" xLabel="Position p (m)">{(px, py) => <>
    <Curve points={samples(p => p * p, -1.2, 2.88, 70)} px={px} py={py} tone={tone.truth} width={2.8} />
    {sigma.map(([p, w]) => <g key={p}><path d={`M${px(p)} ${py(-0.4)}V${py(p * p)}H${px(-1.2)}`} fill="none" stroke={tone.after} strokeWidth="1.5" strokeDasharray="4 3" /><circle cx={px(p)} cy={py(p * p)} r={7 * Math.sqrt(w * 3)} fill={tone.after} /></g>)}
    <path d={`M${px(-1.2)} ${py(2)}H${px(3.2)}`} stroke={tone.reading} strokeWidth="2.6" /><Label x={px(3.15)} y={py(2) - 8} anchor="end" size={13} tone={tone.reading}>average 2 m²</Label>
    <Label x={px(1.12)} y={py(0.45)} anchor="start" size={13} tone={tone.before}>p² at the centre: 1 m²</Label>
    <Label x={px(-1.1)} y={py(7) + 4} anchor="start" size={13} tone={tone.after}>far point: 7.46 m²</Label>
  </>}</FigurePlot>;
}

function MirrorCancels() {
  return <FigurePlot x={50} y={34} w={328} h={150} xDomain={[-3, 3]} yDomain={[-0.5, 5]} xTicks={[[-1.732, '−√3'], 0, [1.732, '√3']]} yTicks={[0, 3]} yLabel="Reading p² (m²)" xLabel="Position p (m)">{(px, py) => <>
    <Curve points={samples(p => p * p, -2.2, 2.2, 60)} px={px} py={py} tone={tone.truth} width={2.8} />
    <path d={`M${px(-1.732)} ${py(3)}H${px(1.732)}`} stroke={tone.reading} strokeWidth="2.2" strokeDasharray="4 3" />
    <Dots points={[[px(-1.732), py(3)], [px(1.732), py(3)]]} color={tone.after} r={6} /><circle cx={px(0)} cy={py(0)} r="9" fill={tone.after} />
    <Label x={px(0)} y={py(3.35)} size={13} tone={tone.reading}>same reading both sides</Label><Label x={px(0)} y={py(2.4)} size={13} tone={tone.after}>left says “go left”,</Label><Label x={px(0)} y={py(1.8)} size={13} tone={tone.after}>right says “go right”</Label>
  </>}</FigurePlot>;
}

function ParticlesWeighted() {
  const at = m => 200 + m * 66;
  const row = (y, title, weights, texts, color) => <g><Tag x={12} y={y - 58}>{title}</Tag><line x1="30" x2="370" y1={y} y2={y} stroke={tone.world} strokeWidth="2" />{weights.map((w, k) => <g key={k}><circle cx={at(k * 2 - 2)} cy={y - 24} r={26 * Math.sqrt(w)} fill={color} fillOpacity=".55" stroke={color} strokeWidth="2" /><Label x={at(k * 2 - 2)} y={y + 19} size={13} mono>{texts[k]}</Label></g>)}</g>;
  return <>
    {row(82, 'BEFORE THE READING: EQUAL', [1 / 3, 1 / 3, 1 / 3], ['1/3', '1/3', '1/3'], tone.before)}
    {row(192, 'AFTER: WEIGHTED BY FIT', [10 / 21, 1 / 21, 10 / 21], ['10/21', '1/21', '10/21'], tone.after)}
    <Label x={at(-2)} y={234} size={13} tone={c.muted}>at −2 m</Label><Label x={at(0)} y={234} size={13} tone={c.muted}>at 0 m</Label><Label x={at(2)} y={234} size={13} tone={c.muted}>at +2 m</Label>
  </>;
}

function EffectiveCount() {
  const panel = (x, weights, title, note) => <g><Tag x={x} y={18}>{title}</Tag><path d={`M${x} 124H${x + 168}`} stroke={tone.world} strokeWidth="2" />{weights.map((w, k) => <rect key={k} x={x + 5 + k * 16} y={122 - Math.max(2, w * 92)} width="12" height={Math.max(2, w * 92)} rx="1.5" fill={tone.after} fillOpacity=".7" />)}<Label x={x + 84} y={148} size={13}>{note}</Label></g>;
  return <>
    {panel(16, Array(10).fill(0.1), 'EVEN WEIGHTS', '10 samples count as 10')}{panel(212, [0.01, 0.01, 0.01, 0.91, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01], 'ONE DOMINATES', '10 samples count as 1.2')}
    <Label x={200} y={178} size={13} tone={c.muted}>bar height: share of the weight</Label>
  </>;
}

function Resampling() {
  const at = m => 200 + m * 62;
  const before = [[-2.4, 1], [-2.05, 3], [-1.6, 1], [-0.7, 0], [0.1, 0], [0.8, 0], [1.7, 1], [1.95, 2]];
  return <>
    <Tag x={12} y={20}>BEFORE: 8 WEIGHTED SAMPLES</Tag><line x1="24" x2="376" y1="70" y2="70" stroke={tone.world} strokeWidth="2" />
    {before.map(([p, copies]) => <circle key={p} cx={at(p)} cy="52" r={2.6 + 3.2 * Math.sqrt(copies)} fill={tone.after} fillOpacity=".7" />)}
    {before.filter(row => row[1]).map(([p]) => <Arrow key={p} x1={at(p)} y1={76} x2={at(p)} y2={112} width={1.8} />)}
    <Label x={at(0.05)} y={96} size={13} tone={tone.fault}>dropped</Label>
    <Tag x={12} y={138}>AFTER: 8 EQUAL COPIES</Tag><line x1="24" x2="376" y1="206" y2="206" stroke={tone.world} strokeWidth="2" />
    {before.flatMap(([p, copies]) => Array.from({ length: copies }, (_, k) => <circle key={p + ' ' + k} cx={at(p)} cy={198 - k * 13} r="5.4" fill={tone.after} />))}
    <Label x={at(0.05)} y={196} size={13}>nothing left here</Label>
    <Label x={200} y={230} size={13} tone={c.muted}>copies start identical and spread out when the cart moves</Label>
  </>;
}

function BetweenPeaks() {
  const { particles } = particleUpdate(0, 2, 4, 1, 1200);
  const bins = weightedHistogram(particles, -4, 4, 32);
  const west = particles.reduce((sum, { position, weight }) => sum + (position < 0 ? weight : 0), 0);
  return <FigurePlot x={26} y={30} w={352} h={140} xDomain={[-4, 4]} yDomain={[0, 1]} xTicks={[-4, -2, 0, 2, 4]} yLabel="Weight per metre" xLabel="Position (m)">{(px, py) => <>
    {bins.map(bin => <rect key={bin.start} x={px(bin.start)} width={px(bin.start + bin.width) - px(bin.start) - 1} y={py(bin.density)} height={py(0) - py(bin.density)} fill={tone.after} fillOpacity=".55" />)}
    <path d={`M${px(0)} ${py(0)}V${py(0.5)}`} stroke={tone.fault} strokeWidth="3" strokeDasharray="5 3" /><Label x={px(0)} y={py(0.66)} size={13} tone={tone.fault}>mean: near 0 m,</Label><Label x={px(0)} y={py(0.55)} size={13} tone={tone.fault}>no weight here</Label>
    <Label x={px(-3.9)} y={py(0.5)} anchor="start" size={13}>{`${Math.round(west * 100)}% west`}</Label><Label x={px(3.9)} y={py(0.5)} anchor="end" size={13}>{`${Math.round((1 - west) * 100)}% east`}</Label>
  </>}</FigurePlot>;
}

export default {
  'range-slope': [246, RangeSlope],
  'curved-cloud': [246, CurvedCloud],
  'either-side': [198, EitherSide],
  'three-approximations': [182, ThreeApproximations],
  'function-and-slope': [256, FunctionAndSlope],
  'zero-slope': [226, ZeroSlope],
  'line-of-sight': [214, LineOfSight],
  'angle-wrap': [268, AngleWrap],
  'wrong-branch': [200, WrongBranch],
  'sigma-points': [212, SigmaPoints],
  'sigma-through-curve': [272, SigmaThroughCurve],
  'mirror-cancels': [236, MirrorCancels],
  'particles-weighted': [244, ParticlesWeighted],
  'effective-count': [190, EffectiveCount],
  'resampling': [242, Resampling],
  'between-peaks': [222, BetweenPeaks],
};
