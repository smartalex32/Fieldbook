import React from 'react';
import { Arrow, Box, c, Label, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Case, Chart, Curve, sample, tone } from '../drawing.jsx';
import { rbf } from '../labs/classical/classical-models.js';

const machines = [
  [46, 2.1], [52, 5.6], [55, 3.4], [61, 6.8], [64, 1.4], [67, 4.6], [58, 7.2],
  [74, 1.8], [81, 3.1], [92, 2.4], [76, 5.2, true], [83, 6.4, true], [90, 5.1, true], [95, 7.1, true],
];

function QuestionsAndRegions() {
  return <>
    <Chart box={[26, 34, 196, 200]} xDomain={[40, 100]} yDomain={[0, 8]} xTicks={[40, 70, 100]} yTicks={[0, 4, 8]} xLabel="temperature (°C)" yLabel="vibration (mm/s)">
      {(x, y) => <>
        <rect x={x(40)} y={y(8)} width={x(70) - x(40)} height={y(0) - y(8)} fill={tone.data} fillOpacity=".1" />
        <rect x={x(70)} y={y(4)} width={x(100) - x(70)} height={y(0) - y(4)} fill={tone.data} fillOpacity=".1" />
        <rect x={x(70)} y={y(8)} width={x(100) - x(70)} height={y(4) - y(8)} fill={tone.positive} fillOpacity=".16" />
        <Wire d={`M${x(70)} ${y(8)}V${y(0)}`} tone={tone.model} width={3} />
        <Wire d={`M${x(70)} ${y(4)}H${x(100)}`} tone={tone.model} width={3} dash="6 4" />
        {machines.map(([a, b, positive]) => <Case key={a} x={x(a)} y={y(b)} positive={positive} />)}
      </>}
    </Chart>
    <Wire d="M284 62L248 118M290 62L344 104M344 136L306 178M350 136L374 178" tone={c.axis} />
    <Box x={222} y={34} w={128} h={30} lines={['temperature ≤ 70?']} size={13} tone={tone.model} strong />
    <Box x={290} y={104} w={106} h={30} lines={['vibration ≤ 4?']} size={13} tone={tone.model} dash="6 4" />
    <Label x={256} y={92} anchor="end" size={13} tone={c.muted}>yes</Label>
    <Label x={330} y={84} anchor="start" size={13} tone={c.muted}>no</Label>
    <Box x={212} y={118} w={64} h={28} lines={['healthy']} size={13} tone={tone.data} />
    <Label x={312} y={156} anchor="end" size={13} tone={c.muted}>yes</Label>
    <Label x={371} y={156} anchor="start" size={13} tone={c.muted}>no</Label>
    <Box x={262} y={178} w={64} h={28} lines={['healthy']} size={13} tone={tone.data} />
    <Box x={338} y={178} w={56} h={28} lines={['faulty']} size={13} tone={tone.positive} />
  </>;
}

function Pot({ x, y, w = 124, faulty, total, title, gini }) {
  return <g>
    <Label x={x + w / 2} y={y - 8} size={13}>{title}</Label>
    <rect x={x} y={y} width={w} height="56" rx="8" fill="none" stroke={c.axis} strokeWidth="1.6" />
    {Array.from({ length: total }, (_, index) => <Case key={index} x={x + w / 2 + (index % 5 - 2) * 21} y={y + (total > 5 ? 18 + Math.floor(index / 5) * 21 : 28)} r={6.5} positive={index >= total - faulty} />)}
    <Label x={x + w / 2} y={y + 75} size={13} mono>{'Gini ' + gini}</Label>
  </g>;
}

function GiniSplit() {
  return <>
    <Pot x={138} y={28} faulty={4} total={10} title="before: 10 machines" gini="0.48" />
    <Arrow x1={134} y1={62} x2={84} y2={132} color={tone.model} />
    <Arrow x1={266} y1={62} x2={316} y2={132} color={tone.model} />
    <Pot x={20} y={156} faulty={0} total={5} title="x ≤ 2.5" gini="0.00" />
    <Pot x={256} y={156} faulty={4} total={5} title="x > 2.5" gini="0.32" />
    <Label x={200} y={186} size={13} tone={tone.model}>average 0.16</Label>
    <Label x={200} y={256} size={13}>gain = 0.48 − 0.16 = 0.32</Label>
  </>;
}

