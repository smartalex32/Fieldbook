import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, fixed } from '../../../components/lab/PlotKit.jsx';
import {
  anomalyScenarios, batteryTemperatureDay, clockCorrelation, dailyAverageTemperatures, decodePrimaryHeader,
  diagnose, evidenceItems, fitTrend, hypotheses, limitReport, sequenceGaps,
} from './models.js';
import { alert, alternate, clockTime, Ledger, limit, nominal, observed, Scope, SectionPlot, Select, trace } from './LabParts.jsx';

const packetExamples = {
  telemetry: ['Larkspur telemetry', '08 64 C0 2A 00 1F'],
  command: ['Synthetic request header', '18 64 C0 0C 00 03'],
  idle: ['Idle packet', '07 FF C0 00 00 00'],
};
const sequences = {
  wrap: ['Wrap and missing count', [16382, 16383, 0, 2]],
  repeat: ['Duplicate count', [40, 41, 41, 42]],
  reordered: ['Out-of-order count', [40, 39, 41, 42]],
  ordered: ['Ordered arrival', [40, 41, 42, 43]],
};

function PacketDiagram({ header }) {
  const words = [
    ['Identification', 'Version · type · flag · source'],
    ['Sequence control', 'Segment flags · sequence field'],
    ['Data length', 'Data octets minus one'],
  ];
  return <SectionPlot height={147} label="Three two-octet primary-header words, in order: identification, sequence control and encoded data length">
    {words.map(([title, note], index) => {
      const x = 11 + 182 * index;
      const bytes = header.ok ? header.bytes.slice(index * 2, index * 2 + 2)
        .map(byte => byte.toString(16).toUpperCase().padStart(2, '0')).join(' ') : '—';
      return <g key={title}>
        <rect x={x} y="20" width="174" height="83" fill={alternate} fillOpacity=".13" stroke={alternate} />
        <text x={x + 87} y="46" textAnchor="middle">{title}</text>
        <text x={x + 87} y="82" textAnchor="middle">{bytes}</text>
        <title>{note}</title>
        <text x={x + 87} y="130" textAnchor="middle">Octets {index * 2 + 1}–{index * 2 + 2}</text>
      </g>;
    })}
  </SectionPlot>;
}

export function PacketLab({ initialPreset, initialSequence }) {
  const [preset, setPreset] = useState(initialPreset);
  const [hex, setHex] = useState(packetExamples[initialPreset][1]);
  const [sequence, setSequence] = useState(initialSequence);
  const header = decodePrimaryHeader(hex);
  const counts = sequences[sequence][1];
  const gaps = sequenceGaps(counts);
  const fields = header.ok ? [
    ['Version', header.version], ['Type', header.type], ['Secondary header flag', header.secondaryHeader ? 'Set' : 'Clear'],
    ['Application process identifier', header.apid], ['Segmentation', header.segmentation],
    [header.type === 'telecommand' ? 'Sequence field (count or name)' : 'Sequence count', header.sequenceCount],
    ['Advertised data length', header.dataFieldOctets + ' octets'], ['Advertised packet length', header.packetOctets + ' octets'],
  ] : [['Header error', header.error]];
  return <div className="extra-lab">
    <Scope>Given synthetic octets · Reference standard field layout · Decision which sequence gaps need investigation.</Scope>
    <div className="ops-controls">
      <Select name="Header preset" options={[...Object.entries(packetExamples).map(([id, [name]]) => [id, name]), ['custom', 'Custom input']]}
        value={preset} onChange={value => { setPreset(value); if (value !== 'custom') setHex(packetExamples[value][1]); }} />
      <label className="lab-control extra-control"><span>Primary header in hexadecimal</span>
        <input type="text" spellCheck={false} autoComplete="off" maxLength={160} value={hex}
          onChange={event => { setPreset('custom'); setHex(event.target.value); }} />
      </label>
      <Select name="Telemetry sequence example" options={Object.entries(sequences).map(([id, [name]]) => [id, name])}
        value={sequence} onChange={setSequence} />
    </div>
    <PacketDiagram header={header} />
    {header.ok ? <Metrics items={[
      ['Decoded type', header.type], ['Decoded application identifier', header.apid + (header.idle ? ' · idle' : '')],
      ['Decoded packet size', header.packetOctets + ' octets'], ['Sequence gaps', gaps.missing + ' missing under ordered delivery'],
    ]} /> : <p role="status">{header.error}</p>}
    <p className="lab-caption">Observed counter example: {counts.join(' → ')}. {gaps.gaps.map(gap =>
      gap.repeated ? 'Repeated ' + gap.after + '.' : gap.reordered ? 'Out-of-order or ambiguous count after ' + gap.after + '.' :
        gap.missing + ' absent after ' + gap.after + '.').join(' ') || 'No gaps or repeats.'} This replay treats backward jumps less than half the counter range as possible reordering. A field value alone cannot establish completeness or a loss cause.</p>
    <Ledger label="Inspect decoded fields" columns={['Field', 'Value']} rows={fields} />
  </div>;
}

