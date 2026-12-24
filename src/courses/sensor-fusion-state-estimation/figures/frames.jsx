import React from 'react';
import { rotateCovariance } from '../labs/covariance.js';
import { normalSampler } from '../labs/noise.js';
import { Arrow, Axes2, c, Camera, Curve, Dots, Ellipse, FigurePlot, Label, RoverTop, samples, Tag, tone, Wire } from './parts.jsx';

const map = (x0, y0, s) => ([e, n]) => [x0 + e * s, y0 - n * s];

function Grid({ x0, y0, s, across, up }) {
  return <g stroke={c.grid} strokeWidth="1.3">
    {Array.from({ length: across + 1 }, (_, k) => <line key={'v' + k} x1={x0 + k * s} x2={x0 + k * s} y1={y0} y2={y0 - up * s} />)}
    {Array.from({ length: up + 1 }, (_, k) => <line key={'h' + k} x1={x0} x2={x0 + across * s} y1={y0 - k * s} y2={y0 - k * s} />)}
  </g>;
}

function NamedFrames() {
  const m = map(44, 194, 40);
  const [cx, cy] = m([3, 1]);
  const [px, py] = m([4.6, 3]);
  return <>
    <Grid x0={44} y0={194} s={40} across={5} up={4} />
    <Axes2 x={44} y={194} length={62} color={c.ink} axes={['', '']} /><Label x={112} y={214} size={13}>east</Label><Label x={36} y={126} anchor="end" size={13}>north</Label>
    <RoverTop x={cx} y={cy} heading={30} ghost />
    <Axes2 x={cx} y={cy} heading={30} length={58} color={tone.reading} axes={['', '']} />
    <Label x={cx + 62} y={cy - 14} anchor="start" size={13} tone={tone.reading}>forward</Label><Label x={cx - 36} y={cy - 58} anchor="end" size={13} tone={tone.reading}>left</Label>
    <circle cx={px} cy={py} r="7" fill={c.ink} />
    <Wire d={`M44 194L${px} ${py}`} tone={c.ink} dash="3 5" width={1.6} /><Wire d={`M${cx} ${cy}L${px} ${py}`} tone={tone.reading} dash="6 4" width={2} />
    <Label x={px + 8} y={py - 14} anchor="end" size={13}>one marker</Label>
    <Tag x={262} y={40}>MAP</Tag><Label x={262} y={60} anchor="start" size={13}>measured from</Label><Label x={262} y={77} anchor="start" size={13}>the map corner</Label>
    <Tag x={262} y={196}>SENSOR</Tag><Label x={262} y={214} anchor="start" size={13} tone={tone.reading}>from the camera</Label>
  </>;
}

function RotateTranslate() {
  const s = 27;
  const panel = (x0, title, draw) => <g><Tag x={x0 - 4} y={18}>{title}</Tag>{draw}</g>;
  const a = map(30, 150, 30);
  const b = map(192, 150, 30);
  const d = map(262, 176, s);
  const dot = ([x, y], color) => <circle cx={x} cy={y} r="6.5" fill={color} />;
  return <>
    {panel(12, '1. READ', <g>
      <Axes2 x={a([0, 0])[0]} y={a([0, 0])[1]} length={78} color={tone.reading} axes={['', '']} />
      <Label x={62} y={172} size={13} tone={tone.reading}>forward</Label><Label x={36} y={64} anchor="start" size={13} tone={tone.reading}>left</Label>
      {dot(a([2, 1]), tone.reading)}<Label x={a([2, 1])[0]} y={a([2, 1])[1] - 12} size={13} mono>(2, 1)</Label>
    </g>)}
    <line x1="122" x2="122" y1="8" y2="206" stroke={c.grid} strokeWidth="2" />
    {panel(136, '2. TURN 90°', <g>
      <Axes2 x={b([0, 0])[0]} y={b([0, 0])[1]} length={78} heading={90} color={tone.reading} axes={['', '']} />
      <Label x={b([0, 0])[0] + 8} y={80} anchor="start" size={13} tone={tone.reading}>fwd</Label><Label x={142} y={172} size={13} tone={tone.reading}>left</Label>
      {dot(b([-1, 2]), tone.reading)}<Label x={b([-1, 2])[0] - 6} y={b([-1, 2])[1] - 12} size={13} mono>(−1, 2)</Label>
    </g>)}
    <line x1="238" x2="238" y1="8" y2="206" stroke={c.grid} strokeWidth="2" />
    {panel(250, '3. ADD (4, 2)', <g>
      <Grid x0={262} y0={176} s={s} across={4} up={5} />
      <Axes2 x={262} y={176} length={42} color={c.ink} axes={['', '']} />
      <Arrow x1={262} y1={176} x2={d([4, 2])[0]} y2={d([4, 2])[1]} color={tone.before} width={2} dashed="5 4" />
      <RoverTop x={d([4, 2])[0]} y={d([4, 2])[1]} heading={90} scale={0.6} />
      {dot(d([3, 4]), c.ink)}<Label x={d([3, 4])[0]} y={d([3, 4])[1] - 12} size={13} mono>(3, 4)</Label>
      <Label x={316} y={196} size={13}>on the map</Label>
    </g>)}
  </>;
}

