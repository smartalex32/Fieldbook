import React, { useId } from 'react';
import { Arrow, Box, c, Cross, Label, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { trainWithRegularisers } from '../labs/advanced/training-models.js';
import { Chart, Curve, NumberGrid, sample, tone } from '../drawing.jsx';

const range = count => Array.from({ length: count }, (_, index) => index);
const photo = range(5).map(() => [10, 10, 50, 50, 50]);
const edgeFilter = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]];
const shade = value => ({ tone: tone.data, fill: value / 100 });

function SlidingFilter() {
  return <>
    <Label x={81} y={14} size={13}>5 × 5 picture</Label><Label x={222} y={20} size={13} tone={tone.model}>filter</Label><Label x={340} y={20} size={13}>3 × 3 output</Label>
    <NumberGrid x={6} y={32} rows={photo} look={(row, column, value) => shade(value)} />
    <rect x="6" y="32" width="90" height="90" rx="3" fill="none" stroke={tone.model} strokeWidth="3.4" />
    <NumberGrid x={180} y={46} w={28} rows={edgeFilter} look={() => ({ tone: tone.model, fill: 0.14 })} />
    <Wire d="M51 31V23H166V88H178" tone={tone.model} width={2.2} />
    <Arrow x1={268} y1={62} x2={290} y2={62} color={tone.model} width={2.4} />
    <NumberGrid x={292} y={46} w={34} rows={range(3).map(() => [160, 160, 0])} look={(row, column) => ({ tone: tone.model, fill: row + column === 0 ? 0.5 : 0.08, strong: row + column === 0 })} />
    <Arrow x1={10} y1={202} x2={150} y2={202} color={tone.model} width={2.2} />
    <Label x={160} y={207} anchor="start" size={13}>then slide one pixel at a time</Label>
  </>;
}

function PatchSum() {
  const patch = photo.slice(0, 3).map(row => row.slice(0, 3));
  const products = patch.map((row, i) => row.map((value, j) => value * edgeFilter[i][j]));
  return <>
    {[['pixels', patch, 2], ['weights', edgeFilter, 136], ['products', products, 270]].map(([name, rows, x], index) => <g key={name}>
      <Label x={x + 63} y={20} size={13} tone={index ? tone.model : tone.data}>{name}</Label>
      <NumberGrid x={x} y={30} w={42} h={34} rows={rows} look={(row, column, value) => index ? { tone: tone.model } : shade(value)} />
    </g>)}
    <Label x={132} y={87} size={16}>×</Label><Label x={266} y={87} size={16}>=</Label>
    {[-40, 0, 200].map((total, column) => <g key={column}>
      <Wire d={`M${291 + column * 42} 136V146`} tone={tone.model} />
      <Label x={291 + column * 42} y={164} size={13} mono tone={tone.model}>{String(total).replace('-', '−')}</Label>
    </g>)}
    <Label x={256} y={164} anchor="end" size={13}>column totals</Label>
    <Label x={333} y={192} size={14} mono>sum 160</Label>
  </>;
}

function PaddingAndStride() {
  const rows = [['no padding, step 1', 0, 1], ['one zero each side, step 1', 1, 1], ['one zero each side, step 2', 1, 2]];
  return <>{rows.map(([name, padding, stride], row) => {
    const [top, count] = [30 + row * 68, Math.floor((5 + 2 * padding - 3) / stride) + 1];
    const left = 14 + (1 - padding) * 34;
    return <g key={name}>
      <Label x={14} y={top - 9} anchor="start" size={13}>{name}</Label>
      <NumberGrid x={left} y={top} w={34} h={30} rows={[range(5 + 2 * padding).map(index => index < padding || index >= 5 + padding ? 0 : 5)]}
        look={(_, column, value) => value ? { tone: tone.data, fill: 0.2, text: '' } : { tone: c.axis, fill: 0, dash: '4 3' }} />
      {range(count).map(index => <circle key={index} cx={left + (index * stride + 1.5) * 34} cy={top + 15} r="6.5" fill={tone.model} stroke={c.plot} strokeWidth="1.5" />)}
      <rect x={left} y={top - 1} width={102} height={32} rx="3" fill="none" stroke={tone.model} strokeWidth="3" />
      <Arrow x1={264} y1={top + 15} x2={292} y2={top + 15} color={tone.model} />
      <Label x={302} y={top + 20} anchor="start" size={14} tone={tone.model}>{count} outputs</Label>
    </g>;
  })}</>;
}

