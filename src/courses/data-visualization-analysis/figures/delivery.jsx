import React from 'react';
import { Arrow, c, Cross, Label } from '../../../components/lab/SystemFigure.jsx';
import { compareForecasts, linkedObservations, mean, normalSamples } from '../labs/models.js';
import { reduceReadings, streamReadings } from '../labs/delivery-models.js';
import { Band, Bar, Chart, EmptySlot, exposureShape, Line, Lines, Mark, Note, terrainTone, tone, Verdict } from '../parts.jsx';
import { observations } from '../study/cedar-basin.js';

const valid = observations.filter(row => row.quality === 'valid');
const temperature = { yDomain: [16, 27], yTicks: [16, 20, 24], yTitle: 'temperature (°C)' };
const hourAxis = { xDomain: [0.5, 6.5], xTicks: [1, 2, 3, 4, 5, 6], xTitle: 'hour' };

function Dots({ rows, px, py, x = 'hour', selected, r = 4.5 }) {
  return rows.map(row => <g key={row.id}>{selected?.(row) && <circle cx={px(row[x])} cy={py(row.temperatureC)} r="8" fill={tone.limit} fillOpacity=".3" stroke={tone.limit} strokeWidth="1.6" />}
    <Mark x={px(row[x])} y={py(row.temperatureC)} r={r} shape={exposureShape[row.exposure]} tone={!selected || selected(row) ? terrainTone[row.terrain] : tone.reference} /></g>);
}

function FilterOrHighlight() {
  const { eligible } = linkedObservations({ terrain: 'Ridge', exposure: 'All', interval: null });
  const inRange = row => row.hour === 2 || row.hour === 3;
  return <>{[['Filter: only ridge', eligible, undefined, `${eligible.length} readings left`], ['Select: hours 2 and 3', valid, inRange, `${valid.filter(inRange).length} of ${valid.length} light up`]].map(([title, rows, selected, note], index) => <g key={title}>
    <Label x={index ? 317 : 113} y={16} weight={700}>{title}</Label><Chart x={index ? 246 : 42} y={50} w={142} h={116} {...temperature} yTitle="°C" {...hourAxis} xTicks={[1, 3, 5]}>
      {(px, py, box) => <>{selected && <rect x={px(1.5)} y={box.top} width={px(3.5) - px(1.5)} height={box.bottom - box.top} fill={tone.limit} fillOpacity=".14" />}<Dots rows={rows} px={px} py={py} selected={selected} /></>}
    </Chart><Note x={index ? 317 : 113} y={224} tone={c.muted}>{note}</Note></g>)}</>;
}

function ClearedOrAll() {
  const panel = (x, title, all) => <g><Label x={x + 71} y={16} weight={700}>{title}</Label><Chart x={x} y={50} w={142} h={100} {...temperature} yTitle="°C" {...hourAxis} xTicks={[1, 3, 5]}>
    {(px, py, box) => <>{all && <rect x={box.left + 1} y={box.top} width={box.right - box.left - 2} height={box.bottom - box.top} fill={tone.limit} fillOpacity=".14" stroke={tone.limit} strokeWidth="1.6" strokeDasharray="4 4" />}<Dots rows={valid} px={px} py={py} selected={all ? () => true : undefined} r={4} /></>}
  </Chart><Lines x={x + 71} y={208} lines={all ? ['range: hours 1 to 6', '21 selected'] : ['range: none', '0 selected']} tone={all ? tone.limit : c.muted} /></g>;
  return <>{panel(42, 'Cleared', false)}{panel(246, 'Every hour selected', true)}</>;
}

function OneReadingThreeViews() {
  const chosen = valid.find(row => row.id === 'R1/3');
  const only = row => row.id === chosen.id;
  return <><Chart x={42} y={32} w={142} h={112} {...temperature} yTitle="°C" {...hourAxis} xTicks={[1, 3, 5]}>{(px, py) => <Dots rows={valid} px={px} py={py} selected={only} r={4} />}</Chart>
    <Chart x={246} y={32} w={142} h={112} {...temperature} yTitle="°C" xDomain={[0.5, 5.6]} xTicks={[1, 3, 5]} xTitle="wind (m/s)">{(px, py) => <Dots rows={valid} px={px} py={py} x="windMs" selected={only} r={4} />}</Chart>
    <path d="M97 54L74 206M368 54L385 206" stroke={tone.limit} strokeWidth="1.8" strokeDasharray="4 4" />
    <rect x="42" y="206" width="346" height="30" rx="4" fill={tone.limit} fillOpacity=".16" stroke={tone.limit} strokeWidth="1.6" /><Note x={215} y={226} mono>{`${chosen.id}: hour ${chosen.hour}, ${chosen.temperatureC} °C, ${chosen.windMs} m/s`}</Note></>;
}

