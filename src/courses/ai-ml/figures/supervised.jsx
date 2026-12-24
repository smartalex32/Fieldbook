import React from 'react';
import { Arrow, c, Label, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Case, Chart, Curve, sample, tone } from '../drawing.jsx';
import { batchGradients, calibration, rankingPairs } from '../labs/foundations/foundation-models.js';
import { quadraticDescent } from '../labs/foundations/quadratic-model.js';

const readings = [[1, 2], [2, 3], [3, 7]];
const slope = 29 / 14;
const sigmoid = z => 1 / (1 + Math.exp(-z));
const signed = (value, digits = 2) => (value < 0 ? '−' : '+') + Math.abs(value).toFixed(digits);

function ErrorSquares() {
  return <>
    <Chart box={[34, 34, 234, 224]} xDomain={[0, 4]} yDomain={[0, 8]} xTicks={[0, 1, 2, 3, 4]} yTicks={[0, 2, 4, 6, 8]} xLabel="input x" yLabel="target y">
      {(x, y) => <>
        {readings.map(([a, b]) => {
          const side = Math.abs(y(b) - y(slope * a));
          return <rect key={a} x={x(a)} y={Math.min(y(b), y(slope * a))} width={side} height={side} fill={tone.error} fillOpacity=".18" stroke={tone.error} strokeWidth="1.2" />;
        })}
        <Curve points={[[0, 0], [4, 4 * slope]]} x={x} y={y} width={2.8} />
        {readings.map(([a, b]) => <g key={a}>
          <Wire d={`M${x(a)} ${y(b)}V${y(slope * a)}`} tone={tone.error} width={3} />
          <Case x={x(a)} y={y(b)} r={6} />
        </g>)}
      </>}
    </Chart>
    <Label x={252} y={52} anchor="start" size={13} tone={tone.model}>line ŷ = 2.07x</Label>
    <Label x={252} y={86} anchor="start" size={13} tone={tone.error}>error, squared</Label>
    {readings.map(([a, b], index) => <Label key={a} x={252} y={110 + index * 24} anchor="start" size={13} mono>
      {'(' + signed(b - slope * a, 3) + ')² ≈ ' + ((b - slope * a) ** 2).toFixed(3)}
    </Label>)}
    <path d="M252 170H388" stroke={c.axis} />
    <Label x={252} y={190} anchor="start" size={13} mono>mean ≈ 0.643</Label>
  </>;
}

function LossBowl() {
  const loss = w => (14 * w * w - 58 * w + 62) / 6;
  const ridge = w => loss(w) + w * w / 2;
  return <>
    <Chart box={[34, 34, 384, 210]} xDomain={[0, 4]} yDomain={[0, 10]} xTicks={[0, 1, 2, 3, 4]} yTicks={[0, 5, 10]} xLabel="weight w" yLabel="loss (half the mean squared error)">
      {(x, y) => <>
        <Curve points={sample(ridge, 0, 4)} x={x} y={y} stroke={tone.limit} dash="6 4" />
        <Curve points={sample(loss, 0, 4)} x={x} y={y} stroke={tone.error} />
        <Curve points={[[0.45, loss(1) + 2.75], [1.55, loss(1) - 2.75]]} x={x} y={y} stroke={c.ink} width={1.8} />
        <circle cx={x(1)} cy={y(loss(1))} r="5" fill={c.ink} />
        <Wire d={`M${x(slope)} ${y(loss(slope))}V${y(0)}M${x(29 / 17)} ${y(ridge(29 / 17))}V${y(0)}`} tone={c.muted} dash="3 3" width={1.4} />
        <circle cx={x(slope)} cy={y(loss(slope))} r="6" fill={tone.error} stroke={c.plot} strokeWidth="1.5" />
        <circle cx={x(29 / 17)} cy={y(ridge(29 / 17))} r="6" fill={tone.limit} stroke={c.plot} strokeWidth="1.5" />
        <Label x={x(1.24)} y={y(5.3)} anchor="start" size={13}>slope −5: raise w</Label>
        <Label x={x(2.12)} y={y(1.6)} anchor="start" size={13} tone={tone.error}>flat at 2.07</Label>
        <Label x={x(1.62)} y={y(2.7)} anchor="middle" size={13} tone={tone.limit}>1.71</Label>
      </>}
    </Chart>
    <Label x={272} y={60} size={13} anchor="end" tone={tone.limit}>loss + penalty w²/2</Label>
    <Label x={380} y={180} size={13} anchor="end" tone={tone.error}>loss alone</Label>
  </>;
}

