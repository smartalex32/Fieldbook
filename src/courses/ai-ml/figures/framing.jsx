import React from 'react';
import { AngleArc } from '../../../components/lab/FigureKit.jsx';
import { Arrow, c, Cross, Label, Tag, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Case, Cells, Chart, Curve, sample, tone } from '../drawing.jsx';
import { tripLoss } from '../labs/foundations/foundation-models.js';

// One table entry with its number inside.
function Entry({ x, y, w = 44, h = 32, stroke = tone.data, strong, dash, children }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="3" fill={stroke} fillOpacity={strong ? 0.24 : 0.08} stroke={stroke} strokeWidth={strong ? 2 : 1.4} strokeDasharray={dash} />
    <Label x={x + w / 2} y={y + h / 2 + 5} mono halo="none">{children}</Label>
  </g>;
}

function PredictionTime() {
  const at = hour => 22 + (hour - 7) * 120;
  const base = 128;
  return <>
    <rect x={at(7)} y="46" width={at(8) - at(7)} height={base - 46} fill={tone.data} fillOpacity=".12" />
    <rect x={at(8)} y="46" width={at(9) - at(8)} height={base - 46} fill={tone.check} fillOpacity=".12" />
    <Label x={at(7.5)} y={66} size={13} tone={tone.data}>may be used</Label>
    <Label x={at(8.5)} y={66} size={13} tone={tone.check}>fault in here?</Label>
    <Wire d={`M${at(7)} ${base}H384`} />
    {[7, 8, 9, 10].map(hour => <g key={hour}>
      <Wire d={`M${at(hour)} ${base - 4}V${base + 5}`} />
      <Label x={at(hour)} y={base + 22} size={13} mono anchor={hour === 7 ? 'start' : hour === 10 ? 'end' : 'middle'} tone={c.muted}>{String(hour).padStart(2, '0') + ':00'}</Label>
    </g>)}
    {[[7.1, 104], [7.32, 98], [7.55, 102], [7.78, 92], [8, 86]].map(([hour, y]) => <Case key={hour} x={at(hour)} y={y} />)}
    <Wire d={`M${at(8)} 34V${base}`} tone={tone.model} width={2.6} />
    <Label x={at(8)} y={24} tone={tone.model}>score at 08:00</Label>
    <rect x={at(9.25) - 7} y="84" width="14" height="14" rx="2" fill={tone.error} fillOpacity=".3" stroke={tone.error} strokeWidth="2" />
    <Wire d={`M${at(9.25)} 98V${base}`} tone={tone.error} dash="3 3" width={1.6} />
    <Label x={at(9.25) + 16} y={58} size={13} tone={tone.error}>repair code</Label>
    <Label x={at(9.25) + 16} y={74} size={13} mono tone={tone.error}>09:15</Label>
    <path d={`M${at(9.25)} ${base + 30}C${at(9)} 190 ${at(8.2)} 190 ${at(8)} ${base + 34}`} fill="none" stroke={tone.error} strokeWidth="2" strokeDasharray="5 4" />
    <Cross x={at(8.62)} y={179} />
    <Label x={at(8.62)} y={206} size={13} tone={tone.error}>cannot travel back to 08:00</Label>
  </>;
}