function PixelsOrHours() {
  const panel = (y, w, mode) => <Chart x={44} y={y} w={w} h={58} xDomain={[0.5, 6.5]} yDomain={[16, 27]} xTicks={[1, 2, 3, 4, 5, 6]}>
    {(px, py, box) => <>{mode === 'pixels' ? <rect x={44 + 56} y={box.top} width={112} height={box.bottom - box.top} fill={tone.stop} fillOpacity=".16" stroke={tone.stop} strokeDasharray="4 4" /> : <rect x={px(1.5)} y={box.top} width={px(3.5) - px(1.5)} height={box.bottom - box.top} fill={tone.limit} fillOpacity=".18" stroke={tone.limit} strokeDasharray="4 4" />}<Dots rows={valid.filter(row => row.station === 'R2')} px={px} py={py} r={4} /></>}
  </Chart>;
  return <><Note x={44} y={18} anchor="start" weight={700}>wide screen: hours 2 and 3 selected</Note>{panel(26, 336, 'hours')}
    <Verdict x={44} y={132}>range stored in hours</Verdict>{panel(142, 168, 'hours')}<Lines x={230} y={164} anchor="start" lines={['still hours', '2 and 3']} tone={tone.limit} />
    <Verdict x={44} y={248} bad>range stored in pixels</Verdict>{panel(258, 168, 'pixels')}<Lines x={230} y={280} anchor="start" lines={['now hours 3 to 6,', 'nobody chose that']} tone={tone.stop} /></>;
}

function AxisJumps() {
  const rows = valid.filter(row => row.terrain === 'Valley');
  const panel = (x, title, domain, ticks, shown, bad) => <><Verdict x={x - 34} y={18} bad={bad}>{title}</Verdict><Chart x={x} y={54} w={142} h={120} {...hourAxis} xTicks={[1, 3, 5]} yDomain={domain} yTicks={ticks} yTitle="°C">{(px, py) => <Dots rows={shown} px={px} py={py} />}</Chart></>;
  return <>{panel(42, 'Axis stays', [16, 27], [16, 20, 24], rows, false)}{panel(246, 'Axis jumps', [16.8, 21.2], [17, 19, 21], rows, true)}<Note x={200} y={232} tone={c.muted}>the same eleven valley readings after the filter</Note></>;
}

function LateAnswer() {
  const [left, right] = [110, 300];
  return <><Label x={left} y={18} weight={700}>dashboard</Label><Label x={right} y={18} weight={700}>server</Label><path d={`M${left} 28V226M${right} 28V226`} stroke={c.axis} strokeWidth="2" />
    <Arrow x1={left} y1={44} x2={right} y2={62} color={tone.valley} /><Note x={205} y={43} tone={tone.valley}>1: valley, please</Note>
    <Arrow x1={left} y1={88} x2={right} y2={106} color={tone.ridge} /><Note x={205} y={87} tone={tone.ridge}>2: ridge, please</Note>
    <Arrow x1={right} y1={124} x2={left} y2={142} color={tone.ridge} /><Note x={205} y={123} tone={tone.ridge}>2: ridge data</Note>
    <Arrow x1={right} y1={176} x2={left + 22} y2={194} color={tone.valley} dashed="5 4" /><Note x={210} y={175} tone={tone.valley}>1: valley data, late</Note><Cross x={left + 10} y={195} />
    <Lines x={left - 10} y={146} anchor="end" lines={['show', 'ridge']} tone={tone.ridge} /><Lines x={left - 10} y={192} anchor="end" lines={['too old,', 'ignore']} tone={tone.stop} /></>;
}

