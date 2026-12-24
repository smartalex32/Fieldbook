import React from 'react';
import { Arrow, Box, c, Cross, Label, Tag } from '../../../components/lab/SystemFigure.jsx';
import { Curve, FigurePlot, samples } from '../../../components/lab/FigurePlot.jsx';
import { fuseEstimates } from '../labs/evidence.js';
import { radians } from '../labs/geometry.js';
import { RoverTop, Target, tone, Turn } from './parts.jsx';

const Wall = ({ d }) => <path d={d} fill="none" stroke={tone.world} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />;
const gaussian = (mean, deviation) => x => Math.exp(-0.5 * ((x - mean) / deviation) ** 2) / (deviation * Math.sqrt(2 * Math.PI));

function RangeRay() {
  const [x, y] = [70, 156];
  const [ex, ey] = [x + 262 * Math.cos(radians(24)), y - 262 * Math.sin(radians(24))];
  return <>
    <Wall d="M308 16V196" />
    <line x1={x} y1={y} x2="246" y2={y} stroke={tone.world} strokeDasharray="4 4" />
    <Arrow x1={x + 22} y1={y - 10} x2={ex - 2} y2={ey} color={tone.sensed} width={2.8} />
    <RoverTop x={x} y={y} scale={1.4} />
    <circle cx={x + 20} cy={y - 9} r="4" fill={tone.sensed} />
    <Turn cx={x} cy={y} r={96} from={0} to={23} color={tone.sensed} />
    <Label x={x + 106} y={y - 16} anchor="start" size={13} tone={tone.sensed}>24° left</Label>
    <Label x={164} y={78} size={13} tone={tone.sensed}>2.6 m to something</Label>
    <Label x={322} y={ey + 4} anchor="start" size={13}>a wall,</Label>
    <Label x={322} y={ey + 21} anchor="start" size={13}>perhaps</Label>
    <Label x={8} y={204} anchor="start" size={13} tone={c.muted}>measured from here, at this moment</Label>
  </>;
}

function TwoCorridors() {
  const corridor = (x, door) => <g>
    <Wall d={`M${x} 40V${door ? 92 : 190}`} />
    {door && <Wall d={`M${x} 134V190`} />}
    <Wall d={`M${x + 96} 40V190`} />
  </g>;
  return <>
    {corridor(36, false)}{corridor(264, true)}
    {[84, 312].map(x => <g key={x}>
      <Arrow x1={x} y1={148} x2={x - 42} y2={148} color={tone.sensed} width={2.4} />
      <Arrow x1={x} y1={148} x2={x + 42} y2={148} color={tone.sensed} width={2.4} />
      <RoverTop x={x} y={148} heading={90} ghost />
      <Label x={x} y={194} size={13} tone={tone.sensed}>1 m · 1 m</Label>
    </g>)}
    <Label x={84} y={24} size={13}>corridor A</Label>
    <Label x={312} y={24} size={13}>corridor B</Label>
    <Label x={198} y={98} size={13} tone={tone.limit}>same reading,</Label>
    <Label x={198} y={115} size={13} tone={tone.limit}>two places fit</Label>
    <Arrow x1={300} y1={124} x2={250} y2={114} color={tone.sensed} width={2} dashed="4 4" />
    <Label x={314} y={66} size={13} tone={tone.sensed}>doorway:</Label>
    <Label x={314} y={83} size={13} tone={tone.sensed}>it is B</Label>
  </>;
}

function PlaceTheWall() {
  return <>
    <line x1="200" x2="200" y1="8" y2="180" stroke={c.grid} strokeWidth="2" />
    <Label x={100} y={20} size={13}>robot position known</Label>
    <RoverTop x={36} y={98} />
    <Arrow x1={64} y1={98} x2={166} y2={98} color={tone.sensed} width={2.6} />
    <Wall d="M174 58V138" />
    <Label x={100} y={166} size={13} tone={tone.sensed}>wall goes in one place</Label>
    <Label x={300} y={20} size={13}>robot position unsure</Label>
    {[230, 240, 250].map(x => <RoverTop key={x} x={x} y={98} ghost />)}
    <Arrow x1={280} y1={98} x2={344} y2={98} color={tone.sensed} width={2.6} />
    {[350, 362, 374].map((x, index) => <line key={x} x1={x} x2={x} y1="58" y2="138" stroke={tone.world} strokeWidth="6" strokeOpacity={index === 1 ? 0.8 : 0.35} />)}
    <Label x={300} y={166} size={13} tone={tone.limit}>wall is unsure too</Label>
  </>;
}