function SharedWeights() {
  const colours = [tone.positive, tone.model, tone.check];
  const dashes = [undefined, '6 3', '2 4'];
  return <>{[0, 1].map(shared => {
    const left = 14 + shared * 200;
    const input = index => left + 14 + index * 36;
    const output = index => input(index + 1);
    return <g key={shared}>
      <Label x={left + 86} y={20} size={13}>{shared ? 'sliding filter' : 'dense layer'}</Label>
      {range(3).flatMap(to => range(5).map(from => {
        const slot = from - to;
        if (shared && (slot < 0 || slot > 2)) return null;
        return <Wire key={`${to}:${from}`} d={`M${input(from)} 138L${output(to)} 54`} tone={shared ? colours[slot] : c.axis} width={shared ? 2.6 : 1.4} dash={shared ? dashes[slot] : undefined} />;
      }))}
      {range(5).map(index => <circle key={index} cx={input(index)} cy="142" r="9" fill={tone.data} stroke={c.plot} strokeWidth="2" />)}
      {range(3).map(index => <circle key={index} cx={output(index)} cy="48" r="9" fill={tone.model} stroke={c.plot} strokeWidth="2" />)}
      <Label x={left + 86} y={176} size={14}>{shared ? '3 weights, used 3 times' : '15 different weights'}</Label>
    </g>;
  })}</>;
}

function ReceptiveField() {
  const rows = [['layer 2', 1, tone.model], ['layer 1', 3, tone.model], ['picture', 5, tone.data]];
  const cell = 34;
  const left = 82;
  return <>{rows.map(([name, seen, colour], row) => {
    const top = 18 + row * 72;
    const start = (9 - seen) / 2;
    return <g key={name}>
      <Label x={70} y={top + 21} anchor="end" size={13}>{name}</Label>
      {row < 2 && [0, 1].map(side => <Wire key={side} d={`M${left + (start + side * seen) * cell} ${top + 32}L${left + (start - 1 + side * (seen + 2)) * cell} ${top + 70}`} tone={tone.model} dash="5 4" />)}
      {range(9).map(index => <rect key={index} x={left + index * cell + 1} y={top} width={cell - 2} height="30" rx="2" fill={colour} fillOpacity={index >= start && index < start + seen ? 0.45 : 0.04} stroke={index >= start && index < start + seen ? colour : c.grid} strokeWidth="1.4" />)}
      <Label x={left + 4.5 * cell} y={top + 20} size={13} mono halo="none">{seen}</Label>
    </g>;
  })}<Label x={235} y={212} size={13}>five pixels can affect the top cell</Label></>;
}

const spotResponse = picture => picture.map((value, index) => 2 * value - (picture[index - 1] ?? 0) - (picture[index + 1] ?? 0));

function ShiftTogether() {
  return <>
    <Label x={130} y={18} size={13} tone={tone.data}>picture</Label><Label x={372} y={18} size={13}>largest</Label>
    {[2, 4].map((spot, row) => {
      const picture = range(7).map(index => index === spot ? 5 : 0);
      const response = spotResponse(picture);
      const top = 28 + row * 112;
      return <g key={spot}>
        <NumberGrid x={6} y={top} w={36} h={30} rows={[picture]} look={(_, column, value) => ({ tone: tone.data, fill: value ? 0.5 : 0.05 })} />
        <Arrow x1={24 + spot * 36} y1={top + 32} x2={24 + spot * 36} y2={top + 50} color={tone.model} />
        <NumberGrid x={6} y={top + 52} w={36} h={30} rows={[response]} look={(_, column, value) => ({ tone: tone.model, fill: value > 0 ? 0.5 : value ? 0.16 : 0.04 })} />
        <Arrow x1={264} y1={top + 67} x2={344} y2={top + 67} color={tone.check} />
        <Label x={302} y={top + 59} size={13} tone={tone.check}>keep max</Label>
        <NumberGrid x={352} y={top + 52} w={40} h={30} rows={[[Math.max(...response)]]} look={() => ({ tone: tone.check, fill: 0.35, strong: true })} />
        {row === 1 && <Label x={264} y={top + 20} anchor="start" size={13}>spot moved 2</Label>}
      </g>;
    })}
  </>;
}