function FourStates() {
  const rows = valid.filter(row => row.station === 'R2').map(row => [row.hour, row.temperatureC]);
  const items = [['no match', '0 readings in this range'], ['loading', 'waiting for the data'], ['old', 'last update 40 min ago'], ['failed', 'no answer, try again']];
  return <>{items.map(([name, note], index) => {
    const [x, y] = [14 + (index % 2) * 196, 24 + Math.floor(index / 2) * 122];
    return <g key={name}><Label x={x + 88} y={y - 8} weight={700}>{name}</Label><Chart x={x} y={y} w={176} h={66} xDomain={[0.5, 6.5]} yDomain={[18, 27]}>
      {(px, py) => index === 0 ? <rect x={px(3.6)} y={y} width={px(4.6) - px(3.6)} height="66" fill={tone.limit} fillOpacity=".2" stroke={tone.limit} strokeDasharray="4 4" />
        : index === 1 ? [0, 1, 2].map(dot => <circle key={dot} cx={x + 70 + dot * 18} cy={y + 34} r="5" fill={c.muted} fillOpacity={0.9 - dot * 0.25} />)
          : index === 2 ? <><Line points={rows.slice(0, 4)} px={px} py={py} tone={tone.reference} /><path d={`M${px(4)} ${y}v66`} stroke={tone.limit} strokeWidth="2" strokeDasharray="4 4" /></> : <Cross x={x + 88} y={y + 34} size={13} />}
    </Chart><Note x={x + 88} y={y + 85} tone={index === 3 ? tone.stop : c.muted}>{note}</Note></g>;
  })}</>;
}

function TimeBudget() {
  const rows = [['before', [180, 90, 60, 270]], ['faster find', [90, 90, 60, 270]], ['faster draw', [180, 90, 60, 30]]];
  // Only the step that the text is about is blue. The other steps are shades of grey.
  const fills = [[tone.reference, 0.16], [tone.reference, 0.34], [tone.reference, 0.55], [tone.data, 0.45]];
  const at = value => 92 + value * 0.4;
  return <>
    {rows.map(([name, parts], row) => { let total = 0; const y = 42 + row * 42; return <g key={name}><Note x={84} y={y + 21} anchor="end">{name}</Note>
      {parts.map((value, index) => { const from = total; total += value; const [colour, fill] = fills[index]; return <g key={index}><rect x={at(from)} y={y} width={value * 0.4} height="30" fill={colour} fillOpacity={fill} stroke={colour} strokeWidth="1.3" />{value > 50 && <Note x={index === 3 ? at(total) - 6 : at(from + value / 2)} anchor={index === 3 ? 'end' : 'middle'} y={y + 20} mono halo="none">{value}</Note>}</g>; })}
      <Note x={at(total < 400 ? 400 : total) + 7} y={y + 20} anchor="start" weight={700}>{total} ms</Note></g>; })}
    <path d={`M${at(400)} 26V168`} stroke={tone.limit} strokeWidth="2.2" strokeDasharray="6 4" /><Note x={at(400)} y={18} tone={tone.limit}>goal: 400 ms</Note>
    {['find', 'send', 'convert', 'draw'].map((name, index) => <g key={name}><rect x={64 + index * 80} y="184" width="13" height="13" fill={fills[index][0]} fillOpacity={fills[index][1]} stroke={fills[index][0]} /><Note x={82 + index * 80} y={196} anchor="start">{name}</Note></g>)}
  </>;
}

function RingOfSlots() {
  const values = [20.1, 20.3, 20.2, 20.6, 20.9, 21.4, 21.2, 20.8];
  const ring = (cx, title, next, newest) => <g><Label x={cx} y={16} weight={700}>{title}</Label>{values.map((value, index) => {
    const angle = index * Math.PI / 4 - Math.PI / 2;
    const [x, y] = [cx + 66 * Math.cos(angle), 112 + 66 * Math.sin(angle)];
    const fresh = index === newest;
    return <g key={index}><circle cx={x} cy={y} r="20" fill={tone.data} fillOpacity={fresh ? 0.4 : 0.1} stroke={index === next ? tone.stop : tone.data} strokeWidth={fresh || index === next ? 2.6 : 1.4} strokeDasharray={index === next ? '4 3' : undefined} /><Note x={x} y={y + 5} mono>{fresh ? '22.0' : value.toFixed(1)}</Note></g>;
  })}</g>;
  return <>{ring(104, 'eight places, all full', 2, -1)}{ring(296, 'the ninth arrives', 3, 2)}<Lines x={104} y={110} lines={['oldest:', '20.2']} tone={tone.stop} /><Lines x={296} y={110} lines={['new: 22.0', 'in its place']} tone={tone.data} /></>;
}