function ClockPlot({ result, correctDelay }) {
  const rows = result.rows;
  const xAt = row => row.count / 3600;
  const offsetAt = row => 1000 * ((correctDelay ? row.estimate : row.received) - row.count);
  const fitted = row => result.offsetMs + row.count * result.driftPpm / 1000;
  const max = Math.ceil((Math.max(...rows.map(offsetAt), ...rows.map(fitted)) + 2) / 25) * 25;
  const low = Math.min(0, Math.floor(result.offsetMs));
  const ticks = [0, 6, 12, 18, 24];
  return <Axes responsive label="Synthetic clock pairs and linear model fit, expressed as time difference from onboard count"
    xLabel="Onboard count (h)" yLabel="Reference offset (ms)" xTicks={ticks} compactXTicks={ticks}
    yTicks={[low, max / 2, max]} xDomain={[0, 24]} yDomain={[low, max]}>
    {(x, y) => <>
      <polyline points={trace(rows, x, y, xAt, fitted)} fill="none" stroke={nominal} strokeWidth="2"
        strokeDasharray="6 4" vectorEffect="non-scaling-stroke" />
      {rows.map(row => row.used
        ? <circle key={row.count} cx={x(xAt(row))} cy={y(offsetAt(row))} r="3.5" fill={observed} />
        : <rect key={row.count} x={x(xAt(row)) - 3} y={y(offsetAt(row)) - 3} width="6" height="6" fill="var(--plot)" stroke={alternate} />)}
    </>}
  </Axes>;
}

export function ClockLab({ initialPairs, initialCorrection, initialHours }) {
  const [pairs, setPairs] = useState(initialPairs);
  const [correctDelay, setCorrect] = useState(initialCorrection);
  const [extrapolateHours, setHours] = useState(initialHours);
  const result = clockCorrelation({ pairs, correctDelay, extrapolateHours });
  return <div className="extra-lab">
    <Scope>Given synthetic timestamp pairs with ±50 µs noise · Model constant drift and delay · Decision which pairs and corrections to use.</Scope>
    <div className="ops-controls">
      <Slider name="Pairs in the fit" min={2} max={12} value={pairs} onChange={setPairs} />
      <Slider name="Extrapolation after last fitted sample (h)" min={0} max={72} value={extrapolateHours} format={value => value + ' h'} onChange={setHours} />
      <label className="lab-toggle"><input type="checkbox" checked={correctDelay} onChange={event => setCorrect(event.target.checked)} /> Correct travel and station delay</label>
    </div>
    <ClockPlot result={result} correctDelay={correctDelay} />
    <Legend items={[[correctDelay ? 'Delay-corrected pairs (circles)' : 'Observed arrival pairs (circles)', observed],
      ['Excluded from fit (squares)', alternate], ['Model fitted line (dash)', nominal]]} />
    <Metrics items={[
      ['Model slope departure', fixed(result.driftPpm, 3) + ' ppm'],
      ['Model offset at count zero', fixed(result.offsetMs, 3) + ' ms'],
      ['Fit residual (root mean square)', fixed(result.rmsResidualUs, 1) + ' µs'],
      ['Model extrapolation minus fixture truth', fixed(result.extrapolationErrorMs, 3) + ' ms'],
    ]} />
    <p className="lab-caption">Arrival records include propagation and a 1.50 ms station delay. Unused pairs remain visible. Real operators have no direct record of fixture truth and must instead test the fit against fresh pairs.</p>
    <Ledger label="Inspect synthetic clock pairs" columns={['Onboard count (s)', 'Range (km)', 'Observed arrival (s)', 'Input to fit (s)', 'Residual (µs)']}
      rows={result.rows.map(row => [row.count, fixed(row.rangeKm, 0), fixed(row.received, 6), fixed(row.estimate, 6),
        row.used ? fixed(row.residualS * 1e6, 1) : 'Excluded'])} />
  </div>;
}

const oneDay = batteryTemperatureDay();
const limitWindows = {
  day: ['Full day', 0, 1439],
  glitch: ['First glitch', 285, 320],
  excursion: ['Sustained excursion', 1090, 1170],
};

