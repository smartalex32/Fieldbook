import React from 'react';
import { Arrow, c, Cross, Label } from '../../../components/lab/SystemFigure.jsx';
import { mean } from '../labs/models.js';
import { amplitudeSpectrum, apparentFrequency, burst, rig, rigSamples, rigValue, sampleCosine, spectrogram, tapered, timeWeightedMean, toneStrength } from '../labs/signal-models.js';
import { Band, Bar, Chart, EmptySlot, Line, Lines, Mark, Note, tone } from '../parts.jsx';

const steps = (from, to, count) => Array.from({ length: count + 1 }, (_, index) => from + (to - from) * index / count);
const cosine = (hz, from, to) => steps(from, to, 400).map(at => [at, Math.cos(2 * Math.PI * hz * at)]);
const clock = minute => `12:${String(minute).padStart(2, '0')}`;

const delayed = [[0, 21, 1], [10, 23, 11], [20, 26, 51], [30, 28, 51], [40, 26, 51], [50, 23, 51], [60, 21, 61]];

function EventOrArrival() {
  const panel = (y, title, at) => <Chart x={44} y={y} w={336} h={84} xDomain={[-3, 65]} yDomain={[19, 30]} yTicks={[20, 24, 28]} xTicks={[0, 20, 40, 60].map(minute => [minute, minute === 60 ? '13:00' : clock(minute)])} yTitle={title}>
    {(px, py) => <><Line points={delayed.map(row => [row[at], row[1]])} px={px} py={py} width={1.8} tone={at ? tone.stop : tone.data} />{delayed.map(row => <Mark key={row[0]} x={px(row[at])} y={py(row[1])} />)}</>}
  </Chart>;
  return <>{panel(32, 'time measured (temperature in °C)', 0)}{panel(178, 'time received (temperature in °C)', 2)}
    <Note x={190} y={253} tone={tone.stop}>link down</Note></>;
}

function SlowFromSparse() {
  const dots = sampleCosine(9, 10, 1).concat({ seconds: 1, valueK: 1 });
  return <Chart x={44} y={32} w={336} h={120} xDomain={[0, 1]} yDomain={[-1.2, 1.2]} yTicks={[-1, 0, 1]} xTicks={[0, 0.5, 1]} xTitle="time (s)" yTitle="change in temperature (K)">
    {(px, py) => <><Line points={cosine(9, 0, 1)} px={px} py={py} tone={tone.reference} width={1.6} /><Line points={cosine(1, 0, 1)} px={px} py={py} tone={tone.stop} dash="7 5" />{dots.map(({ seconds, valueK }) => <Mark key={seconds} x={px(seconds)} y={py(valueK)} r={6} />)}</>}
  </Chart>;
}

function Clocks() {
  const px = minute => 24 + minute * 1.62;
  const row = (y, name, colour, stamps) => <g>
    <Label x={12} y={y - 34} anchor="start" weight={700}>{name}</Label>
    <line x1="24" x2="380" y1={y} y2={y} stroke={c.axis} strokeWidth="2" />
    <path d={`M${px(stamps[0][0])} ${y}H${px(stamps.at(-1)[0])}`} stroke={colour} strokeWidth="4" strokeOpacity=".5" />
    {stamps.map(([minute, time, what, anchor, above]) => <g key={what}><Mark x={px(minute)} y={y} r={7} tone={colour} shape={above ? 'ring' : 'dot'} />
      <Lines x={px(minute) + (anchor === 'start' ? -7 : anchor === 'end' ? 7 : 0)} y={y + 25} anchor={anchor} lines={[time, what]} /></g>)}
  </g>;
  return <>
    {row(56, 'One forecast', tone.model, [[0, '09:00', 'issued', 'start'], [48, '09:20', 'arrives', 'middle', true], [186, '12:00', 'valid', 'middle']])}
    {row(154, 'One reading', tone.data, [[186, '12:00', 'measured', 'end'], [208, '12:09', 'arrives', 'start', true]])}
    <path d={`M${px(186)} 104V146`} stroke={tone.limit} strokeWidth="1.8" strokeDasharray="4 4" /><Note x={px(186) - 24} y={122} anchor="end" tone={tone.limit}>compare these two</Note>
  </>;
}

