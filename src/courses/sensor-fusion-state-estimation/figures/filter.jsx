import React from 'react';
import { predictAxis } from '../labs/trajectory.js';
import { Arrow, Bell, Box, c, Camera, Cross, Curve, Dots, Ellipse, FigurePlot, Ground, Label, Rail, RoverSide, Route, samples, Tag, tone, Wire } from './parts.jsx';

const band = (px, py, points) => 'M' + points.map(([t, mean, half]) => `${px(t)} ${py(mean + half)}`).join('L') + 'L' + [...points].reverse().map(([t, mean, half]) => `${px(t)} ${py(mean - half)}`).join('L') + 'Z';

function MovesWhileWaiting() {
  const x = k => 62 + k * 134;
  return <>
    <Ground x1={8} x2={392} y={104} />
    {[0, 1, 2].map(k => <g key={k}>
      <rect x={x(k) - 14 - k * 16} y="34" width={28 + k * 32} height="70" rx="4" fill={tone.before} fillOpacity=".2" stroke={tone.before} strokeWidth="1.8" strokeDasharray={k ? '5 3' : undefined} />
      <RoverSide x={x(k)} ground={104} mast={false} scale={0.7} />
      <Label x={x(k)} y={134} size={13} mono>{`${k}.0 s`}</Label>
    </g>)}
    <Label x={x(0)} y={24} size={13} tone={tone.reading}>last camera frame</Label><Label x={x(1.5)} y={24} size={13} tone={tone.before}>predicted, less and less sure</Label>
    <Label x={200} y={162} size={13} tone={c.muted}>next place = last place + speed × time that has passed</Label>
  </>;
}

function CorrectionStep() {
  const at = metre => 36 + (metre - 6) * 40;
  return <>
    <Rail at={at} marks={[6, 7, 8, 9, 10, 11, 12, 13, 14]} y={148} />
    <path d={`M${at(9)} 52V148`} stroke={tone.before} strokeWidth="3" strokeDasharray="6 4" /><path d={`M${at(12)} 52V148`} stroke={tone.reading} strokeWidth="3" strokeDasharray="2 4" /><path d={`M${at(10)} 88V148`} stroke={tone.after} strokeWidth="4" />
    <Label x={at(9)} y={26} size={13} tone={tone.before}>predicted reading</Label><Label x={at(9)} y={44} size={13} mono>9 m</Label><Label x={at(12)} y={26} size={13} tone={tone.reading}>actual reading</Label><Label x={at(12)} y={44} size={13} mono>12 m</Label>
    <Arrow x1={at(9)} y1={70} x2={at(12) - 3} y2={70} color={tone.fault} width={2.6} />
    <Label x={at(12) + 10} y={75} anchor="start" size={13} tone={tone.fault}>innovation 3 m</Label>
    <Arrow x1={at(9)} y1={112} x2={at(10) - 3} y2={112} color={tone.after} width={3} />
    <Label x={at(10) + 10} y={106} anchor="start" size={13} tone={tone.after}>updated</Label><Label x={at(10) + 10} y={123} anchor="start" size={13} tone={tone.after}>estimate</Label>
    <Label x={200} y={194} size={13} tone={c.muted}>the filter moves part of the way, not all of it</Label>
  </>;
}