function ImpurityCurves() {
  const gini = p => 2 * p * (1 - p);
  const entropy = p => p <= 0 || p >= 1 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p);
  return <>
    <Chart box={[44, 34, 384, 176]} xDomain={[0, 1]} yDomain={[0, 1.05]} xTicks={[0, 0.25, 0.5, 0.75, 1]} yTicks={[0, 0.5, 1]} xLabel="share of faulty machines in the group" yLabel="impurity">
      {(x, y) => <>
        <Curve points={sample(entropy, 0, 1)} x={x} y={y} stroke={tone.limit} dash="6 4" />
        <Curve points={sample(gini, 0, 1)} x={x} y={y} />
        <circle cx={x(0.4)} cy={y(0.48)} r="5.5" fill={tone.model} stroke={c.plot} />
        <circle cx={x(0.8)} cy={y(0.32)} r="5.5" fill={tone.model} stroke={c.plot} />
        <circle cx={x(0)} cy={y(0)} r="7" fill={tone.model} stroke={c.plot} />
        <Label x={x(0.5)} y={y(0.86)} size={13} tone={tone.limit}>entropy (bits)</Label>
        <Label x={x(0.42)} y={y(0.33)} size={13} tone={tone.model}>Gini</Label>
        <Label x={x(0.8) - 9} y={y(0.2)} anchor="end" size={13} mono>0.32</Label>
        <Label x={x(0.37)} y={y(0.55)} anchor="end" size={13} mono>0.48</Label>
      </>}
    </Chart>
  </>;
}

function PruneOrKeep() {
  const bar = (x, base, impurity, leaves, alpha) => <g>
    <rect x={x} y={base - impurity * 16} width="42" height={impurity * 16} fill={tone.error} fillOpacity=".35" stroke={tone.error} />
    <rect x={x} y={base - (impurity + leaves * alpha) * 16} width="42" height={leaves * alpha * 16} fill={tone.limit} fillOpacity=".35" stroke={tone.limit} />
    <Label x={x + 21} y={base - (impurity + leaves * alpha) * 16 - 7} size={13} mono>{(impurity + leaves * alpha).toFixed(1)}</Label>
  </g>;
  return <>
    {[[1, 'charge 1 per leaf', 'the split stays'], [4, 'charge 4 per leaf', 'the split is pruned']].map(([alpha, name, result], index) => {
      const left = 20 + index * 200;
      return <g key={alpha}>
        <Label x={left + 80} y={20} size={13}>{name}</Label>
        <path d={`M${left} 196H${left + 160}`} stroke={c.axis} />
        {bar(left + 24, 196, 4.8, 1, alpha)}
        {bar(left + 94, 196, 1.6, 2, alpha)}
        <Label x={left + 45} y={213} size={13} tone={c.muted}>1 leaf</Label>
        <Label x={left + 115} y={213} size={13} tone={c.muted}>2 leaves</Label>
        <Label x={left + 80} y={236} size={13}>{result}</Label>
      </g>;
    })}
    <rect x="70" y="250" width="13" height="13" fill={tone.error} fillOpacity=".35" stroke={tone.error} /><Label x={89} y={261} anchor="start" size={13}>impurity left</Label>
    <rect x="210" y="250" width="13" height="13" fill={tone.limit} fillOpacity=".35" stroke={tone.limit} /><Label x={229} y={261} anchor="start" size={13}>charge for leaves</Label>
  </>;
}