const rise = steps(0, 60, 60).map(minute => [minute, 20 + 6 * (minute / 60) ** 2]);

function HourOrInstant() {
  const average = mean(rise.map(([, value]) => value));
  return <Chart x={44} y={32} w={250} h={132} xDomain={[0, 62]} yDomain={[19, 27]} yTicks={[20, 22, 24, 26]} xTicks={[[0, '12:00'], [30, '12:30'], [60, '13:00']]} xTitle="time" yTitle="temperature (°C)">
    {(px, py) => <><Bar x={px(0)} w={px(60) - px(0)} from={py(19)} to={py(average)} tone={tone.limit} fill={0.14} /><Line points={rise} px={px} py={py} /><Mark x={px(60)} y={py(26)} r={7} />
      <Lines x={px(62) + 8} y={py(26) + 2} anchor="start" lines={['at 13:00:', '26 °C']} tone={tone.data} weight={700} /><Lines x={px(62) + 8} y={py(average) + 2} anchor="start" lines={['mean of', `the hour: ${average.toFixed(0)} °C`]} tone={tone.limit} weight={700} /></>}
  </Chart>;
}

function NearestBefore() {
  const px = minute => 52 + minute * 27;
  return <>
    <rect x={px(2)} y="58" width={px(7) - px(2)} height="24" rx="4" fill={tone.limit} fillOpacity=".2" stroke={tone.limit} strokeDasharray="4 3" />
    <line x1="24" x2="380" y1="70" y2="70" stroke={c.axis} strokeWidth="2" />
    {[0, 10].map(minute => <Mark key={minute} x={px(minute)} y={70} r={8} shape="square" tone={tone.model} />)}<Mark x={px(7)} y={70} r={8} />
    <Lines x={px(0)} y={26} lines={['forecast', '12:00']} /><Lines x={px(10)} y={26} lines={['forecast', '12:10']} /><Lines x={px(7) - 8} y={26} lines={['reading', '12:07']} />
    <Note x={px(4.5)} y={100} tone={tone.limit}>5 minutes back</Note>
    <Arrow x1={px(7)} y1={122} x2={px(0)} y2={122} color={tone.stop} /><Note x={px(3.5)} y={141} tone={tone.stop}>7 minutes back: too old</Note><Cross x={px(0) - 16} y={122} />
    <Arrow x1={px(7)} y1={166} x2={px(10)} y2={166} color={tone.model} /><Lines x={px(7) - 10} y={162} anchor="end" lines={['3 minutes ahead:', 'nearest, but later']} tone={tone.model} />
  </>;
}

function CoverageRule() {
  const bins = [[1, 1, 1, 1, 1, 1], [1, 1, 0, 1, 1, 0], [0, 1, 0, 0, 1, 0]];
  return <>{bins.map((slots, bin) => {
    const x = 12 + bin * 130;
    const count = slots.filter(Boolean).length;
    return <g key={bin}>
      <rect x={x} y="28" width="116" height="46" rx="6" fill={tone.limit} fillOpacity=".08" stroke={tone.limit} strokeWidth="1.4" />
      {slots.map((present, index) => present ? <Mark key={index} x={x + 13 + index * 18} y={51} r={6} /> : <EmptySlot key={index} x={x + 13 + index * 18} y={51} size={7} />)}
      <Note x={x + 58} y={18} mono>{`${clock(bin * 10)}–${clock(bin * 10 + 10)}`}</Note>
      <Arrow x1={x + 58} y1={80} x2={x + 58} y2={104} color={c.axis} />
      {count >= 4 ? <Mark x={x + 58} y={120} r={9} shape="square" /> : <EmptySlot x={x + 58} y={120} />}
      <Lines x={x + 58} y={150} lines={[`${count} of 6`, count >= 4 ? 'mean shown' : 'left empty']} weight={700} tone={count >= 4 ? c.ink : tone.stop} />
    </g>;
  })}</>;
}