function LimitPlot({ first, last, cursor, yellow, red, result }) {
  const step = last - first;
  const ticks = [first, first + Math.floor(step / 2), last];
  const rows = oneDay.slice(first, last + 1).map((temperature, index) => ({ temperature, minute: index + first }));
  const isVisible = minute => minute >= first && minute <= last;
  return <Axes responsive label="Synthetic battery temperature samples, two high limits, alarms and the inspection cursor"
    xLabel="Elapsed time (min)" yLabel="Battery temperature (°C)" xTicks={ticks} compactXTicks={ticks}
    yTicks={[16, 21, 26, 31, 36]} xDomain={[first, last]} yDomain={[16, 36]}>
    {(x, y, top, bottom) => <>
      <rect x={x(first)} y={top} width={x(last) - x(first)} height={y(red) - top} fill={alert} fillOpacity=".13" />
      <polyline points={trace(rows, x, y, row => row.minute, row => row.temperature)} fill="none" stroke={observed}
        strokeWidth="1.65" vectorEffect="non-scaling-stroke" />
      {rows.filter((_, index) => step < 100 || index % 30 === 0).map(({ minute, temperature }) =>
        <circle key={minute} cx={x(minute)} cy={y(temperature)} r="2" fill={observed} />)}
      <line x1={x(first)} x2={x(last)} y1={y(yellow)} y2={y(yellow)} stroke={limit} strokeDasharray="6 4" vectorEffect="non-scaling-stroke" />
      <line x1={x(first)} x2={x(last)} y1={y(red)} y2={y(red)} stroke={alert} strokeDasharray="8 3 2 3" vectorEffect="non-scaling-stroke" />
      {result.yellowEvents.filter(isVisible).map(minute =>
        <rect key={minute} x={x(minute) - 4} y={y(oneDay[minute]) - 4} width="8" height="8" fill={limit} stroke="var(--text)" />)}
      {result.redEvents.filter(isVisible).map(minute =>
        <path key={minute} d={`M${x(minute)} ${y(oneDay[minute]) - 6}l5 8h-10Z`} fill={alert} stroke="var(--text)" />)}
      <line x1={x(cursor)} x2={x(cursor)} y1={top} y2={bottom} stroke="var(--accent)" vectorEffect="non-scaling-stroke" />
    </>}
  </Axes>;
}

export function LimitsLab({ initialPersistence, initialCaution, initialAction, initialWindow }) {
  const [persistence, setPersistence] = useState(initialPersistence);
  const [yellow, setYellow] = useState(initialCaution);
  const [red, setRed] = useState(initialAction);
  const [window, setWindow] = useState(initialWindow);
  const [cursor, setCursor] = useState(limitWindows[initialWindow][1]);
  const [, first, last] = limitWindows[window];
  const result = limitReport(oneDay, { yellow, red, persistence });
  const tableMinutes = [...new Set([first, cursor, last, ...result.yellowEvents, ...result.redEvents])]
    .filter(value => value >= first && value <= last).sort((a, b) => a - b);
  return <div className="extra-lab">
    <Scope>Observed synthetic samples at one-minute intervals · Model seeded ±0.3 °C noise and fixed events · Decision high limits and persistence.</Scope>
    <div className="ops-controls">
      <Slider name="Persistence (samples)" min={1} max={8} value={persistence} onChange={setPersistence} />
      <Slider name="Yellow caution (°C)" min={24} max={28} value={yellow} format={value => value + ' °C'} onChange={setYellow} />
      <Slider name="Red action (°C)" min={29} max={35} value={red} format={value => value + ' °C'} onChange={setRed} />
      <Select name="Telemetry view" options={Object.entries(limitWindows).map(([id, [name]]) => [id, name])}
        value={window} onChange={value => { setWindow(value); setCursor(limitWindows[value][1]); }} />
      <Slider name="Inspect timestamp (min)" min={first} max={last} value={cursor} format={value => clockTime(value * 60)} onChange={setCursor} />
    </div>
    <LimitPlot first={first} last={last} cursor={cursor} yellow={yellow} red={red} result={result} />
    <Legend items={[[ 'Observed samples (solid, circles)', observed], ['Caution (dash, squares)', limit],
      ['Action (dash-dot, triangles)', alert], ['Inspection cursor', 'var(--accent)']]} />
    <Metrics items={[
      ['Observed at cursor', fixed(oneDay[cursor], 2) + ' °C'],
      ['Decision yellow alerts (day)', result.yellowEvents.length],
      ['Decision red alerts (day)', result.redEvents.length],
      ['Fixture glitch alerts (day)', result.falseAlarms],
      ['Decision sustained-event delay', result.alarmDelayMin === null ? 'No caution triggered' : result.alarmDelayMin + ' min'],
    ]} />
    <p className="lab-caption">The rules count consecutive valid readings strictly above each threshold. Short excursions at minutes 300–301 and 900 are intentional glitches. A sustained change starts at minute 1100.</p>
    <Ledger label="Inspect alerts and selected samples" columns={['Minute', 'Observed temperature (°C)', 'Decision']}
      rows={tableMinutes.map(minute => [minute, fixed(oneDay[minute], 2),
        [result.yellowEvents.includes(minute) ? 'Caution' : '', result.redEvents.includes(minute) ? 'Action' : ''].filter(Boolean).join(' and ') || 'No new alert'])} />
  </div>;
}