function MissingReading() {
  const points = [[0, 1, 0.35], [1, 1.5, 0.45], [1, 1.5, 0.3], [2, 2, 0.45], [2, 2, 0.3], [5, 3.5, 1.15], [5, 3.4, 0.32], [6, 3.9, 0.45], [6, 3.9, 0.3], [7, 4.4, 0.45]];
  return <FigurePlot x={44} y={34} w={334} h={150} xDomain={[0, 7]} yDomain={[0, 5]} xTicks={[0, 1, 2, 3, 4, 5, 6, 7]} yTicks={[0, 2, 4]} yLabel="Position (m)" xLabel="Time (s)">{(px, py) => <>
    <path d={band(px, py, points)} fill={tone.after} fillOpacity=".24" /><Curve points={points} px={px} py={py} tone={tone.after} width={2.8} />
    <Dots points={[[px(1), py(1.52)], [px(2), py(1.95)], [px(5), py(3.35)], [px(6), py(3.95)]]} color={tone.reading} r={5} hollow />
    {[3, 4].map(t => <Cross key={t} x={px(t)} y={py(0.5)} size={5} />)}
    <Label x={px(4.4)} y={py(0.35)} anchor="start" size={13} tone={tone.fault}>no reading</Label>
    <Label x={px(0.2)} y={py(4.4)} anchor="start" size={13} tone={tone.after}>the band widens while</Label><Label x={px(0.2)} y={py(3.85)} anchor="start" size={13} tone={tone.after}>only the model is left</Label>
  </>}</FigurePlot>;
}

function SpeedTimesGap() {
  return <>
    <Rail at={m => 40 + (m - 4) * 60} marks={[4, 5, 6, 7, 8, 9]} y={96} />
    {[[5, 10], [7, 11], [9, 12]].map(([m, t], k) => <g key={m} opacity={k ? 1 : 0.55}><RoverSide x={40 + (m - 4) * 60} ground={96} mast={false} scale={0.66} /><Label x={40 + (m - 4) * 60} y={62} size={13} mono>{`${t} s`}</Label></g>)}
    <Arrow x1={100} y1={36} x2={340} y2={36} color={tone.truth} width={2.6} /><Label x={220} y={26} size={13}>2 m/s for 2 s adds 4 m</Label>
    <Label x={16} y={154} anchor="start" size={13} mono>new position = 1 × position + 2 s × velocity</Label>
    <Label x={16} y={176} anchor="start" size={13} mono>new velocity = 0 × position + 1 × velocity</Label>
    <Label x={16} y={202} anchor="start" size={13} tone={c.muted}>each line is one row of the matrix F, for a 2 s gap</Label>
  </>;
}

function SpreadFromSpeed() {
  const half = t => Math.sqrt(1 + 0.25 * t * t);
  const rows = samples(half, 0, 4, 30).map(([t, h]) => [t, 5 + 2 * t, h]);
  return <FigurePlot x={44} y={34} w={334} h={150} xDomain={[0, 4]} yDomain={[2, 16]} xTicks={[[0, '10'], [1, '11'], [2, '12'], [3, '13'], [4, '14']]} yTicks={[5, 9, 13]} yLabel="Position (m)" xLabel="Time (s)">{(px, py) => <>
    {[-1, 0, 1].map(k => <Curve key={k} points={[[0, 5], [4, 13 + k * 2]]} px={px} py={py} tone={tone.world} dash="4 4" width={1.6} />)}
    <path d={band(px, py, rows)} fill={tone.before} fillOpacity=".22" /><Curve points={rows} px={px} py={py} tone={tone.before} width={3} />
    <Arrow x1={px(0)} y1={py(4)} x2={px(0)} y2={py(6)} color={tone.before} doubleEnded width={2.6} />
    <Arrow x1={px(2)} y1={py(9 - half(2))} x2={px(2)} y2={py(9 + half(2))} color={tone.before} doubleEnded width={2.6} />
    <Label x={px(0.12)} y={py(3)} anchor="start" size={13} tone={tone.before}>± 1 m, variance 1</Label><Label x={px(2.12)} y={py(5.9)} anchor="start" size={13} tone={tone.before}>± 1.41 m, variance 2</Label>
    <Label x={px(0.1)} y={py(14.6)} anchor="start" size={13}>dashed: speeds of 1.5, 2 and 2.5 m/s</Label>
  </>}</FigurePlot>;
}