function BurstMean() {
  const plain = mean(burst.map(([, value]) => value));
  const weighted = timeWeightedMean(burst, 60);
  const held = burst.flatMap(([time, value], index) => [[time, value], [burst[index + 1]?.[0] ?? 60, value]]);
  return <Chart x={44} y={32} w={226} h={132} xDomain={[0, 60]} yDomain={[18, 31]} yTicks={[20, 24, 28]} xTicks={[0, 20, 40, 60]} xTitle="minute" yTitle="temperature (°C)">
    {(px, py) => <><Band lower={[[0, 18], [60, 18]]} upper={held} px={px} py={py} tone={tone.data} fill={0.12} /><Line points={held} px={px} py={py} width={1.4} />
      {[[plain, tone.stop, 'count every dot', 'equally'], [weighted, tone.limit, 'count every', 'minute equally']].map(([value, colour, first, second]) => <g key={first}><path d={`M${px(0)} ${py(value)}H${px(60) + 6}`} stroke={colour} strokeWidth="2.2" strokeDasharray="7 4" /><Lines x={px(60) + 11} y={py(value) - (first === 'count every' ? 2 : 20)} anchor="start" lines={[`${value.toFixed(1)} °C:`, first, second]} tone={colour} /></g>)}
      {burst.map(([time, value]) => <Mark key={time} x={px(time)} y={py(value)} r={4.5} />)}</>}
  </Chart>;
}

function TwoWaves() {
  const dots = sampleCosine(7, 10, 1).concat({ seconds: 1, valueK: 1 });
  return <Chart x={44} y={54} w={336} h={122} xDomain={[0, 1]} yDomain={[-1.2, 1.2]} yTicks={[-1, 0, 1]} xTicks={[0, 0.2, 0.4, 0.6, 0.8, 1]} xTitle="time (s)">
    {(px, py) => <><Line points={cosine(7, 0, 1)} px={px} py={py} tone={tone.reference} width={1.8} /><Line points={cosine(3, 0, 1)} px={px} py={py} tone={tone.stop} dash="7 5" />{dots.map(({ seconds, valueK }) => <Mark key={seconds} x={px(seconds)} y={py(valueK)} r={6} />)}
      <Note x={8} y={18} anchor="start" tone={c.muted}>temperature change (K)</Note><path d="M178 13H204" stroke={tone.reference} strokeWidth="2.4" /><Note x={210} y={18} anchor="start" tone={c.muted}>real: 7 Hz</Note><path d="M286 13H312" stroke={tone.stop} strokeWidth="2.4" strokeDasharray="7 5" /><Note x={318} y={18} anchor="start" tone={tone.stop}>alias: 3 Hz</Note></>}
  </Chart>;
}

function Folding() {
  return <Chart x={44} y={32} w={336} h={118} xDomain={[0, 20]} yDomain={[0, 6]} yTicks={[0, 3, 5]} xTicks={[0, 5, 7, 10, 15, 20]} xTitle="real frequency (Hz)" yTitle="frequency seen at 10 samples per second (Hz)">
    {(px, py) => <><Line points={[[0, 0], [5, 5]]} px={px} py={py} width={3} /><Line points={steps(5, 20, 150).map(hz => [hz, apparentFrequency(hz, 10)])} px={px} py={py} tone={tone.stop} width={2.4} dash="7 5" />
      <path d={`M${px(5)} ${py(6)}V${py(0)}`} stroke={tone.limit} strokeWidth="2" strokeDasharray="4 4" /><Note x={px(5) + 8} y={py(5.3)} anchor="start" tone={tone.limit}>Nyquist frequency</Note>
      <path d={`M${px(7)} ${py(0)}V${py(3)}H${px(0)}`} fill="none" stroke={c.ink} strokeWidth="1.4" strokeDasharray="3 3" /><Mark x={px(7)} y={py(3)} r={7} tone={tone.stop} /><Note x={px(1.5)} y={py(3) - 8} >true</Note><Note x={px(7) + 12} y={py(3) + 1} anchor="start" tone={tone.stop}>7 seen as 3</Note></>}
  </Chart>;
}

