import React from 'react';
import { biasDrift } from '../labs/plants.js';
import { Area, Arrow, c, Curve, FigurePlot, Ground, Label, RoverSide, RoverTop, samples, Tag, tone, Turn, Wire } from './parts.jsx';

function WheelTurns() {
  const wheel = (x, angle, ghost) => <g opacity={ghost ? 0.4 : 1}>
    <circle cx={x} cy="84" r="34" fill={tone.body} fillOpacity=".12" stroke={c.ink} strokeWidth="3" />
    <line x1={x} y1="84" x2={x + 34 * Math.cos(angle)} y2={84 + 34 * Math.sin(angle)} stroke={tone.sensed} strokeWidth="3.4" />
    <circle cx={x} cy="84" r="4" fill={c.ink} />
  </g>;
  return <>
    <Ground x1={12} x2={388} y={118} />
    {wheel(66, Math.PI / 2, true)}{wheel(280, Math.PI / 2, false)}
    <Turn cx={280} cy={84} r={46} from={150} to={30} color={tone.body} />
    <Arrow x1={108} y1={84} x2={228} y2={84} color={tone.body} width={2.8} />
    <Label x={168} y={72} size={13}>one full turn</Label>
    <Wire d="M66 132V150M280 132V150" tone={tone.sensed} width={2} /><Arrow x1={66} y1={142} x2={280} y2={142} color={tone.sensed} doubleEnded width={2} />
    <Label x={173} y={164} size={13} tone={tone.sensed}>one rim length farther along: 0.50 m</Label>
    <Label x={200} y={194} size={13} tone={c.muted}>the count says how far, but not where it began</Label>
  </>;
}

function FloorMark() {
  return <>
    <Ground x1={12} x2={388} y={118} />
    <rect x="225" y="120" width="40" height="9" fill={tone.sensed} />
    <Label x={245} y={148} size={13} tone={tone.sensed}>surveyed mark: 12.00 m</Label>
    <g opacity=".45"><RoverSide x={284} ground={118} mast={false} color={tone.second} /></g>
    <RoverSide x={245} ground={118} mast={false} />
    <Label x={316} y={48} anchor="start" size={13} tone={tone.second}>wheel count</Label><Label x={316} y={66} anchor="start" size={13} tone={tone.second}>said 12.35 m</Label>
    <Arrow x1={284} y1={58} x2={250} y2={58} color={tone.fault} width={2.6} />
    <Label x={222} y={62} anchor="end" size={13} tone={tone.fault}>the mark corrects it by −0.35 m</Label>
    <Label x={200} y={178} size={13} tone={c.muted}>a fix ties the motion to a known place</Label>
  </>;
}

function GapGrowth() {
  return <FigurePlot x={48} y={34} w={332} h={160} xDomain={[0, 8]} yDomain={[0, 5]} xTicks={[0, 2, 4, 6, 8]} yTicks={[0, 2, 4]} yLabel="Position (m)" xLabel="Time (s)">{(px, py) => { const at = t => 0.5 * t; return <>
    <path d={`M${px(0)} ${py(0.1)}L${px(6)} ${py(at(6) + 0.75)}V${py(at(6) - 0.75)}L${px(0)} ${py(0)}Z`} fill={tone.sensed} fillOpacity=".25" />
    <path d={`M${px(6)} ${py(at(6) - 0.32)}L${px(8)} ${py(at(8) - 0.15)}V${py(at(8) - 0.75)}L${px(6)} ${py(at(6) - 0.52)}Z`} fill={tone.sensed} fillOpacity=".25" />
    <Curve points={[[0, 0], [6, 3]]} px={px} py={py} tone={tone.sensed} width={3} />
    <Curve points={[[6, 3], [6, 2.58], [8, 3.55]]} px={px} py={py} tone={tone.sensed} width={3} />
    <circle cx={px(6)} cy={py(2.55)} r="6" fill={c.plot} stroke={tone.wanted} strokeWidth="3" />
    <Label x={px(6) + 12} y={py(2.05)} anchor="start" size={13} tone={tone.wanted}>a fix arrives</Label>
    <Label x={px(0.4)} y={py(3.6)} anchor="start" size={13} tone={tone.sensed}>no fix: the band</Label>
    <Label x={px(0.4)} y={py(3.05)} anchor="start" size={13} tone={tone.sensed}>of doubt widens</Label>
    <Label x={px(3.4)} y={py(0.55)} anchor="start" size={13}>line: the best estimate</Label>
  </>; }}</FigurePlot>;
}