function JointShear() {
  const late = predictAxis({ mean: [0, 0], covariance: [1, 0, 0.25] }, 2, 0).covariance;
  const panel = (x, covariance, title, note, draw) => <g>
    <Tag x={x - 88} y={18}>{title}</Tag>
    <Arrow x1={x - 82} y1={102} x2={x + 86} y2={102} width={1.4} /><Arrow x1={x} y1={164} x2={x} y2={34} width={1.4} />
    <Ellipse cx={x} cy={102} covariance={covariance} scale={52} level={1} color={tone.before} />
    {draw}<Label x={x} y={184} size={13}>{note}</Label>
  </g>;
  return <>
    {panel(100, [1, 0, 0.25], 'AT 10 S', 'the two errors are unrelated', <Label x={106} y={44} anchor="start" size={13} tone={c.muted}>velocity error</Label>)}
    {panel(300, late, 'AT 12 S', 'fast carts are now farther on', <><Arrow x1={300} y1={76} x2={352} y2={76} color={tone.truth} width={2} /><Arrow x1={300} y1={128} x2={248} y2={128} color={tone.truth} width={2} /><Label x={372} y={122} size={13} tone={c.muted}>position</Label></>)}
    <Label x={200} y={208} size={13} tone={c.muted}>so a later position reading also says something about speed</Label>
  </>;
}

function Cycle() {
  return <>
    <Box x={10} y={72} w={112} h={50} lines={['Last estimate', 'at 10 s']} tone={tone.after} />
    <Box x={146} y={72} w={108} h={50} lines={['Predict', 'now at 12 s']} tone={tone.before} strong />
    <Box x={278} y={72} w={112} h={50} lines={['Correct', 'still at 12 s']} tone={tone.after} strong />
    <Arrow x1={122} y1={97} x2={145} y2={97} /><Arrow x1={254} y1={97} x2={277} y2={97} />
    <Label x={200} y={22} size={13}>motion model</Label><Label x={200} y={39} size={13}>and new doubt Q</Label><Arrow x1={200} y1={46} x2={200} y2={70} color={tone.before} />
    <Label x={334} y={22} size={13} tone={tone.reading}>reading taken</Label><Label x={334} y={39} size={13} tone={tone.reading}>at 12 s</Label><Arrow x1={334} y1={46} x2={334} y2={70} color={tone.reading} />
    <Route points={[[334, 122], [334, 154], [66, 154], [66, 124]]} color={tone.after} /><Label x={200} y={174} size={13} tone={tone.after}>becomes the next starting point</Label>
  </>;
}

function BayToBay() {
  const bay = (x, y, name, value, color) => <Box x={x} y={y} w={92} h={46} lines={[name, value]} tone={color} strong={x > 200} />;
  // Each label sits on its own line, a quarter of the way along.
  const lines = [[48, 48, '× 0.9'], [56, 146, '× 0.1'], [146, 56, '× 0.2'], [154, 154, '× 0.8']];
  return <>
    <Tag x={12} y={18}>NOW</Tag><Tag x={296} y={18}>NEXT</Tag>
    {lines.map(([y1, y2]) => <Arrow key={y1} x1={104} y1={y1} x2={294} y2={y2} color={tone.before} width={2.4} />)}
    {lines.map(([y1, y2, text]) => { const y = y1 + (y2 - y1) / 4; return <g key={text}><rect x="127" y={y - 9} width="49" height="18" fill={c.plot} /><Label x={151.5} y={y + 5} size={13} mono>{text}</Label></g>; })}
    {bay(12, 30, 'Bay A', '0.6', tone.before)}{bay(12, 126, 'Bay B', '0.4', tone.before)}{bay(296, 30, 'Bay A', '0.62', tone.after)}{bay(296, 126, 'Bay B', '0.38', tone.after)}
    <Label x={12} y={204} anchor="start" size={13} mono>A: 0.6 × 0.9 + 0.4 × 0.2 = 0.62</Label>
    <Label x={12} y={224} anchor="start" size={13} mono>B: 0.6 × 0.1 + 0.4 × 0.8 = 0.38</Label>
  </>;
}