function ProjectionRightAngle() {
  const unit = 42;
  const [ox, oy] = [26, 132];
  const foot = ox + slope * Math.sqrt(14) * unit;
  const top = oy - Math.sqrt(62 - 29 * slope) * unit;
  return <>
    <Wire d={`M8 ${oy}H392`} tone={c.axis} dash="5 4" />
    <Label x={12} y={oy + 48} anchor="start" size={13} tone={c.muted}>dashed line: every multiple of the input (1, 2, 3)</Label>
    <Arrow x1={ox} y1={oy} x2={foot} y2={oy} color={tone.model} width={3.2} head={11} />
    <Arrow x1={ox} y1={oy} x2={foot} y2={top} color={tone.data} width={3} head={11} />
    <Wire d={`M${foot} ${top + 4}V${oy - 2}`} tone={tone.error} width={3} />
    <path d={`M${foot - 13} ${oy}V${oy - 13}H${foot}`} fill="none" stroke={c.ink} strokeWidth="1.6" />
    <Label x={150} y={74} tone={tone.data}>targets (2, 3, 7)</Label>
    <Label x={190} y={oy + 24} tone={tone.model}>predictions (2.07, 4.14, 6.21)</Label>
    <Label x={392} y={top - 14} anchor="end" size={13} tone={tone.error}>leftover error</Label>
  </>;
}

function PenaltyShapes() {
  const unit = 66;
  const panels = [
    { name: 'Ridge: squared weights', left: 6, touch: [4 / 3, 0.2], text: '(1.33, 0.20)', note: 'both weights shrink' },
    { name: 'Lasso: absolute weights', left: 206, touch: [1.5, 0], text: '(1.50, 0)', note: 'second weight is exactly 0' },
  ];
  return <>{panels.map(({ name, left, touch, text, note }, index) => {
    const x = value => left + 20 + value * unit;
    const y = value => 122 - value * unit;
    const reach = index ? 1.5 : Math.hypot(...touch);
    return <g key={name}>
      <Label x={left + 94} y={18} size={13}>{name}</Label>
      <svg x={left} y="28" width="188" height="172" viewBox={`${left} 28 188 172`}>
        {index
          ? <path d={`M${x(0)} ${y(reach)}L${x(reach)} ${y(0)}L${x(0)} ${y(-reach)}L${x(-reach)} ${y(0)}Z`} fill={tone.limit} fillOpacity=".16" stroke={tone.limit} strokeWidth="2" />
          : <circle cx={x(0)} cy={y(0)} r={reach * unit} fill={tone.limit} fillOpacity=".16" stroke={tone.limit} strokeWidth="2" />}
        {[0.26, Math.hypot(touch[0] - 2, touch[1] - 0.3), 1].map((radius, ring) => <circle key={ring} cx={x(2)} cy={y(0.3)} r={radius * unit} fill="none"
          stroke={tone.error} strokeWidth={ring === 1 ? 2.2 : 1.2} strokeOpacity={ring === 1 ? 1 : 0.55} />)}
        <path d={`M${left} ${y(0)}H${left + 188}M${x(0)} 28V200`} stroke={c.axis} strokeWidth="1.5" />
      </svg>
      <circle cx={x(2)} cy={y(0.3)} r="4.5" fill={c.plot} stroke={tone.model} strokeWidth="2" />
      <Label x={x(2) - 2} y={y(0.3) - 24} size={13} tone={c.muted}>(2, 0.3)</Label>
      <circle cx={x(touch[0])} cy={y(touch[1])} r="6" fill={tone.model} stroke={c.plot} strokeWidth="1.5" />
      <Label x={left + 182} y={y(0) + 70} anchor="end" size={13} tone={c.muted}>w₁ →</Label>
      <Label x={x(0) + 6} y={44} anchor="start" size={13} tone={c.muted}>w₂ ↑</Label>
      <Label x={left + 94} y={220} size={13}>{note}</Label>
      <Label x={left + 94} y={240} size={13} mono tone={tone.model}>{text}</Label>
    </g>;
  })}</>;
}