function SpecificForce() {
  const box = (x, y, squash, color) => <g>
    <rect x={x - 42} y={y} width="84" height="78" rx="5" fill={c.plot} stroke={color} strokeWidth="2.4" />
    <path d={`M${x - 24} ${y + 78}${Array.from({ length: 7 }, (_, i) => `L${x + (i % 2 ? -12 : 12) - 0} ${y + 78 - (i + 1) * squash}`).join('')}`} fill="none" stroke={tone.sensed} strokeWidth="2" />
    <rect x={x - 22} y={y + 78 - 8 * squash - 16} width="44" height="16" rx="2" fill={c.ink} fillOpacity=".6" />
  </g>;
  return <>
    <Tag y={18}>AT REST ON THE FLOOR</Tag><Tag x={214} y={18}>FALLING FREELY</Tag>
    <line x1="200" x2="200" y1="8" y2="212" stroke={c.grid} strokeWidth="2" />
    {box(66, 58, 4, tone.body)}
    <Ground x1={12} x2={186} y={140} />
    <Arrow x1={122} y1={136} x2={122} y2={66} color={tone.body} width={3} />
    <Label x={132} y={92} anchor="start" size={13}>floor</Label><Label x={132} y={109} anchor="start" size={13}>pushes</Label><Label x={132} y={126} anchor="start" size={13}>up</Label>
    <Label x={98} y={178} size={13} tone={tone.sensed}>spring squeezed</Label><Label x={98} y={200} size={13} mono>reads +9.8 m/s²</Label>
    {box(270, 48, 6.4, tone.second)}
    <Arrow x1={334} y1={62} x2={334} y2={132} color={tone.second} width={3} />
    <Label x={344} y={96} anchor="start" size={13}>only</Label><Label x={344} y={113} anchor="start" size={13}>gravity</Label>
    <Label x={300} y={178} size={13} tone={tone.sensed}>spring relaxed</Label><Label x={300} y={200} size={13} mono>reads 0</Label>
  </>;
}

function FourErrors() {
  const truth = t => 0.9 * Math.sin(t);
  const jitter = [0.2, -0.3, 0.12, 0.28, -0.22, -0.1, 0.3, -0.26, 0.05, 0.24, -0.3, 0.16, -0.08];
  const panel = (x, y, title, fn, points) => <g>
    <Tag x={x} y={y - 8}>{title}</Tag>
    <FigurePlot x={x} y={y} w={178} h={68} xDomain={[0, 6.3]} yDomain={[-1.5, 1.5]}>{(px, py) => <>
      <line x1={px(0)} x2={px(6.3)} y1={py(0)} y2={py(0)} stroke={c.grid} strokeWidth="1.4" />
      <Curve points={samples(truth, 0, 6.3)} px={px} py={py} width={2.6} />
      {points ? points.map(([t, v]) => <circle key={t} cx={px(t)} cy={py(v)} r="3.4" fill={tone.sensed} />) : <Curve points={samples(fn, 0, 6.3)} px={px} py={py} tone={tone.sensed} width={2.8} dash="7 4" />}
    </>}</FigurePlot>
  </g>;
  return <>
    {panel(10, 28, 'BIAS: ALWAYS HIGH', t => truth(t) + 0.45)}
    {panel(212, 28, 'SCALE: STRETCHED', t => truth(t) * 1.5)}
    {panel(10, 134, 'NOISE: SCATTERED', null, jitter.map((n, i) => [i * 0.525, truth(i * 0.525) + n]))}
    {panel(212, 134, 'LATE: SHIFTED', t => truth(t - 0.7))}
    <Label x={10} y={226} anchor="start" size={13} tone={tone.body}>solid: the real motion</Label>
    <Label x={392} y={226} anchor="end" size={13} tone={tone.sensed}>dashes or dots: the reading</Label>
  </>;
}

