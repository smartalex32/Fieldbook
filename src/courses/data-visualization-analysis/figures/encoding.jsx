import React from 'react';
import { Arrow, c, Label } from '../../../components/lab/SystemFigure.jsx';
import { barLengths, boxSummary, distribution, kernelDensity, mean, normalSamples, quantile, readingCounts, twoPeaks } from '../labs/models.js';
import { Band, Bar, Chart, exposureShape, Line, Lines, Mark, Note, terrainTone, tone, Verdict } from '../parts.jsx';
import { observations } from '../study/cedar-basin.js';

const steps = (from, to, count) => Array.from({ length: count + 1 }, (_, index) => from + index * (to - from) / count);
const accepted = station => observations.filter(row => row.station === station && row.quality === 'valid');
const terrainValues = terrain => observations.filter(row => row.terrain === terrain && row.quality === 'valid').map(row => row.temperatureC);
// Mean wind speed has a true zero, so the length of a bar may stand for it.
const windMeans = ['Valley', 'Ridge'].map(terrain => ({ label: terrain, value: mean(observations.filter(row => row.terrain === terrain && row.quality === 'valid').map(row => row.windMs)) }));

function PositionOrLength() {
  const axes = { y: 54, w: 130, h: 126, xDomain: [0.4, 2.6], yDomain: [0, 4.2], yTicks: [0, 2, 4], xTicks: [[1, 'Valley'], [2, 'Ridge']], yTitle: 'mean wind (m/s)' };
  return <>
    <Note x={8} y={18} anchor="start" weight={700}>Dots: compare heights</Note><Note x={214} y={18} anchor="start" weight={700}>Bars: compare lengths</Note>
    <Chart {...axes} x={40}>
      {(px, py) => windMeans.map(({ label, value }, index) => <g key={label}><path d={`M${px(0.4)} ${py(value)}H${px(index + 1)}`} stroke={terrainTone[label]} strokeWidth="1.6" strokeDasharray="4 4" /><Mark x={px(index + 1)} y={py(value)} r={7} tone={terrainTone[label]} /></g>)}
    </Chart>
    <Chart {...axes} x={246}>
      {(px, py) => windMeans.map(({ label, value }, index) => <g key={label}><Bar x={px(index + 1) - 18} w={36} from={py(0)} to={py(value)} tone={terrainTone[label]} /><Arrow x1={px(index + 1)} y1={py(0.1)} x2={px(index + 1)} y2={py(value - 0.1)} color={terrainTone[label]} doubleEnded /></g>)}
    </Chart>
  </>;
}

function SameMeanSpread() {
  const sets = [[19, 19.5, 20, 20, 20.5, 21], [14, 16, 19, 21, 24, 26]];
  const axes = { y: 34, w: 130, h: 130, xDomain: [0.4, 2.6], yDomain: [12, 28], yTicks: [15, 20, 25], xTicks: [[1, 'A'], [2, 'B']] };
  return <>
    <Chart {...axes} x={40} yTitle="Means only (°C)">
      {(px, py) => sets.map((values, index) => <g key={index}><path d={`M${px(index + 1) - 24} ${py(mean(values))}h48`} stroke={c.ink} strokeWidth="2" /><Note x={px(index + 1)} y={py(mean(values)) - 8} mono>{mean(values)}</Note></g>)}
    </Chart>
    <Chart {...axes} x={246} yTitle="Every reading (°C)">
      {(px, py) => sets.map((values, index) => <g key={index}><path d={`M${px(index + 1) - 24} ${py(mean(values))}h48`} stroke={c.ink} strokeWidth="2" />
        {values.map((value, item) => <Mark key={item} x={px(index + 1) + (item % 2 ? 7 : -7)} y={py(value)} />)}</g>)}
    </Chart>
  </>;
}