function WhichReadings() {
  const x = k => 110 + k * 44;
  const row = (y, name, used, target, color) => <g>
    <Label x={10} y={y + 5} anchor="start" size={13} tone={color}>{name}</Label>
    <line x1={x(0) - 8} x2={x(6) + 8} y1={y} y2={y} stroke={tone.world} strokeWidth="1.8" />
    <Dots points={Array.from({ length: used + 1 }, (_, k) => [x(k), y])} color={tone.reading} r={5} />
    <path d={`M${x(target)} ${y - 19}l7 10h-14z`} fill={color} transform={`rotate(180 ${x(target)} ${y - 14})`} />
  </g>;
  return <>
    <path d={`M${x(4)} 26V166`} stroke={c.muted} strokeWidth="1.6" strokeDasharray="4 4" /><Label x={x(4)} y={18} size={13}>now</Label>
    {row(62, 'Filtering', 4, 4, tone.after)}{row(108, 'Prediction', 4, 6, tone.before)}{row(154, 'Smoothing', 4, 2, tone.limit)}
    <Label x={200} y={192} size={13} tone={c.muted}>dots: readings used. triangle: the moment estimated.</Label>
  </>;
}

function OneNumberCycle() {
  const at = metre => 24 + (metre - 4) * 29;
  const row = (y, mean, variance, color, text) => <g><Bell mean={mean} variance={variance} px={at} base={y} scale={118} color={color} reach={2.8} /><line x1={at(4)} x2={at(16)} y1={y} y2={y} stroke={tone.world} strokeWidth="1.6" /><Label x={390} y={y - 19} anchor="end" size={13} tone={color}>{text}</Label></g>;
  return <>
    {row(60, 7, 1, tone.after, 'start: 7 m, variance 1')}
    <Arrow x1={at(7)} y1={72} x2={at(9) - 4} y2={94} color={tone.truth} width={2.2} /><Label x={at(9) + 12} y={82} anchor="start" size={13}>wheels say +2 m, variance 1</Label>
    {row(134, 9, 2, tone.before, 'predict: 9 m, variance 2')}
    <Arrow x1={at(9)} y1={146} x2={at(10) - 3} y2={164} color={tone.reading} width={2.2} /><Label x={at(9) + 34} y={155} anchor="start" size={13} tone={tone.reading}>marker reads 12 m, variance 4</Label>
    {row(206, 10, 4 / 3, tone.after, 'correct: 10 m, var. 1.33')}
    {[4, 6, 8, 10, 12, 14, 16].map(v => <Label key={v} x={at(v)} y={226} size={13} weight={500} tone={c.muted} mono>{String(v)}</Label>)}
  </>;
}

function InnovationSpread() {
  const bar = (x, w, color, text, dash) => <g><rect x={x} y="44" width={w} height="34" fill={color} fillOpacity=".25" stroke={color} strokeWidth="2" strokeDasharray={dash} /><Label x={x + w / 2} y={66} size={13}>{text}</Label></g>;
  return <>
    <Tag y={24}>HOW FAR OFF COULD THE READING BE?</Tag>
    {bar(20, 120, tone.before, 'prediction 2 m²', '6 4')}{bar(140, 240, tone.reading, 'sensor 4 m²')}
    <Arrow x1={20} y1={94} x2={380} y2={94} doubleEnded width={2} /><Label x={200} y={114} size={13}>S = 6 m², a spread of about 2.45 m</Label>
    <line x1="20" x2="380" y1="150" y2="150" stroke={tone.world} strokeWidth="2" /><path d="M200 140V160" stroke={tone.before} strokeWidth="3" /><path d="M102 142H298V158H102Z" fill={c.ink} fillOpacity=".12" />
    <circle cx="320" cy="150" r="6" fill={tone.reading} /><Label x={200} y={180} size={13} tone={tone.before}>predicted 9 m</Label><Label x={330} y={180} size={13} tone={tone.reading}>read 12 m</Label>
    <Label x={200} y={206} size={13} tone={c.muted}>3 m off is a little more than one spread: not surprising</Label>
  </>;
}