function LeverAndAge() {
  return <>
    <Tag y={18}>WHERE IT WAS SEEN FROM</Tag>
    <RoverTop x={96} y={74} scale={1.6} />
    <circle cx={137} cy="74" r="5" fill={tone.sensed} />
    <circle cx={330} cy="74" r="7" fill="none" stroke={tone.wanted} strokeWidth="3" />
    <Arrow x1={144} y1={74} x2={320} y2={74} color={tone.sensed} width={2.4} />
    <Label x={236} y={64} size={13} tone={tone.sensed}>sensor says 2.0 m</Label>
    <Arrow x1={96} y1={116} x2={136} y2={116} color={tone.fault} width={2} head={6} doubleEnded />
    <Label x={146} y={120} anchor="start" size={13} tone={tone.fault}>0.3 m lever arm: 2.3 m from the axle</Label>
    <line x1="8" x2="392" y1="136" y2="136" stroke={c.grid} strokeWidth="2" />
    <Tag y={156}>WHEN IT WAS SEEN</Tag>
    <RoverTop x={110} y={196} ghost color={tone.sensed} scale={1.2} /><RoverTop x={262} y={196} scale={1.2} />
    <Arrow x1={146} y1={196} x2={236} y2={196} color={tone.body} width={2.4} />
    <Label x={110} y={238} size={13} tone={tone.sensed}>the reading, 0.25 s old</Label>
    <Label x={272} y={238} size={13}>the cart now: 0.20 m on</Label>
    <Label x={344} y={201} size={13} mono>0.8 m/s</Label>
    <Label x={392} y={18} anchor="end" size={13} tone={c.muted}>not to scale</Label>
  </>;
}

function HeadingDrift() {
  const at = distance => [30 + distance * 34, 150];
  const angle = 5 * Math.PI / 180;
  const end = [30 + 340 * Math.cos(angle), 150 - 340 * Math.sin(angle)];
  return <>
    <path d={`M30 150H370L${end[0]} ${end[1]}Z`} fill={tone.fault} fillOpacity=".12" />
    <Arrow x1={30} y1={150} x2={372} y2={150} color={tone.body} width={3} />
    <Wire d={`M30 150L${end[0]} ${end[1]}`} tone={tone.sensed} width={3} dash="8 4" />
    {[2, 4, 6, 8, 10].map(d => { const x = at(d)[0]; const gap = (x - 30) * Math.tan(angle); return <g key={d}><Wire d={`M${x} 150V${150 - gap}`} tone={tone.fault} width={2} /><Label x={x} y={172} size={13} mono>{d}</Label></g>; })}
    <Label x={200} y={194} size={13}>distance driven (m)</Label>
    <Label x={128} y={92} size={13} tone={tone.sensed}>where dead reckoning puts it</Label>
    <Label x={376} y={100} anchor="end" size={13} tone={tone.fault}>0.87 m off</Label>
    <Label x={376} y={82} anchor="end" size={13} tone={tone.fault}>after 10 m</Label>
    <Label x={36} y={36} anchor="start" size={13}>The heading is wrong by only 5°,</Label>
    <Label x={36} y={54} anchor="start" size={13}>and the wheel count is perfect.</Label>
  </>;
}

function BiasGrowth() {
  return <FigurePlot x={48} y={34} w={332} h={162} xDomain={[0, 20]} yDomain={[0, 4.4]} xTicks={[0, 5, 10, 15, 20]} yTicks={[0, 1, 2, 4]} yLabel="Position error (m)" xLabel="Time without a fix (s)">{(px, py) => <>
    <Area points={samples(t => biasDrift(0.02, t).position, 0, 20)} px={px} py={py} tone={tone.fault} opacity={0.14} />
    <Curve points={samples(t => biasDrift(0.02, t).position, 0, 20)} px={px} py={py} tone={tone.fault} width={3} />
    {[[10, '1 m at 10 s'], [20, '4 m at 20 s']].map(([t, text]) => <g key={t}><circle cx={px(t)} cy={py(biasDrift(0.02, t).position)} r="5.5" fill={tone.fault} />
      <Label x={px(t) - 12} y={py(biasDrift(0.02, t).position) - 4} anchor="end" size={13}>{text}</Label></g>)}
    <Label x={px(0.6)} y={py(3.7)} anchor="start" size={13}>twice the time,</Label><Label x={px(0.6)} y={py(3.2)} anchor="start" size={13}>four times the error</Label>
  </>}</FigurePlot>;
}