function PixelRay() {
  const [ox, oy] = [64, 100];
  const s = 140;
  const f = 74;
  const [mx, my] = [ox + 2 * s, oy + 0.4 * s];
  return <>
    <Tag y={16}>SEEN FROM ABOVE</Tag>
    <line x1={ox} x2="386" y1={oy} y2={oy} stroke={tone.world} strokeDasharray="5 4" />
    <line x1={ox + f} x2={ox + f} y1={oy - 46} y2={oy + 46} stroke={tone.sensed} strokeWidth="4" />
    <Label x={ox + f} y={oy - 56} size={13} tone={tone.sensed}>image</Label>
    <Arrow x1={ox} y1={oy} x2={mx - 6} y2={my - 1} color={tone.sensed} width={2.4} />
    <rect x={ox - 24} y={oy - 14} width="24" height="28" rx="4" fill={tone.body} fillOpacity=".25" stroke={tone.body} strokeWidth="2" />
    <Label x={ox - 14} y={oy + 34} size={13} tone={tone.body}>camera</Label>
    <circle cx={ox + f} cy={oy + f * 0.2} r="5" fill={tone.sensed} stroke={c.plot} strokeWidth="1.6" />
    <Label x={ox + f + 10} y={oy - 12} anchor="start" size={13} mono>pixel 420 − 320 = 100</Label>
    <Target x={mx} y={my} color={tone.wanted} />
    <Arrow x1={mx + 18} y1={oy + 1} x2={mx + 18} y2={my} color={tone.wanted} width={2} doubleEnded />
    <Label x={mx + 48} y={my + 30} anchor="end" size={13} mono tone={tone.wanted}>X = 0.40 m</Label>
    <Arrow x1={ox} y1={196} x2={mx} y2={196} color={c.muted} width={1.8} doubleEnded />
    <Label x={(ox + mx) / 2} y={188} size={13} mono>Z = 2.0 m</Label>
    <Label x={200} y={224} size={13} mono>100 / 500 × 2.0 = 0.40 m</Label>
  </>;
}

function StereoRays() {
  const point = [306, 52];
  const cameras = [[56, 76, 'left camera'], [56, 156, 'right camera']];
  return <>
    <path d="M56 76L386 32M56 156L352 33" stroke={tone.sensed} strokeWidth="1.8" strokeDasharray="5 4" />
    {cameras.map(([x, y, name]) => <g key={name}>
      <path d={`M${x} ${y}L${point.join(' ')}`} stroke={tone.sensed} strokeWidth="2.6" />
      <rect x={x - 28} y={y - 13} width="28" height="26" rx="4" fill={tone.body} fillOpacity=".25" stroke={tone.body} strokeWidth="2" />
      <Label x={x - 34} y={y + 32} anchor="start" size={13} tone={tone.body}>{name}</Label>
    </g>)}
    <Target x={point[0]} y={point[1]} color={tone.wanted} />
    <Label x={point[0] + 20} y={point[1] + 34} size={13} tone={tone.wanted}>rays meet:</Label>
    <Label x={point[0] + 20} y={point[1] + 51} size={13} tone={tone.wanted}>depth known</Label>
    <path d="M14 76V156" stroke={c.muted} strokeWidth="1.6" />
    <circle cx="236" cy="81" r="5" fill={c.plot} stroke={tone.limit} strokeWidth="2.2" />
    <circle cx="350" cy="34" r="5" fill={c.plot} stroke={tone.limit} strokeWidth="2.2" />
    <Label x={256} y={146} anchor="start" size={13} tone={tone.limit}>one ray alone allows</Label>
    <Label x={256} y={163} anchor="start" size={13} tone={tone.limit}>any of these points</Label>
    <path d="M252 142L238 88" stroke={tone.limit} strokeWidth="1.2" />
  </>;
}