function DiagonalStaircase() {
  const dots = Array.from({ length: 34 }, (_, index) => [(index * 0.618 + 0.08) % 1, (index * 0.755 + 0.21) % 1]).filter(([a, b]) => Math.abs(a - b) > 0.09);
  return <>{[['tree on the raw inputs', 6], ['tree on x₂ − x₁', 1]].map(([name, steps], index) => {
    const left = 14 + index * 200;
    const x = value => left + 8 + value * 156;
    const y = value => 190 - value * 156;
    const stairs = Array.from({ length: steps }, (_, step) => `V${y((step + 0.5) / steps)}H${x((step + 1) / steps)}`).join('');
    // Every level part of the staircase is a cut. So is every upright part inside the square.
    const [level, upright] = [stairs.match(/H/g).length, stairs.match(/V/g).length - 1];
    const note = steps === 1 ? 'one cut' : `${upright} upright and ${level} level cuts`;
    return <g key={name}>
      <Label x={left + 86} y={20} size={13}>{name}</Label>
      <rect x={x(0)} y={y(1)} width="156" height="156" fill="none" stroke={c.axis} />
      {dots.map(([a, b], dot) => <Case key={dot} x={x(a)} y={y(b)} r={3.6} positive={b > a} />)}
      <path d={steps === 1 ? `M${x(0)} ${y(0)}L${x(1)} ${y(1)}` : `M${x(0)} ${y(0)}${stairs}V${y(1)}`} fill="none" stroke={tone.model} strokeWidth="2.6" />
      <Label x={left + 86} y={212} size={13} tone={c.muted}>{note}</Label>
    </g>;
  })}</>;
}

const bags = [[1, 1, 3, 4, 6, 6, 7, 8], [2, 2, 3, 5, 5, 6, 8, 8], [1, 3, 4, 4, 5, 7, 7, 8]];
const votes = [true, false, true];
function BootstrapBags() {
  const cell = (value, x, y, repeated) => <g key={x + '-' + y}>
    <rect x={x} y={y} width="19" height="24" rx="3" fill={tone.data} fillOpacity={repeated ? 0.4 : 0.12} stroke={tone.data} strokeWidth="1.3" />
    <Label x={x + 9.5} y={y + 17} size={13} mono halo="none">{value}</Label>
  </g>;
  return <>
    <Label x={8} y={33} anchor="start" size={13}>eight rows</Label>
    {Array.from({ length: 8 }, (_, index) => cell(index + 1, 84 + index * 21, 16, false))}
    {bags.map((bag, row) => {
      const y = 74 + row * 44;
      const out = Array.from({ length: 8 }, (_, index) => index + 1).filter(value => !bag.includes(value));
      return <g key={row}>
        <Label x={8} y={y + 17} anchor="start" size={13}>{'sample ' + (row + 1)}</Label>
        {bag.map((value, index) => cell(value, 84 + index * 21, y, bag.indexOf(value) !== index))}
        <Arrow x1={256} y1={y + 12} x2={276} y2={y + 12} color={tone.model} width={1.8} />
        <Label x={282} y={y + 17} anchor="start" size={13} tone={tone.model}>tree</Label>
        <Case x={322} y={y + 12} r={6.5} positive={votes[row]} />
        <Label x={392} y={y + 17} anchor="end" size={13} mono tone={c.muted}>{out.join(' ')}</Label>
      </g>;
    })}
    <Label x={320} y={62} size={13} tone={c.muted}>vote</Label><Label x={392} y={62} anchor="end" size={13} tone={c.muted}>unused</Label>
    <Wire d="M300 206H344" />
    <Case x={322} y={222} r={8} positive />
    <Label x={304} y={227} anchor="end" size={13}>two of three trees say faulty</Label>
  </>;
}

