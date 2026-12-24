import React from 'react';
import { Arrow, Box, c, Label, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Chart, Curve, sample, tone } from '../drawing.jsx';

const relu = z => Math.max(0, z);

function Unit({ x, y, value, r = 21, stroke = tone.model, muted = false }) {
  return <g>
    <circle cx={x} cy={y} r={r} fill={c.plot} /><circle cx={x} cy={y} r={r} fill={muted ? c.axis : stroke} fillOpacity=".14" stroke={muted ? c.axis : stroke} strokeWidth="2" strokeDasharray={muted ? '4 3' : undefined} />
    <Label x={x} y={y + 5} size={14} mono halo="none">{value}</Label>
  </g>;
}

function OneNeuron() {
  return <>
    <Label x={36} y={20} size={13} tone={c.muted}>inputs</Label>
    <Arrow x1={58} y1={56} x2={134} y2={86} color={tone.model} width={2.4} /><Arrow x1={58} y1={138} x2={134} y2={106} color={tone.model} width={2.4} />
    <Unit x={36} y={48} value="1" stroke={tone.data} /><Unit x={36} y={146} value="−2" stroke={tone.data} />
    <Label x={102} y={54} size={13} mono tone={tone.model}>× 0.5</Label><Label x={106} y={150} size={13} mono tone={tone.model}>× −0.5</Label>
    <Box x={138} y={72} w={96} h={48} lines={['0.5 + 1', 'sum 1.5']} tone={tone.model} />
    <Arrow x1={236} y1={96} x2={264} y2={96} color={tone.model} width={2.4} />
    <rect x="268" y="62" width="70" height="68" rx="6" fill={tone.model} fillOpacity=".09" stroke={tone.model} strokeWidth="1.5" />
    <Wire d="M276 118H302L330 76" tone={tone.model} width={3} />
    <Arrow x1={340} y1={96} x2={364} y2={96} color={tone.model} width={2.4} />
    <Label x={380} y={101} size={14} mono>1.5</Label>
    <Label x={186} y={56} size={13} tone={c.muted}>weigh and add</Label><Label x={303} y={48} size={13} tone={c.muted}>bend (ReLU)</Label>
  </>;
}

function Bends() {
  const gelu = z => 0.5 * z * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (z + 0.044715 * z ** 3)));
  const silu = z => z / (1 + Math.exp(-z));
  return <Chart box={[34, 20, 384, 190]} xDomain={[-4, 3]} yDomain={[-0.6, 3]} xTicks={[-4, -2, 0, 2]} yTicks={[0, 1, 2, 3]} xLabel="sum going in, z"
    over={(x, y) => <>
      <Label x={x(0.95)} y={y(2.35)} anchor="end" size={13} tone={tone.model}>ReLU: a sharp corner at 0</Label>
      <Wire d={`M50 ${y(1.55) - 5}H76`} tone={tone.limit} width={2.6} dash="7 4" /><Label x={82} y={y(1.55)} anchor="start" size={13} tone={tone.limit}>GELU</Label>
      <Wire d={`M50 ${y(1.05) - 5}H76`} tone={tone.check} width={2.6} dash="2 4" /><Label x={82} y={y(1.05)} anchor="start" size={13} tone={tone.check}>SiLU</Label>
    </>}>
    {(x, y) => <>
      <Curve points={[[-4, 0], [0, 0], [3, 3]]} x={x} y={y} width={3} />
      <Curve points={sample(gelu, -4, 3)} x={x} y={y} stroke={tone.limit} dash="7 4" />
      <Curve points={sample(silu, -4, 3)} x={x} y={y} stroke={tone.check} dash="2 4" />
    </>}
  </Chart>;
}