function SkippedByStride() {
  return <>{[2, 3].map((peak, row) => {
    const top = 34 + row * 88;
    const values = range(6).map(index => index === peak ? 10 : 0);
    return <g key={peak}>
      <Label x={8} y={top - 9} anchor="start" size={13}>{row ? 'the same peak, one pixel later' : 'the peak lands on a kept position'}</Label>
      <NumberGrid x={8} y={top} w={38} h={32} rows={[values]} look={(_, column, value) => ({ tone: column % 2 ? c.axis : tone.model, fill: value ? 0.45 : 0.04, dash: column % 2 ? '4 3' : undefined })} />
      <Arrow x1={242} y1={top + 16} x2={268} y2={top + 16} color={tone.model} />
      <NumberGrid x={276} y={top} w={38} h={32} rows={[values.filter((_, index) => index % 2 === 0)]} look={(_, column, value) => ({ tone: tone.model, fill: value ? 0.45 : 0.04 })} />
      {row ? <Cross x={80 + 2.5 * 38 - 34} y={top + 44} /> : null}
      <Label x={333} y={top + 52} size={13} tone={row ? tone.error : tone.check}>{row ? 'peak lost' : 'peak kept'}</Label>
    </g>;
  })}</>;
}

const spike = [0, 0, 8, 0, 0];
function UnrolledNetwork() {
  let memory = 0;
  const memories = spike.map(value => (memory = memory / 2 + value));
  return <>
    <Label x={8} y={18} anchor="start" size={13} tone={tone.model}>memory passed along</Label>
    {spike.map((value, index) => {
      const x = 44 + index * 78;
      return <g key={index}>
        <Box x={x - 24} y={32} w={48} h={42} lines={[String(memories[index])]} tone={tone.model} strong={memories[index] > 0} />
        {index < 4 && <Arrow x1={x + 26} y1={53} x2={x + 52} y2={53} color={tone.model} width={2.4} />}
        <Arrow x1={x} y1={120} x2={x} y2={77} color={tone.data} width={2.2} />
        <circle cx={x} cy="138" r="17" fill={tone.data} fillOpacity={value ? 0.5 : 0.1} stroke={tone.data} strokeWidth="1.8" />
        <Label x={x} y={143} size={14} mono halo="none">{value}</Label>
        <Label x={x} y={177} size={13} mono tone={c.muted}>t = {index + 1}</Label>
      </g>;
    })}
    <Label x={83} y={101} size={13}>half</Label><Label x={161} y={101} size={13}>half</Label><Label x={239} y={101} size={13}>half</Label><Label x={317} y={101} size={13}>half</Label>
  </>;
}

function FadingGradient() {
  return <>
    <Label x={392} y={18} anchor="end" size={13} tone={tone.error}>the miss is measured here</Label>
    <Wire d="M14 142H390" />
    {range(6).map(index => {
      const [x, share] = [40 + index * 64, 0.5 ** (5 - index)];
      return <g key={index}>
        <rect x={x - 17} y={142 - share * 90} width="34" height={share * 90} fill={tone.error} fillOpacity=".45" stroke={tone.error} />
        <Label x={x} y={134 - share * 90} size={13} mono>{share.toFixed(2)}</Label>
        {index > 0 && <Arrow x1={x - 22} y1={160} x2={x - 42} y2={160} color={tone.error} width={1 + share * 3} />}
        <Label x={x} y={165} size={13} mono>{index + 1}</Label>
      </g>;
    })}
    <Label x={200} y={190} size={13} tone={c.muted}>time step, each step back halves what is left</Label>
  </>;
}