function WavesThatFit() {
  return <>{[1, 2, 6].map((turns, index) => {
    const y = 44 + index * 56;
    const px = at => 20 + at * 122;
    return <g key={turns}><Line points={cosine(turns / 2, 0, 2)} px={px} py={value => y - value * 17} width={2.2} />
      <path d={`M${px(0)} ${y - 22}V${y + 22}M${px(2)} ${y - 22}V${y + 22}`} stroke={tone.limit} strokeWidth="2" />
      <Lines x={px(2) + 12} y={y - 3} anchor="start" lines={[`${turns} ${turns === 1 ? 'turn' : 'turns'} in 2 s`, `${turns / 2} Hz`]} weight={index === 2 ? 700 : 600} /></g>;
  })}
    <Arrow x1={142} y1={198} x2={24} y2={198} color={tone.limit} /><Arrow x1={142} y1={198} x2={260} y2={198} color={tone.limit} /><Note x={142} y={216} tone={tone.limit}>record: 2 seconds</Note></>;
}

function OneSided() {
  const samples = sampleCosine(3, 10);
  const spectrum = (x, w, domain, ticks, bins, title) => <Chart x={x} y={34} w={w} h={104} xDomain={domain} yDomain={[0, 1.15]} yTicks={[0, 0.5, 1]} xTicks={ticks} xTitle="frequency (Hz)" yTitle={title}>
    {(px, py) => bins.map(([hz, value]) => <g key={hz}><path d={`M${px(hz)} ${py(0)}V${py(value)}`} stroke={tone.data} strokeWidth="3" />{value > 0.1 ? <Mark x={px(hz)} y={py(value)} /> : <circle cx={px(hz)} cy={py(0)} r="1.8" fill={tone.data} />}</g>)}
  </Chart>;
  return <>{spectrum(42, 152, [-5.3, 5.3], [-3, 0, 3], steps(-5, 5, 20).map(hz => [hz, toneStrength(samples, 10, hz)]), 'both halves (K)')}
    {spectrum(256, 130, [-0.3, 5.3], [0, 3, 5], amplitudeSpectrum(samples, 10).map(({ hz, magnitudeK }) => [hz, magnitudeK]), 'one-sided (K)')}
    <Arrow x1={200} y1={88} x2={222} y2={88} color={c.axis} /></>;
}

function Stems({ x, w, bins, title, colour = tone.data }) {
  return <Chart x={x} y={34} w={w} h={104} xDomain={[0, 7]} yDomain={[0, 1.15]} yTicks={[0, 0.5, 1]} xTicks={[0, 3, 6]} xTitle="frequency (Hz)" yTitle={title}>
    {(px, py) => bins.filter(({ hz }) => hz <= 7).map(({ hz, magnitudeK }) => <g key={hz}><path d={`M${px(hz)} ${py(0)}V${py(magnitudeK)}`} stroke={colour} strokeWidth="2.6" /><circle cx={px(hz)} cy={py(magnitudeK)} r="3.4" fill={colour} /></g>)}
  </Chart>;
}

function Leakage() {
  return <><Stems x={42} w={146} title="3 Hz: fits (K)" bins={amplitudeSpectrum(sampleCosine(3, 40), 40)} /><Stems x={246} w={146} title="3.25 Hz: spills (K)" bins={amplitudeSpectrum(sampleCosine(3.25, 40), 40)} /></>;
}

const pair = durationS => sampleCosine(3, 40, durationS).map((sample, index) => ({ ...sample, valueK: sample.valueK + sampleCosine(3.3, 40, durationS)[index].valueK }));
const shortPair = pair(2);
const longPair = pair(10);