function BendsMakeShapes() {
  const parts = [[x => relu(x), 'ReLU(x)'], [x => -2 * relu(x - 1), '−2 × ReLU(x − 1)'], [x => relu(x - 2), 'ReLU(x − 2)']];
  return <>
    {parts.map(([fn, name], index) => {
      const left = 20 + index * 128;
      return <g key={name}>
        <Label x={left + 54} y={20} size={13}>{name}</Label>
        <Chart box={[left, 30, left + 108, 116]} xDomain={[-0.5, 3]} yDomain={[-4, 3]}>
          {(x, y) => <><Wire d={`M${x(-0.5)} ${y(0)}H${x(3)}`} /><Curve points={sample(fn, -0.5, 3, 70)} x={x} y={y} stroke={tone.model} /></>}
        </Chart>
        {index < 2 && <Label x={left + 118} y={78} size={16}>+</Label>}
      </g>;
    })}
    <Label x={200} y={140} size={13}>added together</Label>
    <Chart box={[84, 150, 330, 236]} xDomain={[-0.5, 3]} yDomain={[-0.25, 1.3]} xTicks={[0, 1, 2, 3]} yTicks={[0, 1]} xLabel="input x">
      {(x, y) => <Curve points={[[-0.5, 0], [0, 0], [1, 1], [2, 0], [3, 0]]} x={x} y={y} width={3.2} />}
    </Chart>
  </>;
}

const spots = { x1: [34, 70], x2: [34, 180], h1: [176, 70], h2: [176, 180], y: [306, 125] };
const between = (from, to) => {
  const [[ax, ay], [bx, by]] = [spots[from], spots[to]];
  const length = Math.hypot(bx - ax, by - ay);
  const [ux, uy] = [(bx - ax) / length, (by - ay) / length];
  return { x1: ax + ux * 24, y1: ay + uy * 24, x2: bx - ux * 25, y2: by - uy * 25 };
};
const reverse = ({ x1, y1, x2, y2 }) => ({ x1: x2, y1: y2, x2: x1, y2: y1 });
const links = [['x1', 'h1'], ['x2', 'h1'], ['x1', 'h2'], ['x2', 'h2'], ['h1', 'y'], ['h2', 'y']];

function ForwardPass() {
  const names = ['0.5', '−0.5', '1', '1', '2', '−1'];
  const places = [[104, 62], [58, 143], [80, 92], [104, 199], [246, 86], [238, 176]];
  return <>
    {links.map((link, index) => <Arrow key={index} {...between(...link)} color={index === 5 ? c.axis : tone.model} width={2.2} dashed={index === 5 ? '5 4' : undefined} />)}
    <Unit x={34} y={70} value="1" stroke={tone.data} /><Unit x={34} y={180} value="−2" stroke={tone.data} />
    <Unit x={176} y={70} value="1.5" /><Unit x={176} y={180} value="0" muted /><Unit x={306} y={125} value="3" />
    {places.map(([x, y], index) => <Label key={index} x={x} y={y} size={13} mono tone={tone.model}>{names[index]}</Label>)}
    <Label x={34} y={36} size={13} tone={c.muted}>inputs</Label><Label x={176} y={36} size={13} tone={c.muted}>hidden units</Label><Label x={306} y={91} size={13} tone={c.muted}>output</Label>
    <Label x={176} y={222} size={13}>−1 + bias 0.5 = −0.5</Label><Label x={176} y={242} size={13}>below 0, so it becomes 0</Label>
    <Label x={334} y={130} anchor="start" size={13} tone={tone.check}>target 1</Label>
    <Label x={326} y={196} size={13} tone={tone.error}>loss ½(3−1)² = 2</Label>
  </>;
}

function BackwardPass() {
  return <>
    {links.map((link, index) => <Arrow key={index} {...reverse(between(...link))} color={[1, 0, 4].includes(index) ? tone.error : c.axis} width={index === 1 ? 4 : 2.4} dashed={[2, 3, 5].includes(index) ? '5 4' : undefined} />)}
    <Unit x={34} y={70} value="1" stroke={tone.data} /><Unit x={34} y={180} value="−2" stroke={tone.data} />
    <Unit x={176} y={70} value="4" stroke={tone.error} /><Unit x={176} y={180} value="0" muted /><Unit x={306} y={125} value="2" stroke={tone.error} />
    <Label x={104} y={60} size={13} mono tone={tone.error}>4</Label><Label x={62} y={142} size={13} mono tone={tone.error}>−8</Label>
    <Label x={104} y={200} size={13} mono tone={c.muted}>0</Label><Label x={80} y={92} size={13} mono tone={c.muted}>0</Label>
    <Label x={246} y={84} size={13} mono tone={tone.error}>3</Label><Label x={238} y={176} size={13} mono tone={c.muted}>0</Label>
    <Label x={34} y={36} size={13} tone={c.muted}>inputs</Label><Label x={176} y={36} size={13} tone={c.muted}>2 × weight 2</Label><Label x={318} y={91} size={13} tone={c.muted}>miss 3 − 1</Label>
    <Label x={176} y={222} size={13}>switched off, sends back 0</Label>
    <Label x={200} y={246} size={13} tone={c.muted}>circles: blame of a unit · arrows: gradient of a weight</Label>
  </>;
}