function GatedMemory() {
  return <>
    <Label x={8} y={24} anchor="start" size={13} tone={tone.model}>cell state</Label>
    <Wire d="M52 66H116M150 66H240M274 66H336" tone={tone.model} width={5} /><Arrow x1={320} y1={66} x2={344} y2={66} color={tone.model} width={5} />
    <Label x={30} y={72} size={16} mono>4.0</Label><Label x={368} y={72} size={16} mono>4.0</Label>
    {[[133, '×'], [257, '+']].map(([x, sign]) => <g key={sign}><circle cx={x} cy="66" r="17" fill={c.plot} stroke={c.ink} strokeWidth="2" /><Label x={x} y={72} size={18}>{sign}</Label></g>)}
    <Label x={196} y={56} size={13} mono tone={tone.model}>3.6</Label>
    <Arrow x1={133} y1={122} x2={133} y2={86} color={tone.limit} width={2.6} /><Arrow x1={257} y1={122} x2={257} y2={86} color={tone.data} width={2.6} />
    <Box x={78} y={124} w={110} h={46} lines={['keep 0.9', 'forget gate']} tone={tone.limit} />
    <Box x={204} y={124} w={106} h={46} lines={['0.5 × 0.8', 'store new']} tone={tone.data} />
    <Label x={268} y={107} anchor="start" size={13} mono tone={tone.data}>0.4</Label>
    <Label x={200} y={198} size={13} mono>0.9 × 4.0 + 0.5 × 0.8 = 4.0</Label>
  </>;
}

function MemoryLengths() {
  return <Chart box={[40, 34, 384, 184]} xDomain={[0, 100]} yDomain={[0, 1.03]} xTicks={[0, 25, 50, 75, 100]} yTicks={[0, 0.5, 1]} xLabel="steps back in time" yLabel="share of the signal left"
    over={(x, y) => <>
      <Label x={x(58)} y={y(0.68)} anchor="start" size={13} tone={tone.check}>keep 0.99 each step</Label>
      <Label x={x(20)} y={y(0.2)} anchor="start" size={13} tone={tone.limit}>0.9</Label><Label x={x(7)} y={y(0.045)} anchor="start" size={13} tone={tone.error}>0.5</Label>
    </>}>
    {(x, y) => [[0.99, tone.check], [0.9, tone.limit, '7 4'], [0.5, tone.error, '2 4']].map(([factor, colour, dash]) =>
      <Curve key={factor} points={sample(step => factor ** step, 0, 100, 200)} x={x} y={y} stroke={colour} dash={dash} width={2.8} />)}
  </Chart>;
}

function AttentionMix() {
  const shares = [Math.exp(4) / (Math.exp(4) + 1), 1 / (Math.exp(4) + 1)];
  return <>
    <Box x={6} y={82} w={78} h={46} lines={['query', 'position 1']} tone={tone.positive} />
    {[0, 1].map(index => {
      const y = 40 + index * 100;
      return <g key={index}>
        <Arrow x1={88} y1={index ? 116 : 94} x2={126} y2={y + 23} color={tone.positive} width={2} />
        <Box x={130} y={y} w={82} h={46} lines={[`key ${index + 1}`, `score ${index ? 0 : 4}`]} tone={tone.data} />
        <Arrow x1={216} y1={y + 23} x2={246} y2={y + 23} color={tone.model} width={2} />
        <Label x={286} y={y + 28} size={14} mono tone={tone.model}>{(shares[index] * 100).toFixed(1)}%</Label>
        <Label x={286} y={y + 46} size={13}>of {index ? '[0, 5]' : '[10, 0]'}</Label>
        <Wire d={`M322 ${index ? 150 : 72}L344 ${index ? 122 : 96}`} tone={tone.model} width={0.8 + 6 * shares[index]} />
      </g>;
    })}
    <Label x={171} y={26} size={13} tone={c.muted}>compare</Label><Label x={286} y={26} size={13} tone={c.muted}>share of value</Label>
    <Label x={366} y={92} size={13}>mix</Label><Label x={366} y={114} size={14} mono>9.82</Label><Label x={366} y={134} size={14} mono>0.09</Label>
  </>;
}