function GainCurve() {
  return <FigurePlot x={44} y={34} w={330} h={140} xDomain={[0, 16]} yDomain={[0, 1]} xTicks={[0, 4, 8, 12, 16]} yTicks={[0, 0.5, 1]} yLabel="Gain K" xLabel="Reading variance R (m²)">{(px, py) => <>
    <Curve points={samples(r => 2 / (2 + r), 0, 16, 80)} px={px} py={py} tone={tone.after} width={3} />
    <circle cx={px(4)} cy={py(1 / 3)} r="6" fill={tone.after} />
    <Label x={px(4) + 12} y={py(0.43)} anchor="start" size={13}>R = 4: move one third of the way</Label>
    <Label x={px(0.7)} y={py(0.9)} anchor="start" size={13} tone={tone.reading}>perfect sensor: go all the way</Label>
    <Label x={px(15.8)} y={py(0.25)} anchor="end" size={13} tone={tone.before}>poor sensor: hardly move</Label>
  </>}</FigurePlot>;
}

function VelocityLearns() {
  const [ox, oy] = [170, 116];
  const s = 34;
  return <>
    <Arrow x1={30} y1={oy} x2={386} y2={oy} width={1.4} /><Arrow x1={ox} y1={190} x2={ox} y2={26} width={1.4} />
    <Ellipse cx={ox} cy={oy} covariance={[2, 0.5, 0.25]} scale={s} color={tone.before} level={2.3} dash="6 4" />
    <path d={`M${ox + 3 * s} 34V190`} stroke={tone.reading} strokeWidth="2.6" strokeDasharray="2 4" />
    <Label x={ox + 3 * s + 8} y={46} anchor="start" size={13} tone={tone.reading}>marker reading</Label><Label x={ox + 3 * s + 8} y={63} anchor="start" size={13} mono>12 m</Label>
    <Arrow x1={ox} y1={oy} x2={ox + s} y2={oy - 0.25 * s} color={tone.after} width={3} /><circle cx={ox} cy={oy} r="5" fill={tone.before} /><circle cx={ox + s} cy={oy - 0.25 * s} r="6" fill={tone.after} />
    <Label x={14} y={44} anchor="start" size={13} tone={tone.before}>predicted:</Label><Label x={14} y={61} anchor="start" size={13} mono>9 m, 2 m/s</Label>
    <Label x={14} y={166} anchor="start" size={13} tone={tone.after}>corrected:</Label><Label x={14} y={183} anchor="start" size={13} mono>10 m, 2.25 m/s</Label>
    <Label x={384} y={oy + 18} anchor="end" size={13} tone={c.muted}>position</Label><Label x={ox + 6} y={24} anchor="start" size={13} tone={c.muted}>velocity</Label>
  </>;
}

function WhatIsLeft() {
  const s = 84;
  const bar = (y, w, color, text, dash) => <g><rect x="150" y={y} width={w * s} height="24" fill={color} fillOpacity=".28" stroke={color} strokeWidth="2" strokeDasharray={dash} /><Label x={142} y={y + 17} anchor="end" size={13}>{text}</Label></g>;
  return <>
    {bar(16, 2, tone.before, 'before', '6 4')}<Label x={326} y={33} anchor="start" size={13} mono>2 m²</Label>
    {bar(62, 8 / 9, tone.before, 'left of the old', '6 4')}<Label x={234} y={79} anchor="start" size={13} mono>(2/3)² × 2 = 0.89</Label>
    {bar(94, 4 / 9, tone.reading, 'sensor adds')}<Label x={198} y={111} anchor="start" size={13} mono>(1/3)² × 4 = 0.44</Label>
    {bar(140, 4 / 3, tone.after, 'after')}<Label x={270} y={157} anchor="start" size={13} mono>1.33 m²</Label>
    <Label x={200} y={194} size={13} tone={c.muted}>less than before, even though the sensor adds its own error</Label>
  </>;
}

const clock = s => 40 + (s - 4.9) * 620;