function TiltLeak() {
  const panel = (x, tilt, title, note, color) => { const a = tilt * Math.PI / 180; const g = 78; const [ox, oy] = [x + 84, 134]; return <g>
    <Tag x={x} y={18} tone={color}>{title}</Tag>
    <rect x={ox - 38} y={oy - 14} width="76" height="28" rx="4" fill={tone.body} fillOpacity=".2" stroke={tone.body} strokeWidth="2.2" />
    <Arrow x1={ox} y1={oy - 16} x2={ox} y2={oy - 16 - g} color={tone.sensed} width={tilt ? 3 : 6} head={tilt ? undefined : 11} />
    <Arrow x1={ox} y1={oy - 16} x2={ox + g * Math.sin(a)} y2={oy - 16 - g * Math.cos(a)} color={tone.wanted} width={2.4} dashed="5 3" />
    {/* What is left is the reading minus the gravity the software expects, from tip to tip. */}
    {tilt !== 0 && <Arrow x1={ox + g * Math.sin(a)} y1={oy - 16 - g * Math.cos(a)} x2={ox} y2={oy - 16 - g} color={tone.fault} width={3.2} head={8} />}
    <Label x={ox} y={184} size={13} tone={color}>{note}</Label>
  </g>; };
  return <>
    {panel(8, 0, 'ATTITUDE RIGHT', 'gravity cancels fully', tone.sensed)}
    {panel(212, 18, 'ATTITUDE TILTED', 'some gravity is left over', tone.fault)}
    <Label x={284} y={44} anchor="end" size={13} tone={tone.fault}>false push</Label>
    <Label x={8} y={208} anchor="start" size={13} tone={tone.sensed}>solid: what the sensor feels, straight up</Label>
    <Label x={8} y={226} anchor="start" size={13} tone={tone.wanted}>dashed: gravity along the software’s idea of up</Label>
    <Label x={200} y={248} size={13} tone={c.muted}>a 1° error leaks 0.17 m/s². The tilt is exaggerated here.</Label>
  </>;
}

function FourSatellites() {
  const sats = [[44, 40], [142, 18], [262, 22], [356, 48]];
  const at = [196, 186];
  return <>
    {sats.map(([x, y], i) => <g key={i}>
      <line x1={x} y1={y + 8} x2={at[0]} y2={at[1] - 18} stroke={tone.sensed} strokeWidth="2" strokeDasharray="6 4" />
      <rect x={x - 7} y={y - 7} width="14" height="14" fill={c.plot} stroke={c.ink} strokeWidth="2" />
      <path d={`M${x - 26} ${y - 5}h15v10h-15zM${x + 11} ${y - 5}h15v10h-15z`} fill={tone.body} fillOpacity=".35" stroke={tone.body} strokeWidth="1.6" />
      <Label x={x + (at[0] - x) * 0.36} y={y + (at[1] - y) * 0.36} size={13} mono>{'range ' + (i + 1)}</Label>
    </g>)}
    <Ground x1={12} x2={388} y={206} /><RoverSide x={196} ground={206} scale={0.7} mast={false} />
    <Label x={16} y={160} anchor="start" size={13}>unknown:</Label><Label x={16} y={178} anchor="start" size={13}>x, y, z</Label>
    <Label x={384} y={160} anchor="end" size={13} tone={tone.fault}>and one more:</Label><Label x={384} y={178} anchor="end" size={13} tone={tone.fault}>its clock error</Label>
    <Label x={200} y={234} size={13}>four unknowns need at least four measurements</Label>
  </>;
}

function PredictCorrect() {
  const px = value => 60 + (value - 4) * 52;
  const bell = (mean, sigma, y, height, color, dash) => { const pts = samples(v => Math.exp(-((v - mean) ** 2) / 2 / sigma ** 2), Math.max(3.2, mean - 3 * sigma), Math.min(10.4, mean + 3 * sigma)); const d = pts.map(([v, h]) => `${px(v).toFixed(1)} ${(y - h * height).toFixed(1)}`).join('L');
    return <g><path d={`M${px(pts[0][0])} ${y}L${d}L${px(pts.at(-1)[0])} ${y}Z`} fill={color} fillOpacity=".2" /><path d={'M' + d} fill="none" stroke={color} strokeWidth="2.6" strokeDasharray={dash} /></g>; };
  const line = y => <line x1="16" x2="392" y1={y} y2={y} stroke={tone.world} strokeWidth="1.6" />;
  return <>
    <Tag y={18}>1. PREDICT: ADD THE MOVEMENT</Tag>
    {line(92)}{bell(5, 0.7, 92, 46, tone.second, '5 4')}{bell(7.6, 1, 92, 34, tone.sensed)}
    <Arrow x1={px(5)} y1={106} x2={px(7.6)} y2={106} color={tone.body} width={2.8} />
    <Label x={px(5)} y={40} size={13} tone={tone.second}>before</Label><Label x={px(7.6)} y={52} size={13} tone={tone.sensed}>wider</Label><Label x={px(6.3)} y={124} size={13}>wheels say it moved</Label>
    <Tag y={152}>2. CORRECT: IF A FIX ARRIVES</Tag>
    {line(222)}{bell(7.6, 1, 222, 34, tone.sensed, '5 4')}{bell(8.6, 0.75, 222, 42, tone.wanted, '2 4')}{bell(8.24, 0.6, 222, 56, tone.sensed)}
    <Label x={px(6.4)} y={186} anchor="end" size={13} tone={tone.sensed}>prediction</Label><Label x={px(9.4)} y={182} anchor="start" size={13} tone={tone.wanted}>fix</Label>
    <Label x={px(8.24)} y={246} size={13} tone={tone.sensed}>solid: the new, narrower estimate</Label>
  </>;
}