function SigmoidCurve() {
  return <Chart box={[44, 34, 384, 176]} xDomain={[-6, 6]} yDomain={[0, 1]} xTicks={[-6, -3, 0, 3, 6]} yTicks={[0, 0.5, 1]} xLabel="score, or logit z" yLabel="probability"
    over={(x, y) => [[-1.386, '−1.39 gives 0.20', 'end', -10], [0, '0 gives 0.50', 'end', -10], [1.386, '1.39 gives 0.80', 'end', -10]].map(([z, text, anchor, dx]) => <g key={z}>
      <circle cx={x(z)} cy={y(sigmoid(z))} r="5.5" fill={tone.model} stroke={c.plot} strokeWidth="1.5" />
      <Label x={x(z) + dx} y={y(sigmoid(z)) + 1} anchor={anchor} size={13}>{text}</Label>
    </g>)}>
    {(x, y) => <Curve points={sample(sigmoid, -6, 6)} x={x} y={y} />}
  </Chart>;
}

function SoftmaxSteps() {
  const logits = [2, 1, 0];
  const powers = logits.map(Math.exp);
  const total = powers.reduce((sum, value) => sum + value, 0);
  const tones = [tone.data, tone.positive, tone.check];
  let left = 20;
  return <>
    <Label x={78} y={20} size={13} tone={c.muted}>score</Label>
    <Label x={226} y={20} size={13} tone={c.muted}>raise e to the score</Label>
    {logits.map((logit, index) => <g key={index}>
      <Label x={20} y={47 + index * 32} anchor="start" size={13} tone={tones[index]}>{'class ' + 'ABC'[index]}</Label>
      <Label x={90} y={47 + index * 32} mono size={13}>{logit.toFixed(1)}</Label>
      <Arrow x1={108} y1={42 + index * 32} x2={138} y2={42 + index * 32} color={c.axis} width={1.6} />
      <rect x="146" y={32 + index * 32} width={powers[index] * 25} height="20" fill={tones[index]} fillOpacity=".35" stroke={tones[index]} />
      <Label x={154 + powers[index] * 25} y={47 + index * 32} anchor="start" size={13} mono>{powers[index].toFixed(2)}</Label>
    </g>)}
    <Label x={20} y={148} anchor="start" size={13} tone={c.muted}>divide each by the total, 11.11</Label>
    {powers.map((power, index) => {
      const width = power / total * 360;
      const at = left;
      left += width;
      return <g key={index}>
        <rect x={at} y="158" width={width} height="34" fill={tones[index]} fillOpacity=".3" stroke={tones[index]} strokeWidth="1.6" />
        <Label x={at + width / 2} y={180} size={13} mono halo="none">{index === 2 ? '.09' : (power / total).toFixed(3)}</Label>
      </g>;
    })}
    <Label x={200} y={212} size={13} tone={c.muted}>the shares fill one bar, so they add up to 1</Label>
  </>;
}