function TwoTimelines() {
  const line = (y, title) => <g><Tag y={y - 30}>{title}</Tag><line x1="24" x2="384" y1={y} y2={y} stroke={tone.world} strokeWidth="2.4" />{[5, 5.1, 5.2, 5.3, 5.4].map(t => <line key={t} x1={clock(t)} x2={clock(t)} y1={y - 4} y2={y + 4} stroke={tone.world} strokeWidth="2" />)}</g>;
  return <>
    {line(56, 'WHEN IT WAS TAKEN')}{line(140, 'WHEN IT ARRIVED')}
    <Arrow x1={clock(5)} y1={62} x2={clock(5.4) - 3} y2={133} color={tone.reading} width={2.4} /><Arrow x1={clock(5.2)} y1={62} x2={clock(5.25)} y2={132} color={tone.limit} width={2.4} dashed="5 3" />
    <Dots points={[[clock(5), 56], [clock(5.4), 140]]} color={tone.reading} r={6} />
    {[[5.2, 56], [5.25, 140]].map(([t, y]) => <rect key={y} x={clock(t) - 6} y={y - 6} width="12" height="12" fill={tone.limit} />)}
    <Label x={clock(5)} y={42} size={13} tone={tone.reading}>camera 5.0</Label><Label x={clock(5.2) + 4} y={42} size={13} tone={tone.limit}>wheel 5.2</Label>
    <Label x={clock(5.25) - 16} y={164} size={13} tone={tone.limit}>wheel 5.25</Label><Label x={clock(5.4) - 8} y={164} size={13} tone={tone.reading}>camera 5.4</Label>
    <Label x={200} y={194} size={13} tone={c.muted}>the camera saw the cart first but its message came second</Label>
  </>;
}

function StaleAsFresh() {
  const at = metre => 70 + metre * 190;
  return <>
    <Ground x1={10} x2={390} y={106} />
    <g opacity=".5"><RoverSide x={at(0)} ground={106} mast={false} color={tone.reading} /></g><RoverSide x={at(1.2)} ground={106} mast={false} />
    <Label x={at(0)} y={42} size={13} tone={tone.reading}>fix taken at 5.0 s</Label><Label x={at(1.2)} y={42} size={13}>cart at 5.4 s</Label>
    <Arrow x1={at(0)} y1={134} x2={at(1.2)} y2={134} color={tone.fault} doubleEnded width={2.4} /><Label x={at(0.6)} y={156} size={13} tone={tone.fault}>3 m/s × 0.4 s = 1.2 m of false error</Label>
    <Label x={200} y={184} size={13} tone={c.muted}>nothing is wrong with the sensor, only with the time used</Label>
  </>;
}

function OffsetAndSkew() {
  return <FigurePlot x={48} y={34} w={330} h={132} xDomain={[0, 10]} yDomain={[0, 0.12]} xTicks={[0, 5, 10]} yTicks={[0, 0.05, 0.1]} yLabel="Clock is ahead by (s)" xLabel="Real time (h)">{(px, py) => <>
    <Curve points={[[0, 0.05], [10, 0.05]]} px={px} py={py} tone={tone.reading} width={3} /><Curve points={[[0, 0], [10, 0.1]]} px={px} py={py} tone={tone.fault} width={3} dash="7 4" />
    <Label x={px(0.2)} y={py(0.056)} anchor="start" size={13} tone={tone.reading}>offset: always 0.05 s</Label>
    <Label x={px(9.9)} y={py(0.022)} anchor="end" size={13} tone={tone.fault}>skew: 0.01 s more each hour</Label>
  </>}</FigurePlot>;
}