function LateReading() {
  const early = [[2, 20], [5, 21], [8, 22]];
  const panel = (x, title, rows, late) => <Chart x={x} y={34} w={130} h={104} xDomain={[0, 10]} yDomain={[18, 28]} yTicks={[20, 24, 28]} xTicks={[[0, '12:00'], [10, '12:10']]} xTitle="time measured" yTitle={title}>
    {(px, py) => { const middle = mean(rows.map(([, value]) => value)); return <><path d={`M${px(0)} ${py(middle)}H${px(10)}`} stroke={c.ink} strokeWidth="2" strokeDasharray="6 4" /><Note x={px(1)} y={py(middle) - 14} anchor="start" mono weight={700}>{middle.toFixed(1)}</Note>{rows.map(([at, value], index) => <Mark key={at} x={px(at)} y={py(value)} tone={late && index === 3 ? tone.limit : tone.data} r={late && index === 3 ? 7 : 5} />)}</>; }}
  </Chart>;
  return <>{panel(42, 'at 12:10 (°C)', early)}{panel(246, 'at 12:13 (°C)', [...early, [6.5, 27]], true)}</>;
}

function BucketChoices() {
  const bucket = [20, 20, 32, 20];
  const choices = [['all four', bucket.map((value, index) => [index, value])], ['mean', [[1.5, mean(bucket)]]], ['2nd and 4th', [[1, 20], [3, 20]]], ['min and max', reduceReadings(bucket, 4, 'extremes')]];
  return <Chart x={44} y={32} w={336} h={122} xDomain={[0, 4]} yDomain={[17, 34]} yTicks={[20, 26, 32]} yTitle="temperature (°C)">
    {(px, py, box) => <>{choices.map(([name, points], index) => { const at = share => px(index) + 16 + share * 17; return <g key={name}>{index > 0 && <path d={`M${px(index)} ${box.top}V${box.bottom}`} stroke={c.grid} strokeWidth="1.4" />}<path d={'M' + points.map(([x, value]) => `${at(x)} ${py(value)}`).join('L')} fill="none" stroke={tone.data} strokeWidth="1.8" />{points.map(([x, value]) => <Mark key={x} x={at(x)} y={py(value)} r={5.5} tone={tone.data} />)}<Note x={px(index + 0.5)} y={box.bottom + 18} weight={700}>{name}</Note><Note x={px(index + 0.5)} y={box.bottom + 36} tone={index === 0 || index === 3 ? c.muted : tone.stop}>{['', 'peak: 23 °C', 'peak: 20 °C', 'peak: 32 °C'][index]}</Note></g>; })}</>}
  </Chart>;
}

const stream = streamReadings(0).slice(36);

function GapAcross() {
  const points = reduceReadings(stream, 6, 'extremes');
  const panel = (x, shown, title, bad) => <><Verdict x={x - 34} y={18} bad={bad}>{title}</Verdict><Chart x={x} y={54} w={142} h={100} xDomain={[0, 60]} yDomain={[18, 24]} yTicks={[18, 20, 22, 24]} xTicks={[0, 30, 60]} xTitle="time (s)" yTitle="°C">{(px, py) => <Line points={shown} px={px} py={py} tone={tone.data} />}</Chart></>;
  return <>{panel(42, points, 'Gap stays open', false)}{panel(246, points.filter(([, value]) => value !== null), 'Gap drawn over', true)}</>;
}

function VagueOrCheckable() {
  const [old, next] = ['baseline', 'candidate'].map(model => compareForecasts(model, 'All', 0).maeK);
  return <><Verdict x={8} y={18} bad>“New model wins!”</Verdict><path d="M34 44V164H170" fill="none" stroke={c.axis} strokeWidth="1.4" /><Bar x={52} w={42} from={164} to={56} tone={tone.reference} /><Bar x={112} w={42} from={164} to={132} tone={tone.model} />
    <Verdict x={204} y={18}>A claim you can check</Verdict><Chart x={246} y={50} w={142} h={114} xDomain={[0, 2]} yDomain={[0, 3]} yTicks={[0, 1, 2, 3]} yTitle="mean absolute error (K)">
      {(px, py) => <>{[old, next].map((value, index) => <g key={index}><Bar x={px(index + 0.5) - 21} w={42} from={py(0)} to={py(value)} tone={index ? tone.model : tone.reference} /><Note x={px(index + 0.5)} y={py(value) - 5} mono>{value}</Note><Note x={px(index + 0.5)} y={py(0) + 18}>{index ? 'new' : 'old'}</Note></g>)}</>}
    </Chart><Note x={317} y={204} tone={c.muted}>same 8 cases</Note><Note x={102} y={188} tone={tone.stop}>of what? how much?</Note></>;
}