function FitThenApply() {
  const row = (values, x, y, filled) => values.map((value, index) => value === null
    ? <Entry key={index} x={x + index * 50} y={y} stroke={filled ? tone.model : c.axis} strong={Boolean(filled)} dash={filled ? undefined : '4 3'}>{filled ?? '?'}</Entry>
    : <Entry key={index} x={x + index * 50} y={y}>{value}</Entry>);
  return <>
    <Tag y={18} tone={tone.data}>training shifts</Tag>
    {row([3, 4, null, 6, 9], 8, 28)}
    <Arrow x1={262} y1={44} x2={300} y2={44} color={tone.model} />
    <Label x={348} y={40} size={13} tone={tone.model}>median of</Label>
    <Label x={348} y={57} size={13} tone={tone.model}>3 4 6 9 is 5</Label>
    <path d="M8 100H392" stroke={c.axis} strokeWidth="1.6" strokeDasharray="6 4" />
    <Label x={8} y={90} anchor="start" size={13} tone={c.muted}>learn above this line, reuse below it</Label>
    <Arrow x1={348} y1={66} x2={348} y2={146} color={tone.model} width={2.6} />
    <circle cx="348" cy="120" r="13" fill={c.plot} stroke={tone.model} strokeWidth="2" />
    <Label x={348} y={125} mono halo="none">5</Label>
    <Tag y={136} tone={tone.check}>a later shift</Tag>
    {row([8, null, 2], 8, 146)}
    <Arrow x1={160} y1={162} x2={214} y2={162} color={tone.model} />
    {row([8, null, 2], 222, 146, 5)}
    <Label x={74} y={200} size={13} tone={c.muted}>as it arrives</Label>
    <Label x={294} y={200} size={13} tone={c.muted}>as the model sees it</Label>
  </>;
}

function SmoothedRates() {
  const px = value => 26 + value * 344;
  const rows = [['2 parts seen, 2 bad', 1, 3 / 22, 78], ['200 parts seen, 30 bad', 0.15, 31 / 220, 156]];
  return <>
    <Wire d={`M${px(0.05)} 40V190`} tone={tone.limit} dash="5 4" />
    <Label x={px(0.05) - 16} y={30} anchor="start" size={13} tone={tone.limit}>overall rate 0.05</Label>
    {rows.map(([name, raw, smooth, y]) => <g key={name}>
      <Label x={384} y={y - 20} anchor="end" size={13}>{name}</Label>
      <Wire d={`M${px(0)} ${y}H${px(1)}`} tone={c.grid} />
      {raw - smooth > 0.05 && <Arrow x1={px(raw) - 8} y1={y} x2={px(smooth) + 9} y2={y} color={tone.model} />}
      <Case x={px(raw)} y={y} r={6} />
      <circle cx={px(smooth)} cy={y} r="6" fill={tone.model} stroke={c.plot} strokeWidth="1.2" />
      <Label x={px(raw) + (raw === 1 ? 4 : 12)} y={y + (raw === 1 ? 22 : 5)} anchor={raw === 1 ? 'end' : 'start'} size={13} tone={tone.data}>{'raw ' + raw.toFixed(2)}</Label>
      <Label x={px(smooth) - 6} y={y + 22} anchor="start" size={13} tone={tone.model}>{'smoothed ' + smooth.toFixed(3)}</Label>
    </g>)}
    {[0, 0.5, 1].map(value => <Label key={value} x={px(value)} y={208} size={13} mono tone={c.muted}>{value}</Label>)}
    <Label x={px(0.5)} y={228} size={13} tone={c.muted}>share of parts that were defective</Label>
  </>;
}

function AccuracyTrap() {
  return <>
    <Cells x={41} y={8} count={1000} columns={40} size={6} gap={2}
      toneAt={index => index * 37 % 1000 < 50 ? [tone.positive] : [tone.data, false]} />
    <rect x="16" y="222" width="12" height="12" rx="2" fill={tone.data} fillOpacity=".05" stroke={tone.data} strokeWidth="1.4" />
    <Label x={36} y={233} anchor="start" size={13}>950 good, called good: 95% accuracy</Label>
    <rect x="16" y="246" width="12" height="12" rx="2" fill={tone.positive} fillOpacity=".5" stroke={tone.positive} strokeWidth="1.4" />
    <Label x={36} y={257} anchor="start" size={13}>50 defects, also called good: none caught</Label>
  </>;
}