function RepeatedScaling() {
  const exponent = value => value === 0 ? '1' : value > 0 ? (10 ** value).toLocaleString('en-GB') : String(10 ** value);
  return <Chart box={[62, 34, 384, 194]} xDomain={[0, 30.8]} yDomain={[-5, 5]} xTicks={[0, 10, 20, 30]} yTicks={[-4, -2, 0, 2, 4].map(value => [value, exponent(value)])} xLabel="layers passed" yLabel="size of the gradient (each step is × 100)"
    over={(x, y) => <>
      <Label x={x(12)} y={y(2.9)} anchor="end" size={13} tone={tone.error}>× 1.4 each layer</Label>
      <Label x={x(29)} y={y(0.35)} anchor="end" size={13} tone={tone.check}>× 1 keeps its size</Label>
      <Label x={x(12)} y={y(-3.1)} anchor="end" size={13} tone={tone.limit}>× 0.7 each layer</Label>
    </>}>
    {(x, y) => [[1.4, tone.error], [1, tone.check], [0.7, tone.limit]].map(([factor, colour]) => <g key={factor}>
      <Curve points={[[0, 0], [30, 30 * Math.log10(factor)]]} x={x} y={y} stroke={colour} width={2.8} dash={factor === 0.7 ? '7 4' : undefined} />
      {[5, 10, 15, 20, 25, 30].map(at => <circle key={at} cx={x(at)} cy={y(at * Math.log10(factor))} r="4" fill={colour} stroke={c.plot} />)}
    </g>)}
  </Chart>;
}

function ReluHalves() {
  const bell = z => Math.exp(-z * z / 2);
  return <>{[['sums before ReLU', -3], ['after ReLU', 0]].map(([name, from], index) => {
    const left = 16 + index * 200;
    return <g key={name}>
      <Label x={left + 84} y={20} size={13}>{name}</Label>
      <Chart box={[left, 32, left + 168, 140]} xDomain={[-3, 3]} yDomain={[0, 1.08]} xTicks={[-2, 0, 2]}>
        {(x, y) => <>
          <path d={'M' + sample(bell, 0, 3).map(([a, b]) => `${x(a)} ${y(b)}`).join('L') + `L${x(0)} ${y(0)}Z`} fill={tone.model} fillOpacity=".28" />
          {index === 0 && <path d={'M' + sample(bell, -3, 0).map(([a, b]) => `${x(a)} ${y(b)}`).join('L') + `L${x(0)} ${y(0)}Z`} fill={tone.limit} fillOpacity=".28" />}
          <Curve points={sample(bell, from, 3)} x={x} y={y} />
          {index === 1 && <Wire d={`M${x(0)} ${y(0)}V${y(1.04)}`} tone={tone.limit} width={7} />}
        </>}
      </Chart>
      {index === 1 && <Label x={left + 74} y={62} anchor="end" size={13} tone={tone.limit}>half are 0</Label>}
      <Label x={left + 84} y={180} size={13}>{index ? 'average square ½' : 'average square 1'}</Label>
    </g>;
  })}</>;
}