function DirectLinks() {
  const x = index => 34 + index * 66;
  return <>
    {[52, 158].map((y, row) => <g key={y}>
      <Label x={8} y={row ? 104 : 20} anchor="start" size={13}>{row ? 'attention: one direct link' : 'recurrent network: five hand-overs'}</Label>
      {range(6).map(index => <g key={index}>
        {row === 0 && index < 5 && <Arrow x1={x(index) + 15} y1={y} x2={x(index) + 51} y2={y} color={tone.model} width={2.4} />}
        <circle cx={x(index)} cy={y} r="13" fill={index === 0 || index === 5 ? tone.data : c.axis} fillOpacity=".3" stroke={index === 0 || index === 5 ? tone.data : c.axis} strokeWidth="1.8" />
        <Label x={x(index)} y={y + 5} size={13} mono halo="none">{index + 1}</Label>
      </g>)}
    </g>)}
    <path d={`M${x(0)} 142Q199 92 351 137`} fill="none" stroke={tone.check} strokeWidth="3" /><Arrow x1={332} y1={131} x2={357} y2={139} color={tone.check} width={3} />
    <Label x={x(0)} y={84} size={13} tone={tone.data}>early</Label><Label x={x(5)} y={84} size={13} tone={tone.data}>now</Label>
  </>;
}

function ScoreSpread() {
  const bell = spread => z => Math.exp(-z * z / (2 * spread * spread)) / (spread * Math.sqrt(2 * Math.PI));
  return <Chart box={[16, 34, 384, 178]} xDomain={[-20, 20]} yDomain={[0, 0.42]} xTicks={[-16, -8, 0, 8, 16]} xLabel="score before softmax" yLabel="how often each score turns up"
    over={(x, y) => <>
      <Label x={x(2.2)} y={y(0.33)} anchor="start" size={13} tone={tone.check}>after dividing by √d</Label>
      <Label x={x(3.4)} y={y(0.15)} anchor="start" size={13} tone={tone.limit}>4 dimensions</Label>
      <Label x={x(9.4)} y={y(0.05)} anchor="start" size={13} tone={tone.error}>64 dimensions</Label>
    </>}>
    {(x, y) => <>
      <Curve points={sample(bell(1), -20, 20, 200)} x={x} y={y} stroke={tone.check} width={2.8} />
      <Curve points={sample(bell(2), -20, 20, 200)} x={x} y={y} stroke={tone.limit} dash="7 4" />
      <Curve points={sample(bell(8), -20, 20, 200)} x={x} y={y} stroke={tone.error} dash="2 4" width={2.8} />
    </>}
  </Chart>;
}

function WeightsAreNotReasons() {
  const words = ['pump', 'hot', 'today'];
  return <>{[[0.8, 0.1, 0.1], [0.1, 0.1, 0.8]].map((weights, row) => {
    const top = 34 + row * 92;
    return <g key={row}>
      <Label x={8} y={top + 25} anchor="start" size={13}>weights {row ? 'B' : 'A'}</Label>
      {weights.map((weight, index) => <g key={index}>
        <rect x={84 + index * 68} y={top + 46 - weight * 50} width="54" height={weight * 50} fill={tone.model} fillOpacity=".5" stroke={tone.model} />
        <Label x={111 + index * 68} y={top + 40 - weight * 50} size={13} mono>{weight}</Label>
        <Label x={111 + index * 68} y={top + 64} size={13}>{words[index]} 5</Label>
      </g>)}
      <Arrow x1={294} y1={top + 24} x2={326} y2={top + 24} color={tone.model} />
      <Label x={360} y={top + 30} size={16} mono tone={tone.check}>5</Label>
    </g>;
  })}<Label x={360} y={20} size={13} tone={tone.check}>output</Label></>;
}