function TableTimesWeights() {
  return <>
    <Label x={92} y={18} size={13} tone={c.muted}>vibration</Label>
    <Label x={170} y={18} size={13} tone={c.muted}>temperature</Label>
    {[[3, 0], [0, 1]].map((row, index) => <g key={index}>
      <Label x={8} y={51 + index * 44} anchor="start" size={13}>{'trial ' + (index + 1)}</Label>
      {row.map((value, column) => <Entry key={column} x={68 + column * 58} y={30 + index * 44} w={50} h={34} strong={index === 0}>{value}</Entry>)}
    </g>)}
    <Label x={202} y={75} size={16}>×</Label>
    {[2, 1].map((value, index) => <Entry key={index} x={224} y={30 + index * 44} h={34} stroke={tone.model} strong>{value}</Entry>)}
    <Label x={246} y={18} size={13} tone={tone.model}>weights</Label>
    <Label x={288} y={75} size={16}>=</Label>
    {[6, 1].map((value, index) => <Entry key={index} x={308} y={30 + index * 44} w={50} h={34} stroke={tone.model} strong={index === 0}>{value}</Entry>)}
    <Label x={333} y={18} size={13} tone={tone.model}>score</Label>
    <Label x={200} y={142} mono size={13.5}>trial 1: 3 × 2 + 0 × 1 = 6</Label>
    <Label x={200} y={166} mono size={13.5}>trial 2: 0 × 2 + 1 × 1 = 1</Label>
  </>;
}

function DotProductShadow() {
  const [ox, oy, unit] = [48, 160, 92];
  return <>
    {[1, 2, 3].map(value => <g key={value}>
      <path d={`M${ox + value * unit} 40V${oy}`} stroke={c.grid} />
      <Label x={ox + value * unit} y={oy + 20} size={13} mono tone={c.muted}>{value}</Label>
    </g>)}
    <Label x={ox} y={oy + 20} size={13} mono tone={c.muted}>0</Label>
    <Label x={ox - 8} y={oy - unit + 5} size={13} mono anchor="end" tone={c.muted}>1</Label>
    <Wire d={`M${ox} 40V${oy}H384`} />
    <Label x={384} y={oy - 10} anchor="end" size={13} tone={c.muted}>vibration</Label>
    <Label x={ox - 40} y={28} anchor="start" size={13} tone={c.muted}>temperature</Label>
    <Arrow x1={ox} y1={oy} x2={ox + 3 * unit} y2={oy} color={tone.data} width={3.2} head={10} />
    <Label x={ox + 2.5 * unit} y={oy - 28} tone={tone.data}>trial 1 (3, 0)</Label>
    <Arrow x1={ox} y1={oy} x2={ox + 2 * unit} y2={oy - unit} color={tone.model} width={3} head={10} />
    <Label x={ox + 2 * unit + 6} y={oy - unit - 10} tone={tone.model}>weights (2, 1)</Label>
    <Wire d={`M${ox + 2 * unit} ${oy - unit + 8}V${oy}`} tone={tone.model} dash="4 4" />
    <AngleArc cx={ox} cy={oy} r={44} startDeg={-26.6} endDeg={0} color={c.muted} label="27°" labelRadius={66} size={13} />
    <Wire d={`M${ox} ${oy + 32}H${ox + 2 * unit}`} tone={tone.model} width={4} />
    <Label x={ox + unit} y={oy + 52} size={13} tone={tone.model}>shadow of the weights: 2</Label>
    <Label x={ox + 2 * unit + 26} y={oy + 37} anchor="start" size={13}>3 × 2 = 6</Label>
  </>;
}

function StretchAndDrop() {
  const unit = 34;
  return <>
    <circle cx="62" cy="72" r={unit} fill={tone.data} fillOpacity=".1" stroke={tone.data} strokeWidth="2" />
    <Arrow x1={62} y1={72} x2={62 + unit} y2={72} color={tone.data} />
    <Arrow x1={62} y1={72} x2={62} y2={72 - unit} color={tone.data} />
    <Label x={62} y={24} size={13} tone={c.muted}>all unit directions</Label>
    <Arrow x1={112} y1={72} x2={148} y2={72} color={c.axis} />
    <ellipse cx="272" cy="72" rx={3 * unit} ry={unit} fill={tone.model} fillOpacity=".12" stroke={tone.model} strokeWidth="2" />
    <Arrow x1={272} y1={72} x2={272 + 3 * unit} y2={72} color={tone.model} width={2.6} />
    <Arrow x1={272} y1={72} x2={272} y2={72 - unit} color={tone.model} width={2.6} />
    <Label x={330} y={66} size={13} mono>3</Label>
    <Label x={284} y={60} size={13} mono>1</Label>
    <Label x={272} y={24} size={13} tone={c.muted}>after the table acts on them</Label>
    <Arrow x1={272} y1={112} x2={272} y2={144} color={c.axis} />
    <Label x={286} y={134} anchor="start" size={13} tone={c.muted}>keep one direction</Label>
    <ellipse cx="272" cy="180" rx={3 * unit} ry={unit} fill="none" stroke={c.axis} strokeDasharray="4 4" />
    <Wire d={`M${272 - 3 * unit} 180H${272 + 3 * unit}`} tone={tone.model} width={4} />
    <Arrow x1={272} y1={180} x2={272} y2={180 - unit} color={tone.error} width={2.6} />
    <Label x={284} y={168} anchor="start" size={13} tone={tone.error}>lost: 1</Label>
    <Label x={16} y={176} anchor="start" size={13}>strong direction</Label>
    <Label x={16} y={193} anchor="start" size={13}>survives: 3</Label>
  </>;
}