const corner = [...Array.from({ length: 8 }, (_, index) => [0, index * 11]), ...Array.from({ length: 9 }, (_, index) => [(index + 1) * 11, 0]), [99, 11], [99, 22]];
/** Two scans of one corner. Lines join each new point to its nearest old one, as the matching step does. */
function LiningUpClouds() {
  const panel = (left, turn, shift) => {
    const place = ([x, y]) => [left + 40 + x, 128 - y];
    const old = corner.map(place);
    const [cos, sin] = [Math.cos(radians(turn)), Math.sin(radians(turn))];
    const next = corner.map(([x, y], index) => place([x * cos - y * sin + shift[0] + index % 3 - 1, x * sin + y * cos + shift[1] + index % 2]));
    const nearest = ([x, y]) => old.reduce((best, point) => Math.hypot(point[0] - x, point[1] - y) < Math.hypot(best[0] - x, best[1] - y) ? point : best);
    return <g>
      {next.map((point, index) => <path key={index} d={`M${point.join(' ')}L${nearest(point).join(' ')}`} stroke={tone.wanted} strokeWidth="1.6" />)}
      {old.map(([x, y], index) => <circle key={index} cx={x} cy={y} r="4" fill={c.plot} stroke={tone.map} strokeWidth="1.8" />)}
      {next.map(([x, y], index) => <circle key={index} cx={x} cy={y} r="3" fill={tone.sensed} />)}
    </g>;
  };
  return <>
    <line x1="200" x2="200" y1="8" y2="156" stroke={c.grid} strokeWidth="2" />
    <Label x={100} y={20} size={13}>pair the nearest points</Label><Label x={300} y={20} size={13}>after a few rounds</Label>
    {panel(0, 13, [14, 9])}{panel(204, 0, [0, 0])}
    <circle cx="70" cy="177" r="4" fill={c.plot} stroke={tone.map} strokeWidth="1.8" /><Label x={82} y={182} anchor="start" size={13} tone={tone.map}>first scan</Label>
    <circle cx="230" cy="177" r="3.4" fill={tone.sensed} /><Label x={242} y={182} anchor="start" size={13} tone={tone.sensed}>second scan</Label>
  </>;
}

const heron = ['.......##...', '.......#####', '.......##...', '.......#....', '.......#....', '..######....', '.#######....', '#######.....', '....#.#.....', '....#.#.....', '....#.#.....'];
const heronCells = heron.flatMap((row, y) => [...row].flatMap((mark, x) => mark === '#' ? [[x, y]] : []));
function BoxOrOutline() {
  const cell = 11;
  const pond = left => <g>
    <rect x={left} y="32" width="176" height="146" rx="4" fill={tone.sensed} fillOpacity=".07" stroke={tone.world} strokeWidth="1.6" />
    {[[14, 60], [142, 56], [10, 112], [136, 124], [24, 160], [128, 164]].map(([x, y]) => <path key={x} d={`M${left + x} ${y}q5 -5 10 0t10 0`} fill="none" stroke={tone.world} strokeWidth="1.6" />)}
  </g>;
  const bird = (left, props) => heronCells.map(([x, y]) => <rect key={x + '-' + y} x={left + 22 + x * cell} y={44 + y * cell} width={cell} height={cell} {...props} />);
  return <>
    <Label x={98} y={20} size={13}>detection</Label><Label x={302} y={20} size={13}>segmentation</Label>
    {pond(10)}{pond(214)}
    {bird(10, { fill: tone.world, stroke: tone.world, strokeWidth: 0.6 })}
    <rect x="31" y="43" width={12 * cell + 2} height={11 * cell + 2} fill={tone.wanted} fillOpacity=".12" stroke={tone.wanted} strokeWidth="2.8" />
    {bird(214, { fill: tone.wanted, fillOpacity: 0.55, stroke: tone.wanted, strokeWidth: 1.2 })}
    <Label x={98} y={200} size={13} tone={tone.wanted}>{`${heron.length * heron[0].length} pixels in the box`}</Label>
    <Label x={98} y={218} size={13} tone={tone.fault}>{`only ${heronCells.length} are bird`}</Label>
    <Label x={302} y={200} size={13} tone={tone.wanted}>{`${heronCells.length} pixels marked`}</Label>
    <Label x={302} y={218} size={13} tone={tone.sensed}>all of them bird</Label>
  </>;
}

function DepthFails() {
  const frame = x => <rect x={x} y="32" width="116" height="92" rx="4" fill={tone.world} fillOpacity=".12" stroke={tone.world} strokeWidth="2" />;
  return <>
    {frame(10)}{frame(142)}{frame(274)}
    <Label x={68} y={22} size={13}>glare</Label>
    <circle cx="68" cy="78" r="30" fill={tone.limit} fillOpacity=".5" />
    <path d="M68 38V30M68 126V118M22 78h10M104 78h10M36 46l8 8M100 110l-8-8" stroke={tone.limit} strokeWidth="2.4" />
    <Label x={68} y={146} size={13} tone={tone.fault}>pixels full</Label>
    <Label x={200} y={22} size={13}>blank wall</Label>
    <Label x={200} y={83} size={13} tone={c.muted} halo="none">no detail</Label>
    <Label x={200} y={146} size={13} tone={tone.fault}>nothing to match</Label>
    <Label x={332} y={22} size={13}>repeated posts</Label>
    {[288, 310, 332, 354, 376].map(x => <rect key={x} x={x - 4} y="50" width="8" height="66" fill={tone.body} fillOpacity=".55" />)}
    <path d="M310 44Q321 34 332 44M332 44Q343 34 354 44" fill="none" stroke={tone.fault} strokeWidth="2.2" />
    <Label x={332} y={146} size={13} tone={tone.fault}>wrong match</Label>
    <Label x={200} y={174} size={13}>report “no depth”, never zero metres</Label>
  </>;
}