function MovingInput() {
  const monday = [-1, -1, -1, -1, 3, 3, 3, 3];
  const px = value => 236 + value * 46;
  const row = (y, day, values, fresh) => { const middle = mean(values); return <g><Note x={8} y={y - 14} anchor="start" weight={700}>{day}</Note><Note x={8} y={y + 3} anchor="start" tone={c.muted}>{values.length} rows</Note>
    <path d={`M160 ${y + 12}H392`} stroke={c.axis} strokeWidth="1.4" />
    {values.map((value, index) => <Mark key={index} x={px(value) + (values.slice(0, index).filter(other => other === value).length % 5 - 2) * 11} y={y + 2 - Math.floor(values.slice(0, index).filter(other => other === value).length / 5) * 12} r={4.5} tone={index < fresh ? tone.data : tone.stop} />)}
    <path d={`M${px(middle)} ${y - 26}V${y + 12}`} stroke={c.ink} strokeWidth="2.6" /><Note x={px(middle) + 6} y={y - 20} anchor="start" weight={700}>mean {middle.toFixed(1)} K</Note></g>; };
  return <>{row(48, 'Monday', monday, 8)}{row(120, 'Friday', [...monday, -1, -1, -1, -1, -1], 8)}
    {[-1, 0, 1, 2, 3].map(value => <Note key={value} x={px(value)} y={152} mono tone={c.muted}>{String(value).replace('-', '−')}</Note>)}<Note x={px(1)} y={172} tone={c.muted}>improvement in each case (K)</Note>
    <Mark x={14} y={167} r={4.5} tone={tone.stop} /><Note x={24} y={172} anchor="start" tone={tone.stop}>5 new rows</Note></>;
}

function WrongQuestion() {
  const { rows } = compareForecasts('candidate', 'All', 0);
  return <><Label x={200} y={16} weight={700}>“Will it pass 24 °C tomorrow?”</Label>
    <Verdict x={8} y={42} bad>Past errors</Verdict><Chart x={42} y={76} w={142} h={100} xDomain={[0.4, 8.6]} yDomain={[-3, 3]} yTicks={[-2, 0, 2]} xTicks={[1, 4, 8]} xTitle="past case" yTitle="error (K)">{(px, py) => <><path d={`M${px(0.4)} ${py(0)}H${px(8.6)}`} stroke={c.ink} />{rows.map(row => <Mark key={row.id} x={px(row.caseNumber)} y={py(row.residualK)} tone={tone.model} />)}</>}</Chart>
    <Verdict x={212} y={42}>Forecast and limit</Verdict><Chart x={246} y={76} w={142} h={100} xDomain={[8, 18]} yDomain={[17, 28]} yTicks={[20, 24, 28]} xTicks={[8, 13, 18]} xTitle="hour tomorrow" yTitle="°C">{(px, py) => { const line = [[8, 18.5], [10, 21], [12, 23.6], [14, 25], [16, 23.8], [18, 21]]; return <><path d={[...line.map(([x, y]) => [x, y + 1.5]), ...line.toReversed().map(([x, y]) => [x, y - 1.5])].map(([x, y], index) => `${index ? 'L' : 'M'}${px(x)} ${py(y)}`).join('') + 'Z'} fill={tone.model} fillOpacity=".16" /><Line points={line} px={px} py={py} tone={tone.model} /><path d={`M${px(8)} ${py(24)}H${px(18)}`} stroke={tone.limit} strokeWidth="2" strokeDasharray="6 4" /></>; }}</Chart></>;
}