function PullOnMistakes() {
  const log = z => 1 - sigmoid(z);
  const square = z => 2 * (1 - sigmoid(z)) ** 2 * sigmoid(z);
  return <Chart box={[44, 34, 384, 176]} xDomain={[-6, 6]} yDomain={[0, 1.05]} xTicks={[-6, -3, 0, 3, 6]} yTicks={[0, 0.5, 1]}
    xLabel="score for a machine that really is faulty" yLabel="size of the pull towards a better score"
    over={(x, y) => <>
      <circle cx={x(-4)} cy={y(log(-4))} r="5.5" fill={tone.error} stroke={c.plot} strokeWidth="1.5" />
      <circle cx={x(-4)} cy={y(square(-4))} r="5.5" fill={c.muted} stroke={c.plot} strokeWidth="1.5" />
      <Label x={x(-4) + 4} y={y(log(-4)) + 21} size={13} mono>0.98</Label>
      <Label x={x(-4) - 2} y={y(square(-4)) - 11} size={13} mono>{square(-4).toFixed(3)}</Label>
      <Label x={x(0.7)} y={y(0.62)} anchor="start" size={13} tone={tone.error}>log loss keeps pulling</Label>
      <Label x={x(1.9)} y={y(0.29)} anchor="start" size={13} tone={c.muted}>squared error fades</Label>
    </>}>
    {(x, y) => <>
      <Curve points={sample(log, -6, 6)} x={x} y={y} stroke={tone.error} width={2.8} />
      <Curve points={sample(square, -6, 6)} x={x} y={y} stroke={c.muted} dash="6 4" />
    </>}
  </Chart>;
}

function CutThroughCases() {
  const { cases } = calibration(0.5, 1);
  const px = value => 24 + value * 352;
  const caseX = [22, 58, 94, 130, 166, 214, 250, 286, 322, 358];
  return <>
    <Label x={94} y={24} size={13} tone={c.muted}>left alone</Label>
    <Label x={286} y={24} size={13} tone={tone.model}>flagged</Label>
    <rect x="196" y="34" width="190" height="60" rx="8" fill={tone.model} fillOpacity=".1" stroke={tone.model} strokeDasharray="5 3" />
    <Wire d="M190 14V122" tone={tone.limit} width={2.8} />
    {cases.map((item, index) => <g key={index}>
      <Case x={caseX[index]} y={56} r={8} positive={item.positive} />
      <Label x={caseX[index]} y={84} size={13} mono>{item.probability.toFixed(2).slice(1)}</Label>
      {item.positive !== item.flagged && <circle cx={caseX[index]} cy="56" r="14" fill="none" stroke={tone.error} strokeWidth="2.2" />}
    </g>)}
    <Label x={px(0.5) - 16} y={118} anchor="end" size={13} tone={tone.limit}>threshold 0.5</Label>
    <Case x={24} y={148} r={6} positive /><Label x={38} y={153} anchor="start" size={13}>really faulty</Label>
    <circle cx="146" cy="148" r="8" fill="none" stroke={tone.error} strokeWidth="2.2" /><Label x={160} y={153} anchor="start" size={13}>wrong decision</Label>
    <Label x={24} y={184} anchor="start" size={13}>Precision: 3 of the 5 flagged are faulty.</Label>
    <Label x={24} y={206} anchor="start" size={13}>Recall: 3 of the 4 faulty are flagged.</Label>
  </>;
}

function ThresholdFromCosts() {
  return <Chart box={[52, 34, 384, 190]} xDomain={[0, 0.3]} yDomain={[0, 1000]} xTicks={[0, 0.1, 0.2, 0.3]} yTicks={[0, 500, 1000]}
    xLabel="chance that the wafer is defective" yLabel="expected cost (USD)" over={(x, y) => <>
      <circle cx={x(0.1)} cy={y(450)} r="6" fill={tone.limit} stroke={c.plot} strokeWidth="1.5" />
      <Wire d={`M${x(0.1)} ${y(450) + 8}V${y(0)}`} tone={tone.limit} dash="4 4" />
      <Label x={x(0.1) + 12} y={y(120)} anchor="start" size={13} tone={tone.limit}>equal at 0.10</Label>
      <Label x={x(0.172)} y={y(890)} anchor="end" size={13} tone={tone.error}>let it pass: p × 4,500</Label>
      <Label x={x(0.29)} y={y(270)} anchor="end" size={13} tone={tone.model}>flag it: (1 − p) × 500</Label>
    </>}>
    {(x, y) => <>
      <rect x={x(0.1)} y={y(1000)} width={x(0.3) - x(0.1)} height={y(0) - y(1000)} fill={tone.model} fillOpacity=".07" />
      <Curve points={[[0, 0], [0.3, 1350]]} x={x} y={y} stroke={tone.error} width={2.8} />
      <Curve points={[[0, 500], [0.3, 350]]} x={x} y={y} width={2.8} />
    </>}
  </Chart>;
}