function FiveChannels() {
  const share = 0.7;
  const wedge = (cx, cy, degrees) => {
    const end = (degrees - 90) * Math.PI / 180;
    return `M${cx} ${cy}V${cy - 26}A26 26 0 0 1 ${cx + 26 * Math.cos(end)} ${cy + 26 * Math.sin(end)}Z`;
  };
  const rows = [
    ['Position', <><path d="M124 32H330M124 27v10M330 27v10" stroke={c.axis} strokeWidth="1.6" /><Mark x={330} y={32} r={6} tone={tone.reference} /><Mark x={124 + 206 * share} y={32} r={6} tone={tone.data} /></>],
    ['Length', <><rect x="124" y="68" width="206" height="12" fill={tone.reference} fillOpacity=".6" /><rect x="150" y="86" width={206 * share} height="12" fill={tone.data} fillOpacity=".6" /></>],
    ['Angle', <><path d={wedge(170, 140, 90)} fill={tone.reference} fillOpacity=".6" /><path d={wedge(270, 140, 90 * share)} fill={tone.data} fillOpacity=".6" /></>],
    ['Area', <><circle cx="180" cy="184" r="20" fill={tone.reference} fillOpacity=".6" /><circle cx="280" cy="184" r={20 * Math.sqrt(share)} fill={tone.data} fillOpacity=".6" /></>],
    ['Shade', <><rect x="160" y="216" width="40" height="30" fill={tone.data} fillOpacity=".9" /><rect x="260" y="216" width="40" height="30" fill={tone.data} fillOpacity={0.9 * share} /></>],
  ];
  return <>
    {rows.map(([name, drawing], index) => <g key={name}><Label x={12} y={[37, 88, 132, 189, 236][index]} anchor="start" weight={700}>{name}</Label>{drawing}</g>)}
    <Arrow x1={372} y1={24} x2={372} y2={246} color={c.muted} /><Note x={362} y={18} tone={c.muted}>easy</Note><Note x={362} y={264} tone={c.muted}>hard</Note>
  </>;
}

function LineOrBars() {
  const means = windMeans.map(({ value }) => value);
  const axes = { y: 58, w: 130, h: 120, xDomain: [0.4, 2.6], yDomain: [0, 4.6], yTicks: [0, 2, 4], xTicks: [[1, 'Valley'], [2, 'Ridge']], yTitle: 'mean wind (m/s)' };
  return <>
    <Verdict bad>Bad: a line between names</Verdict><Verdict x={212}>Clear: two bars</Verdict>
    <Chart {...axes} x={40}>
      {(px, py) => <><Line points={means.map((value, index) => [index + 1, value])} px={px} py={py} tone={tone.stop} /><path d={`M${px(1.5)} ${py(1.5)}V${py(mean(means)) + 6}`} stroke={tone.stop} strokeWidth="1.6" /><Note x={px(1.5)} y={py(0.9)} tone={tone.stop}>half a ridge?</Note></>}
    </Chart>
    <Chart {...axes} x={246}>
      {(px, py) => windMeans.map(({ label, value }, index) => <g key={label}><Bar x={px(index + 1) - 20} w={40} from={py(0)} to={py(value)} tone={terrainTone[label]} /><Note x={px(index + 1)} y={py(value) - 7} mono>{value.toFixed(1)}</Note></g>)}
    </Chart>
  </>;
}

const crowdX = [...normalSamples(300, 21, 1.1).map(value => value + 4), ...normalSamples(120, 22, 0.22).map(value => value + 6.2)];
const crowdY = [...normalSamples(300, 23, 1.1).map(value => value + 4), ...normalSamples(120, 24, 0.22).map(value => value + 5.6)];
const crowd = crowdX.map((x, index) => [x, crowdY[index]]);

function Overplotting() {
  const cells = steps(0, 7.5, 15).flatMap(x => steps(0, 7.5, 15).map(y => ({ x, y, count: crowd.filter(([a, b]) => a >= x && a < x + 0.5 && b >= y && b < y + 0.5).length })));
  const most = Math.max(...cells.map(cell => cell.count));
  const panel = (x, title, note, draw) => <g><Note x={x + 58} y={16} weight={700}>{title}</Note>
    <rect x={x} y="26" width="116" height="116" fill={c.plot} stroke={c.axis} />
    <svg x={x} y="26" width="116" height="116" viewBox="0 0 116 116">{draw(value => value * 14.5, value => 116 - value * 14.5)}</svg>
    <Lines x={x + 58} y={162} lines={note} tone={c.muted} /></g>;
  return <>
    {panel(8, 'Solid dots', ['one large', 'blob'], (px, py) => crowd.map(([x, y], index) => <circle key={index} cx={px(x)} cy={py(y)} r="3.4" fill={tone.data} />))}
    {panel(142, 'See-through', ['a denser spot', 'appears'], (px, py) => crowd.map(([x, y], index) => <circle key={index} cx={px(x)} cy={py(y)} r="3.4" fill={tone.data} fillOpacity=".16" />))}
    {panel(276, 'Counted', [`up to ${most}`, 'in one square'], (px, py) => cells.filter(cell => cell.count).map(({ x, y, count }) => <rect key={x + ':' + y} x={px(x)} y={py(y + 0.5)} width="7.25" height="7.25" fill={tone.data} fillOpacity={0.1 + 0.9 * count / most} />))}
  </>;
}