function PaddingOrTime() {
  const panel = (x, samples, title) => <Chart x={x} y={34} w={146} h={104} xDomain={[1.5, 4.8]} yDomain={[0, 2.1]} yTicks={[0, 1, 2]} xTicks={[2, 3, 4]} xTitle="frequency (Hz)" yTitle={title}>
    {(px, py) => <>{[3, 3.3].map(hz => <path key={hz} d={`M${px(hz)} ${py(0)}V${py(2.1)}`} stroke={tone.reference} strokeWidth="1.6" strokeDasharray="3 4" />)}{steps(1.5, 4.8, 66).map(hz => <circle key={hz} cx={px(hz)} cy={py(2 * toneStrength(samples, 40, hz))} r="2.4" fill={tone.data} />)}</>}
  </Chart>;
  return <>{panel(42, shortPair, '2 s and zeros (K)')}{panel(246, longPair, '10 s measured (K)')}</>;
}

const rigCurve = steps(0, 3, 600).map(at => [at, rigValue(at)]);

function RigSignal({ x = 44, y = 32, w = 336, h = 66, title = 'rig signal (K)', children }) {
  return <Chart x={x} y={y} w={w} h={h} xDomain={[0, 3]} yDomain={[-1.2, 1.2]} yTicks={[-1, 0, 1]} xTicks={[0, 1, 2, 3]} yTitle={title}>
    {(px, py, box) => <>{children?.(px, py, box)}<Line points={rigCurve} px={px} py={py} width={1.8} /><path d={`M${px(rig.switchS)} ${box.top - 4}V${box.bottom + 4}`} stroke={c.ink} strokeWidth="1.6" strokeDasharray="3 3" /></>}
  </Chart>;
}

function Heat({ x, y, w, h, windowS, hopS = 0.1, title, xTitle = 'time (s)' }) {
  return <Chart x={x} y={y} w={w} h={h} xDomain={[0, 3]} yDomain={[0, 10]} yTicks={[3, 7]} xTicks={[0, 1, 2, 3]} xTitle={xTitle} yTitle={title}>
    {(px, py, box) => <>{spectrogram(windowS, hopS).flatMap(({ centreS, bins }) => bins.filter(({ hz }) => hz - 0.5 / windowS < 10).map(({ hz, magnitudeK }) => {
      const [top, bottom] = [py(Math.min(10, hz + 0.5 / windowS)), py(Math.max(0, hz - 0.5 / windowS))];
      return <rect key={centreS + '/' + hz} x={px(centreS - hopS / 2)} y={top} width={px(hopS) - px(0) + 0.3} height={bottom - top + 0.3} fill={tone.data} fillOpacity={Math.min(1, magnitudeK)} />;
    }))}<path d={`M${px(rig.switchS)} ${box.top - 4}V${box.bottom + 4}`} stroke={c.ink} strokeWidth="1.6" strokeDasharray="3 3" /></>}
  </Chart>;
}

function WholeOrSlices() {
  return <><RigSignal /><Chart x={44} y={158} w={130} h={104} xDomain={[0, 1]} yDomain={[0, 10]} yTicks={[3, 7]} xTicks={[0, 0.5, 1]} xTitle="amplitude (K)" yTitle="whole record (Hz)">
    {(px, py) => amplitudeSpectrum(rigSamples, rig.rateHz).filter(({ hz }) => hz <= 10).map(({ hz, magnitudeK }) => <path key={hz} d={`M${px(0)} ${py(hz)}H${px(magnitudeK)}`} stroke={tone.data} strokeWidth="2.6" />)}
  </Chart><Heat x={236} y={158} w={144} h={104} windowS={0.5} title="slice by slice (Hz)" /></>;
}