function PoseWhenTaken() {
  return <>
    <Label x={82} y={20} size={13} tone={tone.reading}>photo taken, 10.2 s</Label><Label x={270} y={20} size={13}>photo arrives, 10.4 s</Label>
    <g opacity=".55"><RoverTop x={82} y={150} color={tone.reading} /></g><RoverTop x={228} y={150} />
    <Camera x={82} y={128} turn={180} /><Camera x={228} y={128} turn={180} color={tone.fault} />
    <Arrow x1={118} y1={150} x2={204} y2={150} color={tone.truth} width={2.4} />
    <Arrow x1={82} y1={110} x2={82} y2={66} color={tone.reading} width={2.6} /><circle cx="82" cy="54" r="7" fill={c.ink} />
    <Arrow x1={228} y1={110} x2={228} y2={66} color={tone.fault} width={2} dashed="5 4" /><circle cx="228" cy="54" r="7" fill={c.plot} stroke={tone.fault} strokeWidth="2.4" strokeDasharray="4 3" />
    <Label x={96} y={58} anchor="start" size={13}>real marker</Label>
    <Label x={244} y={50} anchor="start" size={13} tone={tone.fault}>where the arrival</Label><Label x={244} y={67} anchor="start" size={13} tone={tone.fault}>pose would put it</Label>
    <Label x={200} y={200} size={13} tone={c.muted}>from above: use the pose at the time of the photo</Label>
  </>;
}

function FourErrors() {
  const m = map(116, 104, 38);
  const errors = [[2, 1], [2, -1], [-2, 1], [-2, -1]];
  return <>
    <Arrow x1={20} y1={104} x2={216} y2={104} width={1.5} /><Arrow x1={116} y1={176} x2={116} y2={28} width={1.5} />
    <Label x={208} y={122} size={13} tone={c.muted}>first</Label><Label x={124} y={30} anchor="start" size={13} tone={c.muted}>second</Label>
    {errors.map(e => { const [x, y] = m(e); const same = e[0] * e[1] > 0; return <g key={e.join()}>
      <Arrow x1={116} y1={104} x2={x} y2={y} color={same ? tone.reading : tone.fault} width={2.4} dashed={same ? undefined : '5 3'} />
      <Label x={x + Math.sign(e[0]) * 4} y={y + (e[1] > 0 ? -9 : 19)} size={13} mono tone={same ? tone.reading : tone.fault}>{same ? '+2' : '−2'}</Label>
    </g>; })}
    <Label x={238} y={48} anchor="start" size={13}>mean of first²: 4 m²</Label><Label x={238} y={74} anchor="start" size={13}>mean of second²: 1 m²</Label>
    <Label x={238} y={112} anchor="start" size={13}>products: +2 −2 −2 +2</Label><Label x={238} y={132} anchor="start" size={13}>their mean: 0 m²</Label>
    <Label x={200} y={200} size={13} tone={c.muted}>no covariance, because the products cancel</Label>
  </>;
}

function CovarianceSign() {
  const next = normalSampler(23);
  const pairs = Array.from({ length: 34 }, () => [next(), next()]);
  const panel = (x, mix, title, note, color) => <g key={x}>
    <Label x={x} y={20} size={13} tone={color}>{title}</Label>
    <Arrow x1={x - 52} y1={92} x2={x + 54} y2={92} width={1.3} /><Arrow x1={x} y1={144} x2={x} y2={38} width={1.3} />
    <Dots points={pairs.map(p => { const [a, b] = mix(p); return [x + a * 19, 92 - b * 19]; })} color={color} r={3} />
    <Label x={x} y={166} size={13} tone={c.muted}>{note}</Label>
  </g>;
  return <>
    {panel(68, ([a, b]) => [a, -0.85 * a + 0.4 * b], 'negative', 'one up, one down', tone.fault)}
    {panel(200, ([a, b]) => [a, b], 'near zero', 'no pattern', c.muted)}
    {panel(332, ([a, b]) => [a, 0.85 * a + 0.4 * b], 'positive', 'up together', tone.reading)}
  </>;
}

function TurnedEllipse() {
  const turned = rotateCovariance([4, 0, 1], Math.PI / 4);
  const panel = (x, covariance, title, heading, rows) => <g>
    <Tag x={x - 88} y={18}>{title}</Tag>
    <Arrow x1={x - 84} y1={106} x2={x + 86} y2={106} width={1.3} /><Arrow x1={x} y1={182} x2={x} y2={32} width={1.3} />
    <Ellipse cx={x} cy={106} covariance={covariance} scale={15.5} color={tone.reading} />
    <RoverTop x={x} y={106} heading={heading} scale={0.55} />
    {rows.map((row, k) => <Label key={k} x={x} y={204 + k * 18} size={13}>{row}</Label>)}
  </g>;
  return <>
    {panel(100, [4, 0, 1], 'FACING EAST', 0, ['east 4, north 1 m²', 'covariance 0'])}
    {panel(300, turned, 'TURNED 45°', 45, ['east 2.5, north 2.5 m²', 'covariance 1.5 m²'])}
  </>;
}