function EventOrder() {
  const x = t => 46 + t * 62;
  const events = [[0, 'both'], [1, 'both'], [2, 'both'], [3, 'wheel'], [4, 'both'], [5, 'both']];
  return <>
    <Label x={10} y={20} anchor="start" size={13} tone={tone.reading}>camera</Label><Label x={10} y={176} anchor="start" size={13} tone={tone.limit}>wheels</Label>
    <line x1="24" x2="384" y1="96" y2="96" stroke={tone.world} strokeWidth="2.4" />
    {events.map(([t, kind]) => <g key={t}>
      {t < 5 && <Arrow x1={x(t) + 13} y1={96} x2={x(t + 1) - 13} y2={96} color={tone.before} width={2.2} />}
      <circle cx={x(t)} cy="96" r="11" fill={c.plot} stroke={tone.after} strokeWidth="3" />
      {kind === 'both' && <><Dots points={[[x(t), 40]]} color={tone.reading} r={6} /><Arrow x1={x(t)} y1={50} x2={x(t)} y2={83} color={tone.reading} width={2} /></>}
      <rect x={x(t) - 6} y="146" width="12" height="12" fill={tone.limit} /><Arrow x1={x(t)} y1={144} x2={x(t)} y2={110} color={tone.limit} width={2} />
    </g>)}
    <Label x={x(1.5)} y={72} size={13} tone={tone.before}>predict</Label><Label x={x(3)} y={44} size={13}>no photo</Label>
    <Label x={210} y={202} size={13} tone={c.muted}>predict across each gap, then use what was taken</Label>
  </>;
}

function Replay() {
  const x = t => 50 + (t - 4.8) * 520;
  const step = (y, n, text) => <Label x={14} y={y} anchor="start" size={13}>{`${n}. ${text}`}</Label>;
  return <>
    <line x1="24" x2="384" y1="66" y2="66" stroke={tone.world} strokeWidth="2.4" />
    {[4.8, 5, 5.2, 5.4].map(t => <Label key={t} x={x(t)} y={92} size={13} weight={500} tone={c.muted} mono>{t.toFixed(1)}</Label>)}
    <rect x={x(4.8) - 9} y="57" width="18" height="18" rx="3" fill={c.plot} stroke={tone.after} strokeWidth="3" /><Label x={x(4.8) - 34} y={44} anchor="start" size={13} tone={tone.after}>saved</Label>
    <circle cx={x(5)} cy="66" r="8" fill={tone.reading} /><Label x={x(5)} y={44} size={13} tone={tone.reading}>camera</Label>
    <rect x={x(5.2) - 7} y="59" width="14" height="14" fill={tone.limit} /><Label x={x(5.2)} y={44} size={13} tone={tone.limit}>wheel</Label>
    <path d={`M${x(5.4)} 28C${x(5.35)} 6 ${x(5.05)} 6 ${x(5) + 3} 24`} fill="none" stroke={tone.reading} strokeWidth="2" strokeDasharray="5 3" /><Label x={x(5.4) - 8} y={44} size={13} tone={tone.fault}>arrives</Label>
    {step(122, 1, 'go back to the estimate saved at 4.8 s')}{step(144, 2, 'predict to 5.0 s and use the camera fix')}{step(166, 3, 'predict to 5.2 s and use the wheel reading once')}{step(188, 4, 'predict to 5.4 s and publish')}
  </>;
}

export default {
  'moves-while-waiting': [174, MovesWhileWaiting],
  'why-a-filter-predicts-and-corrects': [206, CorrectionStep],
  'missing-reading': [236, MissingReading],
  'speed-times-gap': [214, SpeedTimesGap],
  'spread-from-speed': [236, SpreadFromSpeed],
  'joint-shear': [220, JointShear],
  'recursive-estimation': [186, Cycle],
  'bay-to-bay': [234, BayToBay],
  'which-readings': [204, WhichReadings],
  'one-number-cycle': [238, OneNumberCycle],
  'innovation-spread': [218, InnovationSpread],
  'gain-curve': [224, GainCurve],
  'velocity-learns': [202, VelocityLearns],
  'what-is-left': [206, WhatIsLeft],
  'measurement-timing': [206, TwoTimelines],
  'stale-as-fresh': [196, StaleAsFresh],
  'offset-and-skew': [216, OffsetAndSkew],
  'event-order': [214, EventOrder],
  'replay-late-fix': [200, Replay],
};