function ChainNode({ x, y, name, value, stroke }) {
  return <g>
    <circle cx={x} cy={y} r="22" fill={stroke} fillOpacity=".12" stroke={stroke} strokeWidth="2" />
    <Label x={x} y={y + 5} mono halo="none">{value}</Label>
    <Label x={x} y={y - 29} size={13}>{name}</Label>
  </g>;
}

function AutodiffPath() {
  const nodes = [['w', 40, 0], ['b', 40, 78], ['z', 152, 39], ['r', 258, 39], ['L', 360, 39]];
  const row = (top, values, stroke, back, labels) => <g transform={`translate(0 ${top})`}>
    {[[0, 2], [1, 2], [2, 3], [3, 4]].map(([from, to], index) => {
      const [a, b] = back ? [nodes[to], nodes[from]] : [nodes[from], nodes[to]];
      const length = Math.hypot(b[1] - a[1], b[2] - a[2]);
      const [ux, uy] = [(b[1] - a[1]) / length, (b[2] - a[2]) / length];
      return <g key={index}>
        <Arrow x1={a[1] + ux * 25} y1={a[2] + uy * 25} x2={b[1] - ux * 25} y2={b[2] - uy * 25} color={stroke} width={2.2} />
        <Label x={(a[1] + b[1]) / 2 + (index < 2 ? 8 : 0)} y={(a[2] + b[2]) / 2 + (index === 1 ? 23 : -11)} size={13} mono tone={stroke}>{labels[index]}</Label>
      </g>;
    })}
    {nodes.map(([name, x, y], index) => <ChainNode key={name} x={x} y={y} name={name} value={values[index]} stroke={stroke} />)}
  </g>;
  return <>
    <Tag y={18} tone={tone.data}>forward: work out each value</Tag>
    {row(68, [2, 1, 7, 2, 2], tone.data, false, ['× 3', '+ 1', '− 5', 'r²/2'])}
    <path d="M8 186H392" stroke={c.line} />
    <Tag y={208} tone={tone.error}>backward: slope of L for each value</Tag>
    {row(258, [6, 2, 2, 2, 1], tone.error, true, ['× 3', '× 1', '× 1', '× r'])}
  </>;
}

function ConditionalCounts() {
  const runs = [['type A', [1, 0, 1, 0, 1, 0]], ['type B', [0, 1, 0, 0]]];
  return <>
    {runs.map(([name, trips], index) => <g key={name}>
      <Label x={10} y={47 + index * 66} anchor="start">{name}</Label>
      <rect x="68" y={20 + index * 66} width={trips.length * 34 + 10} height="44" rx="6" fill="none" stroke={c.axis} strokeDasharray="5 3" />
      {trips.map((trip, column) => <Case key={column} x={90 + column * 34} y={42 + index * 66} r={9} positive={trip === 1} />)}
      <Label x={300} y={39 + index * 66} anchor="start" size={13}>{index ? '1 of 4 trips' : '3 of 6 trips'}</Label>
      <Label x={300} y={56 + index * 66} anchor="start" size={13} mono tone={tone.model}>{index ? 'P = 0.25' : 'P = 0.50'}</Label>
    </g>)}
    <Case x={76} y={164} r={6} positive /><Label x={90} y={169} anchor="start" size={13}>tripped</Label>
    <Case x={166} y={164} r={6} /><Label x={180} y={169} anchor="start" size={13}>stayed normal</Label>
    <Label x={200} y={196} size={13} tone={c.muted}>all ten runs together: 4 of 10, or 0.40</Label>
  </>;
}

