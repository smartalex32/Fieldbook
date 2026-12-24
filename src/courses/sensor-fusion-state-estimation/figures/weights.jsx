import React from 'react';
import { Arrow, bell, Bell, c, Curve, Dots, Ellipse, FigurePlot, Label, Rail, RoverSide, RoverTop, samples, Tag, tone, Wire } from './parts.jsx';

const range = count => Array.from({ length: count }, (_, k) => k);

function Candidates() {
  const at = metre => 40 + (metre - 2) * 54;
  const likely = bell(5, 0.64);
  return <>
    <Rail at={at} marks={[2, 3, 4, 5, 6, 7, 8]} y={150} />
    <Curve points={samples(likely, 2, 8, 80)} px={at} py={v => 140 - v * 190} tone={tone.reading} dash="6 4" />
    <path d={`M${at(5)} 24V34`} stroke={tone.reading} strokeWidth="3" /><Label x={at(5)} y={18} size={13} tone={tone.reading}>the camera reads 5 m</Label>
    {[3.2, 4.2, 5, 5.8, 6.8].map(p => <g key={p}><line x1={at(p)} x2={at(p)} y1="146" y2={140 - likely(p) * 190} stroke={tone.truth} strokeWidth="5" /><circle cx={at(p)} cy={140 - likely(p) * 190} r="5" fill={tone.truth} /></g>)}
    <Label x={at(6.3)} y={66} anchor="start" size={13}>a cart at 6.8 m</Label><Label x={at(6.3)} y={83} anchor="start" size={13}>rarely gives 5 m</Label>
    <Label x={at(2) - 14} y={66} anchor="start" size={13}>a cart at 4.2 m</Label><Label x={at(2) - 14} y={83} anchor="start" size={13}>often gives 5 m</Label><Wire d={`M${at(3.62)} 79L${at(4.2) - 9} 82`} tone={c.muted} width={1.6} />
    <Label x={200} y={200} size={13} tone={c.muted}>each bar is one place the cart could be</Label>
  </>;
}

function BeliefNarrows() {
  const at = metre => 40 + metre * 32;
  return <>
    <Rail at={at} marks={[0, 2, 4, 6, 8, 10]} y={158} />
    <Bell mean={4} variance={4} px={at} base={150} scale={230} color={tone.before} dash="7 4" reach={2.4} />
    <Bell mean={6} variance={1} px={at} base={150} scale={230} color={tone.reading} dash="2 5" />
    <Bell mean={5.6} variance={0.8} px={at} base={150} scale={230} color={tone.after} width={3.4} />
    <Label x={at(2.4)} y={82} anchor="end" size={13} tone={tone.before}>before: 4 m,</Label><Label x={at(2.4)} y={99} anchor="end" size={13} tone={tone.before}>give or take 2</Label>
    <Label x={at(7.6)} y={82} anchor="start" size={13} tone={tone.reading}>reading: 6 m,</Label><Label x={at(7.6)} y={99} anchor="start" size={13} tone={tone.reading}>give or take 1</Label>
    <Label x={at(5.6)} y={34} size={13} tone={tone.after}>after: 5.6 m, give or take 0.9</Label>
  </>;
}

function SharedError() {
  const at = metre => 60 + metre * 52;
  const row = (y, title, shifts, note) => <g>
    <Tag x={12} y={y - 48}>{title}</Tag>
    <Rail at={at} marks={[0, 1, 2, 3, 4, 5]} y={y} />
    <path d={`M${at(3)} ${y - 34}V${y}`} stroke={tone.truth} strokeWidth="3" />
    {shifts.map((shift, k) => <g key={k}><Arrow x1={at(3)} y1={y - 25 + k * 13} x2={at(3 + shift) - Math.sign(shift) * 6} y2={y - 25 + k * 13} color={tone.fault} width={2} /><circle cx={at(3 + shift)} cy={y - 25 + k * 13} r="5" fill={tone.reading} /></g>)}
    <Label x={12} y={y + 44} anchor="start" size={13} tone={c.muted}>{note}</Label>
  </g>;
  return <>
    {row(70, 'EACH WITH ITS OWN ERROR', [0.9, -0.7], 'errors partly cancel, so the average is better')}
    {row(196, 'SAME BENT TAPE MEASURE', [0.8, 0.9], 'they agree with each other and are wrong together')}
  </>;
}