function FacetScales() {
  const pairs = [['V1', 'Valley'], ['R2', 'Ridge']];
  const row = (y, shared) => pairs.map(([station, terrain], index) => {
    const rows = accepted(station);
    const values = rows.map(item => item.temperatureC);
    const [low, high] = shared ? [17, 26] : [Math.min(...values) - 0.5, Math.max(...values) + 0.5];
    return <Chart key={station} x={index ? 246 : 40} y={y} w={138} h={76} xDomain={[0.7, 6.3]} yDomain={[low, high]} yTicks={shared ? [18, 21, 24] : [Math.min(...values), Math.max(...values)]} xTicks={shared ? [1, 3, 6] : []} xTitle={shared && 'hour'}>
      {(px, py, box) => <><Line points={rows.map(item => [item.hour, item.temperatureC])} px={px} py={py} tone={terrainTone[terrain]} />{rows.map(item => <Mark key={item.id} x={px(item.hour)} y={py(item.temperatureC)} r={4} tone={terrainTone[terrain]} shape={exposureShape[item.exposure]} />)}
        <Note x={box.right} y={box.bottom - 8} anchor="end" weight={700} tone={terrainTone[terrain]}>{station} {terrain}</Note></>}
    </Chart>;
  });
  return <>
    <Verdict bad>Misleading: each panel has its own scale (°C)</Verdict>{row(30, false)}
    <Verdict y={142}>Clear: one shared scale (°C)</Verdict>{row(156, true)}
  </>;
}

function CutBaseline() {
  const bars = (x, baseline, ticks) => <Chart x={x} y={86} w={130} h={120} xDomain={[0.4, 2.6]} yDomain={[baseline, baseline ? 11.4 : 12.5]} yTicks={ticks} xTicks={readingCounts.map(({ label }, index) => [index + 1, label])} yTitle="usable readings">
    {(px, py) => readingCounts.map(({ label, value }, index) => <g key={label}><Bar x={px(index + 1) - 20} w={40} from={py(baseline)} to={py(value)} tone={terrainTone[label]} /><Note x={px(index + 1)} y={py(value) - 6} mono>{value}</Note></g>)}
  </Chart>;
  return <>
    <Verdict bad>Bad: axis starts at 9</Verdict><Verdict x={214}>Clear: starts at zero</Verdict>
    <Lines x={8} y={36} anchor="start" lines={[`Valley bar ${barLengths(9, readingCounts).ratio} times as long:`, '“Twice as many!”']} tone={tone.stop} />
    <Lines x={214} y={36} anchor="start" lines={[`Valley bar ${barLengths(0, readingCounts).ratio} times as long:`, '“One more reading.”']} />
    {bars(40, 9, [9, 10, 11])}{bars(246, 0, [0, 5, 10])}
  </>;
}

function LineRange() {
  const rows = accepted('V1').map(row => [row.hour, row.temperatureC]);
  return [[40, [0, 40], [0, 20, 40], '0 to 40 °C'], [246, [17, 22], [17, 19, 21], '17 to 22 °C']].map(([x, domain, ticks, title]) =>
    <Chart key={title} x={x} y={34} w={138} h={112} xDomain={[0.7, 6.3]} yDomain={domain} yTicks={ticks} xTicks={[1, 3, 6]} xTitle="hour" yTitle={title}>
      {(px, py) => <><Line points={rows} px={px} py={py} tone={tone.valley} />{rows.map(([hour, value]) => <Mark key={hour} x={px(hour)} y={py(value)} r={4} shape="ring" tone={tone.valley} />)}</>}
    </Chart>);
}

