import React from 'react';
import { Arrow, c, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { boxSummary, chanceDifferences, distributionValues, flaggedValue, hotAfternoon, loggerLimitC, mean } from '../labs/models.js';
import { Band, Chart, EmptySlot, Line, Lines, Mark, Note, scaleColour, tone } from '../parts.jsx';
import { observations } from '../study/cedar-basin.js';

const range = count => Array.from({ length: count }, (_, index) => index);

function CellsNeeded() {
  const map = (x, title, needed, note) => <g>
    <Note x={x} y={16} anchor="start" weight={700}>{title}</Note>
    {range(8).flatMap(site => range(12).map(month => {
      const have = site < 2 && month < 2;
      return <rect key={site + ':' + month} x={x + month * 14.4} y={28 + site * 14} width="12.4" height="12" rx="2"
        fill={have ? tone.data : 'none'} fillOpacity=".55" stroke={needed(site, month) ? tone.limit : c.grid} strokeWidth={needed(site, month) ? 2 : 1.2} />;
    }))}
    <Note x={x + 86} y={158} tone={c.muted}>{note}</Note>
  </g>;
  return <>
    {map(12, 'Same two sites, spring', (site, month) => site < 2 && month < 2, 'you have what you need')}
    {map(214, 'Whole basin, whole year', () => true, 'you have 4 of 96')}
    <Note x={200} y={182} tone={c.muted}>rows: sites, columns: months</Note>
  </>;
}

function HourOfSlots() {
  const px = index => 62 + index * 92;
  return <>
    <Note x={8} y={16} anchor="start" weight={700}>Expected: one reading every 15 minutes</Note>
    {[20, null, undefined, 22].map((value, index) => <g key={index}>
      <rect x={px(index) - 38} y="28" width="76" height="46" rx="5" fill={value ? tone.data : 'none'} fillOpacity=".14"
        stroke={value ? tone.data : tone.stop} strokeWidth="1.8" strokeDasharray={value === undefined ? '4 4' : undefined} />
      {value ? <Label x={px(index)} y={57} size={16} weight={700}>{value} °C</Label> : value === null && <Label x={px(index)} y={57} mono tone={tone.stop}>empty</Label>}
      <Note x={px(index)} y={94} tone={value ? c.ink : tone.stop}>{['arrived', 'arrived blank', 'never arrived', 'arrived'][index]}</Note>
    </g>)}
    {[0, 3].map(index => <Arrow key={index} x1={px(index)} y1={104} x2={index ? 246 : 154} y2={136} color={tone.data} />)}
    <rect x="136" y="138" width="128" height="34" rx="5" fill={tone.data} fillOpacity=".3" stroke={tone.data} strokeWidth="2" />
    <Label x={200} y={161} weight={700}>mean 21 °C</Label>
    <Note x={200} y={192} tone={c.muted}>one row for the hour, made from 2 of 4 readings</Note>
  </>;
}

function ThreeQuestions() {
  const past = [18, 19.5, 21, 20.5, 21.5, 20];
  const py = value => 110 - (value - 16) * 11;
  const panel = (x, title, note, children) => <g>
    <rect x={x} y="28" width="122" height="96" fill={c.plot} stroke={c.line} strokeWidth="1.4" />
    <Label x={x + 61} y={18} weight={700}>{title}</Label>
    {children}
    <Lines x={x + 61} y={144} lines={note} tone={c.muted} />
  </g>;
  const trace = (x, values, step = 18) => values.map((value, index) => <Mark key={index} x={x + 16 + index * step} y={py(value)} r={4.5} />);
  return <>
    {panel(8, 'Describe', ['what was', 'measured'], <>
      {trace(8, past)}
      <path d={`M18 ${py(mean(past))}H120`} stroke={c.ink} strokeWidth="2" /><Note x={69} y={106}>mean</Note>
    </>)}
    {panel(139, 'Predict', ['what comes', 'next'], <>
      {trace(139, past.slice(0, 4), 15)}
      <path d="M214 34V118" stroke={c.axis} strokeDasharray="3 4" />
      <path d={`M200 ${py(20.5)}L250 ${py(23)}V${py(19)}Z`} fill={tone.model} fillOpacity=".18" />
      <path d={`M200 ${py(20.5)}L246 ${py(21)}`} stroke={tone.model} strokeWidth="2.4" strokeDasharray="5 4" /><Mark x={246} y={py(21)} shape="ring" tone={tone.model} />
      <Note x={222} y={118} anchor="start" tone={c.muted}>now</Note>
    </>)}
    {panel(270, 'Explain a cause', ['what shade', 'would change'], <>
      <path d={`M284 ${py(20)}H314L364 ${py(22)}`} fill="none" stroke={tone.data} strokeWidth="2.4" />
      <path d={`M314 ${py(20)}L364 ${py(18.4)}`} fill="none" stroke={tone.data} strokeWidth="2.4" strokeDasharray="5 4" />
      <Mark x={364} y={py(22)} shape="ring" /><Mark x={364} y={py(18.4)} shape="diamond" />
      <Arrow x1={380} y1={py(21.8)} x2={380} y2={py(18.6)} color={c.ink} />
      <Note x={326} y={48}>open</Note><Note x={350} y={116}>shaded</Note>
    </>)}
  </>;
}

function PracticalThreshold() {
  const px = value => 200 + value * 150;
  return <>
    <rect x={px(0.5)} y="34" width={392 - px(0.5)} height="112" fill={tone.limit} fillOpacity=".14" />
    <path d={`M${px(0.5)} 26V146`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" />
    <path d={`M${px(0)} 34V146`} stroke={c.axis} strokeWidth="1.6" />
    <Note x={px(0.5)} y={18} tone={tone.limit}>enough to act: 0.5 K</Note>
    {[[-0.3, 'worse'], [0.2, 'better, but too little'], [0.8, 'worth a pilot']].map(([value, text], index) => <g key={text}>
      <path d={`M${px(0)} ${54 + index * 36}H${px(value)}`} stroke={tone.data} strokeWidth="2.4" /><Mark x={px(value)} y={54 + index * 36} r={6} />
      <Note x={index === 1 ? px(0) - 10 : index ? px(value) : px(value) - 12} y={index === 2 ? 110 : 59 + index * 36} anchor={index === 2 ? 'middle' : 'end'}>{text}</Note>
    </g>)}
    <path d="M24 146H392" stroke={c.axis} strokeWidth="1.6" />
    {[-1, -0.5, 0, 0.5, 1].map(value => <Note key={value} x={px(value)} y={164} mono tone={c.muted}>{String(value).replace('-', '−')}</Note>)}
    <Note x={200} y={184} tone={c.muted}>improvement over today’s forecast (K)</Note>
  </>;
}

function ExploreConfirm() {
  const { past, future, hour } = chanceDifferences();
  const chart = (y, title, values, only) => <Chart x={48} y={y} w={340} h={78} xDomain={[0.4, 24.6]} yDomain={[-1.6, 1.6]} yTicks={[-1, 0, 1]} xTicks={only ? [1, 6, 12, 18, 24] : []} xTitle={only && 'hour of the day'} yTitle="shaded − open (K)">
    {(px, py) => <>
      <Note x={12} y={y - 28} anchor="start" weight={700}>{title}</Note>
      <path d={`M${px(0.4)} ${py(0)}H${px(24.6)}`} stroke={c.axis} />
      {values.map((value, index) => <rect key={index} x={px(index + 1) - 5} width="10" y={Math.min(py(0), py(value))} height={Math.abs(py(value) - py(0))}
        fill={tone.data} fillOpacity={only && index !== hour ? 0.14 : 0.5} />)}
      <rect x={px(hour + 1) - 9} y={y} width="18" height="78" rx="4" fill="none" stroke={tone.limit} strokeWidth="2.2" />
      <Note x={px(hour + 1) - 14} y={only ? py(-1.35) : py(-1.2)} anchor="end" tone={tone.limit}>{only ? `same hour: ${Math.abs(values[hour]).toFixed(1)} K` : `best-looking hour: −${Math.abs(values[hour]).toFixed(1)} K`}</Note>
    </>}
  </Chart>;
  return <>
    {chart(46, 'Explore: search 24 hours for the largest effect', past)}
    {chart(180, 'Confirm: test only that hour on new days', future, true)}
  </>;
}

function SameCount() {
  const cell = 6.6;
  return [['24 stations, all at noon', 12, (row, col) => col === 12], ['1 station, all day', 214, row => row === 8]].map(([title, x, used]) => <g key={title}>
    <Note x={x + 14} y={16} anchor="start" weight={700}>{title}</Note>
    {range(24).flatMap(row => range(24).map(col => <rect key={row + ':' + col} x={x + 14 + col * cell} y={26 + row * cell} width={cell - 1.2} height={cell - 1.2}
      fill={used(row, col) ? tone.data : c.grid} />))}
    <Note x={x + 14 + 12 * cell} y={204} tone={c.muted}>hours</Note>
    <text transform={`translate(${x + 8} ${26 + 12 * cell}) rotate(-90)`} textAnchor="middle" fontSize="13" fontWeight="600" fill={c.muted}>stations</text>
  </g>);
}

function AssignmentUnits() {
  return <>
    {range(6).map(station => {
      const shaded = station % 2 === 1;
      const y = 40 + station * 26;
      return <g key={station}>
        <Mark x={22} y={y} r={7} shape={shaded ? 'diamond' : 'ring'} />
        <Note x={38} y={y + 5} anchor="start">{shaded ? 'shaded' : 'open'}</Note>
        {range(24).map(hour => <rect key={hour} x={98 + hour * 9.2} y={y - 8} width="7" height="16" rx="1.5" fill={tone.data} fillOpacity=".4" />)}
      </g>;
    })}
    <Note x={8} y={18} anchor="start" weight={700}>Station</Note><Note x={98} y={18} anchor="start" weight={700}>24 readings from each</Note>
    <path d="M326 32H334V178H326" fill="none" stroke={c.axis} strokeWidth="1.6" />
    <Lines x={342} y={84} anchor="start" lines={['144', 'readings']} tone={tone.data} />
    <Lines x={342} y={124} anchor="start" lines={['6 units']} weight={700} />
  </>;
}

function FourScales() {
  const px = index => 120 + index * 66;
  const heads = (y, name, note) => <><Note x={8} y={y} anchor="start" weight={700}>{name}</Note><Note x={8} y={y + 17} anchor="start" tone={c.muted}>{note}</Note></>;
  return <>
    {heads(28, 'Nominal', 'names only')}
    {['Valley', 'Ridge', 'Marsh'].map((name, index) => <g key={name}><Mark x={132 + index * 92} y={29} r={6} shape={['dot', 'square', 'diamond'][index]} tone={[tone.valley, tone.ridge, tone.data][index]} /><Note x={143 + index * 92} y={34} anchor="start">{name}</Note></g>)}
    {heads(78, 'Ordinal', 'order')}
    {[['poor', 124, 12], ['fair', 226, 24], ['good', 296, 40]].map(([name, x, h]) => <g key={name}><rect x={x} y={102 - h} width="52" height={h} fill={tone.data} fillOpacity=".22" stroke={tone.data} strokeWidth="1.5" /><Note x={x + 26} y={118}>{name}</Note></g>)}
    {heads(152, 'Interval', 'differences')}
    <path d={`M${px(0)} 150H384`} stroke={c.axis} strokeWidth="1.6" />
    {[0, 10, 20, 30].map((value, index) => <g key={value}><path d={`M${px(index)} 145v10`} stroke={c.axis} strokeWidth="1.6" /><Note x={px(index)} y={140} mono>{value}</Note><Note x={px(index)} y={172} mono tone={c.muted}>{value + 273}</Note></g>)}
    <Note x={px(3) + 14} y={140} anchor="start">°C</Note><Note x={px(3) + 18} y={172} anchor="start" tone={c.muted}>K</Note>
    {heads(206, 'Ratio', 'true zero')}
    {[[1, '10 s'], [2, '20 s: twice as long']].map(([size, text], index) => <g key={text}><rect x={px(0)} y={194 + index * 24} width={size * 66} height="18" fill={tone.data} fillOpacity=".32" stroke={tone.data} strokeWidth="1.5" /><Note x={px(size) + 8} y={208 + index * 24} anchor="start">{text}</Note></g>)}
  </>;
}

function PointAndCell() {
  const value = (col, row) => 16 + col + (4 - row);
  const cells = range(5).flatMap(row => range(5).map(col => ({ row, col, value: value(col, row) })));
  const cellMean = mean(cells.map(cell => cell.value));
  return <>
    {cells.map(cell => <g key={cell.row + ':' + cell.col}><rect x={20 + cell.col * 32} y={30 + cell.row * 32} width="32" height="32" fill={tone.data} fillOpacity={(cell.value - 14) / 14} />
      <Note x={36 + cell.col * 32} y={51 + cell.row * 32} mono halo="none">{cell.value}</Note></g>)}
    <rect x="20" y="30" width="160" height="160" fill="none" stroke={c.ink} strokeWidth="2.2" />
    <rect x="149" y="31" width="30" height="30" fill="none" stroke={tone.stop} strokeWidth="2.8" />
    <Note x={100} y={18} weight={700}>One model cell, 1 km wide</Note>
    <Arrow x1={182} y1={46} x2={222} y2={46} color={tone.stop} /><Lines x={230} y={42} anchor="start" lines={['The station stands here', 'and reads 24 °C.']} />
    <Arrow x1={182} y1={134} x2={222} y2={134} color={c.ink} /><Lines x={230} y={130} anchor="start" lines={['The whole cell has', `a mean of ${cellMean} °C.`]} />
  </>;
}

function ScheduleGrid() {
  const px = hour => 116 + (hour - 1) * 50;
  return <>
    {[1, 2, 3, 4, 5, 6].map(hour => <Note key={hour} x={px(hour)} y={34} mono tone={c.muted}>{hour}</Note>)}
    <Note x={241} y={16} tone={c.muted}>hour</Note>
    {['V1', 'V2', 'R1', 'R2'].map((station, row) => <g key={station}><Note x={14} y={63 + row * 36} anchor="start" weight={700} tone={row < 2 ? tone.valley : tone.ridge}>{station} {row < 2 ? 'Valley' : 'Ridge'}</Note>
      {observations.filter(item => item.station === station).map(({ hour, temperatureC, quality }) => <g key={hour}>
        <rect x={px(hour) - 21} y={43 + row * 36} width="42" height="30" rx="4" fill={quality === 'valid' ? tone.data : 'none'} fillOpacity=".13" stroke={quality === 'valid' ? tone.data : tone.stop} strokeWidth={quality === 'valid' ? 1.3 : 2} strokeDasharray={quality === 'absent' ? '4 4' : undefined} />
        <Note x={px(hour)} y={63 + row * 36} mono={quality !== 'blank'} halo="none" tone={quality === 'valid' ? c.ink : tone.stop}>{temperatureC === null ? quality === 'blank' ? 'blank' : '' : temperatureC}</Note>
      </g>)}
    </g>)}
    {[[8, 30, undefined, '35', 'suspect'], [112, 44, undefined, 'blank', 'null sent'], [246, 30, '4 4', '', 'never arrived']].map(([x, w, dash, inside, text]) => <g key={text}><rect x={x} y="194" width={w} height="21" rx="3" fill="none" stroke={tone.stop} strokeWidth="2" strokeDasharray={dash} /><Note x={x + w / 2} y={209} halo="none" tone={tone.stop}>{inside}</Note><Note x={x + w + 7} y={209} anchor="start">{text}</Note></g>)}
  </>;
}

const hourCurve = [18, 20, 23, 25, 24, 21];
const trueGrid = [0, 2, 1, 3].map(offset => hourCurve.map(value => value + offset));
// Each grid loses six readings. Entries are station * 6 + hour, both counted from zero.
const lost = { chance: [2, 5, 7, 12, 16, 21], ridge: [12, 14, 17, 19, 20, 23], hot: trueGrid.flat().flatMap((value, index) => value > 25 ? [index] : []) };

function ThreeKindsMissing() {
  const rows = [['By chance', ['A battery died now and then.', 'Every slot had the same risk.'], lost.chance], ['By terrain, which you have', ['Ridge loggers lose signal.', 'Compare within each terrain.'], lost.ridge], ['By the missing value', ['Loggers stop above 25 °C.', 'What is left cannot show it.'], lost.hot]];
  return <>{rows.map(([title, note, gone], row) => { const y = 26 + row * 82; return <g key={title}><Note x={8} y={y + 14} anchor="start" weight={700}>{title}</Note><Lines x={8} y={y + 33} anchor="start" lines={note} tone={c.muted} />
    <Note x={252} y={y + 18} anchor="end" tone={tone.valley}>Valley</Note><Note x={252} y={y + 50} anchor="end" tone={tone.ridge}>Ridge</Note>
    {trueGrid.flat().map((value, index) => { const missing = gone.includes(index); return <rect key={index} x={260 + (index % 6) * 22} y={y + Math.floor(index / 6) * 16} width="19" height="13" rx="2" fill={missing ? 'none' : scaleColour((value - 17) / 12)} stroke={missing ? tone.stop : 'none'} strokeWidth="1.6" strokeDasharray="3 3" />; })}</g>; })}
    <Note x={325} y={16} tone={c.muted}>six hours</Note><Note x={200} y={270} tone={c.muted}>stronger blue: warmer, red outline: missing</Note></>;
}

function HeatFailure() {
  const recorded = hotAfternoon.filter(value => value <= loggerLimitC);
  return <Chart x={48} y={30} w={236} h={140} xDomain={[1, 10]} yDomain={[18, 34]} xTicks={[1, 4, 7, 10]} yTicks={[20, 25, 30]} xTitle="hour" yTitle="temperature (°C)">
    {(px, py) => <>
      <rect x={px(1)} y={py(34)} width={px(10) - px(1)} height={py(30) - py(34)} fill={tone.stop} fillOpacity=".1" />
      <Line points={hotAfternoon.map((value, index) => [index + 1, value])} px={px} py={py} tone={tone.reference} width={1.6} dash="3 4" />
      {hotAfternoon.map((value, index) => value > loggerLimitC ? <EmptySlot key={index} x={px(index + 1)} y={py(value)} size={6} /> : <Mark key={index} x={px(index + 1)} y={py(value)} />)}
      {[[mean(hotAfternoon), 'true mean', c.ink], [mean(recorded), 'recorded', tone.data]].map(([value, name, colour]) => <g key={name}><path d={`M${px(1)} ${py(value)}H${px(10) + 8}`} stroke={colour} strokeWidth="1.8" strokeDasharray="7 4" /><Note x={px(10) + 12} y={py(value) + 5} anchor="start" tone={colour}>{name} {value.toFixed(1)}</Note></g>)}
      <Lines x={px(10) + 12} y={py(33) + 2} anchor="start" lines={['logger off', 'above 30 °C']} tone={tone.stop} />
    </>}
  </Chart>;
}

function OutlierFences() {
  const values = [...distributionValues, flaggedValue];
  const { q1, median, q3, upper, whiskers } = boxSummary(values);
  const px = value => 20 + (value - 12) * 14.6;
  return <>
    <rect x={px(q1)} y="86" width={px(q3) - px(q1)} height="42" fill={tone.data} fillOpacity=".16" stroke={tone.data} strokeWidth="2" />
    <path d={`M${px(median)} 86V128`} stroke={tone.data} strokeWidth="3.4" />
    <path d={`M${px(whiskers[0])} 107H${px(q1)}M${px(q3)} 107H${px(whiskers[1])}M${px(whiskers[0])} 97v20M${px(whiskers[1])} 97v20`} stroke={tone.data} strokeWidth="2" />
    {values.map((value, index) => <Mark key={index} x={px(value)} y={72 - (index - values.indexOf(value)) * 12} tone={value > upper ? tone.stop : tone.data} />)}
    <path d={`M${px(upper)} 34V140`} stroke={tone.limit} strokeWidth="2.2" strokeDasharray="6 4" />
    <Note x={px(upper)} y={24} tone={tone.limit}>fence at {upper}</Note>
    <Arrow x1={px(q3)} y1={150} x2={px(upper)} y2={150} color={tone.limit} doubleEnded /><Note x={(px(q3) + px(upper)) / 2} y={168} tone={tone.limit}>1.5 × IQR</Note>
    <Arrow x1={px(q1)} y1={150} x2={px(q3)} y2={150} color={tone.data} doubleEnded /><Note x={(px(q1) + px(q3)) / 2} y={168} tone={tone.data}>IQR</Note>
    <Note x={px(35)} y={102} tone={tone.stop}>look here</Note>
    <path d="M20 180H378" stroke={c.axis} />{[15, 20, 25, 30, 35].map(value => <Note key={value} x={px(value)} y={198} mono tone={c.muted}>{value}</Note>)}
    <Note x={200} y={216} tone={c.muted}>temperature (°C)</Note>
  </>;
}

function StandardScore() {
  const px = value => 200 + (value - 20) * 34;
  const curve = range(61).map(index => 15 + index / 6);
  const py = value => 104 - 74 * Math.exp(-(((value - 20) / 1.5) ** 2) / 2);
  return <>
    <Band lower={curve.map(value => [value, 104])} upper={curve.map(value => [value, py(value)])} px={px} py={value => value} tone={tone.reference} fill={0.16} />
    <path d={`M${px(20)} 26V166`} stroke={c.ink} strokeWidth="1.6" strokeDasharray="4 4" /><Note x={px(20)} y={18}>reference mean</Note>
    <path d={`M${px(23)} 60V166`} stroke={tone.data} strokeWidth="2" strokeDasharray="4 4" /><Mark x={px(23)} y={54} r={6.5} /><Note x={px(23) + 12} y={59} anchor="start">this reading</Note>
    <path d="M24 104H376M24 154H376" stroke={c.axis} strokeWidth="1.6" />
    {[-2, -1, 0, 1, 2].map(score => <g key={score}><path d={`M${px(20 + 1.5 * score)} 99v10M${px(20 + 1.5 * score)} 149v10`} stroke={c.axis} strokeWidth="1.6" />
      <Note x={px(20 + 1.5 * score)} y={124} mono>{20 + 1.5 * score}</Note><Note x={px(20 + 1.5 * score)} y={174} mono>{String(score).replace('-', '−')}</Note></g>)}
    <Note x={24} y={124} anchor="start" tone={c.muted}>°C</Note><Note x={24} y={174} anchor="start" tone={c.muted}>score</Note>
    <Note x={200} y={196} tone={c.muted}>one step of the score is one spread, here 1.5 K</Note>
  </>;
}

function RangeOnNewData() {
  const px = (value, [low, high]) => 40 + (value - low) * 250 / (high - low);
  const row = (y, title, values, checked) => <g>
    <Note x={8} y={y - 22} anchor="start" weight={700}>{title}</Note>
    <rect x="40" y={y - 10} width="250" height="20" fill={tone.data} fillOpacity=".08" stroke={c.axis} />
    {values.map(value => <g key={value}><Mark x={px(value, [18, 26])} y={y} tone={value > 26 ? tone.stop : tone.data} /><Note x={px(value, [18, 26])} y={y + 28} mono tone={value > 26 ? tone.stop : c.muted}>{((value - 18) / 8).toFixed(2)}</Note></g>)}
    {checked && <Note x={px(28, [18, 26])} y={y - 16} tone={tone.stop}>28 °C</Note>}
  </g>;
  return <>
    {row(44, 'Readings that set the scale: 18 to 26 °C', [18, 20, 24, 26])}
    {row(124, 'New readings on the same scale', [19, 22, 28], true)}
    <Tick x={318} y={44} /><Lines x={332} y={40} anchor="start" lines={['all in', '0 to 1']} />
  </>;
}

export default {
  'cells-needed': [190, CellsNeeded], 'hour-of-slots': [202, HourOfSlots],
  'questions-and-hypotheses': [170, ThreeQuestions], 'practical-threshold': [194, PracticalThreshold], 'explore-confirm': [302, ExploreConfirm],
  'observation-grain-and-scale': [214, SameCount], 'assignment-units': [192, AssignmentUnits], 'scale-types': [246, FourScales], 'point-and-cell': [202, PointAndCell],
  'missing-outliers-and-normalization': [220, ScheduleGrid], 'heat-failure': [212, HeatFailure], 'three-kinds-missing': [280, ThreeKindsMissing], 'outlier-fences': [224, OutlierFences], 'standard-score': [206, StandardScore], 'range-on-new-data': [164, RangeOnNewData],
};