function PullOfTwo() {
  const at = metre => 52 + metre * 44;
  return <>
    <Rail at={at} marks={[0, 1, 2, 3, 4, 5, 6, 7]} y={134} />
    <circle cx={at(2)} cy="92" r="8" fill={tone.reading} /><circle cx={at(6)} cy="92" r="8" fill={tone.reading} />
    <path d={`M${at(2) + 8} 92H${at(2.8) - 7}`} stroke={tone.reading} strokeWidth="9" /><path d={`M${at(2.8) + 7} 92H${at(6) - 8}`} stroke={tone.reading} strokeWidth="2.4" />
    <circle cx={at(2.8)} cy="92" r="8" fill={tone.after} /><Wire d={`M${at(2.8)} 100V130`} tone={tone.after} dash="4 3" />
    <Label x={at(2)} y={50} size={13} tone={tone.reading}>precise: 2 m</Label><Label x={at(2)} y={67} size={13} tone={c.muted}>give or take 0.5</Label>
    <Label x={at(6)} y={50} size={13} tone={tone.reading}>rough: 6 m</Label><Label x={at(6)} y={67} size={13} tone={c.muted}>give or take 1</Label>
    <Label x={at(2.8) + 10} y={120} anchor="start" size={13} tone={tone.after}>fit: 2.8 m</Label>
    <Label x={200} y={182} size={13} tone={c.muted}>the precise reading pulls four times harder per metre</Label>
  </>;
}

function HundredVisits() {
  const square = (k, x, y, color, fill) => <rect key={k} x={x} y={y} width="12" height="12" rx="2" fill={color} fillOpacity={fill ? 0.85 : 0.12} stroke={color} strokeWidth="1.6" />;
  return <>
    <Label x={92} y={22} size={14} tone={tone.before}>90 visits to bay A</Label><Label x={300} y={22} size={14} tone={tone.truth}>10 visits to bay B</Label>
    {range(90).map(k => square(k, 14 + (k % 10) * 16, 36 + Math.floor(k / 10) * 16, tone.before, k >= 81))}
    {range(10).map(k => square(k, 222 + (k % 10) * 16, 36, tone.truth, k < 8))}
    <Label x={222} y={76} anchor="start" size={13}>filled: the reader said B</Label>
    <Tag x={222} y={112}>WHEN IT SAYS B</Tag>
    <Label x={222} y={134} anchor="start" size={13} tone={tone.before}>9 of those are really A</Label><Label x={222} y={154} anchor="start" size={13} tone={tone.truth}>8 of those are really B</Label>
    <Label x={222} y={178} anchor="start" size={13}>B is right 8 times in 17</Label>
  </>;
}

function WhichSummary() {
  const f = x => 0.55 * bell(-2, 0.35)(x) + 0.45 * bell(2, 0.2)(x);
  return <FigurePlot x={26} y={30} w={352} h={132} xDomain={[-4, 4]} yDomain={[0, 0.45]} xTicks={[-4, -2, 0, 2, 4]} yLabel="How plausible" xLabel="Position (m)">{(px, py) => <>
    <Curve points={samples(f, -4, 4, 160)} px={px} py={py} tone={tone.after} width={3} />
    <path d={`M${px(-0.2)} ${py(0)}V${py(0.32)}`} stroke={tone.fault} strokeWidth="2.6" strokeDasharray="5 3" />
    <Label x={px(-0.2)} y={py(0.415)} size={13} tone={tone.fault}>mean: −0.2 m,</Label><Label x={px(-0.2)} y={py(0.36)} size={13} tone={tone.fault}>almost never true</Label>
    <circle cx={px(2)} cy={py(f(2))} r="5" fill={tone.after} /><Label x={px(2.75)} y={py(0.42)} anchor="start" size={13} tone={tone.after}>mode</Label>
    <Label x={px(-3.9)} y={py(0.34)} anchor="start" size={13}>more</Label><Label x={px(-3.9)} y={py(0.28)} anchor="start" size={13}>area</Label>
  </>}</FigurePlot>;
}

function PrecisionWeights() {
  const at = metre => 30 + (metre - 4) * 26;
  return <>
    <Rail at={at} marks={[4, 6, 8, 10, 12, 14, 16]} y={150} />
    <Bell mean={9} variance={2} px={at} base={142} scale={250} color={tone.before} dash="7 4" />
    <Bell mean={12} variance={4} px={at} base={142} scale={250} color={tone.reading} dash="2 5" />
    <Bell mean={10} variance={4 / 3} px={at} base={142} scale={250} color={tone.after} width={3.4} />
    <Label x={at(6.7)} y={70} anchor="end" size={13} tone={tone.before}>prior 9 m</Label><Label x={at(6.7)} y={87} anchor="end" size={13} tone={tone.before}>weight 1/2</Label>
    <Label x={at(13.4)} y={70} anchor="start" size={13} tone={tone.reading}>reading 12 m</Label><Label x={at(13.4)} y={87} anchor="start" size={13} tone={tone.reading}>weight 1/4</Label>
    <Label x={at(10)} y={42} size={13} tone={tone.after}>result 10 m, weight 3/4</Label>
  </>;
}