function LogScale() {
  const alerts = [2, 4, 8, 16, 32, 64, 128, 256].map((value, index) => [index + 1, value]);
  return <>
    {[[44, false, [0, 280], [0, 100, 200], 'equal steps add 100'], [252, true, [1, 400], [1, 10, 100], 'equal steps multiply by 10']].map(([x, log, domain, ticks, title]) =>
      <Chart key={title} x={x} y={54} w={134} h={126} xDomain={[0.5, 8.5]} yDomain={domain} yLog={log} yTicks={ticks} xTicks={[1, 4, 8]} xTitle="day" yTitle="alerts">
        {(px, py) => <><Note x={x - 36} y={18} anchor="start" weight={700}>{title}</Note><Line points={alerts} px={px} py={py} />{alerts.map(([day, value]) => <Mark key={day} x={px(day)} y={py(value)} r={4} />)}</>}
      </Chart>)}
  </>;
}

function TwoAxes() {
  const temperature = [18, 19, 20, 21, 21, 20];
  const battery = [96, 94, 91, 87, 82, 80];
  const panel = (x, low, high, text) => <Chart x={x} y={56} w={112} h={104} xDomain={[0.7, 6.3]} yDomain={[17, 22]} yTicks={[17, 22]} xTicks={[1, 6]} xTitle="hour">
    {(px, py, box) => {
      const right = value => box.bottom - (value - low) * (box.bottom - box.top) / (high - low);
      return <><Line points={temperature.map((value, index) => [index + 1, value])} px={px} py={py} tone={tone.valley} /><Line points={battery.map((value, index) => [index + 1, value])} px={px} py={right} tone={tone.reference} dash="6 4" />
        <path d={`M${box.right} ${box.top}V${box.bottom}`} stroke={tone.reference} strokeWidth="1.6" />
        <Note x={box.right + 6} y={box.top + 5} anchor="start" mono tone={tone.reference}>{high}</Note><Note x={box.right + 6} y={box.bottom + 5} anchor="start" mono tone={tone.reference}>{low}</Note>
        <Note x={(box.left + box.right) / 2} y={box.top - 12} tone={tone.stop}>{text}</Note></>;
    }}
  </Chart>;
  return <>
    <Verdict bad>Bad: the right-hand axis decides the story</Verdict>
    {panel(34, 60, 100, 'the lines cross')}{panel(232, 0, 100, 'the lines never meet')}
    <Note x={8} y={220} anchor="start" tone={tone.valley}>solid: temperature (°C)</Note><Note x={392} y={220} anchor="end" tone={tone.reference}>dashed: battery (%)</Note>
  </>;
}

function TwoDenominators() {
  const block = (x, y, columns, total, have, colour) => Array.from({ length: total }, (_, index) => <rect key={index} x={x + (index % columns) * 12} y={y + Math.floor(index / columns) * 12} width="10" height="10" rx="1.5"
    fill={index < have ? colour : 'none'} fillOpacity=".55" stroke={colour} strokeWidth="1.2" strokeOpacity={index < have ? 1 : 0.6} />);
  return <>
    <Note x={8} y={20} anchor="start" weight={700} tone={tone.valley}>Valley 9 of 10</Note>{block(8, 32, 10, 10, 9, tone.valley)}
    <Note x={8} y={74} anchor="start" weight={700} tone={tone.ridge}>Ridge 50 of 100</Note>{block(8, 86, 10, 100, 50, tone.ridge)}
    <Arrow x1={140} y1={60} x2={196} y2={48} color={c.axis} /><Arrow x1={140} y1={138} x2={196} y2={150} color={c.axis} />
    <Lines x={206} y={34} anchor="start" lines={['Pick any hour:', '59 of 110 squares are filled']} /><Label x={206} y={74} anchor="start" size={20} weight={700}>54%</Label>
    <Lines x={206} y={142} anchor="start" lines={['Pick a site, then an hour:', 'mean of 90% and 50%']} /><Label x={206} y={182} anchor="start" size={20} weight={700}>70%</Label>
  </>;
}