function RankingPairs() {
  const { positives, negatives, wins } = rankingPairs();
  const show = value => String(value).replace('-', '−');
  return <>
    <Label x={226} y={18} size={13} tone={tone.data}>scores of the six healthy machines</Label>
    {negatives.map((item, column) => <Label key={column} x={128 + column * 44} y={40} size={13} mono>{show(item.logit)}</Label>)}
    {positives.map((item, row) => <g key={row}>
      <Case x={24} y={66 + row * 34} r={6} positive />
      <Label x={62} y={71 + row * 34} size={13} mono>{show(item.logit)}</Label>
      {wins[row].map((won, column) => <g key={column}>
        <rect x={108 + column * 44} y={51 + row * 34} width="40" height="30" rx="3" fill={won ? tone.model : tone.error} fillOpacity={won ? 0.24 : 0.06}
          stroke={won ? tone.model : tone.error} strokeWidth="1.4" strokeDasharray={won ? undefined : '4 3'} />
        <Label x={128 + column * 44} y={71 + row * 34} size={13} halo="none" tone={won ? c.ink : tone.error}>{won ? 'yes' : 'no'}</Label>
      </g>)}
    </g>)}
    <Label x={200} y={212} size={13}>Faulty scored higher in 20 of 24 pairs: 0.83</Label>
  </>;
}

function HonestChances() {
  return <>{[['Calibrated', 8, 'said 0.8, and 8 of 10 failed'], ['Overconfident', 5, 'said 0.8, but 5 of 10 failed']].map(([name, failed, text], row) => <g key={name}>
    <Label x={16} y={26 + row * 92} anchor="start">{name}</Label>
    {Array.from({ length: 10 }, (_, index) => <Case key={index} x={30 + index * 34} y={50 + row * 92} r={9} positive={index < failed} />)}
    <Wire d={`M${30 + 7.5 * 34} ${34 + row * 92}V${68 + row * 92}`} tone={tone.model} width={2.8} dash="5 3" />
    <Label x={16} y={86 + row * 92} anchor="start" size={13} tone={c.muted}>{text}</Label>
    {row === 1 && <Label x={288} y={86 + row * 92} anchor="start" size={13} tone={tone.error}>gap 0.3</Label>}
  </g>)}</>;
}

function StepSizes() {
  const loss = w => 12.5 * w * w;
  return <>{[[0.02, 'short steps', 'halves each time'], [0.06, 'crosses over', 'still closes in'], [0.09, 'too long', 'climbs away']].map(([rate, name, note], index) => {
    const points = [-0.44];
    for (let step = 0; step < 4; step++) points.push(points.at(-1) * (1 - 25 * rate));
    const failing = rate > 0.08;
    return <g key={rate}>
      <Label x={68 + index * 132} y={20} size={13} mono>{'rate ' + rate}</Label>
      <Chart box={[10 + index * 132, 34, 126 + index * 132, 170]} xDomain={[-1.15, 1.15]} yDomain={[0, 16]} xTicks={[[0, 'best w']]} clip={false}>
        {(x, y) => <>
          <Curve points={sample(loss, -1.1, 1.1, 40)} x={x} y={y} stroke={tone.error} width={2} />
          {points.slice(1).map((w, step) => <Arrow key={step} x1={x(points[step])} y1={y(loss(points[step]))} x2={x(w)} y2={y(loss(w))} color={failing ? tone.error : tone.model} width={1.8} head={7} />)}
          <circle cx={x(points[0])} cy={y(loss(points[0]))} r="5" fill={tone.model} stroke={c.plot} />
        </>}
      </Chart>
      <Label x={68 + index * 132} y={210} size={13} tone={failing ? tone.error : c.ink}>{name}</Label>
      <Label x={68 + index * 132} y={228} size={13} tone={c.muted}>{note}</Label>
    </g>;
  })}</>;
}

