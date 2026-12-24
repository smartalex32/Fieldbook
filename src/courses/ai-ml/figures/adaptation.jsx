import React from 'react';
import { Arrow, c, Label, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Chart, Curve, NumberGrid, sample, tone } from '../drawing.jsx';

const range = count => Array.from({ length: count }, (_, index) => index);

function AnswerOnlyLoss() {
  const tokens = [['Sum up:', 62, 0], ['pump', 48, 0], ['is hot', 50, 0], ['Status', 54, 0.4], ['is', 30, 0.1], ['alert', 46, 0.7]];
  let x = 8;
  return <>
    <Label x={92} y={20} size={13}>prompt</Label><Label x={312} y={20} size={13} tone={tone.check}>answer we want</Label>
    {tokens.map(([text, w, loss], index) => {
      const left = x + (index > 2 ? 32 : 0);
      x += w + 6;
      return <g key={text}>
        <rect x={left} y="32" width={w} height="30" rx="4" fill={loss ? tone.check : c.axis} fillOpacity={loss ? 0.25 : 0.05} stroke={loss ? tone.check : c.axis} strokeWidth="1.6" strokeDasharray={loss ? undefined : '4 3'} />
        <Label x={left + w / 2} y={52} size={13} halo="none">{text}</Label>
        {loss ? <><rect x={left + w / 2 - 12} y={150 - loss * 84} width="24" height={loss * 84} fill={tone.error} fillOpacity=".45" stroke={tone.error} /><Label x={left + w / 2} y={143 - loss * 84} size={13} mono>{loss}</Label></>
          : <Label x={left + w / 2} y={144} size={13} tone={c.muted}>skip</Label>}
      </g>;
    })}
    <Wire d="M8 151H392" />
    <Label x={92} y={176} size={13} tone={c.muted}>read, not scored</Label><Label x={312} y={176} size={13} tone={tone.error}>average loss 0.4</Label>
  </>;
}

function Block({ x, y, rows, columns, colour, dash, size = 17 }) {
  return <g>{range(rows * columns).map(index => <rect key={index} x={x + index % columns * size} y={y + Math.floor(index / columns) * size} width={size - 2} height={size - 2} rx="1.5"
    fill={colour} fillOpacity={dash ? 0.05 : 0.42} stroke={colour} strokeWidth="1.1" strokeDasharray={dash} />)}</g>;
}

function ThinMatrices() {
  return <>
    <Label x={78} y={18} size={13}>frozen weights</Label><Block x={10} y={30} rows={8} columns={8} colour={c.axis} dash="3 2" />
    <Label x={78} y={190} size={14}>8 × 8 = 64</Label>
    <Label x={172} y={104} size={20}>+</Label>
    <Label x={215} y={18} size={13} tone={tone.model}>B</Label><Block x={207} y={30} rows={8} columns={1} colour={tone.model} />
    <Label x={242} y={104} size={16}>×</Label>
    <Label x={327} y={80} size={13} tone={tone.model}>A</Label><Block x={259} y={90} rows={1} columns={8} colour={tone.model} />
    <Label x={300} y={190} size={14} tone={tone.model}>trained: 8 + 8 = 16</Label>
  </>;
}

function RankOneProduct() {
  const [column, row] = [[1, 2, 0], [2, 0, 1]];
  const look = (_, __, value) => ({ tone: tone.model, fill: value * 0.13 });
  return <>
    <Label x={39} y={20} size={13}>B</Label><NumberGrid x={20} y={32} w={38} rows={column.map(value => [value])} look={look} />
    <Label x={76} y={95} size={18}>×</Label>
    <Label x={151} y={58} size={13}>A</Label><NumberGrid x={94} y={70} w={38} rows={[row]} look={look} />
    <Label x={230} y={95} size={18}>=</Label>
    <Label x={319} y={20} size={13}>change to the weights</Label><NumberGrid x={262} y={32} w={38} rows={column.map(a => row.map(b => a * b))} look={look} />
    <Label x={130} y={174} size={13}>6 numbers stored</Label><Label x={319} y={174} size={13}>9 numbers changed</Label>
  </>;
}