const dailyMeans = dailyAverageTemperatures();
const forecastEnd = 150;

function TrendPlot({ fit, days, threshold }) {
  const start = dailyMeans.length - days;
  const centre = x => fit.meanTemperature + fit.slope * (x - fit.meanDay);
  const spread = x => 2 * fit.slopeSe * Math.abs(x - fit.meanDay);
  const lower = x => centre(x) - spread(x);
  const upper = x => centre(x) + spread(x);
  const low = 2 * Math.floor(Math.min(19, lower(start), lower(forecastEnd)) / 2);
  const high = 2 * Math.ceil(Math.max(threshold, 32, upper(start), upper(forecastEnd)) / 2);
  const ticks = [0, 30, 60, 90, 120, forecastEnd];
  return <Axes responsive label="Observed daily temperature means, fitted trend with slope sensitivity band, and a decision limit"
    xLabel="Day" yLabel="Mean temperature (°C)" xTicks={ticks} compactXTicks={[0, 50, 100, forecastEnd]}
    yTicks={[low, (low + high) / 2, high]} xDomain={[0, forecastEnd]} yDomain={[low, high]}>
    {(x, y) => <>
      {[[start, fit.meanDay], [fit.meanDay, forecastEnd]].map(([first, last]) =>
        <polygon key={first} points={`${x(first)},${y(upper(first))} ${x(last)},${y(upper(last))} ${x(last)},${y(lower(last))} ${x(first)},${y(lower(first))}`}
          fill={nominal} fillOpacity=".16" stroke={nominal} strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />)}
      <line x1={x(start)} x2={x(forecastEnd)} y1={y(centre(start))} y2={y(centre(forecastEnd))}
        stroke={nominal} strokeWidth="2" strokeDasharray="6 4" vectorEffect="non-scaling-stroke" />
      <line x1={x(0)} x2={x(forecastEnd)} y1={y(threshold)} y2={y(threshold)}
        stroke={limit} strokeWidth="2" strokeDasharray="8 3 2 3" vectorEffect="non-scaling-stroke" />
      {dailyMeans.map((value, index) => index < start
        ? <rect key={index} x={x(index) - 2} y={y(value) - 2} width="4" height="4" fill="var(--plot)" stroke={alternate} />
        : <circle key={index} cx={x(index)} cy={y(value)} r="2.6" fill={observed} />)}
    </>}
  </Axes>;
}

const dayValue = value => value === null ? 'No upward crossing' : 'Day ' + fixed(value, 1);

export function TrendLab({ initialDays, initialThreshold }) {
  const [days, setDays] = useState(initialDays);
  const [threshold, setThreshold] = useState(initialThreshold);
  const fit = fitTrend(dailyMeans, { days, limit: threshold });
  return <div className="extra-lab">
    <Scope>Observed synthetic daily means · Model linear fit with a two-standard-error slope sensitivity · Decision review threshold.</Scope>
    <div className="ops-controls">
      <Slider name="Days used in fit" min={10} max={60} value={days} format={value => value + ' days'} onChange={setDays} />
      <Slider name="Review threshold (°C)" min={22} max={32} value={threshold} format={value => value + ' °C'} onChange={setThreshold} />
    </div>
    <TrendPlot fit={fit} days={days} threshold={threshold} />
    <Legend items={[[ 'Observed and fitted (circles)', observed], ['Earlier observations (squares)', alternate],
      ['Model trend (dash) and slope band (dotted)', nominal], ['Decision threshold (dash-dot)', limit]]} />
    <Metrics items={[
      ['Model slope', fixed(fit.slope, 3) + ' °C/day'],
      ['Model residual spread', fixed(fit.residual, 3) + ' °C'],
      ['Model crossing', fit.status === 'already-at-or-above' ? 'At or above at latest fitted day' : dayValue(fit.crossingDay)],
      ['Model slope sensitivity', fit.status === 'already-at-or-above' ? 'No forward window' : [fit.earliestDay, fit.latestDay].map(dayValue).join(' to ')],
    ]} />
    <p className="lab-caption">Latest observed mean is on day 59. The plot ends at day {forecastEnd}. The band varies the rate about the mean of the fitted days and temperatures. It omits seasonal and calibration changes.</p>
    <Ledger label="Inspect daily means and fitted values" columns={['Day', 'Observed mean (°C)', 'Used in fit', 'Fitted mean (°C)']}
      rows={dailyMeans.map((value, day) => [day, fixed(value, 2), day >= 60 - days ? 'Yes' : 'No',
        day >= 60 - days ? fixed(fit.intercept + day * fit.slope, 2) : '—'])} />
  </div>;
}