function ReaderResults() {
  const rows = [['first draft', [[22, 0], [27, 1], [31, 0], [36, 1], [41, 0], [46, 1], [52, 0], [55, 1]]], ['redesign', [[5, 1], [8, 1], [11, 1], [14, 1], [17, 0], [20, 1], [23, 1], [27, 1]]]];
  return <Chart x={96} y={20} w={286} h={112} xDomain={[0, 60]} yDomain={[0, 2]} xTicks={[0, 20, 40, 60]} xTitle="seconds until the answer">
    {px => <>{rows.map(([name, readers], index) => { const y = 48 + index * 52; return <g key={name}><Note x={88} y={y + 1} anchor="end">{name}</Note><Note x={88} y={y + 17} anchor="end" weight={500} tone={c.muted}>{readers.filter(([, right]) => right).length} of 8 right</Note><path d={`M96 ${y}H382`} stroke={c.grid} strokeWidth="1.4" />{readers.map(([seconds, right]) => right ? <Mark key={seconds} x={px(seconds)} y={y} r={6} /> : <Cross key={seconds} x={px(seconds)} y={y} size={5} />)}</g>; })}<Mark x={140} y={190} r={5.5} /><Note x={152} y={195} anchor="start">right</Note><Cross x={236} y={190} size={5} /><Note x={248} y={195} anchor="start">wrong</Note></>}
  </Chart>;
}

function EdgeCases() {
  const cases = [['no readings', [], 'says “no data”'], ['one reading', [[3, 22]], 'one dot, no line'], ['a gap', [[1, 20], [2, 22], [3, null], [4, 25], [5, 23]], 'line is broken'], ['on the limit', [[1, 21], [2, 23], [3, 24], [4, 23], [5, 22]], '24 is not above 24']];
  return <>{cases.map(([name, points, expected], index) => { const [x, y] = [14 + (index % 2) * 196, 24 + Math.floor(index / 2) * 122]; return <g key={name}><Label x={x + 88} y={y - 8} weight={700}>{name}</Label><Chart x={x} y={y} w={176} h={66} xDomain={[0.5, 5.5]} yDomain={[18, 27]}>
    {(px, py) => <><path d={`M${x} ${py(24)}h176`} stroke={tone.limit} strokeWidth="1.6" strokeDasharray="5 4" />{points.length > 1 && <Line points={points} px={px} py={py} />}{points.filter(([, value]) => value !== null).map(([at, value]) => <Mark key={at} x={px(at)} y={py(value)} />)}{index === 0 && <Note x={x + 88} y={y + 44} tone={c.muted}>no data</Note>}{index === 2 && <EmptySlot x={px(3)} y={py(23)} size={7} />}</>}
  </Chart><Note x={x + 88} y={y + 85} tone={c.muted}>{expected}</Note></g>; })}</>;
}

function ClaimOnChart() {
  const [old, next] = ['baseline', 'candidate'].map(model => compareForecasts(model, 'All', 0).maeK);
  return <Chart x={76} y={24} w={306} h={128} xDomain={[0, 3]} yDomain={[0, 3]} xTicks={[0, 1, 2, 3]} xTitle="mean absolute error (K), lower is better">
    {(px, py, box) => <><rect x={box.left} y={box.top} width={px(old - 0.5) - box.left} height={box.bottom - box.top} fill={tone.limit} fillOpacity=".12" /><path d={`M${px(old - 0.5)} ${box.top}V${box.bottom}`} stroke={tone.limit} strokeWidth="2" strokeDasharray="5 4" /><Note x={px(old - 0.5) - 6} y={16} anchor="end" tone={tone.limit}>good enough for a pilot</Note>
      <Note x={68} y={61} anchor="end">baseline</Note><Mark x={px(old)} y={56} r={7} tone={tone.reference} /><Note x={px(old)} y={42} mono>{old}</Note>
      <Note x={68} y={121} anchor="end">candidate</Note><Mark x={px(next)} y={116} r={7} tone={tone.model} /><Note x={px(next)} y={141} mono>{next}</Note>
      <path d={`M${px(old)} 64V116`} stroke={tone.reference} strokeWidth="1.4" strokeDasharray="3 4" /><Arrow x1={px(old)} y1={116} x2={px(next) + 10} y2={116} color={c.ink} width={2.6} /><Note x={px(2) + 2} y={107} weight={700}>1.0 K less</Note></>}
  </Chart>;
}

const longSeries = normalSamples(40, 9, 0.45).map((value, index) => [index + 1, 21 + 1.6 * Math.sin(index / 4.2) + value]);