const activity = [1, 3, 2, 4];
function DropoutMasks() {
  const rows = [['training, pass 1', [1, 0, 0, 1]], ['training, pass 2', [0, 1, 1, 0]], ['in use', null]];
  return <>
    <Label x={142} y={18} anchor="start" size={13} tone={c.muted}>four units with values 1, 3, 2, 4</Label>
    {rows.map(([name, mask], row) => {
      const y = 50 + row * 62;
      return <g key={name}>
        <Label x={130} y={y + 5} anchor="end" size={13}>{name}</Label>
        {activity.map((value, index) => {
          const on = !mask || mask[index];
          return <g key={index}>
            <circle cx={166 + index * 62} cy={y} r="21" fill={on ? tone.model : c.axis} fillOpacity={on ? 0.24 : 0} stroke={on ? tone.model : c.axis} strokeWidth="2" strokeDasharray={on ? undefined : '4 3'} />
            <Label x={166 + index * 62} y={y + 5} size={14} mono halo="none">{mask ? (on ? value * 2 : 0) : value}</Label>
          </g>;
        })}
      </g>;
    })}
    <Label x={258} y={218} size={13}>units kept in training count double</Label>
  </>;
}

function SmoothedTarget() {
  const rows = [['all or nothing', [1, 0, 0, 0, 0]], ['smoothed', [0.92, 0.02, 0.02, 0.02, 0.02]]];
  return <>{rows.map(([name, values], side) => {
    const left = 14 + side * 198;
    return <g key={name}>
      <Label x={left + 86} y={20} size={13}>{name}</Label>
      <Wire d={`M${left} 150H${left + 176}`} />
      {values.map((value, index) => <g key={index}>
        <rect x={left + 4 + index * 35} y={150 - value * 104} width="27" height={value * 104} fill={index ? tone.data : tone.check} fillOpacity=".5" stroke={index ? tone.data : tone.check} />
        <Label x={left + 17.5 + index * 35} y={143 - value * 104} size={13} mono>{String(value).replace('0.', '.')}</Label>
        <Label x={left + 17.5 + index * 35} y={168} size={13} mono tone={c.muted}>{index + 1}</Label>
      </g>)}
      <Label x={left + 86} y={190} size={13} tone={c.muted}>defect type</Label>
    </g>;
  })}</>;
}

function PhotoTile({ x, y, name, fine, dark = 0.12, children }) {
  return <g>
    <rect x={x} y={y} width="84" height="66" rx="4" fill={tone.data} fillOpacity={dark} stroke={fine ? tone.check : tone.error} strokeWidth="2" />
    {children}
    {fine ? <Tick x={x + 70} y={y + 54} /> : <Cross x={x + 70} y={y + 54} />}
    <Label x={x + 42} y={y + 84} size={13}>{name}</Label>
  </g>;
}

function SafeChanges() {
  const scratch = 'M18 48L34 30L46 34L62 14';
  return <>
    <Label x={8} y={18} anchor="start" size={13}>scratch photo: still a scratch</Label>
    <PhotoTile x={8} y={28} name="original" fine><path d={scratch} transform="translate(8 28)" fill="none" stroke={c.ink} strokeWidth="3" /></PhotoTile>
    <PhotoTile x={106} y={28} name="flipped" fine><path d={scratch} transform="translate(190 28) scale(-1 1)" fill="none" stroke={c.ink} strokeWidth="3" /></PhotoTile>
    <PhotoTile x={204} y={28} name="moved" fine><path d={scratch} transform="translate(192 40) scale(.9)" fill="none" stroke={c.ink} strokeWidth="3" /></PhotoTile>
    <PhotoTile x={302} y={28} name="darker" fine dark={0.4}><path d={scratch} transform="translate(302 28)" fill="none" stroke={c.ink} strokeWidth="3" /></PhotoTile>
    <Label x={8} y={142} anchor="start" size={13}>handwritten digit: turning it changes the answer</Label>
    <PhotoTile x={86} y={152} name="labelled 6" fine><Label x={128} y={199} size={42} halo="none">6</Label></PhotoTile>
    <Arrow x1={178} y1={185} x2={222} y2={185} color={c.ink} />
    <PhotoTile x={230} y={152} name="still labelled 6" fine={false}><g transform="rotate(180 272 185)"><Label x={272} y={199} size={42} halo="none">6</Label></g></PhotoTile>
  </>;
}