function BytesPerWeight() {
  const parts = [['weight', 2, tone.model], ['gradient', 2, tone.error], ['precise copy', 4, tone.check], ['momentum', 4, tone.data], ['variance', 4, tone.limit]];
  let top = 26;
  return <>
    <Label x={74} y={16} size={13}>train every weight</Label><Label x={296} y={16} size={13}>train small adapters</Label>
    {parts.map(([name, bytes, colour]) => {
      const y = top;
      top += bytes * 11;
      return <g key={name}><rect x="24" y={y} width="50" height={bytes * 11 - 2} fill={colour} fillOpacity=".35" stroke={colour} strokeWidth="1.4" />
        <Label x={82} y={y + bytes * 5.5 + 4} anchor="start" size={13}>{bytes} {name}</Label></g>;
    })}
    <rect x="236" y={26 + 14 * 11} width="50" height="20" fill={tone.model} fillOpacity=".35" stroke={tone.model} strokeWidth="1.4" />
    <rect x="236" y={26 + 14 * 11 - 4} width="50" height="2.5" fill={tone.positive} />
    <Label x={294} y={176} anchor="start" size={13} tone={tone.positive}>adapter 0.1</Label><Label x={294} y={195} anchor="start" size={13}>2 weight</Label>
    <Label x={74} y={226} size={14}>16 bytes each</Label><Label x={296} y={226} size={14}>about 2.1 bytes each</Label>
  </>;
}

const bell = z => Math.exp(-z * z / 2);
function sixteenLevels() {
  const total = 2000;
  const heights = range(total).map(index => bell(-3.4 + 6.8 * (index + 0.5) / total));
  const sum = heights.reduce((a, b) => a + b, 0);
  const levels = [];
  let running = 0;
  heights.forEach((height, index) => {
    running += height / sum;
    if (levels.length < 16 && running >= (levels.length + 0.5) / 16) levels.push(-3.4 + 6.8 * (index + 0.5) / total);
  });
  return levels;
}
function FourBitLevels() {
  const levels = sixteenLevels();
  const even = range(16).map(index => -3 + index * 0.4);
  return <>
    <Chart box={[14, 30, 386, 108]} xDomain={[-3.4, 3.4]} yDomain={[0, 1.05]} yLabel="how common each weight is">
      {(x, y) => <><path d={'M' + sample(bell, -3.4, 3.4).map(([a, b]) => `${x(a)} ${y(b)}`).join('L') + 'Z'} fill={tone.model} fillOpacity=".15" /><Curve points={sample(bell, -3.4, 3.4)} x={x} y={y} /></>}
    </Chart>
    {[['even steps', even, c.axis, 126], ['levels set by how common weights are', levels, tone.check, 168]].map(([name, values, colour, y]) => <g key={name}>
      {values.map(value => <Wire key={value} d={`M${200 + value * 186 / 3.4} ${y}V${y + 16}`} tone={colour} width={3} />)}
      <Label x={200} y={y + 33} size={13} tone={colour === c.axis ? c.muted : colour}>{name}</Label>
    </g>)}
  </>;
}

function WhereAdaptersGo() {
  const groups = [['attention', ['query', 'key', 'value', 'out']], ['feed-forward', ['W₁', 'W₂', 'W₃']]];
  return <>{['two places', 'every linear layer'].map((name, side) => {
    const left = 10 + side * 198;
    return <g key={name}>
      <Label x={left + 91} y={20} size={13}>{name}</Label>
      {groups.map(([group, layers], row) => <g key={group}>
        <Label x={left} y={48 + row * 76} anchor="start" size={13} tone={c.muted}>{group}</Label>
        {layers.map((layer, index) => {
          const adapted = side || (row === 0 && index % 2 === 0);
          const w = 182 / layers.length;
          return <g key={layer}>
            <rect x={left + index * w} y={56 + row * 76} width={w - 4} height="34" rx="3" fill={c.axis} fillOpacity=".08" stroke={c.axis} />
            <Label x={left + index * w + (w - 4) / 2} y={78 + row * 76} size={13} halo="none">{layer}</Label>
            {adapted && <rect x={left + index * w} y={91 + row * 76} width={w - 4} height="7" rx="2" fill={tone.model} />}
          </g>;
        })}
      </g>)}
    </g>;
  })}<rect x="112" y="194" width="22" height="7" rx="2" fill={tone.model} /><Label x={142} y={202} anchor="start" size={13}>has a trained adapter</Label></>;
}

export default {
  'answer-only-loss': [188, AnswerOnlyLoss],
  'genai-aa-peft': [202, ThinMatrices],
  'rank-one-product': [186, RankOneProduct],
  'bytes-per-weight': [236, BytesPerWeight],
  'four-bit-levels': [212, FourBitLevels],
  'where-adapters-go': [212, WhereAdaptersGo],
};