function RavineZigzag() {
  const kappa = 20;
  const { points } = quadraticDescent(kappa, 0.09, 0, 12);
  return <>
    <Chart box={[34, 34, 384, 184]} xDomain={[-4.6, 2.4]} yDomain={[-1.5, 1.5]} xTicks={[-4, -2, 0, 2]} yTicks={[-1, 0, 1]} xLabel="weight 1 (shallow direction)" yLabel="weight 2 (steep direction)"
      over={(x, y) => <>
        <path d={`M${x(0) - 6} ${y(0)}h12M${x(0)} ${y(0) - 6}v12`} stroke={tone.check} strokeWidth="2.6" />
        <Label x={x(0) + 12} y={y(0) + 5} anchor="start" size={13} tone={tone.check}>lowest loss</Label>
      </>}>
      {(x, y) => <>
        {[0.6, 2, 5, 10, 18].map(level => <ellipse key={level} cx={x(0)} cy={y(0)} rx={Math.sqrt(2 * level) * (x(1) - x(0))} ry={Math.sqrt(2 * level / kappa) * (y(0) - y(1))}
          fill="none" stroke={tone.error} strokeOpacity=".5" strokeWidth="1.3" />)}
        <Curve points={points} x={x} y={y} width={2.2} />
        {points.map(([a, b], index) => <circle key={index} cx={x(a)} cy={y(b)} r={index ? 3 : 5.5} fill={tone.model} stroke={c.plot} />)}
      </>}
    </Chart>
  </>;
}

function BatchDirections() {
  return <>{[4, 64].map((size, index) => {
    const { full, batches } = batchGradients(size, 16);
    const cx = 96 + index * 206;
    const ox = cx - 54;
    const cy = 128;
    const at = ([a, b]) => [ox - a * 38, cy + b * 38];
    return <g key={size}>
      <Label x={cx} y={20}>{size + ' rows per step'}</Label>
      <rect x={cx - 88} y="32" width="176" height="176" fill="none" stroke={c.grid} />
      {batches.map((batch, step) => <Wire key={step} d={`M${ox} ${cy}L${at(batch).join(' ')}`} tone={tone.data} width={1.6} />)}
      {batches.map((batch, step) => <circle key={step} cx={at(batch)[0]} cy={at(batch)[1]} r="3.4" fill={tone.data} stroke={c.plot} />)}
      <Arrow x1={ox} y1={cy} x2={at(full)[0]} y2={at(full)[1]} color={tone.model} width={4} head={12} />
      <circle cx={ox} cy={cy} r="4" fill={c.ink} />
    </g>;
  })}
  <Wire d="M22 226H46" tone={tone.data} width={2} /><Label x={52} y={231} anchor="start" size={13}>one mini-batch</Label>
  <Wire d="M208 226H232" tone={tone.model} width={4} /><Label x={238} y={231} anchor="start" size={13}>all 512 rows</Label>
  </>;
}

function MomentumAdds() {
  const steps = 7;
  const steep = Array.from({ length: steps }, (_, step) => 20 * (-0.8) ** step);
  const shallow = Array.from({ length: steps }, (_, step) => 4 * 0.91 ** step);
  const carry = list => list.reduce((sum, value) => 0.9 * sum + value, 0);
  const rows = [['steep', steep, 1.5, 60], ['shallow', shallow, 3.4, 168]];
  return <>
    <Label x={196} y={20} size={13} tone={c.muted}>last seven gradients</Label>
    <Label x={350} y={20} size={13} tone={tone.model}>velocity</Label>
    {rows.map(([name, values, scale, y]) => <g key={name}>
      <Label x={8} y={y + 5} anchor="start" size={13}>{name}</Label>
      <Wire d={`M68 ${y}H392`} tone={c.grid} />
      {values.map((value, step) => <Arrow key={step} x1={86 + step * 32} y1={y} x2={86 + step * 32} y2={y - value * scale} color={tone.error} width={2.4} head={6} />)}
      <Arrow x1={350} y1={y} x2={350} y2={y - carry(values) * scale} color={tone.model} width={5} head={13} />
      <Label x={364} y={y + 20} anchor="start" size={13} mono>{carry(values).toFixed(1)}</Label>
    </g>)}
    <Label x={186} y={108} size={13} tone={c.muted}>up and down mostly cancel</Label>
    <Label x={186} y={196} size={13} tone={c.muted}>the same way every time, so they add up</Label>
  </>;
}