function CountsAndDensity() {
  const bins = [[17, 19, 4], [19, 22, 6]].map(([left, right, count]) => ({ left, right, count, density: count / 10 / (right - left) }));
  const axes = { y: 58, w: 130, h: 110, xDomain: [16.5, 22.5], xTicks: [17, 19, 22], xTitle: 'temperature (°C)' };
  return <>
    <Verdict bad>Misleading: counts</Verdict><Verdict x={214}>Clear: density</Verdict>
    <Chart {...axes} x={40} yDomain={[0, 7]} yTicks={[0, 3, 6]} yTitle="readings in the bin">
      {(px, py) => bins.map(bin => <g key={bin.left}><Bar x={px(bin.left)} w={px(bin.right) - px(bin.left)} from={py(0)} to={py(bin.count)} /><Note x={px((bin.left + bin.right) / 2)} y={py(bin.count / 2) + 5} halo="none">{bin.count}</Note></g>)}
    </Chart>
    <Chart {...axes} x={246} yDomain={[0, 0.28]} yTicks={[0, 0.1, 0.2]} yTitle="density (1/K)">
      {(px, py) => bins.map(bin => <g key={bin.left}><Bar x={px(bin.left)} w={px(bin.right) - px(bin.left)} from={py(0)} to={py(bin.density)} /><Note x={px((bin.left + bin.right) / 2)} y={py(bin.density / 2) + 5} halo="none">{bin.count * 10}%</Note></g>)}
    </Chart>
  </>;
}

function HiddenPeak() {
  const panel = (x, edges) => {
    const { bins } = distribution(twoPeaks, edges);
    return <Chart x={x} y={56} w={138} h={104} xDomain={[14, 30]} yDomain={[0, 12]} yTicks={[0, 5, 10]} xTicks={[14, 22, 30]} xTitle="temperature (°C)" yTitle="readings">
      {(px, py, box) => <>{bins.map(bin => <Bar key={bin.left} x={px(bin.left)} w={px(bin.right) - px(bin.left)} from={py(0)} to={py(bin.count)} />)}
        {twoPeaks.map((value, index) => <path key={index} d={`M${px(value)} ${box.bottom - 1}v-7`} stroke={c.ink} strokeWidth="1.5" />)}</>}
    </Chart>;
  };
  return <>
    <Verdict bad>2 bins: looks flat</Verdict><Verdict x={214}>8 bins: two peaks</Verdict>
    {panel(40, [14, 22, 30])}{panel(246, steps(14, 30, 8))}
  </>;
}

function BumpsAddUp() {
  const values = [18, 19, 19.5, 23, 24.5];
  const grid = steps(14, 29, 90);
  return <Chart x={44} y={32} w={340} h={136} xDomain={[14, 29]} yDomain={[0, 0.24]} yTicks={[0, 0.1, 0.2]} xTicks={[15, 20, 25]} xTitle="temperature (°C)" yTitle="density (1/K)">
    {(px, py) => <>
      {values.map(value => <Line key={value} points={grid.map(at => [at, kernelDensity([value], 1, at) / values.length])} px={px} py={py} width={1.5} dash="4 3" />)}
      <Line points={grid.map(at => [at, kernelDensity(values, 1, at)])} px={px} py={py} width={3} tone={c.ink} />
      {values.map(value => <Mark key={value} x={px(value)} y={py(0)} r={4.5} />)}
      <Note x={px(20.2)} y={py(0.21)} anchor="start">solid: all bumps added</Note><Note x={px(25.6)} y={py(0.085)} anchor="start" tone={tone.data}>one bump</Note>
    </>}
  </Chart>;
}