function ForestVariance() {
  const variance = trees => 0.15 * 0.64 + 0.85 * 0.64 / trees;
  return <Chart box={[44, 34, 384, 178]} xDomain={[0, 30.6]} yDomain={[0, 0.7]} xTicks={[1, 10, 20, 30]} yTicks={[0, 0.2, 0.4, 0.6]} xLabel="number of trees averaged" yLabel="variance of the prediction"
    over={(x, y) => <>
      <Label x={x(2)} y={y(0.62)} anchor="start" size={13}>one tree: 0.64</Label>
      <Label x={x(29.5)} y={y(0.3)} anchor="end" size={13} tone={tone.limit}>floor 0.096 from what trees share</Label>
    </>}>
    {(x, y) => <>
      <rect x={x(0)} y={y(0.096)} width={x(30.6) - x(0)} height={y(0) - y(0.096)} fill={tone.limit} fillOpacity=".18" />
      <Wire d={`M${x(0)} ${y(0.096)}H${x(30.6)}`} tone={tone.limit} dash="6 4" />
      {Array.from({ length: 30 }, (_, index) => <circle key={index} cx={x(index + 1)} cy={y(variance(index + 1))} r="3.6" fill={tone.model} stroke={c.plot} />)}
    </>}
  </Chart>;
}

function BoostingRound() {
  const targets = [2, 3, 7, 8];
  const panels = [
    ['start: the mean, 5', [5, 5, 5, 5], targets, true],
    ['fit the misses', [-2.5, -2.5, 2.5, 2.5], [-3, -2, 2, 3], false],
    ['add half of it', [3.75, 3.75, 6.25, 6.25], targets, true],
  ];
  return <>{panels.map(([name, line, dots, sticks], index) => {
    const left = 24 + index * 128;
    const domain = index === 1 ? [-5, 5] : [0, 10];
    return <g key={name}>
      <Label x={left + 52} y={20} size={13}>{name}</Label>
      <Chart box={[left, 32, left + 108, 160]} xDomain={[0.5, 4.5]} yDomain={domain} yTicks={index === 1 ? [-3, 0, 3] : [0, 5, 10]}>
        {(x, y) => <>
          {index === 1 && <Wire d={`M${x(0.5)} ${y(0)}H${x(4.5)}`} />}
          {dots.map((dot, at) => <g key={at}>
            <Wire d={`M${x(at + 1)} ${y(dot)}V${y(sticks ? line[at] : 0)}`} tone={tone.error} width={3} />
            {index !== 1 && <Case x={x(at + 1)} y={y(dot)} r={5} />}
          </g>)}
          <path d={`M${x(0.5)} ${y(line[0])}H${x(2.5)}V${y(line[2])}H${x(4.5)}`} fill="none" stroke={tone.model} strokeWidth="2.8" />
        </>}
      </Chart>
    </g>;
  })}
  <Label x={76} y={182} size={13} tone={tone.error}>−3 −2 +2 +3</Label>
  <Label x={204} y={182} size={13} tone={tone.model}>−2.5 or +2.5</Label>
  <Label x={332} y={182} size={13} tone={tone.error}>−1.75 to +1.75</Label>
  <Wire d="M110 210H134" tone={tone.error} width={3} /><Label x={140} y={215} anchor="start" size={13}>miss</Label>
  <Wire d="M200 210H224" tone={tone.model} width={3} /><Label x={230} y={215} anchor="start" size={13}>prediction or tree</Label></>;
}

function LeafWeight() {
  const loss = w => -1.2 * w + 0.8 * w * w;
  const free = w => -1.2 * w + 0.3 * w * w;
  return <Chart box={[50, 34, 384, 184]} xDomain={[0, 2.5]} yDomain={[-1.3, 0.7]} xTicks={[0, 0.5, 1, 1.5, 2, 2.5]} yTicks={[-1, -0.5, 0, 0.5]} xLabel="output of the leaf (log-odds)" yLabel="estimated change in loss"
    over={(x, y) => <>
      <circle cx={x(0.75)} cy={y(loss(0.75))} r="6" fill={tone.model} stroke={c.plot} strokeWidth="1.5" />
      <Wire d={`M${x(0.75)} ${y(loss(0.75)) + 8}V${y(-1.3)}`} tone={tone.model} dash="4 4" />
      <Label x={x(0.75) - 8} y={y(-1.02)} anchor="end" size={13} tone={tone.model}>best: 0.75</Label>
      <Label x={x(1.42)} y={y(0.32)} anchor="end" size={13} tone={tone.error}>with penalty λ = 1</Label>
      <Label x={x(1.55)} y={y(-0.82)} anchor="start" size={13} tone={c.muted}>no penalty: 2.0</Label>
    </>}>
    {(x, y) => <>
      <Wire d={`M${x(0)} ${y(0)}H${x(2.5)}`} />
      <Curve points={sample(free, 0, 2.5)} x={x} y={y} stroke={c.muted} dash="6 4" />
      <Curve points={sample(loss, 0, 2.5)} x={x} y={y} stroke={tone.error} />
    </>}
  </Chart>;
}