// Rover on a 10 m boardwalk: belief, belief after moving 3 m, sensor likelihood and posterior.
const places = Array.from({ length: 41 }, (_, index) => index * 0.25);
const normalise = values => values.map(value => value / values.reduce((sum, item) => sum + item, 0));
const before = normalise(places.map(gaussian(2.5, 0.5)));
const predicted = normalise(places.map(gaussian(5.5, 1.1)));
const likelihood = places.map(x => gaussian(6.3, 0.6)(x));
const posterior = normalise(places.map((_, index) => predicted[index] * likelihood[index]));

function PredictUpdate() {
  const px = value => 20 + value * 24;
  const rows = [
    ['before', before, tone.body], ['drive 3 m: blur', predicted, tone.body],
    ['measurement', normalise(likelihood), tone.sensed], ['combined', posterior, tone.shoulder],
  ];
  return <>
    {rows.map(([name, values, color], row) => {
      const base = 62 + row * 58;
      return <g key={name}>
        {values.map((value, index) => value > 0.002 && <rect key={index} x={px(places[index]) - 2.6} y={base - value * 190} width="5.2" height={value * 190} fill={color} fillOpacity=".7" />)}
        <line x1="20" x2="262" y1={base} y2={base} stroke={tone.world} strokeWidth="1.6" />
        <Label x={274} y={base - 18} anchor="start" size={13} tone={color}>{name.split(': ')[0]}</Label>
        {name.includes(': ') && <Label x={274} y={base - 2} anchor="start" size={13} weight={500} tone={c.muted}>shift, spread</Label>}
      </g>;
    })}
    {[0, 5, 10].map(value => <Label key={value} x={px(value)} y={254} size={13} mono tone={c.muted}>{value}</Label>)}
    <Label x={px(5)} y={274} size={13}>position along the boardwalk (m)</Label>
  </>;
}

function TwoGates() {
  const bar = (x, base, value, color, text) => <g>
    <rect x={x - 20} y={base - value * 84} width="40" height={value * 84} fill={color} fillOpacity=".3" stroke={color} strokeWidth="2" />
    <Label x={x} y={base - value * 84 - 7} size={13} mono>{text}</Label>
  </g>;
  const columns = [[64, 'before', [0.5, 0.5]], [170, 'fits the cue', [0.8, 0.2]], [326, 'after', [0.8, 0.2]]];
  return <>
    {columns.map(([x, name, values], index) => <g key={name}>
      {bar(x - 24, 126, values[0], [tone.body, tone.sensed, tone.shoulder][index], String(values[0]))}
      {bar(x + 24, 126, values[1], [tone.body, tone.sensed, tone.shoulder][index], String(values[1]))}
      <line x1={x - 48} x2={x + 48} y1="126" y2="126" stroke={tone.world} strokeWidth="1.6" />
      <Label x={x - 24} y={144} size={13}>A</Label><Label x={x + 24} y={144} size={13}>B</Label>
      <Label x={x} y={24} size={13} tone={[tone.body, tone.sensed, tone.shoulder][index]}>{name}</Label>
    </g>)}
    <Label x={117} y={98} size={18}>×</Label>
    <Arrow x1={228} y1={94} x2={268} y2={94} color={tone.world} />
    <Label x={200} y={174} size={13} mono>products 0.4 and 0.1, sum 0.5</Label>
    <Label x={200} y={192} size={13} mono>0.4 / 0.5 = 0.8 · 0.1 / 0.5 = 0.2</Label>
  </>;
}

// Guesses along a 10 m wall with three gates. Each sighting keeps copies of the guesses that explain it.
const gates = [2, 4.5, 9];
function keepLikely(guesses) {
  const fit = guesses.map(x => (x > 10 ? 0 : 0.004 + Math.max(...gates.map(gate => Math.exp(-0.5 * ((x - gate) / 0.25) ** 2)))));
  const total = fit.reduce((sum, value) => sum + value, 0);
  let [index, passed] = [0, fit[0]];
  return guesses.map((_, count) => {
    while (passed < (count + 0.5) / guesses.length * total) { index += 1; passed += fit[index]; }
    return guesses[index] + 0.22 * Math.sin(count * 2.4);
  });
}