function BoxAndViolin() {
  const { q1, median, q3, whiskers } = boxSummary(twoPeaks);
  const grid = steps(13, 31, 72);
  return <Chart x={44} y={32} w={340} h={156} xDomain={[0, 3]} yDomain={[13, 31]} yTicks={[15, 20, 25, 30]} xTicks={[[0.5, 'box plot'], [1.5, 'violin'], [2.5, 'every reading']]} yTitle="the same 22 readings (°C)">
    {(px, py) => <>
      <rect x={px(0.5) - 26} width="52" y={py(q3)} height={py(q1) - py(q3)} fill={tone.data} fillOpacity=".18" stroke={tone.data} strokeWidth="2" />
      <path d={`M${px(0.5) - 26} ${py(median)}h52M${px(0.5)} ${py(q3)}V${py(whiskers[1])}M${px(0.5)} ${py(q1)}V${py(whiskers[0])}M${px(0.5) - 10} ${py(whiskers[1])}h20M${px(0.5) - 10} ${py(whiskers[0])}h20`} stroke={tone.data} strokeWidth="2.4" />
      <path d={[...grid.map(at => [px(1.5) + 330 * kernelDensity(twoPeaks, 1.2, at), py(at)]), ...grid.toReversed().map(at => [px(1.5) - 330 * kernelDensity(twoPeaks, 1.2, at), py(at)])].map(([x, y], index) => `${index ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('') + 'Z'} fill={tone.data} fillOpacity=".18" stroke={tone.data} strokeWidth="2" />
      {twoPeaks.map((value, index) => <Mark key={value} x={px(2.5) + [-14, 0, 14][index % 3]} y={py(value)} r={4} />)}
    </>}
  </Chart>;
}

function QuantilePairs() {
  const shares = [0.1, 0.3, 0.5, 0.7, 0.9];
  const pairs = shares.map(share => [quantile(terrainValues('Valley'), share), quantile(terrainValues('Ridge'), share)]);
  const py = value => 178 - (value - 16) * 13.6;
  return <>
    <Note x={8} y={18} anchor="start" weight={700}>Match equal ranks</Note>
    {['Valley', 'Ridge'].map((terrain, side) => <g key={terrain}><path d={`M${48 + side * 86} 36V182`} stroke={c.axis} strokeWidth="1.4" />{terrainValues(terrain).map((value, index) => <Mark key={index} x={48 + side * 86} y={py(value)} r={3} tone={tone.reference} />)}<Note x={48 + side * 86} y={202} tone={terrainTone[terrain]}>{terrain}</Note></g>)}
    {pairs.map(([valley, ridge], index) => <g key={index}><path d={`M48 ${py(valley)}L134 ${py(ridge)}`} stroke={tone.data} strokeWidth="1.8" /><Mark x={48} y={py(valley)} r={4.5} /><Mark x={134} y={py(ridge)} r={4.5} /></g>)}
    <Note x={38} y={py(pairs[0][0]) + 5} anchor="end" tone={c.muted}>10%</Note><Note x={38} y={py(pairs[4][0]) + 5} anchor="end" tone={c.muted}>90%</Note>
    <Chart x={226} y={36} w={156} h={134} xDomain={[16.5, 22]} yDomain={[18, 27]} xTicks={[17, 19, 21]} yTicks={[20, 23, 26]} xTitle="Valley (°C)" yTitle="Ridge (°C)">
      {(px, qy) => <><Line points={[[16.5, 16.5 + pairs[2][1] - pairs[2][0]], [21.5, 21.5 + pairs[2][1] - pairs[2][0]]]} px={px} py={qy} tone={tone.reference} width={1.6} dash="5 4" />{pairs.map(([valley, ridge], index) => <Mark key={index} x={px(valley)} y={qy(ridge)} />)}</>}
    </Chart>
  </>;
}

function FirstLook() {
  const stations = ['V1', 'V2', 'R1', 'R2'];
  return <>
    <Note x={8} y={18} anchor="start" weight={700}>1. Who is missing?</Note>
    {stations.map((station, row) => <g key={station}><Note x={10} y={48 + row * 32} anchor="start" tone={row < 2 ? tone.valley : tone.ridge}>{station}</Note>
      {[0, 1, 2, 3, 4, 5].map(index => <rect key={index} x={38 + index * 20} y={35 + row * 32} width="17" height="18" rx="2" fill={index < accepted(station).length ? row < 2 ? tone.valley : tone.ridge : 'none'} fillOpacity=".5" stroke={index < accepted(station).length ? 'none' : tone.stop} strokeWidth="1.6" strokeDasharray="3 3" />)}
    </g>)}
    <Note x={98} y={178} tone={c.muted}>usable hours of 6</Note>
    <Note x={196} y={18} anchor="start" weight={700}>2. What shape has each group?</Note>
    {['Valley', 'Ridge'].map((terrain, index) => <Chart key={terrain} x={216} y={46 + index * 66} w={168} h={52} xDomain={[16, 28]} yDomain={[0, 6]} yTicks={[0, 5]} yTitle={index ? undefined : 'readings'} xTicks={index ? [16, 20, 24, 28] : []} xTitle={index ? 'temperature (°C)' : undefined}>
      {(px, py, box) => <>{distribution(terrainValues(terrain), steps(16, 28, 6)).bins.map(bin => bin.count > 0 && <Bar key={bin.left} x={px(bin.left)} w={px(bin.right) - px(bin.left)} from={py(0)} to={py(bin.count)} tone={terrainTone[terrain]} />)}<Note x={index ? box.left + 6 : box.right} y={box.top + 14} anchor={index ? 'start' : 'end'} tone={terrainTone[terrain]}>{terrain}</Note></>}
    </Chart>)}
  </>;
}

function HowLagPlotsWork() {
  const values = [18, 19, 20, 21, 21, 20];
  return <>
    <Note x={8} y={18} anchor="start" weight={700}>Pair each hour with the next</Note>
    {values.map((value, index) => <g key={index}><rect x="14" y={34 + index * 28} width="44" height="22" rx="4" fill={tone.data} fillOpacity=".14" stroke={tone.data} strokeWidth="1.4" /><Note x={36} y={50 + index * 28} mono halo="none">{value}</Note>
      {index < 5 && <><path d={`M60 ${45 + index * 28}h14v28h-12`} fill="none" stroke={tone.data} strokeWidth="1.8" /><Arrow x1={78} y1={59 + index * 28} x2={104} y2={59 + index * 28} color={tone.data} /><Note x={134} y={64 + index * 28} mono>{value}, {values[index + 1]}</Note></>}</g>)}
    <Chart x={230} y={44} w={150} h={136} xDomain={[17, 22]} yDomain={[17, 22]} xTicks={[18, 20, 22]} yTicks={[18, 20, 22]} xTitle="this hour (°C)" yTitle="next hour (°C)">
      {(px, py) => <><Line points={[[17, 17], [22, 22]]} px={px} py={py} tone={tone.reference} width={1.4} dash="4 4" />{values.slice(0, 5).map((value, index) => <Mark key={index} x={px(value)} y={py(values[index + 1])} tone={tone.data} />)}</>}
    </Chart>
  </>;
}

function StepInOrder() {
  const hours = steps(8, 18, 10);
  const wobble = normalSamples(33, 31, 0.18);
  const lines = [['Ridge', 23, tone.ridge], ['neighbour', 21.2, tone.reference], ['Valley', 19.4, tone.valley]].map(([name, base, colour], row) =>
    ({ name, colour, points: hours.map((hour, index) => [hour, base + wobble[row * 11 + index] + (row === 0 && hour >= 13 ? 2 : 0)]) }));
  return <Chart x={44} y={34} w={250} h={142} xDomain={[7.6, 18.4]} yDomain={[18, 26.5]} yTicks={[19, 21, 23, 25]} xTicks={[8, 13, 18]} xTitle="hour of the day" yTitle="temperature (°C)">
    {(px, py, box) => <>
      <path d={`M${px(12.5)} ${box.top}V${box.bottom}`} stroke={tone.limit} strokeWidth="2.2" strokeDasharray="6 4" /><Note x={px(12.5) + 6} y={box.top - 11} anchor="start" tone={tone.limit}>new calibration file</Note>
      {lines.map(({ name, colour, points }) => <g key={name}><Line points={points} px={px} py={py} tone={colour} />{points.map(([hour, value]) => <Mark key={hour} x={px(hour)} y={py(value)} r={3.4} tone={colour} />)}<Note x={px(18) + 12} y={py(points[10][1]) + 5} anchor="start" tone={colour}>{name}</Note></g>)}
      <Arrow x1={px(12)} y1={py(23.2)} x2={px(12)} y2={py(25)} color={tone.stop} /><Note x={px(12) - 8} y={py(24.4)} anchor="end" tone={tone.stop}>jumps by 2 K</Note>
    </>}
  </Chart>;
}

export default {
  'position-or-length': [208, PositionOrLength], 'same-mean-spread': [192, SameMeanSpread],
  'marks-and-chart-choice': [274, FiveChannels], 'line-or-bars': [206, LineOrBars], overplotting: [188, Overplotting], 'facet-scales': [276, FacetScales],
  'axes-and-aggregation': [234, CutBaseline], 'line-range': [192, LineRange], 'log-scale': [226, LogScale], 'two-axes': [230, TwoAxes], 'two-denominators': [214, TwoDenominators],
  'distribution-displays': [214, CountsAndDensity], 'hidden-peak': [206, HiddenPeak], 'bumps-add-up': [214, BumpsAddUp], 'box-and-violin': [216, BoxAndViolin], 'quantile-pairs': [214, QuantilePairs],
  'exploratory-workflow': [222, FirstLook], 'lag-pairs': [224, HowLagPlotsWork], 'step-in-order': [222, StepInOrder],
};