const savedSteps = [0, 3, 10, 20, 30, 60, 100, 300, 1000, 3000];
const savedRun = trainWithRegularisers({ dropout: 0, copies: 0, checkpoints: savedSteps });
function EarlyStop() {
  const best = savedRun.reduce((winner, saved, index) => saved.validation < savedRun[winner].validation ? index : winner, 0);
  const last = savedRun.length - 1;
  return <Chart box={[44, 34, 370, 178]} xDomain={[0, last]} yDomain={[0, 0.44]} xTicks={[[0, '0'], [3, '20'], [6, '100'], [9, '3,000']]} yTicks={[0, 0.2, 0.4]} xLabel="training steps (uneven scale)" yLabel="mean squared error"
    over={(x, y) => <>
      <Label x={x(best) + 8} y={y(0.38)} anchor="start" size={13} tone={tone.limit}>keep the model from step {savedSteps[best]}</Label>
      <Label x={x(best) + 8} y={y(savedRun[best].validation) - 12} anchor="start" size={13} mono tone={tone.check}>{savedRun[best].validation.toFixed(2)}</Label>
      <Label x={x(6.2)} y={y(0.17)} size={13} tone={tone.check}>new readings</Label>
      <Label x={x(last)} y={y(savedRun[last].validation) - 10} anchor="end" size={13} mono tone={tone.check}>{savedRun[last].validation.toFixed(2)}</Label>
      <Label x={x(last)} y={y(0) - 10} anchor="end" size={13} tone={tone.data}>training readings</Label>
    </>}>
    {(x, y) => <>
      <Wire d={`M${x(best)} ${y(0)}V${y(0.42)}`} tone={tone.limit} dash="5 4" />
      <Curve points={savedRun.map((saved, index) => [index, saved.training])} x={x} y={y} stroke={tone.data} width={2.8} />
      <Curve points={savedRun.map((saved, index) => [index, saved.validation])} x={x} y={y} stroke={tone.check} width={2.8} dash="7 4" />
      <circle cx={x(best)} cy={y(savedRun[best].validation)} r="6" fill={tone.check} stroke={c.plot} strokeWidth="2" />
    </>}
  </Chart>;
}

function WhatLayersLearn() {
  const fade = useId();
  const names = ['edges', 'corners', 'parts', 'objects'];
  return <>
    {names.map((name, index) => {
      const x = 8 + index * 99;
      return <g key={name}>
        <rect x={x} y={30} width="86" height="74" rx="4" fill={tone.data} fillOpacity=".08" stroke={tone.data} strokeWidth="1.6" />
        <Label x={x + 43} y={20} size={13} tone={c.muted}>{['early', 'layer', 'layer', 'last'][index]}{index === 1 || index === 2 ? ` ${index + 1}` : ''}</Label>
        <Label x={x + 43} y={122} size={13}>{name}</Label>
      </g>;
    })}
    <path d="M51 38V96" stroke={c.ink} strokeWidth="4" /><path d="M51 34H92V100H51Z" fill={c.ink} fillOpacity=".2" />
    <path d="M128 92V54H172" fill="none" stroke={c.ink} strokeWidth="4" />
    <circle cx="249" cy="67" r="20" fill="none" stroke={c.ink} strokeWidth="4" /><circle cx="249" cy="67" r="7" fill={c.ink} />
    <path d="M318 88V58H334V46H362V58H378V88Z" fill="none" stroke={c.ink} strokeWidth="3" /><circle cx="348" cy="72" r="9" fill="none" stroke={c.ink} strokeWidth="3" />
    <defs><linearGradient id={fade}><stop offset="0" stopColor={tone.check} stopOpacity=".7" /><stop offset="1" stopColor={tone.check} stopOpacity=".08" /></linearGradient></defs>
    <rect x="8" y="140" width="384" height="18" rx="4" fill={`url(#${fade})`} stroke={tone.check} />
    <Label x={8} y={178} anchor="start" size={13} tone={tone.check}>useful for many tasks</Label><Label x={392} y={178} anchor="end" size={13}>tied to the old task</Label>
  </>;
}