function NormalisationAxes() {
  return <>{[['batch norm', 'one feature, all rows'], ['layer norm', 'one row, all features']].map(([name, note], index) => {
    const left = 44 + index * 200;
    return <g key={name}>
      <Label x={left + 66} y={20} size={13}>{name}</Label>
      {Array.from({ length: 20 }, (_, cell) => {
        const [row, column] = [Math.floor(cell / 5), cell % 5];
        const chosen = index ? row === 1 : column === 1;
        return <rect key={cell} x={left + column * 27} y={48 + row * 27} width="23" height="23" rx="3" fill={chosen ? tone.model : tone.data} fillOpacity={chosen ? 0.55 : 0.1} stroke={chosen ? tone.model : tone.data} strokeWidth={chosen ? 2 : 1} />;
      })}
      <Label x={left + 66} y={41} size={13} tone={c.muted}>features</Label>
      <Label x={left - 6} y={104} anchor="end" size={13} tone={c.muted}>rows</Label>
      <Label x={left + 66} y={176} size={13}>{note}</Label>
    </g>;
  })}</>;
}

function NormalisedValues() {
  const raw = [2, 0, -2, 4];
  const rows = [['raw', raw, tone.data], ['LayerNorm', raw.map(value => (value - 1) / Math.sqrt(5)), tone.model], ['RMSNorm', raw.map(value => value / Math.sqrt(6)), tone.check]];
  return <>{rows.map(([name, values, colour], row) => {
    const top = 34 + row * 62;
    const px = value => 205 + value * 44;
    return <g key={name}>
      <Label x={92} y={top + 9} anchor="end" size={13} tone={colour}>{name}</Label>
      <Wire d={`M112 ${top + 4}H382`} /><Wire d={`M${px(0)} ${top - 8}V${top + 16}`} />
      {values.map((value, index) => <g key={index}>
        <circle cx={px(value)} cy={top + 4} r="6" fill={colour} stroke={c.plot} />
        {row === 0 && <Label x={px(value)} y={top + 30} size={13} mono>{String(value).replace('-', '−')}</Label>}
        {row > 0 && <Label x={px(value)} y={top + (values.filter(other => other < value).length % 2 ? 30 : -10)} size={13} mono>{value.toFixed(2).replace('-', '−')}</Label>}
      </g>)}
    </g>;
  })}</>;
}

function ResidualBlock() {
  return <>
    <Wire d="M66 106H118" tone={tone.model} width={2.6} />
    <Box x={122} y={82} w={116} h={48} lines={['two layers', 'learned change']} tone={tone.model} />
    <Arrow x1={240} y1={106} x2={286} y2={106} color={tone.model} width={2.6} />
    <Arrow x1={320} y1={106} x2={362} y2={106} color={tone.model} width={2.6} />
    <Wire d="M88 106V44H303V84" tone={tone.check} width={3.4} /><Arrow x1={303} y1={70} x2={303} y2={87} color={tone.check} width={3.4} />
    <circle cx="303" cy="106" r="16" fill={c.plot} stroke={c.ink} strokeWidth="2" /><Label x={303} y={112} size={18}>+</Label>
    <Label x={42} y={111} size={14} mono>5</Label><Label x={262} y={98} size={13} mono tone={tone.model}>0.3</Label><Label x={382} y={111} size={14} mono>5.3</Label>
    <Label x={196} y={36} size={13} tone={tone.check}>shortcut carries the 5 unchanged</Label>
    <Arrow x1={346} y1={168} x2={56} y2={168} color={tone.check} width={3.4} />
    <Arrow x1={346} y1={196} x2={56} y2={196} color={tone.error} width={1.8} dashed="5 4" />
    <Label x={200} y={158} size={13} tone={tone.check}>gradient by the shortcut: × 1</Label>
    <Label x={200} y={217} size={13} tone={tone.error}>gradient through the layers: may be tiny</Label>
  </>;
}

export default {
  'one-neuron': [178, OneNeuron],
  activations: [234, Bends],
  'bends-make-shapes': [280, BendsMakeShapes],
  'dl-nn-mlp': [256, ForwardPass],
  'backward-pass': [256, BackwardPass],
  'repeated-scaling': [238, RepeatedScaling],
  'relu-halves': [192, ReluHalves],
  'normalisation-axes': [188, NormalisationAxes],
  'layernorm-values': [206, NormalisedValues],
  'dl-nn-stability': [230, ResidualBlock],
};