function ParticlesGather() {
  const px = value => 20 + value * 36;
  const anywhere = Array.from({ length: 30 }, (_, index) => (index + 0.5) / 3);
  const nearGates = keepLikely(anywhere);
  const rows = [['before looking: anywhere', anywhere, 2], ['sees a gate', nearGates, 2], ['drives 2.5 m, sees a gate again', keepLikely(nearGates.map(x => x + 2.5)), 4.5]];
  return <>
    {rows.map(([name, guesses, real], row) => {
      const base = [58, 134, 250][row];
      const stacked = new Map();
      return <g key={name}>
        <Label x={8} y={[20, 98, 180][row]} anchor="start" size={13}>{name}</Label>
        {guesses.map((x, index) => {
          const bin = Math.round(x * 5);
          const height = stacked.get(bin) ?? 0;
          stacked.set(bin, height + 1);
          return <circle key={index} cx={px(bin / 5)} cy={base - 5 - height * 6} r="2.9" fill={tone.shoulder} />;
        })}
        <line x1={px(0)} x2={px(10)} y1={base} y2={base} stroke={tone.world} strokeWidth="2" />
        {gates.map(gate => <path key={gate} d={`M${px(gate) - 10} ${base}v13M${px(gate) + 10} ${base}v13`} stroke={tone.world} strokeWidth="4" />)}
        <path d={`M${px(real)} ${base + 3}l-6 11h12z`} fill={tone.body} />
      </g>;
    })}
    <Label x={px(gates[2])} y={284} size={13} tone={c.muted}>gate</Label>
    <Label x={px(gates[1])} y={284} size={13} tone={tone.body}>real rover</Label>
  </>;
}

function SpreadVersusError() {
  const rows = [['honest and unsure', x => gaussian(5, 1.4)(x), tone.sensed], ['two peaks', x => 0.5 * gaussian(3, 0.45)(x) + 0.5 * gaussian(7.4, 0.45)(x), tone.limit], ['confident and wrong', x => gaussian(8.2, 0.3)(x) * 0.62, tone.fault]];
  const px = value => 16 + value * 24;
  return <>
    <path d={`M${px(0)} 240l-7 12h14z`} transform="translate(8 0)" fill={tone.body} /><Label x={px(0) + 22} y={251} anchor="start" size={13} tone={tone.body}>real position in each case</Label>
    {rows.map(([name, fn, color], row) => {
      const base = 74 + row * 72;
      const points = samples(fn, 0, 10, 100);
      return <g key={name}>
        <path d={'M' + [[0, 0], ...points, [10, 0]].map(([x, y]) => `${px(x).toFixed(1)} ${(base - y * 66).toFixed(1)}`).join('L') + 'Z'} fill={color} fillOpacity=".25" stroke={color} strokeWidth="2.2" />
        <path d={`M${px([5, 3, 5][row])} ${base + 2}l-7 12h14z`} fill={tone.body} />
        <Label x={268} y={base - 18} anchor="start" size={13} tone={color}>{name.split(' ').slice(0, 2).join(' ')}</Label>
        <Label x={268} y={base - 1} anchor="start" size={13} tone={color}>{name.split(' ').slice(2).join(' ')}</Label>
      </g>;
    })}
    <path d={`M${px(5.2)} 104V150`} stroke={c.ink} strokeWidth="2" strokeDasharray="4 3" />
    <Label x={px(5.2)} y={98} size={13}>mean</Label>
  </>;
}

function WeightedFusion() {
  return <FigurePlot x={24} y={36} w={352} h={150} xDomain={[0.2, 1.8]} yDomain={[0, 4.6]} xTicks={[0.5, 1, 1.5]} xLabel="Distance along the route (m)">
    {(px, py) => <>
      {[[1, 0.3, tone.body, 2.4], [1.3, 0.1, tone.sensed, 2.4], [1.27, Math.sqrt(0.009), tone.shoulder, 3.2]].map(([mean, deviation, color, width], index) =>
        <Curve key={index} points={samples(gaussian(mean, deviation), 0.2, 1.8, 160)} px={px} py={py} tone={color} width={width} dash={index === 1 ? '6 4' : undefined} />)}
      <Label x={px(0.56)} y={py(2.2)} size={13} tone={tone.body}>wheels: 1.00 m</Label>
      <Label x={px(0.56)} y={py(2.2) + 17} size={13} mono tone={c.muted}>variance 0.09</Label>
      <Label x={px(1.42)} y={py(3)} anchor="start" size={13} tone={tone.sensed}>landmark:</Label>
      <Label x={px(1.42)} y={py(3) + 17} anchor="start" size={13} tone={tone.sensed}>1.30 m</Label>
      <Label x={px(1.48)} y={py(3) + 34} anchor="start" size={13} mono tone={c.muted}>var. 0.01</Label>
      <Label x={px(1.2)} y={py(4.2)} anchor="end" size={13} tone={tone.shoulder}>fused: 1.27 m</Label>
      <Label x={px(1.2)} y={py(4.2) + 17} anchor="end" size={13} mono tone={c.muted}>variance 0.009</Label>
    </>}
  </FigurePlot>;
}