const scenarioOptions = [[ 'pointing', 'Pointing evidence'], ['battery', 'Battery and current evidence']];
const evidenceOptions = [[ 'unknown', 'Unknown'], ['yes', 'Confirmed'], ['no', 'Contradicted']];
const evidenceLabel = value => value === true ? 'Yes' : value === false ? 'No' : 'Unknown';

function DiagnosisPlot({ consistent }) {
  const names = ['Transmitter', 'Ground receiver', 'Pointing', 'Command load', 'Battery'];
  return <SectionPlot label="Five candidate causes marked as consistent with current evidence or ruled out in the model">
    {hypotheses.map(({ id }, index) => {
      const fits = consistent.includes(id);
      const y = 25 + 38 * index;
      return <g key={id}>
        <rect x="30" y={y - 16} height="30" width="500" fill={fits ? nominal : 'none'}
          fillOpacity=".12" stroke={fits ? nominal : alert} strokeDasharray={fits ? '6 4' : '2 3'} />
        <text x="44" y={y + 5}>{names[index]}</text>
        <text x="513" y={y + 5} textAnchor="end">{fits ? 'Consistent in model' : 'Contradicted'}</text>
      </g>;
    })}
  </SectionPlot>;
}

export function DiagnosisLab({ initialScenario }) {
  const [scenario, setScenario] = useState(initialScenario);
  const [observations, setObservations] = useState({});
  const result = diagnose(observations);
  const next = evidenceItems.find(item => item.id === result.nextTest);
  const suggested = next ?? evidenceItems.find(item => !(item.id in observations));
  const decision = result.consistent.length === 0 ? 'Verify evidence and broaden the candidate set'
    : result.consistent.length === 1 ? 'Seek independent confirmation before recovery'
      : 'Gather discriminating evidence and retain the hold';
  const changeEvidence = (id, value) => setObservations(previous => {
    const changed = { ...previous };
    if (value === 'unknown') delete changed[id];
    else changed[id] = value === 'yes';
    return changed;
  });
  return <div className="extra-lab">
    <Scope>Observed confirmed or contradicted synthetic evidence · Model five single-fault signatures · Decision next test and recovery hold.</Scope>
    <div className="ops-controls">
      <Select name="Evidence case" options={scenarioOptions} value={scenario} onChange={value => { setScenario(value); setObservations({}); }} />
      {evidenceItems.map(item => <Select key={item.id} name={item.label} options={evidenceOptions}
        value={observations[item.id] === undefined ? 'unknown' : observations[item.id] ? 'yes' : 'no'}
        onChange={value => changeEvidence(item.id, value)} />)}
    </div>
    <button className="button ops-action" type="button" disabled={!suggested} onClick={() =>
      changeEvidence(suggested.id, anomalyScenarios[scenario][suggested.id] ? 'yes' : 'no')}>
      Reveal next case observation
    </button>
    <DiagnosisPlot consistent={result.consistent} />
    <Metrics items={[
      ['Observed claims checked', Object.keys(observations).length + ' of ' + evidenceItems.length],
      ['Model consistent causes', result.consistent.length],
      ['Model suggested discriminator', next?.label ?? 'No remaining split'],
      ['Decision in the exercise', decision],
    ]} />
    <p className="lab-caption">A manual selection overrides the case for that observation. The suggested test separates the remaining candidates most evenly. The rules omit interacting faults and measurement errors. An explanation that survives needs separate confirmation.</p>
    <Ledger label="Inspect evidence and model signatures" columns={['Observation claim', 'Your evidence', ...hypotheses.map(item => item.label)]}
      rows={evidenceItems.map(item => [item.label, evidenceLabel(observations[item.id]), ...hypotheses.map(hypothesis => evidenceLabel(hypothesis.expects[item.id]))])} />
  </div>;
}