function SquaredSlope() {
  return <FigurePlot x={48} y={34} w={330} h={164} xDomain={[1.7, 2.4]} yDomain={[2.8, 5.6]} xTicks={[1.8, 2, 2.1, 2.3]} yTicks={[3, 4, 5]} yLabel="Reading p² (m²)" xLabel="Position p (m)">{(px, py) => <>
    <Curve points={samples(p => p * p, 1.7, 2.36, 40)} px={px} py={py} tone={tone.truth} width={3} />
    <Curve points={[[1.75, 3], [2.38, 5.52]]} px={px} py={py} tone={tone.after} dash="6 4" />
    <path d={`M${px(2)} ${py(4)}H${px(2.1)}V${py(4.41)}`} fill="none" stroke={tone.reading} strokeWidth="2.6" />
    <Dots points={[[px(2), py(4)], [px(2.1), py(4.41)]]} color={tone.truth} r={5} />
    <Label x={px(2.05)} y={py(4) + 18} size={13} tone={tone.reading}>+0.10 m</Label>
    <Label x={px(2.115)} y={py(4.13)} anchor="start" size={13} tone={tone.reading}>+0.41 m²</Label>
    <Label x={px(1.72)} y={py(5.2)} anchor="start" size={13} tone={tone.after}>straight line: +0.40 m²</Label>
    <Label x={px(1.72)} y={py(4.8)} anchor="start" size={13}>slope at 2 m is 4 m</Label>
  </>}</FigurePlot>;
}

function TwoDirections() {
  const s = 17;
  const [x, y] = [128, 112];
  const step = 3.6 / Math.SQRT2 * s;
  return <>
    <Arrow x1={26} y1={y} x2={234} y2={y} width={1.3} /><Arrow x1={x} y1={208} x2={x} y2={18} width={1.3} />
    <Ellipse cx={x} cy={y} covariance={[2.5, 1.5, 2.5]} scale={s} color={tone.reading} />
    <Arrow x1={x} y1={y} x2={x + step} y2={y - step} color={tone.truth} width={2.8} />
    <Arrow x1={x} y1={y} x2={x - step} y2={y - step} color={tone.fault} width={2.8} />
    <Label x={250} y={62} anchor="start" size={13} tone={tone.truth}>3.6 m northeast:</Label><Label x={250} y={80} anchor="start" size={13}>still inside</Label>
    <Label x={250} y={114} anchor="start" size={13} tone={tone.fault}>3.6 m northwest:</Label><Label x={250} y={132} anchor="start" size={13}>outside</Label>
    <Label x={250} y={166} anchor="start" size={13} tone={tone.reading}>reaches 4.90 m along</Label><Label x={250} y={184} anchor="start" size={13} tone={tone.reading}>and 2.45 m across</Label>
  </>;
}

function HowMuchInside() {
  const next = normalSampler(29);
  const s = 17;
  const cloud = Array.from({ length: 100 }, () => { const [a, b] = [2 * next(), next()]; return [(a - b) / Math.SQRT2, (a + b) / Math.SQRT2]; });
  const size = ([a, b]) => (2.5 * a * a - 3 * a * b + 2.5 * b * b) / 4;
  const inner = cloud.filter(p => size(p) <= 1).length;
  const outer = cloud.filter(p => size(p) <= 5.991).length;
  return <>
    <Ellipse cx={124} cy={110} covariance={[2.5, 1.5, 2.5]} scale={s} color={tone.reading} fill={0.08} />
    <Ellipse cx={124} cy={110} covariance={[2.5, 1.5, 2.5]} scale={s} level={1} color={tone.limit} dash="5 3" />
    <Dots points={cloud.map(([a, b]) => [124 + a * s, 110 - b * s])} color={c.ink} r={2.4} />
    <Label x={238} y={58} anchor="start" size={13} tone={tone.reading}>95% contour</Label><Label x={238} y={76} anchor="start" size={13}>{`${outer} of these 100 inside`}</Label>
    <Label x={238} y={118} anchor="start" size={13} tone={tone.limit}>one spread each way</Label><Label x={238} y={136} anchor="start" size={13}>39% expected inside</Label><Label x={238} y={154} anchor="start" size={13}>{`${inner} of these 100 inside`}</Label>
  </>;
}

export default {
  'named-frames': [222, NamedFrames],
  'frames-and-transforms': [210, RotateTranslate],
  'pose-when-taken': [212, PoseWhenTaken],
  'four-errors': [212, FourErrors],
  'covariance-sign': [178, CovarianceSign],
  'turned-ellipse': [234, TurnedEllipse],
  'squared-slope': [246, SquaredSlope],
  'two-directions': [218, TwoDirections],
  'how-much-inside': [218, HowMuchInside],
};