// Variance grows by 0.125 m² per metre, as in the worked example. A landmark of ±0.10 m stands every 0.80 m.
function GrowAndShrink() {
  const legs = 3;
  const leg = 0.8;
  const band = [];
  let spread = 0.1;
  for (let index = 0; index <= legs; index += 1) {
    const start = spread;
    const grown = distance => Math.sqrt(start ** 2 + 0.125 * distance);
    band.push(...samples(grown, 0, index === legs ? leg / 2 : leg, 16).map(([x, value]) => [index * leg + x, value]));
    spread = fuseEstimates([0, grown(leg)], [0, 0.1]).spread;
  }
  const end = band.at(-1)[0];
  return <FigurePlot x={50} y={42} w={330} h={132} xDomain={[0, end]} yDomain={[-0.45, 0.45]} xTicks={[0, 0.8, 1.6, 2.4]} yTicks={[-0.3, 0, 0.3]}
    xLabel="Distance driven (m)" yLabel="Doubt (± m)">
    {(px, py) => <>
      <path d={'M' + [...band, ...band.map(([x, value]) => [x, -value]).reverse()].map(([x, value]) => `${px(x).toFixed(1)} ${py(value).toFixed(1)}`).join('L') + 'Z'} fill={tone.sensed} fillOpacity=".24" stroke={tone.sensed} strokeWidth="2.2" strokeLinejoin="round" />
      <line x1={px(0)} x2={px(end)} y1={py(0)} y2={py(0)} stroke={tone.body} strokeWidth="2.4" strokeDasharray="6 4" />
      {[1, 2, 3].map(index => <g key={index}><path d={`M${px(index * leg)} ${py(0.45)}V${py(-0.45)}`} stroke={tone.wanted} strokeWidth="1.8" strokeDasharray="3 4" /><path d={`M${px(index * leg)} ${py(0.45) - 1}l-6 -10h12z`} fill={tone.wanted} /></g>)}
      <Label x={px(0.42)} y={py(-0.38)} size={13} tone={tone.sensed}>driving</Label>
      <Label x={px(1.6)} y={py(0.45) - 18} anchor="start" size={13} tone={tone.wanted}>landmark seen</Label>
      <RoverTop x={px(end) - 14} y={py(0)} scale={0.62} />
    </>}
  </FigurePlot>;
}

function InnovationGate() {
  const px = value => 200 + value * 55;
  return <>
    <path d={'M' + samples(gaussian(0, 1), -3.4, 3.4, 90).map(([x, y]) => `${px(x).toFixed(1)} ${(128 - y * 230).toFixed(1)}`).join('L')} fill="none" stroke={tone.body} strokeWidth="2.4" />
    <line x1={px(-3.5)} x2={px(3.5)} y1="128" y2="128" stroke={tone.world} strokeWidth="1.6" />
    {[-3, 3].map(value => <line key={value} x1={px(value)} x2={px(value)} y1="42" y2="136" stroke={tone.limit} strokeWidth="2.2" strokeDasharray="6 4" />)}
    <Label x={px(0)} y={24} size={13} tone={tone.body}>differences we expect</Label>
    <Label x={px(3) - 4} y={36} size={13} tone={tone.limit}>gate</Label>
    <Label x={px(-3) + 4} y={36} size={13} tone={tone.limit}>gate</Label>
    <circle cx={px(0.95)} cy="128" r="7" fill={tone.sensed} stroke={c.plot} strokeWidth="2" />
    <Label x={px(0.95)} y={156} size={13} tone={tone.sensed}>0.30 m apart</Label>
    <Label x={px(0.95)} y={173} size={13} mono>0.95, use it</Label>
    <Cross x={px(3.4)} y={128} size={7} />
    <Label x={390} y={156} anchor="end" size={13} tone={tone.fault}>far out:</Label>
    <Label x={390} y={173} anchor="end" size={13} tone={tone.fault}>investigate</Label>
    <Label x={px(-2)} y={156} size={13} tone={c.muted}>in standard</Label>
    <Label x={px(-2)} y={173} size={13} tone={c.muted}>deviations</Label>
  </>;
}