const street = [[0.4, 1], [1, 1], [0.6, 2.1], [1.3, 0.3], [0.3, 0.2], [3, 3, true], [3.7, 2.7, true], [3.2, 3.9, true], [2.3, 4, true], [4.1, 3.6, true]];
function WidestStreet() {
  return <>
    <Chart box={[34, 34, 254, 224]} xDomain={[0, 4.6]} yDomain={[0, 4.2]} xTicks={[0, 1, 2, 3, 4]} yTicks={[0, 1, 2, 3, 4]} xLabel="temperature (scaled)" yLabel="vibration (scaled)">
      {(x, y) => <>
        <path d={`M${x(-1)} ${y(3)}L${x(3)} ${y(-1)}L${x(7)} ${y(-1)}L${x(1)} ${y(5)}Z`} fill={tone.model} fillOpacity=".1" />
        <Curve points={[[-1, 3], [3, -1]]} x={x} y={y} width={1.8} dash="6 4" />
        <Curve points={[[1, 5], [7, -1]]} x={x} y={y} width={1.8} dash="6 4" />
        <Curve points={[[-1, 5], [5, -1]]} x={x} y={y} width={3} />
        <Curve points={[[1, 1], [3, 3]]} x={x} y={y} stroke={tone.limit} width={2} />
        {street.map(([a, b, positive], index) => <Case key={index} x={x(a)} y={y(b)} positive={positive} r={5.5} />)}
        {[[1, 1], [3, 3]].map(([a, b]) => <circle key={a} cx={x(a)} cy={y(b)} r="11" fill="none" stroke={c.ink} strokeWidth="1.8" />)}
      </>}
    </Chart>
    <Label x={268} y={56} anchor="start" size={13} tone={tone.model}>boundary</Label>
    <Label x={268} y={74} anchor="start" size={13} mono>x₁ + x₂ = 4</Label>
    <Label x={268} y={108} anchor="start" size={13} tone={tone.limit}>street width</Label>
    <Label x={268} y={126} anchor="start" size={13} mono>2.83</Label>
    <circle cx="278" cy="156" r="9" fill="none" stroke={c.ink} strokeWidth="1.8" />
    <Label x={294} y={161} anchor="start" size={13}>support</Label>
    <Label x={294} y={178} anchor="start" size={13}>vectors</Label>
  </>;
}

function HingeLoss() {
  return <Chart box={[44, 34, 384, 184]} xDomain={[-1.5, 3]} yDomain={[0, 2.6]} xTicks={[-1, 0, 1, 2, 3]} yTicks={[0, 1, 2]} xLabel="score on the correct side of the boundary" yLabel="hinge loss" clip={false}
    over={(x, y) => <>
      <Label x={x(-0.5) + 10} y={y(1.5) - 6} anchor="start" size={13} tone={tone.error}>wrong side: 1.5</Label>
      <Label x={x(0.4) + 10} y={y(0.6) - 6} anchor="start" size={13} tone={tone.error}>inside the street: 0.6</Label>
      <Label x={x(2.15)} y={y(0) - 12} size={13} tone={tone.check}>clear of the street: 0</Label>
    </>}>
    {(x, y) => <>
      <rect x={x(0)} y={y(2.6)} width={x(1) - x(0)} height={y(0) - y(2.6)} fill={tone.model} fillOpacity=".09" />
      <Curve points={[[-1.5, 2.5], [1, 0], [3, 0]]} x={x} y={y} stroke={tone.error} width={2.8} />
      {[[-0.5, 1.5], [0.4, 0.6]].map(([a, b]) => <circle key={a} cx={x(a)} cy={y(b)} r="6" fill={tone.error} stroke={c.plot} strokeWidth="1.5" />)}
      <circle cx={x(2.15)} cy={y(0)} r="6" fill={tone.check} stroke={c.plot} strokeWidth="1.5" />
    </>}
  </Chart>;
}