function AdamSteps() {
  return <>
    <Label x={262} y={20} size={13} tone={c.muted}>size of the first step at rate 0.1</Label>
    {[['Gradient descent', 40, [0.05, 5]], ['Adam', 128, [0.1, 0.1]]].map(([name, top, moves], group) => <g key={name}>
      <Label x={8} y={top + 5} anchor="start">{name}</Label>
      {['gradient 0.5', 'gradient 50'].map((gradient, index) => <g key={gradient}>
        <Label x={8} y={top + 31 + index * 26} anchor="start" size={13} tone={tone.error}>{gradient}</Label>
        <rect x="112" y={top + 17 + index * 26} width={Math.max(2, moves[index] * 44)} height="18" fill={tone.model} fillOpacity=".5" stroke={tone.model} />
        <Label x={122 + moves[index] * 44} y={top + 31 + index * 26} anchor="start" size={13} mono>{moves[index]}</Label>
      </g>)}
      {group === 1 && <Label x={164} y={top + 45} anchor="start" size={13} tone={c.muted}>equal steps, whatever the scale</Label>}
    </g>)}
  </>;
}

function ClipTheLength() {
  return <Chart box={[74, 34, 292, 230]} xDomain={[0, 10]} yDomain={[0, 9]} xTicks={[0, 3, 6, 9]} yTicks={[0, 4, 8]} xLabel="gradient for weight 1" yLabel="gradient for weight 2">
    {(x, y) => <>
      <path d={'M' + sample(angle => 5 * Math.sin(angle), 0, Math.PI / 2, 40).map(([angle, height]) => `${x(5 * Math.cos(angle))} ${y(height)}`).join('L')} fill="none" stroke={tone.limit} strokeWidth="2.2" strokeDasharray="6 4" />
      <Label x={x(5) + 8} y={y(0.5)} anchor="start" size={13} tone={tone.limit}>limit: length 5</Label>
      <Arrow x1={x(0)} y1={y(0)} x2={x(6)} y2={y(8)} color={tone.error} width={2.2} />
      <Arrow x1={x(0)} y1={y(0)} x2={x(3)} y2={y(4)} color={tone.model} width={5} head={13} />
      <Label x={x(6) + 10} y={y(7.6)} anchor="start" size={13} tone={tone.error}>length 10</Label>
      <Label x={x(3) + 12} y={y(3.7)} anchor="start" size={13} tone={tone.model}>clipped × 0.5</Label>
    </>}
  </Chart>;
}

export default {
  'foundations-sup-erm': [264, ErrorSquares],
  'loss-bowl': [252, LossBowl],
  'projection-right-angle': [192, ProjectionRightAngle],
  'penalty-shapes': [250, PenaltyShapes],
  'sigmoid-curve': [220, SigmoidCurve],
  'softmax-steps': [222, SoftmaxSteps],
  'pull-on-mistakes': [220, PullOnMistakes],
  'foundations-sup-class': [218, CutThroughCases],
  'threshold-from-costs': [234, ThresholdFromCosts],
  'ranking-pairs': [224, RankingPairs],
  'honest-chances': [192, HonestChances],
  'step-sizes': [238, StepSizes],
  'foundations-sup-opt': [228, RavineZigzag],
  'batch-directions': [242, BatchDirections],
  'momentum-adds': [208, MomentumAdds],
  'adam-steps': [206, AdamSteps],
  'clip-the-length': [276, ClipTheLength],
};