function WeightedBells() {
  const normal = (mean, sigma) => x => Math.exp(-((x - mean) ** 2) / 2 / sigma ** 2) / sigma;
  return <FigurePlot x={20} y={34} w={360} h={140} xDomain={[2, 13]} yDomain={[0, 1.25]} xTicks={[[4, '4'], [8, '8'], [12, '12']]} xLabel="Position along the aisle (m)">{(px, py) => <>
    <Curve points={samples(normal(8, 2), 2, 13)} px={px} py={py} tone={tone.second} width={2.8} dash="7 4" />
    <Curve points={samples(normal(9, 1), 2, 13)} px={px} py={py} tone={tone.wanted} width={2.8} dash="2 5" />
    <Area points={samples(normal(8.8, 0.894), 2, 13)} px={px} py={py} tone={tone.sensed} />
    <Curve points={samples(normal(8.8, 0.894), 2, 13)} px={px} py={py} tone={tone.sensed} width={3} />
    <Label x={px(5.6)} y={py(0.5)} anchor="end" size={13} tone={tone.second}>prediction 8 m,</Label><Label x={px(5.6)} y={py(0.36)} anchor="end" size={13} tone={tone.second}>give or take 2 m</Label>
    <Label x={px(10.6)} y={py(0.66)} anchor="start" size={13} tone={tone.wanted}>fix 9 m,</Label><Label x={px(10.6)} y={py(0.52)} anchor="start" size={13} tone={tone.wanted}>± 1 m</Label>
    <Label x={px(8.5)} y={py(1.12) - 7} size={13} tone={tone.sensed}>result 8.8 m, ± 0.89 m</Label>
  </>}</FigurePlot>;
}

function BiasBeyond() {
  const sigma = t => Math.sqrt(0.0025 + t * 0.0025);
  return <FigurePlot x={48} y={34} w={332} h={160} xDomain={[0, 20]} yDomain={[0, 0.75]} xTicks={[0, 5, 10, 15, 20]} yTicks={[0, [0.25, '0.25'], [0.5, '0.5']]} yLabel="Metres" xLabel="Time without a fix (s)">{(px, py) => <>
    <Area points={samples(sigma, 0, 20)} px={px} py={py} tone={tone.sensed} opacity={0.25} />
    <Curve points={samples(sigma, 0, 20)} px={px} py={py} tone={tone.sensed} width={3} />
    <Curve points={[[0, 0], [20, 0.7]]} px={px} py={py} tone={tone.fault} width={3} dash="8 4" />
    <Label x={px(1)} y={py(0.62)} anchor="start" size={13} tone={tone.fault}>real error from a steady</Label><Label x={px(1)} y={py(0.54)} anchor="start" size={13} tone={tone.fault}>0.035 m/s bias</Label>
    <Label x={px(19.6)} y={py(0.105)} anchor="end" size={13} tone={tone.sensed}>error the filter expects:</Label><Label x={px(19.6)} y={py(0.025)} anchor="end" size={13} tone={tone.sensed}>one standard deviation</Label>
  </>}</FigurePlot>;
}

export default {
  'wheel-turns': [206, WheelTurns], 'floor-mark': [192, FloorMark], 'gap-growth': [240, GapGrowth],
  'specific-force': [214, SpecificForce], 'four-errors': [236, FourErrors], 'lever-and-age': [248, LeverAndAge],
  'heading-drift': [206, HeadingDrift], 'bias-growth': [242, BiasGrowth], 'tilt-leak': [258, TiltLeak], 'four-satellites': [244, FourSatellites],
  'navigation-fusion': [256, PredictCorrect], 'weighted-bells': [220, WeightedBells], 'bias-beyond': [240, BiasBeyond],
};