function WeightedCost() {
  const plain = p => (p - 10) ** 2 / 4 + (p - 14) ** 2 / 4;
  const weighted = p => (p - 10) ** 2 + (p - 14) ** 2 / 4;
  return <FigurePlot x={44} y={34} w={334} h={150} xDomain={[8, 16]} yDomain={[0, 14]} xTicks={[8, 10, 12, 14, 16]} yTicks={[0, 5, 10]} yLabel="Total squared misfit" xLabel="Trial position (m)">{(px, py) => <>
    <Curve points={samples(plain, 8, 16, 60)} px={px} py={py} tone={c.muted} dash="6 4" />
    <Curve points={samples(weighted, 8, 13.6, 60)} px={px} py={py} tone={tone.after} width={3} />
    <circle cx={px(10.8)} cy={py(weighted(10.8))} r="6" fill={tone.after} /><circle cx={px(12)} cy={py(plain(12))} r="6" fill={c.plot} stroke={c.muted} strokeWidth="2.6" />
    <Label x={px(10.8)} y={py(4.4)} size={13} tone={tone.after}>10.8 m</Label>
    <Label x={px(12.4)} y={py(0.9)} anchor="start" size={13}>12 m</Label>
    <Label x={px(10.9)} y={py(11.6)} size={13} tone={tone.after}>by precision</Label>
    <Label x={px(13.9)} y={py(1.3)} anchor="start" size={13} tone={c.muted}>equal weights</Label>
  </>}</FigurePlot>;
}

function SharedOrigin() {
  const at = metre => 52 + metre * 30;
  return <>
    <Rail at={at} marks={[0, 2, 4, 6, 8, 10]} y={146} />
    <path d={`M${at(0)} 30V146`} stroke={c.ink} strokeWidth="2.6" /><path d={`M${at(0.7)} 44V136`} stroke={tone.fault} strokeWidth="2.6" strokeDasharray="5 3" />
    <Label x={at(0) + 6} y={24} anchor="start" size={13}>true zero</Label><Label x={at(0.7) + 8} y={128} anchor="start" size={13} tone={tone.fault}>zero both sensors were given</Label>
    <Arrow x1={at(0.7)} y1={62} x2={at(9)} y2={62} color={tone.reading} width={2.4} /><Arrow x1={at(0.7)} y1={94} x2={at(9.2)} y2={94} color={tone.reading} width={2.4} />
    <Label x={at(4.8)} y={54} size={13} tone={tone.reading}>sensor 1</Label><Label x={at(4.8)} y={86} size={13} tone={tone.reading}>sensor 2</Label>
    <Label x={200} y={194} size={13} tone={c.muted}>move the zero and both readings shift by the same amount</Label>
  </>;
}

function FlatDirection() {
  const panel = (x, title, note, draw) => <g>
    <Tag x={x - 88} y={18}>{title}</Tag>
    <g stroke={c.grid} strokeWidth="1.3">{[-2, -1, 0, 1, 2].map(k => <g key={k}><line x1={x + k * 34} x2={x + k * 34} y1="36" y2="172" /><line x1={x - 68} x2={x + 68} y1={104 + k * 34} y2={104 + k * 34} /></g>)}</g>
    {draw}<Label x={x} y={194} size={13}>{note}</Label>
  </g>;
  return <>
    {panel(100, 'EAST READINGS ONLY', 'any north fits', <><rect x="106" y="36" width="28" height="136" fill={tone.after} fillOpacity=".25" /><path d="M106 36V172M134 36V172" stroke={tone.after} strokeWidth="2.4" />{[62, 104, 146].map(y => <RoverTop key={y} x={118} y={y} scale={0.45} ghost={y !== 104} />)}</>)}
    {panel(300, 'ADD ONE NORTH', 'one small region left', <><rect x="306" y="36" width="28" height="136" fill={tone.after} fillOpacity=".1" /><rect x="232" y="72" width="136" height="28" fill={tone.after} fillOpacity=".1" /><Ellipse cx={320} cy={86} covariance={[1, 0, 1]} scale={7} color={tone.after} /><RoverTop x={318} y={86} scale={0.4} /></>)}
    <Label x={200} y={216} size={13} tone={c.muted}>a second or third east camera only makes the strip thinner</Label>
  </>;
}

export default {
  'reading-and-candidates': [210, Candidates],
  'belief-narrows': [190, BeliefNarrows],
  'shared-error': [250, SharedError],
  'pull-of-two': [194, PullOfTwo],
  'hundred-visits': [192, HundredVisits],
  'which-summary': [212, WhichSummary],
  'precision-weights': [184, PrecisionWeights],
  'weighted-cost': [236, WeightedCost],
  'shared-origin': [206, SharedOrigin],
  'flat-direction': [226, FlatDirection],
};