function DoubleCount() {
  return <>
    <Box x={8} y={72} w={86} h={50} lines={['one image', '1.3 m']} size={13} tone={tone.sensed} />
    <Arrow x1={98} y1={86} x2={142} y2={50} color={tone.sensed} width={2.2} />
    <Arrow x1={98} y1={108} x2={142} y2={142} color={tone.sensed} width={2.2} />
    <Box x={146} y={26} w={78} h={44} lines={['node 1', '±0.10 m']} size={13} tone={tone.sensed} />
    <Box x={146} y={122} w={78} h={44} lines={['node 2', '±0.10 m']} size={13} tone={tone.sensed} />
    <Arrow x1={228} y1={50} x2={270} y2={82} color={tone.world} width={2.2} />
    <Arrow x1={228} y1={142} x2={270} y2={112} color={tone.world} width={2.2} />
    <circle cx="288" cy="97" r="16" fill={c.plot} stroke={tone.fault} strokeWidth="2.4" />
    <Label x={288} y={103} size={16}>+</Label>
    <path d="M330 40v18M330 49H386M386 40v18" stroke={tone.fault} strokeWidth="2.2" fill="none" transform="translate(-1 0)" />
    <Label x={352} y={32} size={13} tone={tone.fault}>claims ±0.07</Label>
    <path d="M318 142v18M318 151H392M392 142v18" stroke={tone.sensed} strokeWidth="2.2" fill="none" />
    <Label x={352} y={182} size={13} tone={tone.sensed}>true ±0.10</Label>
    <Label x={128} y={198} size={13} tone={c.muted}>same picture, counted twice</Label>
  </>;
}

const cellTone = { free: tone.sensed, hit: tone.fault, unknown: tone.world };
function Cell({ x, y, size = 34, kind, text }) {
  return <g>
    <rect x={x} y={y} width={size} height={size} fill={cellTone[kind]} fillOpacity={{ free: 0.16, hit: 0.45, unknown: 0.12 }[kind]}
      stroke={cellTone[kind]} strokeWidth="1.6" strokeDasharray={kind === 'unknown' ? '3 3' : undefined} />
    {text && <Label x={x + size / 2} y={y + size / 2 + 5} size={13} halo="none">{text}</Label>}
  </g>;
}

function BeamEvidence() {
  return <>
    <RoverTop x={36} y={88} />
    {Array.from({ length: 8 }, (_, index) => <Cell key={index} x={76 + index * 38} y={69} size={38} kind={index < 4 ? 'free' : index === 4 ? 'hit' : 'unknown'} text={String(index + 1)} />)}
    <Arrow x1={64} y1={56} x2={244} y2={56} color={tone.sensed} width={2.6} />
    <Label x={150} y={44} size={13} tone={tone.sensed}>beam gets through</Label>
    <Label x={247} y={44} anchor="start" size={13} tone={tone.fault}>stops here</Label>
    <Label x={152} y={132} size={13} tone={tone.sensed}>evidence of free</Label>
    <Label x={320} y={132} size={13} tone={c.muted}>hidden: no evidence</Label>
    <Label x={152} y={150} size={13} mono>0.25</Label>
    <Label x={247} y={150} size={13} mono>0.75</Label>
    <Label x={320} y={150} size={13} mono>0.50</Label>
    <Label x={200} y={176} size={13} tone={c.muted}>chance that each cell is occupied after one beam</Label>
  </>;
}

function OddsSteps() {
  const steps = [[50, '0.50', '1 : 1', 0.5], [178, '0.75', '3 : 1', 0.75], [306, '0.90', '9 : 1', 0.9]];
  return <>
    {steps.map(([x, chance, odds, level], index) => <g key={x}>
      <rect x={x - 20} y="40" width="84" height="84" rx="3" fill={c.plot} stroke={tone.world} strokeWidth="1.8" />
      <rect x={x - 20} y={124 - level * 84} width="84" height={level * 84} fill={index ? tone.fault : tone.world} fillOpacity=".3" />
      <Label x={x + 22} y={104} size={14} mono>{chance}</Label>
      <Label x={x + 22} y={144} size={13} mono>{odds}</Label>
      <Label x={x + 22} y={28} size={13}>{['start', 'one hit', 'second hit'][index]}</Label>
    </g>)}
    {[118, 246].map(x => <g key={x}>
      <Arrow x1={x} y1={82} x2={x + 36} y2={82} color={tone.fault} width={2.4} />
      <Label x={x + 17} y={71} size={13} mono tone={tone.fault}>× 3</Label>
    </g>)}
    <Label x={200} y={174} size={13} tone={c.muted}>odds, occupied to free</Label>
    <Label x={200} y={194} size={13} tone={tone.limit}>a replayed copy of the first beam must not move this</Label>
  </>;
}