function KernelLift() {
  const readings = [-2.8, -2.3, -1.9, -1.1, -0.7, -0.2, 0.4, 0.9, 1.2, 1.8, 2.4, 2.9];
  const faulty = value => Math.abs(value) > 1.5;
  const px = value => 200 + value * 58;
  return <>
    <Label x={16} y={20} anchor="start" size={13}>One input: no single cut separates the groups</Label>
    <Wire d="M20 48H380" />
    {readings.map(value => <Case key={value} x={px(value)} y={48} r={6} positive={faulty(value)} />)}
    <Arrow x1={200} y1={62} x2={200} y2={88} color={c.axis} />
    <Label x={212} y={81} anchor="start" size={13} tone={c.muted}>then plot its square too</Label>
    <Chart box={[26, 102, 374, 250]} xDomain={[-3, 3]} yDomain={[0, 9]} xTicks={[-3, 0, 3]} yTicks={[0, 9]} xLabel="input x" yLabel="square, x²">
      {(x, y) => <>
        <Curve points={sample(value => value * value, -3, 3)} x={x} y={y} stroke={c.axis} width={1.4} dash="4 4" />
        <Wire d={`M${x(-3)} ${y(2.5)}H${x(3)}`} tone={tone.model} width={3} />
        {readings.map(value => <Case key={value} x={x(value)} y={y(value * value)} r={6} positive={faulty(value)} />)}
      </>}
    </Chart>
    <Label x={200} y={194} size={13} tone={tone.model}>a level cut now works</Label>
  </>;
}

function RbfSimilarity() {
  return <Chart box={[44, 34, 384, 178]} xDomain={[0, 4]} yDomain={[0, 1.05]} xTicks={[0, 1, 2, 3, 4]} yTicks={[0, 0.5, 1]} xLabel="distance between two readings" yLabel="similarity"
    over={(x, y) => <>
      <circle cx={x(2)} cy={y(rbf([0, 0], [2, 0], 0.5))} r="5.5" fill={tone.model} stroke={c.plot} />
      <Label x={x(2) + 10} y={y(rbf([0, 0], [2, 0], 0.5)) - 6} anchor="start" size={13}>distance 2 gives 0.14</Label>
      <Label x={x(1.05)} y={y(0.72)} anchor="start" size={13} tone={tone.model}>γ = 0.5: reaches far</Label>
      <Label x={x(0.08)} y={y(0.1)} anchor="start" size={13} tone={tone.limit}>γ = 3</Label>
    </>}>
    {(x, y) => <>
      <Curve points={sample(d => rbf([0, 0], [d, 0], 0.5), 0, 4)} x={x} y={y} width={2.8} />
      <Curve points={sample(d => rbf([0, 0], [d, 0], 3), 0, 4)} x={x} y={y} stroke={tone.limit} dash="6 4" />
    </>}
  </Chart>;
}

export default {
  'classical-tk-trees': [244, QuestionsAndRegions],
  'gini-split': [268, GiniSplit],
  'impurity-curves': [220, ImpurityCurves],
  'prune-or-keep': [272, PruneOrKeep],
  'diagonal-staircase': [222, DiagonalStaircase],
  'classical-tk-ensembles': [240, BootstrapBags],
  'forest-variance': [222, ForestVariance],
  'boosting-round': [226, BoostingRound],
  'leaf-weight': [228, LeafWeight],
  'classical-tk-kernels': [268, WidestStreet],
  'hinge-loss': [228, HingeLoss],
  'kernel-lift': [292, KernelLift],
  'rbf-similarity': [222, RbfSimilarity],
};