const Lock = ({ x, y }) => <g fill="none" stroke={c.axis} strokeWidth="2"><path d={`M${x - 5} ${y}v-5a5 5 0 0 1 10 0v5`} /><rect x={x - 8} y={y} width="16" height="12" rx="2" fill={c.axis} fillOpacity=".3" /></g>;
function FreezeOrTune() {
  const plans = [['train the new head only', [0, 0, 0, 1]], ['then tune the top as well', [0, 0, 0.1, 1]]];
  const layers = ['edges', 'corners', 'parts', 'new head'];
  return <>{plans.map(([name, rates], side) => {
    const left = 12 + side * 196;
    return <g key={name}>
      <Label x={left + 88} y={20} size={13}>{name}</Label>
      {layers.map((layer, index) => {
        const y = 182 - index * 48;
        const active = rates[index] > 0;
        return <g key={layer}>
          <rect x={left} y={y} width="180" height="38" rx="5" fill={active ? tone.model : c.axis} fillOpacity={active ? 0.1 + rates[index] * 0.3 : 0.06} stroke={active ? tone.model : c.axis} strokeWidth="1.8" strokeDasharray={active ? undefined : '5 4'} />
          <Label x={left + 14} y={y + 24} anchor="start" size={13}>{layer}</Label>
          {active ? <Label x={left + 170} y={y + 24} anchor="end" size={13} tone={tone.model}>{rates[index] === 1 ? 'normal steps' : 'small steps'}</Label> : <Lock x={left + 158} y={y + 15} />}
          {index < 3 && <Arrow x1={left + 90} y1={y - 1} x2={left + 90} y2={y - 9} color={c.axis} />}
        </g>;
      })}
    </g>;
  })}</>;
}

function DropoutLeftOn() {
  const sums = range(16).map(pick => activity.reduce((sum, value, index) => sum + (pick >> index & 1 ? value * 2 : 0), 0));
  const seen = {};
  const px = value => 20 + value * 18;
  return <>
    <Label x={8} y={20} anchor="start" size={13} tone={tone.error}>dropout left on: 16 equally likely answers</Label>
    {sums.map((sum, index) => {
      seen[sum] = (seen[sum] ?? 0) + 1;
      return <circle key={index} cx={px(sum)} cy={80 - (seen[sum] - 1) * 17} r="7" fill={tone.error} fillOpacity=".5" stroke={tone.error} strokeWidth="1.5" />;
    })}
    <Wire d="M14 92H390" />
    <Label x={8} y={128} anchor="start" size={13} tone={tone.check}>dropout off: always 10</Label>
    <circle cx={px(10)} cy="150" r="8" fill={tone.check} stroke={c.plot} strokeWidth="2" /><Wire d="M14 164H390" />
    {[0, 5, 10, 15, 20].map(value => <Label key={value} x={px(value)} y={184} size={13} mono tone={c.muted}>{value}</Label>)}
    <Label x={200} y={204} size={13} tone={c.muted}>sum of the four units</Label>
  </>;
}

export default {
  'dl-ib-cnn': [218, SlidingFilter],
  'patch-sum': [202, PatchSum],
  'padding-stride': [214, PaddingAndStride],
  'shared-weights': [190, SharedWeights],
  'receptive-field': [222, ReceptiveField],
  'shift-together': [232, ShiftTogether],
  'skipped-by-stride': [186, SkippedByStride],
  'unrolled-network': [186, UnrolledNetwork],
  'fading-gradient': [198, FadingGradient],
  'gated-memory': [208, GatedMemory],
  'memory-lengths': [226, MemoryLengths],
  'dl-ib-seq': [200, AttentionMix],
  'direct-links': [184, DirectLinks],
  'score-spread': [220, ScoreSpread],
  'weights-not-reasons': [200, WeightsAreNotReasons],
  'dl-ib-reg-transfer': [228, DropoutMasks],
  'smoothed-target': [200, SmoothedTarget],
  'safe-changes': [250, SafeChanges],
  'early-stop': [222, EarlyStop],
  'what-layers-learn': [188, WhatLayersLearn],
  'freeze-or-tune': [230, FreezeOrTune],
  'dropout-left-on': [212, DropoutLeftOn],
};