function TwoDistributions() {
  const bell = at => Math.exp(-0.5 * ((at - 4) / 0.5) ** 2) / (0.5 * Math.sqrt(2 * Math.PI));
  return <>
    <Chart box={[40, 40, 172, 164]} xDomain={[0, 2]} yDomain={[0, 1]} yTicks={[0, 0.5, 1]} yLabel="probability">
      {(x, y) => [[0.5, 0.75, tone.positive], [1.5, 0.25, tone.data]].map(([at, p, fill]) =>
        <rect key={at} x={x(at) - 22} y={y(p)} width="44" height={y(0) - y(p)} fill={fill} fillOpacity=".4" stroke={fill} strokeWidth="1.6" />)}
    </Chart>
    <Label x={73} y={64} mono size={13}>0.75</Label><Label x={139} y={126} mono size={13}>0.25</Label>
    <Label x={73} y={182} size={13}>trip</Label><Label x={139} y={182} size={13}>normal</Label>
    <Label x={106} y={206} size={13} tone={c.muted}>heights add up to 1</Label>
    <Chart box={[236, 40, 388, 164]} xDomain={[2.4, 5.6]} yDomain={[0, 0.9]} xTicks={[3, 4, 5]} yTicks={[0, 0.4, 0.8]} yLabel="">
      {(x, y) => <>
        <path d={'M' + sample(bell, 4, 4.5, 20).map(([a, b]) => x(a) + ' ' + y(b)).join('L') + `L${x(4.5)} ${y(0)}L${x(4)} ${y(0)}Z`} fill={tone.data} fillOpacity=".4" />
        <Curve points={sample(bell, 2.4, 5.6)} x={x} y={y} stroke={tone.data} />
      </>}
    </Chart>
    <Label x={206} y={30} anchor="start" size={13} tone={c.muted}>density per mm/s</Label>
    <Label x={352} y={90} size={13} tone={tone.data}>34%</Label>
    <Label x={312} y={206} size={13} tone={c.muted}>areas add up to 1</Label>
  </>;
}

function SurpriseCurve() {
  return <Chart box={[44, 34, 384, 178]} xDomain={[0, 1]} yDomain={[0, 3]} xTicks={[0, 0.25, 0.5, 0.75, 1]} yTicks={[0, 1, 2, 3]}
    xLabel="probability the model gave to what happened" yLabel="log loss (nats)" over={(x, y) => [[0.75, 'trip: 0.288', tone.positive, true], [0.25, 'normal: 1.386', tone.data, false]].map(([p, text, fill, positive]) => <g key={p}>
      <Case x={x(p)} y={y(-Math.log(p))} r={6} positive={positive} />
      <Label x={x(p) + 12} y={y(-Math.log(p)) - 9} anchor="start" size={13} tone={fill}>{text}</Label>
    </g>)}>
    {(x, y) => <Curve points={sample(p => -Math.log(p), 0.03, 1, 120)} x={x} y={y} stroke={tone.error} />}
  </Chart>;
}