function PickedWindow() {
  const part = longSeries.slice(23, 35);
  return <><Verdict x={8} y={16} bad>“Temperatures are climbing”</Verdict><Chart x={44} y={50} w={150} h={96} xDomain={[23, 36]} yDomain={[18, 24]} yTicks={[18, 21, 24]} xTicks={[24, 35]} xTitle="day" yTitle="°C">{(px, py) => <Line points={part} px={px} py={py} tone={tone.stop} width={3} />}</Chart>
    <Verdict x={8} y={210}>All 40 days</Verdict><Chart x={44} y={242} w={336} h={96} xDomain={[0, 41]} yDomain={[18, 24]} yTicks={[18, 21, 24]} xTicks={[1, 10, 20, 30, 40]} xTitle="day" yTitle="°C">{(px, py, box) => <><rect x={px(23.5)} y={box.top} width={px(35.5) - px(23.5)} height={box.bottom - box.top} fill={tone.stop} fillOpacity=".12" /><Line points={longSeries} px={px} py={py} /></>}</Chart>
    <Lines x={214} y={84} anchor="start" lines={['only days 24 to 35,', 'picked because they', 'show a rise']} tone={tone.stop} /></>;
}

function CaptionParts() {
  const rows = valid.filter(row => row.station === 'R2').map(row => [row.hour, row.temperatureC]);
  const lead = (d, colour) => <path d={d} fill="none" stroke={colour} strokeWidth="1.5" />;
  const call = (x, y, name, lines, colour) => <><Note x={x} y={y} anchor="start" mono weight={700} tone={colour}>{name}</Note><Lines x={x} y={y + 16} anchor="start" lines={lines} /></>;
  return <><Chart x={44} y={32} w={212} h={132} {...hourAxis} yDomain={[17, 28]} yTicks={[20, 24, 28]} yTitle="temperature (°C)">{(px, py, box) => <>
    <Band lower={rows.map(([x, y]) => [x, y - 1.5])} upper={rows.map(([x, y]) => [x, y + 1.5])} px={px} py={py} fill={0.22} /><Line points={rows} px={px} py={py} tone={tone.ridge} />{rows.map(([x, y]) => <Mark key={x} x={px(x)} y={py(y)} tone={tone.ridge} shape="diamond" />)}
    {lead(`M${px(4) + 6} ${py(25) - 4}L${px(5)} 42H270`, tone.ridge)}{lead(`M${px(5.6)} ${py(21.7)}V128H270`, tone.limit)}
    {lead(`M${px(1)} ${box.bottom + 46}v6H${px(6)}v-6M${px(3.5)} ${box.bottom + 52}v8`, c.ink)}</>}</Chart>
    {call(276, 46, 'what', ['hourly readings,', 'station R2,', 'shaded ridge'], tone.ridge)}{call(276, 132, 'band', ['sensor accuracy,', '±1.5 K for each', 'reading'], tone.limit)}
    {call(130, 238, 'when', ['hours 1 to 6'], c.ink)}
    <rect x="270" y="224" width="122" height="42" rx="4" fill="none" stroke={c.axis} strokeWidth="1.3" />{call(278, 240, 'source', ['cedar-basin-v1'], c.ink)}</>;
}

function RerunOrRepeat() {
  const same = [-0.9, -0.4, -0.1, 0.2, 0.6, 1.2, 1.6, 1.9];
  const fresh = [-1.4, -0.8, -0.2, 0, 0.3, 0.9, 1.3, 1.5];
  const row = (y, name, values, colour, note, shape) => <g><Note x={92} y={y - 2} anchor="end" weight={700}>{name}</Note><Note x={92} y={y + 15} anchor="end" weight={500} tone={c.muted}>{note}</Note>{values.map(value => <Mark key={value} x={230 + value * 52} y={y} tone={colour} r={5.5} shape={shape} />)}<path d={`M${230 + mean(values) * 52} ${y - 14}v28`} stroke={c.ink} strokeWidth="2.6" /><Note x={392} y={y + 5} anchor="end" mono weight={700}>{mean(values).toFixed(2)}</Note></g>;
  return <><Note x={392} y={16} anchor="end" tone={c.muted}>mean (K)</Note>{row(44, 'published', same, tone.data, 'June study')}{row(100, 'rerun', same, tone.data, 'same data')}{row(156, 'replication', fresh, tone.data, 'new data', 'ring')}<path d="M106 184H352" stroke={c.axis} strokeWidth="1.4" />{[-2, -1, 0, 1, 2].map(value => <Note key={value} x={230 + value * 52} y={202} mono weight={500} tone={c.muted}>{value < 0 ? `−${-value}` : value}</Note>)}<Note x={230} y={220} tone={c.muted}>improvement at each station (K)</Note></>;
}