function LogOddsScale() {
  const px = value => 200 + value * 66;
  const mark = [[-Math.log(9), '0.10'], [-Math.log(3), '0.25'], [0, '0.50'], [Math.log(3), '0.75'], [Math.log(9), '0.90']];
  return <>
    <rect x={px(-2.7)} y="72" width={px(0) - px(-2.7)} height="18" fill={tone.sensed} fillOpacity=".22" />
    <rect x={px(0)} y="72" width={px(2.7) - px(0)} height="18" fill={tone.fault} fillOpacity=".22" />
    <line x1={px(-2.8)} x2={px(2.8)} y1="81" y2="81" stroke={tone.world} strokeWidth="2" />
    {mark.map(([value, chance]) => <g key={chance}>
      <line x1={px(value)} x2={px(value)} y1="68" y2="94" stroke={c.ink} strokeWidth="2" />
      <Label x={px(value)} y={112} size={13} mono>{chance}</Label>
      <Label x={px(value)} y={130} size={13} mono tone={c.muted}>{value === 0 ? '0' : (value > 0 ? '+' : '−') + Math.abs(value).toFixed(1)}</Label>
    </g>)}
    <path d={`M${px(0)} 62Q${px(0.55)} 34 ${px(1.05)} 60`} fill="none" stroke={tone.fault} strokeWidth="2.4" />
    <Label x={px(0.55)} y={36} size={13} tone={tone.fault}>hit: +ln 3</Label>
    <path d={`M${px(0)} 62Q${px(-0.55)} 34 ${px(-1.05)} 60`} fill="none" stroke={tone.sensed} strokeWidth="2.4" />
    <Label x={px(-0.55)} y={36} size={13} tone={tone.sensed}>clear: −ln 3</Label>
    <Label x={px(-1.9)} y={18} size={13} tone={tone.sensed}>free</Label>
    <Label x={px(1.9)} y={18} size={13} tone={tone.fault}>occupied</Label>
    <Label x={200} y={156} size={13} tone={c.muted}>top row: chance · bottom row: log odds</Label>
  </>;
}

function SmearedMap() {
  const grid = (left, rows, title, poses) => <g>
    <Label x={left + 86} y={20} size={13}>{title}</Label>
    {rows.flatMap((row, y) => [...row].map((mark, x) => <rect key={x + '-' + y} x={left + 4 + x * 20} y={34 + y * 20} width="20" height="20"
      fill={mark === '#' ? tone.fault : mark === 'o' ? tone.fault : mark === '.' ? tone.sensed : tone.world}
      fillOpacity={mark === '#' ? 0.55 : mark === 'o' ? 0.24 : mark === '.' ? 0.12 : 0.06} stroke={c.line} strokeWidth="1" />))}
    {poses.map(([x, y, heading, ghost]) => <RoverTop key={x + '-' + heading} x={left + x} y={y} heading={heading} scale={0.72} ghost={ghost} />)}
  </g>;
  return <>
    {grid(10, ['......# ', '......# ', '......# ', '......# ', '......# '], 'position right', [[26, 84, 0, false]])}
    {grid(218, ['.....oo#', '.....o##', '.....##o', '....o##o', '....##oo'], 'position drifting', [[24, 78, 0, true], [30, 90, 14, true]])}
    <Label x={96} y={158} size={13} tone={tone.sensed}>one crisp wall</Label>
    <Label x={304} y={158} size={13} tone={tone.fault}>thick, slanted wall</Label>
  </>;
}

export default {
  'range-ray': [214, RangeRay],
  'two-corridors': [206, TwoCorridors],
  'place-the-wall': [180, PlaceTheWall],
  'pixel-ray': [234, PixelRay],
  'stereo-rays': [198, StereoRays],
  'lining-up-clouds': [192, LiningUpClouds],
  'box-or-outline': [228, BoxOrOutline],
  'depth-fails': [184, DepthFails],
  'predict-update': [282, PredictUpdate],
  'two-gates': [204, TwoGates],
  'particles-gather': [292, ParticlesGather],
  'spread-versus-error': [260, SpreadVersusError],
  'weighted-fusion': [230, WeightedFusion],
  'grow-and-shrink': [220, GrowAndShrink],
  'innovation-gate': [184, InnovationGate],
  'double-count': [210, DoubleCount],
  'beam-evidence': [188, BeamEvidence],
  'odds-steps': [204, OddsSteps],
  'log-odds-scale': [166, LogOddsScale],
  'smeared-map': [170, SmearedMap],
};