function LossParts() {
  const px = value => 20 + value * 460;
  return <>
    {[[0.75, 'predict 0.75, as observed', 46], [0.5, 'predict 0.50', 118]].map(([q, name, y]) => {
      const { average, entropy, excess } = tripLoss(q);
      return <g key={q}>
        <Label x={20} y={y - 9} anchor="start" size={13}>{name}</Label>
        <rect x={px(0)} y={y} width={px(entropy) - px(0)} height="30" fill={c.axis} fillOpacity=".25" stroke={c.axis} />
        <Label x={(px(0) + px(entropy)) / 2} y={y + 20} size={13} halo="none">{'unavoidable ' + entropy.toFixed(3)}</Label>
        {excess > 0.001 && <rect x={px(entropy)} y={y} width={px(average) - px(entropy)} height="30" fill={tone.error} fillOpacity=".3" stroke={tone.error} strokeWidth="1.6" />}
        {excess > 0.001 && <Label x={(px(entropy) + px(average)) / 2} y={y + 20} size={13} halo="none">{excess.toFixed(3)}</Label>}
        <Label x={px(average) + 6} y={y + 20} anchor="start" size={13} mono>{'= ' + average.toFixed(3)}</Label>
      </g>;
    })}
    <Label x={200} y={178} size={13} tone={tone.error}>extra loss from the wrong probability: KL divergence</Label>
  </>;
}

function LikelihoodPeak() {
  return <Chart box={[54, 34, 384, 190]} xDomain={[0, 1]} yDomain={[0, 0.12]} xTicks={[0, 0.25, 0.5, 0.75, 1]} yTicks={[0, 0.04, 0.08, 0.12]}
    xLabel="candidate trip probability q" yLabel="likelihood of three trips and one normal"
    over={(x, y) => [[0.5, '0.0625', 'end', -10], [0.75, '0.1055', 'end', -10]].map(([q, text, anchor, dx]) => <g key={q}>
      <Wire d={`M${x(q)} ${y(0)}V${y(tripLoss(q).likelihood)}`} tone={tone.model} dash="4 4" width={1.6} />
      <circle cx={x(q)} cy={y(tripLoss(q).likelihood)} r="6" fill={tone.model} stroke={c.plot} strokeWidth="1.5" />
      <Label x={x(q) + dx} y={y(tripLoss(q).likelihood) - 2} anchor={anchor} size={13} mono>{text}</Label>
    </g>)}>
    {(x, y) => <Curve points={sample(q => q ** 3 * (1 - q), 0, 1)} x={x} y={y} />}
  </Chart>;
}

function PriorChangesWinner() {
  const columns = [
    ['likelihood', [0.1055, 0.0625], 0.12, 4], ['× prior', [0.25, 0.75], 0.85, 2], ['= product', [0.0264, 0.0469], 0.054, 4],
  ];
  return <>
    {columns.map(([name, values, top, digits], column) => {
      const left = 16 + column * 130;
      const best = values[0] > values[1] ? 0 : 1;
      return <g key={name}>
        <Label x={left + 54} y={20}>{name}</Label>
        <path d={`M${left} 160H${left + 108}`} stroke={c.axis} />
        {values.map((value, index) => <g key={index}>
          <rect x={left + 6 + index * 52} y={160 - value / top * 100} width="44" height={value / top * 100} fill={tone.model}
            fillOpacity={index === best ? 0.45 : 0.1} stroke={tone.model} strokeWidth={index === best ? 2.2 : 1.4} />
          <Label x={left + 28 + index * 52} y={154 - value / top * 100} size={13} mono>{value.toFixed(digits)}</Label>
          <Label x={left + 28 + index * 52} y={178} size={13} mono tone={c.muted}>{index ? '0.50' : '0.75'}</Label>
        </g>)}
      </g>;
    })}
    <Label x={200} y={200} size={13} tone={c.muted}>candidate trip probability</Label>
  </>;
}

export default {
  'foundations-sup-framing': [220, PredictionTime],
  'fit-then-apply': [212, FitThenApply],
  'smoothed-rates': [238, SmoothedRates],
  'accuracy-trap': [270, AccuracyTrap],
  'table-times-weights': [182, TableTimesWeights],
  'dot-product-shadow': [222, DotProductShadow],
  'foundations-math-vectors': [224, StretchAndDrop],
  'autodiff-path': [376, AutodiffPath],
  'conditional-counts': [208, ConditionalCounts],
  'two-distributions': [216, TwoDistributions],
  'surprise-curve': [222, SurpriseCurve],
  'loss-parts': [190, LossParts],
  'foundations-math-prob': [234, LikelihoodPeak],
  'prior-changes-winner': [210, PriorChangesWinner],
};