function WindowAcross() {
  const windows = [[0.5, 1.5, 'centre 1.0 s: both'], [1.5, 2.5, 'centre 2.0 s: 7 Hz only']];
  return <><RigSignal h={84}>{(px, py, box) => windows.map(([from, to], index) => <rect key={from} x={px(from)} y={box.top} width={px(to) - px(from) - (index ? 0 : 2)} height={box.bottom - box.top} fill={tone.limit} fillOpacity={index ? 0.1 : 0.24} stroke={tone.limit} strokeWidth="1.4" />)}</RigSignal>
    {windows.map(([from], index) => {
      const bins = amplitudeSpectrum(rigSamples.slice(from * 40, from * 40 + 40), 40);
      return <Chart key={from} x={index ? 246 : 42} y={174} w={140} h={84} xDomain={[0, 10]} yDomain={[0, 1.15]} yTicks={[0, 1]} xTicks={[0, 3, 7]} xTitle="frequency (Hz)" yTitle={index ? 'centred at 2.0 s (K)' : 'centred at 1.0 s (K)'}>
        {(px, py) => bins.filter(({ hz }) => hz <= 10).map(({ hz, magnitudeK }) => <path key={hz} d={`M${px(hz)} ${py(0)}V${py(magnitudeK)}`} stroke={tone.data} strokeWidth="5" />)}
      </Chart>;
    })}</>;
}

function ShortOrLong() {
  return <><Heat x={42} y={34} w={146} h={124} windowS={0.5} title="0.5 s window (Hz)" /><Heat x={246} y={34} w={146} h={124} windowS={1.5} title="1.5 s window (Hz)" /></>;
}

const oneSecond = sampleCosine(5.4, 40, 1);

function GridOrDetail() {
  const panel = (x, points, title) => <Chart x={x} y={34} w={146} h={104} xDomain={[0, 12]} yDomain={[0, 1.15]} yTicks={[0, 0.5, 1]} xTicks={[0, 5, 10]} xTitle="frequency (Hz)" yTitle={title}>
    {(px, py) => <><Line points={steps(0.1, 12, 160).map(hz => [hz, 2 * toneStrength(oneSecond, 40, hz)])} px={px} py={py} tone={tone.reference} width={1.6} />{points.map(hz => <circle key={hz} cx={px(hz)} cy={py(2 * toneStrength(oneSecond, 40, hz))} r="3.4" fill={tone.data} />)}</>}
  </Chart>;
  return <>{panel(42, steps(1, 12, 11), '40 points (K)')}{panel(246, steps(0.5, 12, 23), '80, half zeros (K)')}</>;
}

function TaperTrade() {
  const soft = tapered(oneSecond);
  const curve = samples => steps(0.5, 14, 270).map(hz => [hz, 2 * toneStrength(samples, 40, hz)]);
  return <Chart x={44} y={32} w={336} h={128} xDomain={[0, 14]} yDomain={[0, 1.15]} yTicks={[0, 0.5, 1]} xTicks={[0, 5, 10]} xTitle="frequency (Hz)" yTitle="amplitude (K)">
    {(px, py) => <><Line points={curve(oneSecond)} px={px} py={py} tone={tone.stop} width={2} dash="6 4" /><Line points={curve(soft)} px={px} py={py} width={2.8} /><Lines x={px(7.4)} y={py(0.95)} anchor="start" lines={['faded ends:', 'wide, but clean beside it']} tone={tone.data} /><Lines x={px(8.6)} y={py(0.45)} anchor="start" lines={['hard ends:', 'ripples far away']} tone={tone.stop} /></>}
  </Chart>;
}

export default {
  'event-or-arrival': [286, EventOrArrival],
  'slow-from-sparse': [196, SlowFromSparse],
  'align-time-series': [204, Clocks],
  'hour-or-instant': [208, HourOrInstant],
  'nearest-before': [190, NearestBefore],
  'coverage-rule': [176, CoverageRule],
  'burst-mean': [208, BurstMean],
  'sample-and-read-spectra': [220, TwoWaves],
  'frequency-folding': [194, Folding],
  'waves-that-fit': [226, WavesThatFit],
  'one-sided-spectrum': [182, OneSided],
  'spectral-leakage': [182, Leakage],
  'padding-or-time': [182, PaddingOrTime],
  'whole-or-slices': [306, WholeOrSlices],
  'time-frequency-views': [302, WindowAcross],
  'short-or-long-window': [202, ShortOrLong],
  'grid-or-detail': [182, GridOrDetail],
  'taper-trade': [204, TaperTrade],
};