function SavedSettings() {
  const values = [20, 20.4, 20.2, 20.7, 20.5];
  const panel = (x, title, domain, ticks, bad) => <><Verdict x={x - 34} y={16} bad={bad}>{title}</Verdict><Chart x={x} y={50} w={142} h={100} xDomain={[0.6, 5.4]} yDomain={domain} yTicks={ticks} xTicks={[1, 3, 5]} xTitle="day" yTitle="°C">{(px, py) => <><Line points={values.map((value, index) => [index + 1, value])} px={px} py={py} />{values.map((value, index) => <Mark key={index} x={px(index + 1)} y={py(value)} />)}</>}</Chart></>;
  return <>{panel(42, 'Saved axis', [15, 25], [15, 20, 25])}{panel(246, 'Software default', [19.9, 20.8], [20, 20.4, 20.8], true)}</>;
}

function HandCheck() {
  const row = (x, y, key, value, colour, bad) => <g><rect x={x} y={y - 14} width="92" height="22" rx="3" fill={colour} fillOpacity=".12" stroke={bad ? tone.stop : colour} strokeWidth={bad ? 2.4 : 1.3} /><Note x={x + 22} y={y + 2} mono>{key}</Note><Note x={x + 64} y={y + 2} mono>{value}</Note></g>;
  return <><Label x={58} y={16} weight={700}>readings</Label>{row(12, 50, 'V1', '19'  , tone.data)}{row(12, 84, 'R1', '24', tone.data)}{row(12, 118, 'R2', '22', tone.data)}
    <Label x={196} y={16} weight={700}>stations</Label>{row(150, 42, 'V1', 'valley', tone.reference)}{row(150, 70, 'R1', 'ridge', tone.reference)}{row(150, 98, 'R1', 'ridge', tone.reference, true)}{row(150, 126, 'R2', 'ridge', tone.reference)}
    <path d="M106 47L148 39M106 81L148 67M106 81L148 95M106 115L148 123" stroke={c.axis} strokeWidth="1.6" />
    <Label x={334} y={16} weight={700}>merged</Label>{row(288, 42, 'V1', '19', tone.data)}{row(288, 70, 'R1', '24', tone.data)}{row(288, 98, 'R1', '24', tone.data, true)}{row(288, 126, 'R2', '22', tone.data)}
    <path d="M244 39H286M244 67H286M244 95H286M244 123H286" stroke={c.axis} strokeWidth="1.6" />
    <Note x={58} y={164}>3 by hand</Note><Note x={334} y={164} tone={tone.stop}>4 by code</Note></>;
}

export default {
  'filter-or-highlight': [236, FilterOrHighlight],
  'cleared-or-all': [236, ClearedOrAll],
  'link-filters-and-details': [246, OneReadingThreeViews],
  'pixels-or-hours': [342, PixelsOrHours],
  'axis-jumps': [244, AxisJumps],
  'design-responsive-dashboards': [236, LateAnswer],
  'four-states': [242, FourStates],
  'time-budget': [208, TimeBudget],
  'stream-and-reduce-data': [206, RingOfSlots],
  'late-reading': [184, LateReading],
  'bucket-choices': [198, BucketChoices],
  'gap-across': [200, GapAcross],
  'vague-or-checkable': [214, VagueOrCheckable],
  'moving-input': [184, MovingInput],
  'evaluate-a-dashboard': [222, WrongQuestion],
  'reader-results': [204, ReaderResults],
  'edge-cases': [242, EdgeCases],
  'communicate-evidence': [200, ClaimOnChart],
  'caption-parts': [272, CaptionParts],
  'picked-window': [384, PickedWindow],
  'publish-reproducible-evidence': [230, RerunOrRepeat],
  'saved-settings': [196, SavedSettings],
  'hand-check': [176, HandCheck],
};
