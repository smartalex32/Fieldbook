import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, fixed } from '../../../components/lab/PlotKit.jsx';
import { ChipToggle, ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import {
  anomalyScenarios, batteryTemperatureDay, clockCorrelation, dailyAverageTemperatures, decodePrimaryHeader,
  diagnose, evidenceItems, fitTrend, hypotheses, LIGHT_KM_S, limitReport, sequenceGaps,
} from './models.js';
import {
  axis, cardFill, clockTime, Controls, danger, grid, ink, Ledger, muted, niceTicks, OpsLab, plotFill,
  Scope, secondary, SectionPlot, Select, signal, T, textWidth, trace, violet, wave,
} from './LabParts.jsx';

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
const hex = value => value.toString(16).toUpperCase().padStart(2, '0');

// The 48-bit space packet primary header as three 16-bit words.
const headerWords = [
  { title: 'Packet identification', fields: [
    { key: 'version', label: 'VERSION', short: 'VER', bits: 3, tone: violet },
    { key: 'type', label: 'T', short: 'T', bits: 1, tone: secondary },
    { key: 'secondary', label: 'S', short: 'S', bits: 1, tone: signal },
    { key: 'apid', label: 'APID', short: 'APID', bits: 11, tone: wave },
  ] },
  { title: 'Sequence control', fields: [
    { key: 'flags', label: 'SEQ FLAGS', short: 'SF', bits: 2, tone: violet },
    { key: 'count', label: 'SEQUENCE COUNT', short: 'SEQ COUNT', bits: 14, tone: secondary },
  ] },
  { title: 'Packet data length', fields: [
    { key: 'length', label: 'DATA LENGTH (OCTETS − 1)', short: 'LENGTH − 1', bits: 16, tone: signal },
  ] },
];

function fieldValue(key, header, roomy) {
  if (!header.ok) return '—';
  switch (key) {
    case 'version': return String(header.version);
    case 'type': return header.type === 'telemetry' ? 'TM' : 'TC';
    case 'secondary': return header.secondaryHeader ? (roomy ? 'yes' : 'y') : (roomy ? 'no' : 'n');
    case 'apid': return `${header.apid} · 0x${header.apid.toString(16).toUpperCase().padStart(3, '0')}${header.idle ? ' idle' : ''}`;
    case 'flags': return roomy ? header.segmentation.replace(' segment', '') : ['cont', 'first', 'last', 'unseg'][header.sequenceFlags];
    case 'count': return String(header.sequenceCount);
    case 'length': return `${header.dataFieldOctets - 1} → ${header.dataFieldOctets} data octets`;
    default: return '';
  }
}

function BitRuler({ header }) {
  const rowHeight = 86;
  return <SectionPlot height={10 + 3 * rowHeight}
    label={header.ok
      ? `Primary header bit fields: version ${header.version}, ${header.type}, secondary header ${header.secondaryHeader ? 'set' : 'clear'}, application identifier ${header.apid}, ${header.segmentation}, sequence count ${header.sequenceCount}, data length field ${header.dataFieldOctets - 1}`
      : 'Primary header bit fields, not decoded: ' + header.error}>
    {width => {
      const cell = Math.min(42, (width - 20) / 16);
      const left = (width - cell * 16) / 2;
      const roomy = cell >= 30;
      return headerWords.map((word, index) => {
        const y0 = 6 + index * rowHeight;
        const cellsTop = y0 + 32;
        const bytes = header.ok ? [header.bytes[2 * index], header.bytes[2 * index + 1]] : null;
        const bits = bytes ? ((bytes[0] << 8) | bytes[1]).toString(2).padStart(16, '0').split('') : Array(16).fill('·');
        let offset = 0;
        return <g key={word.title}>
          <T x={left} y={y0 + 10} tone={ink} weight={650}>Octets {2 * index + 1}–{2 * index + 2}</T>
          <T x={left + cell * 16} y={y0 + 10} anchor="end" tone={wave} weight={650}>
            {bytes ? `0x${hex(bytes[0])} 0x${hex(bytes[1])}` : '— —'}
          </T>
          {roomy && <T x={left + 96} y={y0 + 10} size={10}>{word.title}</T>}
          {word.fields.map(field => {
            const fx = left + offset * cell;
            const fw = field.bits * cell;
            offset += field.bits;
            const name = textWidth(field.label, 10) <= fw - 4 ? field.label : field.short;
            return <g key={field.key}>
              <rect x={fx + 1} y={cellsTop} width={fw - 2} height={24} rx="3" fill={field.tone} fillOpacity=".14" stroke={field.tone} strokeWidth="1.4" />
              <T x={fx + fw / 2} y={cellsTop - 5} anchor="middle" size={10} tone={field.tone} weight={700}>{name}</T>
              <T x={fx + fw / 2} y={cellsTop + 41} anchor="middle" tone={ink} weight={600}>{fieldValue(field.key, header, roomy || field.bits > 2)}</T>
            </g>;
          })}
          {bits.map((bit, k) => <g key={k}>
            {k > 0 && <line x1={left + k * cell} x2={left + k * cell} y1={cellsTop + (k === 8 ? -3 : 5)} y2={cellsTop + (k === 8 ? 27 : 19)}
              stroke={k === 8 ? ink : grid} strokeWidth={k === 8 ? 1.5 : 1} />}
            <T x={left + k * cell + cell / 2} y={cellsTop + 16} anchor="middle" tone={bit === '1' ? ink : muted} weight={bit === '1' ? 700 : 400}>{bit}</T>
          </g>)}
        </g>;
      });
    }}
  </SectionPlot>;
}

/** Display-only classification of each arrival, following the same counter rules as `sequenceGaps`. */
function arrivals(counts, modulus = 16384) {
  let latest = counts[0];
  return counts.slice(1).map(count => {
    const step = (count - latest + modulus) % modulus;
    if (step === 0) return { label: 'repeat', tone: signal };
    if (step >= modulus / 2) return { label: 'back-step', tone: signal };
    const wrapped = count < latest;
    latest = count;
    if (step > 1) return { label: `${step - 1} missing`, tone: danger };
    return wrapped ? { label: 'wrap +1', tone: wave } : { label: '+1', tone: secondary };
  });
}

function SequenceStrip({ counts }) {
  const events = arrivals(counts);
  return <SectionPlot height={76} label={'Sequence counter arrivals: ' + counts.join(', ') + '. Transitions: ' + events.map(event => event.label).join(', ')}>
    {width => {
      const nodeW = 52;
      const left = 12 + nodeW / 2;
      const right = width - 12 - nodeW / 2;
      const step = (right - left) / (counts.length - 1);
      const cy = 50;
      return <>
        <T x={12} y={14} tone={ink} weight={650}>Arrival order →</T>
        {events.map((event, index) => {
          const x1 = left + index * step + nodeW / 2 + 3;
          const x2 = left + (index + 1) * step - nodeW / 2 - 3;
          return <g key={index}>
            <line x1={x1} x2={x2 - 5} y1={cy} y2={cy} stroke={event.tone} strokeWidth="2" />
            <path d={`M${x2} ${cy}l-6 -4v8Z`} fill={event.tone} />
            <T x={(x1 + x2) / 2} y={cy - 12} anchor="middle" tone={event.tone} weight={700}>{event.label}</T>
          </g>;
        })}
        {counts.map((count, index) => {
          const tone = index === 0 ? axis : events[index - 1].tone;
          return <g key={index}>
            <rect x={left + index * step - nodeW / 2} y={cy - 11} width={nodeW} height={22} rx="11" fill={cardFill}
              stroke={tone} strokeWidth={index === 0 ? 1 : 1.8} />
            <T x={left + index * step} y={cy + 4} anchor="middle" tone={ink} weight={650}>{count}</T>
          </g>;
        })}
      </>;
    }}
  </SectionPlot>;
}

export function PacketLab({ initialPreset, initialSequence }) {
  const [preset, setPreset] = useState(initialPreset);
  const [hexText, setHex] = useState(packetExamples[initialPreset][1]);
  const [sequence, setSequence] = useState(initialSequence);
  const header = hexText.replace(/\s/g, '').length > 12 ? { ok: false, error: 'Enter just the six header bytes.' } : decodePrimaryHeader(hexText);
  const counts = sequences[sequence][1];
  const gaps = sequenceGaps(counts);
  const fields = header.ok ? [
    ['Version', header.version], ['Type', header.type], ['Secondary header flag', header.secondaryHeader ? 'Set' : 'Clear'],
    ['Application process identifier', header.apid], ['Segmentation', header.segmentation],
    [header.type === 'telecommand' ? 'Sequence field (count or name)' : 'Sequence count', header.sequenceCount],
    ['Advertised data length', header.dataFieldOctets + ' octets'], ['Advertised packet length', header.packetOctets + ' octets'],
  ] : [['Header error', header.error]];
  const anomalies = gaps.gaps.length;
  return <OpsLab>
    <PlotStage formula="6 octets · 48 bits · most significant bit first"
      status={header.ok ? (header.idle ? 'Idle packet · APID 2047' : `APID ${header.apid} · ${header.type} · ${header.packetOctets} octets`) : 'Header not decoded'}
      tone={!header.ok ? 'danger' : header.idle ? 'signal' : 'primary'}
      captionLeft="T = packet type · S = secondary header flag" captionRight={anomalies ? `${anomalies} counter event${anomalies > 1 ? 's' : ''} to investigate` : 'Counter in order'}>
      <div className="ops-stage-stack">
        <BitRuler header={header} />
        <SequenceStrip counts={counts} />
      </div>
    </PlotStage>
    {!header.ok && <p role="status" className="lab-status-banner" data-tone="danger">{header.error}</p>}
    <Controls>
      <Select name="Header preset" options={[...Object.entries(packetExamples).map(([id, [name]]) => [id, name]), ['custom', 'Custom input']]}
        value={preset} onChange={value => { setPreset(value); if (value !== 'custom') setHex(packetExamples[value][1]); }} />
      <label className="lab-control extra-control"><span>Primary header in hexadecimal</span>
        <input type="text" spellCheck={false} autoComplete="off" maxLength={160} value={hexText}
          onChange={event => { setPreset('custom'); setHex(event.target.value); }} />
      </label>
      <Select name="Telemetry sequence example" options={Object.entries(sequences).map(([id, [name]]) => [id, name])}
        value={sequence} onChange={setSequence} />
    </Controls>
    {header.ok && <Metrics items={[
      ['Decoded type', header.type, 'primary'], ['Decoded application identifier', header.apid + (header.idle ? ' · idle' : ''), header.idle ? 'signal' : undefined],
      ['Decoded packet size', header.packetOctets + ' octets'],
      ['Sequence gaps', gaps.missing + ' missing under ordered delivery', gaps.missing ? 'danger' : anomalies ? 'signal' : 'success'],
    ]} />}
    <Scope>Given synthetic octets · Reference standard field layout · Decision which sequence gaps need investigation.</Scope>
    <p className="lab-caption">Observed counter example: {counts.join(' → ')}. {gaps.gaps.map(gap =>
      gap.repeated ? 'Repeated ' + gap.after + '.' : gap.reordered ? 'Out-of-order or ambiguous count after ' + gap.after + '.' :
        gap.missing + ' absent after ' + gap.after + '.').join(' ') || 'No gaps or repeats.'} This replay treats backward jumps less than half the counter range as possible reordering. A field value alone cannot establish completeness or a loss cause.</p>
    <Ledger label="Inspect decoded fields" columns={['Field', 'Value']} rows={fields} />
  </OpsLab>;
}

// Uniform ±50 µs timestamp noise has a standard deviation of 100 µs ⁄ √12.
const fixtureNoiseUs = 100 / Math.sqrt(12);

function ClockPlot({ result, extrapolateHours }) {
  const used = result.rows.filter(row => row.used);
  const rate = result.rows[0].truth / result.rows[0].count;
  const fitAt = count => result.offsetMs / 1000 + count * (1 + result.driftPpm * 1e-6);
  const errorMs = count => (fitAt(count) - count * rate) * 1000;
  const hours = used.map(row => row.count / 3600);
  const mean = hours.reduce((sum, value) => sum + value, 0) / hours.length;
  const sxx = hours.reduce((sum, value) => sum + (value - mean) ** 2, 0);
  const sigmaMs = Math.max(result.rmsResidualUs, fixtureNoiseUs) / 1000;
  const spread = h => 2 * sigmaMs * Math.sqrt(1 / hours.length + (h - mean) ** 2 / sxx);
  const lastH = hours.at(-1);
  const horizon = lastH + extrapolateHours;
  const end = Math.max(24, horizon * 1.04);
  const samples = Array.from({ length: 61 }, (_, k) => k * end / 60);
  const pointMs = row => (row.estimate - row.truth) * 1000;
  const values = [...result.rows.map(pointMs), ...samples.flatMap(h => [errorMs(h * 3600) + spread(h), errorMs(h * 3600) - spread(h)])];
  const micro = Math.max(...values.map(Math.abs)) < 1;
  const scale = micro ? 1000 : 1;
  const yTicks = niceTicks(Math.min(0, ...values) * scale, Math.max(0, ...values) * scale, 4);
  const xTicks = niceTicks(0, end, 5).filter(value => value <= end);
  return <Axes fitContainer height={286} yUnit={micro ? 'Time error (µs)' : 'Time error (ms)'}
    label="Fitted clock time error against fixture truth for each pair, the fitted line, its extrapolation to the horizon and a two-sigma uncertainty envelope"
    xLabel="Onboard count (h)" yLabel="Time error" xTicks={xTicks} compactXTicks={xTicks.filter((_, index) => index % 2 === 0)}
    xDomain={[0, end]} yDomain={[yTicks[0], yTicks.at(-1)]} yTicks={yTicks}>
    {(x, y, top, bottom, left, right) => {
      const fy = value => y(value * scale);
      const upper = samples.map(h => [h, errorMs(h * 3600) + spread(h)]);
      const lower = samples.map(h => [h, errorMs(h * 3600) - spread(h)]).reverse();
      const envelope = [...upper, ...lower].map(([h, value]) => x(h).toFixed(1) + ',' + fy(value).toFixed(1)).join(' ');
      const horizonX = x(horizon);
      const horizonError = errorMs(horizon * 3600);
      return <>
        <rect x={x(hours[0])} y={top} width={Math.max(1, x(lastH) - x(hours[0]))} height={bottom - top} fill={wave} fillOpacity=".06" />
        <T x={x(hours[0]) + 4} y={top + 12} tone={wave} weight={650}>fit interval</T>
        <polygon points={envelope} fill={wave} fillOpacity=".14" />
        {yTicks[0] < 0 && <line x1={left} x2={right} y1={fy(0)} y2={fy(0)} stroke={axis} />}
        <line x1={x(0)} x2={x(lastH)} y1={fy(errorMs(0))} y2={fy(errorMs(lastH * 3600))} stroke={wave} strokeWidth="2.4" />
        <line x1={x(lastH)} x2={horizonX} y1={fy(errorMs(lastH * 3600))} y2={fy(horizonError)} stroke={wave} strokeWidth="2" strokeOpacity=".7" />
        <line x1={horizonX} x2={horizonX} y1={top} y2={bottom} stroke={signal} strokeWidth="1.5" strokeDasharray="5 4" />
        <circle cx={horizonX} cy={fy(horizonError)} r="4.5" fill={signal} stroke={plotFill} strokeWidth="2" />
        <T x={horizonX > right - 90 ? horizonX - 6 : horizonX + 6} y={top + 12} anchor={horizonX > right - 90 ? 'end' : 'start'} tone={signal} weight={650}>
          horizon +{extrapolateHours} h
        </T>
        <T x={horizonX > right - 90 ? horizonX - 8 : horizonX + 8} y={fy(horizonError) + (horizonError * scale > (yTicks[0] + yTicks.at(-1)) / 2 ? 16 : -8)}
          anchor={horizonX > right - 90 ? 'end' : 'start'} tone={ink} weight={650}>
          {micro ? fixed(horizonError * 1000, 0) + ' µs' : fixed(horizonError, 2) + ' ms'}
        </T>
        {result.rows.map(row => row.used
          ? <circle key={row.count} cx={x(row.count / 3600)} cy={fy(pointMs(row))} r="4" fill={secondary} stroke={plotFill} strokeWidth="1.5" />
          : <rect key={row.count} x={x(row.count / 3600) - 3.5} y={fy(pointMs(row)) - 3.5} width="7" height="7" fill={plotFill} stroke={muted} strokeWidth="1.5" />)}
      </>;
    }}
  </Axes>;
}

function DelayPlot({ rows, correctDelay }) {
  const delays = rows.map(row => ({ count: row.count, path: row.rangeKm / LIGHT_KM_S * 1000, station: 1.5 }));
  const yTicks = niceTicks(0, Math.max(...delays.map(item => item.path + item.station)), 3);
  return <Axes fitContainer height={196} yUnit="Delay (ms)"
    label={'Propagation and station delay for each pair, ' + (correctDelay ? 'removed before the fit' : 'left in the fit input')}
    xLabel="Onboard count (h)" yLabel="Delay" xTicks={[0, 6, 12, 18, 24]} compactXTicks={[0, 12, 24]}
    xDomain={[0, 24]} yDomain={[0, yTicks.at(-1)]} yTicks={yTicks}>
    {(x, y, top) => <>
      {delays.map(item => {
        const cx = x(item.count / 3600);
        const opacity = correctDelay ? 0.28 : 0.85;
        return <g key={item.count}>
          <rect x={cx - 5} y={y(item.path)} width="10" height={y(0) - y(item.path)} fill={secondary} fillOpacity={opacity} />
          <rect x={cx - 5} y={y(item.path + item.station)} width="10" height={y(item.path) - y(item.path + item.station)} fill={signal} fillOpacity={opacity} />
          {correctDelay && <path d={`M${cx - 6} ${y(item.path + item.station) - 4}l12 ${y(0) - y(item.path + item.station) + 4}`} stroke={muted} strokeWidth="1" />}
        </g>;
      })}
      <T x={x(0.4)} y={top + 12} tone={correctDelay ? 'var(--lab-success, var(--green))' : danger} weight={700}>
        {correctDelay ? 'Removed before fit' : 'Left in fit input'}
      </T>
    </>}
  </Axes>;
}

export function ClockLab({ initialPairs, initialCorrection, initialHours }) {
  const [pairs, setPairs] = useState(initialPairs);
  const [correctDelay, setCorrect] = useState(initialCorrection);
  const [extrapolateHours, setHours] = useState(initialHours);
  const result = clockCorrelation({ pairs, correctDelay, extrapolateHours });
  const errorUs = Math.abs(result.extrapolationErrorMs) * 1000;
  return <OpsLab>
    <PlotStage formula="t_ref ≈ a + (1 + d) · count"
      status={`Horizon error ${fixed(result.extrapolationErrorMs, 3)} ms`} tone={errorUs < 100 ? 'success' : errorUs < 1000 ? 'signal' : 'danger'}
      captionLeft={`${pairs} pairs fitted · drift ${fixed(result.driftPpm, 3)} ppm`}
      captionRight={correctDelay ? 'Delay corrected before fit' : 'Raw arrival times fitted'}>
      <div className="ops-stage-stack">
        <ClockPlot result={result} extrapolateHours={extrapolateHours} />
        <DelayPlot rows={result.rows} correctDelay={correctDelay} />
      </div>
    </PlotStage>
    <Legend items={[[correctDelay ? 'Delay-corrected pair in fit' : 'Arrival pair in fit', secondary, 'marker'], ['Excluded from fit (square)', muted, 'marker'],
      ['Fitted line and extrapolation', wave], ['±2σ envelope', wave, 'band'], ['Horizon', signal, 'dashed'],
      ['Propagation delay', secondary, 'band'], ['Station delay 1.5 ms', signal, 'band']]} />
    <Controls>
      <Slider name="Pairs in the fit" min={2} max={12} value={pairs} onChange={setPairs} />
      <Slider name="Extrapolation after last fitted sample (h)" min={0} max={72} value={extrapolateHours} format={value => value + ' h'} onChange={setHours} />
      <ChipToggle label="Correct travel and station delay" checked={correctDelay} onChange={setCorrect} />
    </Controls>
    <Metrics items={[
      ['Model slope departure', fixed(result.driftPpm, 3) + ' ppm', 'primary'],
      ['Model offset at count zero', fixed(result.offsetMs, 3) + ' ms'],
      ['Fit residual (root mean square)', fixed(result.rmsResidualUs, 1) + ' µs', result.rmsResidualUs > 100 ? 'danger' : 'success'],
      ['Model extrapolation minus fixture truth', fixed(result.extrapolationErrorMs, 3) + ' ms', errorUs < 100 ? 'success' : errorUs < 1000 ? 'signal' : 'danger'],
    ]} />
    <Scope>Given synthetic timestamp pairs with ±50 µs noise · Model constant drift and delay · Decision which pairs and corrections to use.</Scope>
    <p className="lab-caption">The upper chart compares each input and the fitted line with fixture truth. Its envelope uses the larger of the fit scatter and the fixture’s timestamp noise, and widens beyond the last fitted pair. Arrival records include propagation and a 1.50 ms station delay. Unused pairs remain visible. Real operators have no direct record of fixture truth and must instead test the fit against fresh pairs.</p>
    <Ledger label="Inspect synthetic clock pairs" columns={['Onboard count (s)', 'Range (km)', 'Observed arrival (s)', 'Input to fit (s)', 'Residual (µs)']}
      rows={result.rows.map(row => [row.count, fixed(row.rangeKm, 0), fixed(row.received, 6), fixed(row.estimate, 6),
        row.used ? fixed(row.residualS * 1e6, 1) : 'Excluded'])} />
  </OpsLab>;
}

const oneDay = batteryTemperatureDay();
const limitWindows = {
  day: ['Full day', 0, 1439],
  glitch: ['First glitch', 285, 320],
  excursion: ['Sustained excursion', 1090, 1170],
};
const isGlitch = minute => minute >= 300 && minute <= 301 || minute === 900;

/** Alarm state per minute: an alert latches from its event until the reading returns to or below the limit. */
function alarmStates(values, result, yellow, red) {
  const yellowSet = new Set(result.yellowEvents);
  const redSet = new Set(result.redEvents);
  let caution = false;
  let action = false;
  return values.map((value, minute) => {
    if (yellowSet.has(minute)) caution = true;
    if (redSet.has(minute)) action = true;
    if (value <= yellow) caution = false;
    if (value <= red) action = false;
    return action ? 2 : caution ? 1 : 0;
  });
}

function LimitPlot({ first, last, cursor, yellow, red, result }) {
  const step = last - first;
  const ticks = niceTicks(first, last, 4).filter(value => value >= first && value <= last);
  const rows = oneDay.slice(first, last + 1).map((temperature, index) => ({ temperature, minute: index + first }));
  const isVisible = minute => minute >= first && minute <= last;
  const states = alarmStates(oneDay, result, yellow, red);
  const spans = [];
  for (let minute = first; minute <= last; minute++) {
    const state = states[minute];
    const lastSpan = spans.at(-1);
    if (state && lastSpan && lastSpan.state === state && lastSpan.end === minute) lastSpan.end = minute + 1;
    else if (state) spans.push({ state, start: minute, end: minute + 1 });
  }
  const firstReal = [...result.yellowEvents].find(minute => !isGlitch(minute) && isVisible(minute));
  const firstAction = [...result.redEvents].find(minute => !isGlitch(minute) && isVisible(minute));
  const callouts = [
    ...[...result.yellowEvents, ...result.redEvents].filter(minute => isGlitch(minute) && isVisible(minute))
      .filter((minute, index, list) => list.indexOf(minute) === index).map(minute => ({ minute, text: 'Glitch', tone: muted })),
    ...(firstReal !== undefined ? [{ minute: firstReal, text: 'Caution', tone: 'var(--lab-signal-ink, var(--warm))' }] : []),
    ...(firstAction !== undefined ? [{ minute: firstAction, text: 'Action', tone: danger }] : []),
  ].sort((a, b) => a.minute - b.minute);
  return <Axes fitContainer height={322} yUnit="Battery temperature (°C)"
    label="Synthetic battery temperature samples, two high limits, alarms, the inspection cursor, and an alarm-state strip with event callouts"
    xLabel="Elapsed time (min)" yLabel="Battery temperature (°C)" xTicks={ticks} compactXTicks={ticks}
    yTicks={[16, 21, 26, 31, 36]} xDomain={[first, last + 1]} yDomain={[11, 36]}>
    {(x, y, top, bottom, left, right) => {
      const stripTop = y(14.6);
      const stripHeight = y(12) - stripTop;
      const rowsUsed = [];
      const eventMinutes = [...result.yellowEvents, ...result.redEvents].filter(isVisible);
      const labelsLeft = eventMinutes.filter(minute => minute > (first + last) / 2).length >= eventMinutes.length / 2;
      const labelX = labelsLeft ? left + 4 : right - 4;
      const labelAnchor = labelsLeft ? 'start' : 'end';
      const placed = callouts.map(callout => {
        const cx = x(callout.minute);
        const w = textWidth(callout.text) + 6;
        let row = 0;
        while (rowsUsed[row] !== undefined && rowsUsed[row] > cx - w / 2) row++;
        rowsUsed[row] = cx + w / 2;
        return { ...callout, cx, row };
      });
      return <>
        <rect x={left} y={top} width={right - left} height={Math.max(0, y(red) - top)} fill={danger} fillOpacity=".08" />
        <rect x={left} y={y(red)} width={right - left} height={Math.max(0, y(yellow) - y(red))} fill={signal} fillOpacity=".07" />
        <line x1={left} x2={right} y1={y(yellow)} y2={y(yellow)} stroke={signal} strokeWidth="1.6" strokeDasharray="7 4" />
        <line x1={left} x2={right} y1={y(red)} y2={y(red)} stroke={danger} strokeWidth="1.6" strokeDasharray="7 4" />
        <T x={labelX} y={y(yellow) - y(red) < 15 ? y(yellow) + 14 : y(yellow) - 5} anchor={labelAnchor} tone="var(--lab-signal-ink, var(--warm))" weight={650}>caution {yellow} °C</T>
        <T x={labelX} y={y(red) - 5} anchor={labelAnchor} tone={danger} weight={650}>action {red} °C</T>
        <line x1={left} x2={right} y1={y(15.4)} y2={y(15.4)} stroke={axis} />
        <polyline points={trace(rows, x, y, row => row.minute + 0.5, row => row.temperature)} fill="none" stroke={secondary}
          strokeWidth="1.8" strokeLinejoin="round" />
        {rows.filter((_, index) => step < 100 || index % 30 === 0).map(({ minute, temperature }) =>
          <circle key={minute} cx={x(minute + 0.5)} cy={y(temperature)} r="2.2" fill={secondary} />)}
        {result.yellowEvents.filter(isVisible).map(minute =>
          <rect key={minute} x={x(minute + 0.5) - 4} y={y(oneDay[minute]) - 4} width="8" height="8" fill={signal} stroke={ink} strokeWidth="1" />)}
        {result.redEvents.filter(isVisible).map(minute =>
          <path key={minute} d={`M${x(minute + 0.5)} ${y(oneDay[minute]) - 7}l5.5 9h-11Z`} fill={danger} stroke={ink} strokeWidth="1" />)}
        <line x1={x(cursor + 0.5)} x2={x(cursor + 0.5)} y1={top} y2={y(15.4)} stroke={ink} strokeWidth="1.2" strokeDasharray="2 3" />
        <rect x={left} y={stripTop} width={right - left} height={stripHeight} fill={grid} fillOpacity=".7" />
        {spans.map(span => <rect key={span.start} x={x(span.start)} y={stripTop} width={Math.max(2, x(span.end) - x(span.start))} height={stripHeight}
          fill={span.state === 2 ? danger : signal} fillOpacity=".85" />)}
        <T x={left + 4} y={stripTop + stripHeight / 2 + 3.5} size={9.5} tone={ink} weight={650}>ALARM</T>
        {placed.map(callout => <g key={callout.text + callout.minute}>
          <line x1={callout.cx} x2={callout.cx} y1={stripTop - 1} y2={y(16.2) - callout.row * 13 + 2} stroke={callout.tone} strokeWidth="1" />
          <T x={Math.min(right - 2, Math.max(left + 2, callout.cx))} y={y(16.2) - callout.row * 13}
            anchor={callout.cx > right - 30 ? 'end' : callout.cx < left + 30 ? 'start' : 'middle'} tone={callout.tone} weight={700}>{callout.text}</T>
        </g>)}
      </>;
    }}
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
  const atCursor = oneDay[cursor];
  const cursorTone = atCursor > red ? 'danger' : atCursor > yellow ? 'signal' : 'success';
  return <OpsLab>
    <PlotStage formula={`alert when ${persistence} consecutive sample${persistence > 1 ? 's' : ''} > limit`}
      status={`${clockTime(cursor * 60).slice(0, 5)} · ${fixed(atCursor, 2)} °C`} tone={cursorTone}
      captionLeft={`${result.yellowEvents.length} caution · ${result.redEvents.length} action · ${result.falseAlarms} from glitches`}
      captionRight={result.alarmDelayMin === null ? 'Sustained event not detected' : `Sustained event detected after ${result.alarmDelayMin} min`}>
      <LimitPlot first={first} last={last} cursor={cursor} yellow={yellow} red={red} result={result} />
    </PlotStage>
    <Legend items={[['Observed samples', secondary], ['Caution limit and alert (square)', signal, 'dashed'],
      ['Action limit and alert (triangle)', danger, 'dashed'], ['Inspection cursor', ink, 'dotted'], ['Alarm state', danger, 'band']]} />
    <Controls>
      <Slider name="Persistence (samples)" min={1} max={8} value={persistence} onChange={setPersistence} />
      <Slider name="Yellow caution (°C)" min={24} max={28} value={yellow} format={value => value + ' °C'} onChange={setYellow} />
      <Slider name="Red action (°C)" min={29} max={35} value={red} format={value => value + ' °C'} onChange={setRed} />
      <Select name="Telemetry view" options={Object.entries(limitWindows).map(([id, [name]]) => [id, name])}
        value={window} onChange={value => { setWindow(value); setCursor(limitWindows[value][1]); }} />
      <Slider name="Inspect timestamp (min)" min={first} max={last} value={cursor} format={value => clockTime(value * 60)} onChange={setCursor} />
    </Controls>
    <Metrics items={[
      ['Observed at cursor', fixed(atCursor, 2) + ' °C', cursorTone],
      ['Decision yellow alerts (day)', result.yellowEvents.length, result.yellowEvents.length ? 'signal' : undefined],
      ['Decision red alerts (day)', result.redEvents.length, result.redEvents.length ? 'danger' : undefined],
      ['Fixture glitch alerts (day)', result.falseAlarms, result.falseAlarms ? 'danger' : 'success'],
      ['Decision sustained-event delay', result.alarmDelayMin === null ? 'No caution triggered' : result.alarmDelayMin + ' min', result.alarmDelayMin === null ? 'danger' : 'primary'],
    ]} />
    <Scope>Observed synthetic samples at one-minute intervals · Model seeded ±0.3 °C noise and fixed events · Decision high limits and persistence.</Scope>
    <p className="lab-caption">The rules count consecutive valid readings strictly above each threshold. Short excursions at minutes 300–301 and 900 are intentional glitches. A sustained change starts at minute 1100. The alarm strip latches each alert until the reading returns to its limit.</p>
    <Ledger label="Inspect alerts and selected samples" columns={['Minute', 'Observed temperature (°C)', 'Decision']}
      rows={tableMinutes.map(minute => [minute, fixed(oneDay[minute], 2),
        [result.yellowEvents.includes(minute) ? 'Caution' : '', result.redEvents.includes(minute) ? 'Action' : ''].filter(Boolean).join(' and ') || 'No new alert'])} />
  </OpsLab>;
}

const dailyMeans = dailyAverageTemperatures();
const forecastEnd = 150;
const dayValue = value => value === null ? 'No upward crossing' : 'Day ' + fixed(value, 1);

function TrendPlot({ fit, days, threshold }) {
  const start = dailyMeans.length - days;
  const centre = x => fit.meanTemperature + fit.slope * (x - fit.meanDay);
  const spread = x => 2 * fit.slopeSe * Math.abs(x - fit.meanDay);
  const lower = x => centre(x) - spread(x);
  const upper = x => centre(x) + spread(x);
  const low = 2 * Math.floor(Math.min(19, lower(start), lower(forecastEnd)) / 2);
  const high = 2 * Math.ceil(Math.max(threshold + 1, 32, upper(start), upper(forecastEnd)) / 2);
  const yTicks = niceTicks(low, high, 5);
  const projected = fit.status === 'projected' && fit.crossingDay <= forecastEnd;
  return <Axes fitContainer height={292} yUnit="Mean temperature (°C)"
    label="Observed daily temperature means, fitted trend with slope sensitivity band, the review threshold and the predicted crossing day"
    xLabel="Day" yLabel="Mean temperature (°C)" xTicks={[0, 30, 60, 90, 120, forecastEnd]} compactXTicks={[0, 50, 100, forecastEnd]}
    yTicks={yTicks} xDomain={[0, forecastEnd]} yDomain={[yTicks[0], yTicks.at(-1)]}>
    {(x, y, top, bottom, left, right) => {
      const band = [start, fit.meanDay, forecastEnd];
      const bandPoints = [...band.map(day => x(day) + ',' + y(upper(day))), ...[...band].reverse().map(day => x(day) + ',' + y(lower(day)))].join(' ');
      const clampDay = day => Math.min(forecastEnd, Math.max(59, day));
      const early = fit.earliestDay !== null && fit.status !== 'already-at-or-above' ? clampDay(fit.earliestDay) : null;
      const late = fit.latestDay !== null && fit.status !== 'already-at-or-above' ? clampDay(fit.latestDay) : forecastEnd;
      const crossX = projected ? x(fit.crossingDay) : null;
      return <>
        <rect x={x(59)} y={top} width={x(forecastEnd) - x(59)} height={bottom - top} fill={ink} fillOpacity=".035" />
        <T x={x(59) + 5} y={top + 12} size={10}>forecast</T>
        <polygon points={bandPoints} fill={wave} fillOpacity=".15" />
        <line x1={left} x2={right} y1={y(threshold)} y2={y(threshold)} stroke={signal} strokeWidth="1.8" strokeDasharray="7 4" />
        <T x={left + 6} y={y(threshold) - 6} tone="var(--lab-signal-ink, var(--warm))" weight={650}>review {threshold} °C</T>
        <line x1={x(start)} x2={x(59)} y1={y(centre(start))} y2={y(centre(59))} stroke={wave} strokeWidth="2.4" />
        <line x1={x(59)} x2={x(forecastEnd)} y1={y(centre(59))} y2={y(centre(forecastEnd))} stroke={wave} strokeWidth="2" strokeOpacity=".75" />
        {early !== null && late > early && <g>
          <line x1={x(early)} x2={x(late)} y1={y(threshold)} y2={y(threshold)} stroke={signal} strokeWidth="5" strokeOpacity=".55" strokeLinecap="round" />
        </g>}
        {projected && <g>
          <line x1={crossX} x2={crossX} y1={y(threshold)} y2={bottom} stroke={danger} strokeWidth="1.5" strokeDasharray="4 3" />
          <circle cx={crossX} cy={y(threshold)} r="5" fill={danger} stroke={plotFill} strokeWidth="2" />
          <T x={crossX > right - 70 ? crossX - 8 : crossX + 8} y={y(threshold) + 18} anchor={crossX > right - 70 ? 'end' : 'start'} tone={danger} weight={700}>
            day {fixed(fit.crossingDay, 0)}
          </T>
        </g>}
        {dailyMeans.map((value, index) => index < start
          ? <rect key={index} x={x(index) - 2.5} y={y(value) - 2.5} width="5" height="5" fill={plotFill} stroke={muted} />
          : <circle key={index} cx={x(index)} cy={y(value)} r="2.8" fill={secondary} />)}
      </>;
    }}
  </Axes>;
}

export function TrendLab({ initialDays, initialThreshold }) {
  const [days, setDays] = useState(initialDays);
  const [threshold, setThreshold] = useState(initialThreshold);
  const fit = fitTrend(dailyMeans, { days, limit: threshold });
  const crossing = fit.status === 'already-at-or-above' ? 'At or above at latest fitted day' : dayValue(fit.crossingDay);
  const tone = fit.status === 'already-at-or-above' ? 'danger' : fit.status === 'projected' && fit.crossingDay <= forecastEnd ? 'signal' : 'success';
  return <OpsLab>
    <PlotStage formula={`T(d) = ${fixed(fit.intercept, 2)} + ${fixed(fit.slope, 3)}·d`} status={`Crossing · ${crossing}`} tone={tone}
      captionLeft={`Fitted days ${60 - days}–59`} captionRight="Band: slope ± 2 standard errors">
      <TrendPlot fit={fit} days={days} threshold={threshold} />
    </PlotStage>
    <Legend items={[['Observed and fitted', secondary, 'marker'], ['Earlier observations (square)', muted, 'marker'],
      ['Model trend', wave], ['Slope sensitivity band', wave, 'band'], ['Decision threshold', signal, 'dashed'], ['Crossing day', danger, 'dotted']]} />
    <Controls>
      <Slider name="Days used in fit" min={10} max={60} value={days} format={value => value + ' days'} onChange={setDays} />
      <Slider name="Review threshold (°C)" min={22} max={32} value={threshold} format={value => value + ' °C'} onChange={setThreshold} />
    </Controls>
    <Metrics items={[
      ['Model slope', fixed(fit.slope, 3) + ' °C/day', 'primary'],
      ['Model residual spread', fixed(fit.residual, 3) + ' °C'],
      ['Model crossing', crossing, tone],
      ['Model slope sensitivity', fit.status === 'already-at-or-above' ? 'No forward window' : [fit.earliestDay, fit.latestDay].map(dayValue).join(' to ')],
    ]} />
    <Scope>Observed synthetic daily means · Model linear fit with a two-standard-error slope sensitivity · Decision review threshold.</Scope>
    <p className="lab-caption">Latest observed mean is on day 59. The plot ends at day {forecastEnd}. The band varies the rate about the mean of the fitted days and temperatures, and the thick threshold segment spans its earliest to latest crossing. It omits seasonal and calibration changes.</p>
    <Ledger label="Inspect daily means and fitted values" columns={['Day', 'Observed mean (°C)', 'Used in fit', 'Fitted mean (°C)']}
      rows={dailyMeans.map((value, day) => [day, fixed(value, 2), day >= 60 - days ? 'Yes' : 'No',
        day >= 60 - days ? fixed(fit.intercept + day * fit.slope, 2) : '—'])} />
  </OpsLab>;
}

const scenarioOptions = [['pointing', 'Pointing evidence'], ['battery', 'Battery and current evidence']];
const evidenceOptions = [['unknown', 'Unknown'], ['yes', 'Confirmed'], ['no', 'Contradicted']];
const evidenceLabel = value => value === true ? 'Yes' : value === false ? 'No' : 'Unknown';

// Signal and fault chain from spacecraft power to the ground receiver. `id` matches a model hypothesis.
const chain = [
  { key: 'battery', id: 'battery', name: 'Battery', role: 'cell fault' },
  { key: 'bus', id: null, name: 'Power bus', role: 'load shedding' },
  { key: 'pointing', id: 'pointing', name: 'Pointing', role: 'attitude error' },
  { key: 'plan', id: 'plan', name: 'Command load', role: 'short downlink' },
  { key: 'transmitter', id: 'transmitter', name: 'X-band TX', role: 'output power' },
  { key: 'station', id: 'station', name: 'Highmoor RX', role: 'receiver fault' },
];
const links = [['battery', 'bus'], ['bus', 'pointing'], ['bus', 'plan'], ['bus', 'transmitter'], ['pointing', 'transmitter'], ['plan', 'transmitter']];

function chainLayout(width) {
  if (width >= 540) {
    const pad = 14;
    const gap = 22;
    const w = Math.min(120, (width - 2 * pad - 4 * gap - 24) / 5);
    const h = 56;
    const total = 5 * w + 4 * gap + 24;
    const x0 = (width - total) / 2;
    const col = index => x0 + index * (w + gap) + (index === 4 ? 24 : 0);
    const mid = 104;
    return {
      w, h, height: 196, wide: true,
      at: { battery: [col(0), mid], bus: [col(1), mid], pointing: [col(2), mid - 38], plan: [col(2), mid + 38], transmitter: [col(3), mid], station: [col(4), mid] },
      craft: [col(0) - 8, 20, col(3) + w + 8 - (col(0) - 8), 168],
      ground: [col(4) - 8, 20, w + 16, 168],
    };
  }
  const pad = 10;
  const gap = 10;
  const half = (width - 2 * pad - 16 - gap) / 2;
  const single = Math.min(180, width - 2 * pad - 16);
  const h = 52;
  const rowY = index => 42 + index * (h + 18) + (index === 4 ? 30 : 0) + h / 2;
  const centre = (width - single) / 2;
  return {
    w: single, h, height: rowY(4) + h / 2 + 16, wide: false, half,
    at: {
      battery: [centre, rowY(0)], bus: [centre, rowY(1)], pointing: [pad + 8, rowY(2)], plan: [pad + 8 + half + gap, rowY(2)],
      transmitter: [centre, rowY(3)], station: [centre, rowY(4)],
    },
    craft: [pad, 18, width - 2 * pad, rowY(3) + h / 2 + 10 - 18],
    ground: [pad, rowY(4) - h / 2 - 10, width - 2 * pad, h + 20],
  };
}

function DiagnosisPlot({ consistent, split }) {
  return <SectionPlot height={width => chainLayout(width).height}
    label={'Spacecraft-to-ground signal and fault chain. Consistent with current evidence: ' +
      (consistent.length ? hypotheses.filter(item => consistent.includes(item.id)).map(item => item.label).join(', ') : 'none') + '.'}>
    {width => {
      const layout = chainLayout(width);
      const nodeWidth = key => !layout.wide && (key === 'pointing' || key === 'plan') ? layout.half : layout.w;
      const centreOf = key => [layout.at[key][0] + nodeWidth(key) / 2, layout.at[key][1]];
      const edge = (from, to) => {
        const [ax, ay] = centreOf(from);
        const [bx, by] = centreOf(to);
        if (layout.wide) {
          const x1 = layout.at[from][0] + nodeWidth(from);
          const x2 = layout.at[to][0];
          return `M${x1} ${ay}C${(x1 + x2) / 2} ${ay} ${(x1 + x2) / 2} ${by} ${x2 - 6} ${by}`;
        }
        const y1 = ay + layout.h / 2;
        const y2 = by - layout.h / 2;
        return `M${ax} ${y1}C${ax} ${(y1 + y2) / 2} ${bx} ${(y1 + y2) / 2} ${bx} ${y2 - 6}`;
      };
      const [tx, ty] = centreOf('transmitter');
      const [rx, ry] = centreOf('station');
      const linkStart = layout.wide ? [layout.at.transmitter[0] + layout.w, ty] : [tx, ty + layout.h / 2];
      const linkEnd = layout.wide ? [layout.at.station[0] - 6, ry] : [rx, ry - layout.h / 2 - 6];
      const wavePath = (() => {
        const [x1, y1] = linkStart;
        const [x2, y2] = linkEnd;
        const n = 6;
        let d = `M${x1} ${y1}`;
        for (let k = 1; k <= n; k++) {
          const px = x1 + (x2 - x1) * k / n;
          const py = y1 + (y2 - y1) * k / n;
          const off = (k % 2 ? 4 : -4);
          d += layout.wide ? `Q${x1 + (x2 - x1) * (k - 0.5) / n} ${y1 + off} ${px} ${py}` : `Q${x1 + off} ${y1 + (y2 - y1) * (k - 0.5) / n} ${px} ${py}`;
        }
        return d;
      })();
      return <>
        <rect x={layout.craft[0]} y={layout.craft[1]} width={layout.craft[2]} height={layout.craft[3]} rx="10" fill="none" stroke={axis} strokeDasharray="5 4" />
        <T x={layout.craft[0] + 8} y={layout.craft[1] + 14} size={10} weight={700}>LARKSPUR SPACECRAFT</T>
        <rect x={layout.ground[0]} y={layout.ground[1]} width={layout.ground[2]} height={layout.ground[3]} rx="10" fill="none" stroke={axis} strokeDasharray="5 4" />
        <T x={layout.ground[0] + 8} y={layout.ground[1] + 14} size={10} weight={700}>GROUND</T>
        {links.map(([from, to]) => <g key={from + to}>
          <path d={edge(from, to)} fill="none" stroke={axis} strokeWidth="1.6" />
          <path d={layout.wide
            ? `M${layout.at[to][0]} ${centreOf(to)[1]}l-7 -4v8Z`
            : `M${centreOf(to)[0]} ${layout.at[to][1] - layout.h / 2}l-4 -7h8Z`} fill={axis} />
        </g>)}
        <path d={wavePath} fill="none" stroke={wave} strokeWidth="2" />
        <path d={layout.wide ? `M${layout.at.station[0]} ${ry}l-7 -4v8Z` : `M${rx} ${ry - layout.h / 2}l-4 -7h8Z`} fill={wave} />
        <T x={(linkStart[0] + linkEnd[0]) / 2 + (layout.wide ? 0 : 10)} y={layout.wide ? ty - 10 : (linkStart[1] + linkEnd[1]) / 2 + 4}
          anchor={layout.wide ? 'middle' : 'start'} tone={wave} weight={650}>X-band</T>
        {chain.map(node => {
          const [nx, ny] = layout.at[node.key];
          const w = nodeWidth(node.key);
          const top = ny - layout.h / 2;
          const fits = node.id && consistent.includes(node.id);
          const out = node.id && !fits;
          const tone = !node.id ? axis : fits ? wave : danger;
          const hint = node.id && fits && split ? split[node.id] : null;
          return <g key={node.key}>
            <rect x={nx} y={top} width={w} height={layout.h} rx="7" fill={fits ? wave : cardFill} fillOpacity={fits ? 0.14 : 1}
              stroke={tone} strokeWidth={fits ? 2 : 1.2} strokeDasharray={out ? '4 3' : undefined} />
            <T x={nx + w / 2} y={top + 17} anchor="middle" tone={out ? muted : ink} weight={700}>{node.name}</T>
            {out && <line x1={nx + w / 2 - textWidth(node.name) / 2 - 2} x2={nx + w / 2 + textWidth(node.name) / 2 + 2} y1={top + 13} y2={top + 13} stroke={danger} strokeWidth="1.4" />}
            <T x={nx + w / 2} y={top + 32} anchor="middle" size={10} tone={!node.id ? muted : fits ? wave : danger} weight={600}>
              {!node.id ? 'shared path' : fits ? 'consistent' : 'ruled out'}
            </T>
            {hint && <T x={nx + w / 2} y={top + 46} anchor="middle" size={10} tone="var(--lab-signal-ink, var(--warm))" weight={650}>{hint}</T>}
            {!hint && <T x={nx + w / 2} y={top + 46} anchor="middle" size={10}>{node.role}</T>}
          </g>;
        })}
      </>;
    }}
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
  const split = next ? Object.fromEntries(hypotheses.filter(item => result.consistent.includes(item.id)).map(item =>
    [item.id, item.expects[next.id] === true ? 'stays if yes' : item.expects[next.id] === false ? 'stays if no' : null])) : null;
  const changeEvidence = (id, value) => setObservations(previous => {
    const changed = { ...previous };
    if (value === 'unknown') delete changed[id];
    else changed[id] = value === 'yes';
    return changed;
  });
  const count = result.consistent.length;
  return <OpsLab>
    <PlotStage formula={`${Object.keys(observations).length} of ${evidenceItems.length} observations checked`}
      status={count === 0 ? 'No cause survives' : count === 1 ? '1 cause consistent' : `${count} causes consistent`}
      tone={count === 0 ? 'danger' : count === 1 ? 'success' : 'signal'}
      captionLeft={next ? `Suggested next: ${next.label}` : 'No remaining observation splits the candidates'}
      captionRight="Dashed red = ruled out">
      <DiagnosisPlot consistent={result.consistent} split={split} />
    </PlotStage>
    <Controls>
      <Select name="Evidence case" options={scenarioOptions} value={scenario} onChange={value => { setScenario(value); setObservations({}); }} />
      <button className="button ops-action" type="button" disabled={!suggested} onClick={() =>
        changeEvidence(suggested.id, anomalyScenarios[scenario][suggested.id] ? 'yes' : 'no')}>
        Reveal next case observation
      </button>
    </Controls>
    <div className="ops-evidence-group">
      <ControlGroup title="Evidence checklist">
        {evidenceItems.map(item => <div key={item.id} className="ops-evidence" data-suggested={item.id === next?.id || undefined}>
          {item.id === next?.id && <span className="ops-suggest-tag" aria-hidden="true">Suggested next</span>}
          <Select name={item.label} options={evidenceOptions}
            value={observations[item.id] === undefined ? 'unknown' : observations[item.id] ? 'yes' : 'no'}
            onChange={value => changeEvidence(item.id, value)} />
        </div>)}
      </ControlGroup>
    </div>
    <Metrics items={[
      ['Observed claims checked', Object.keys(observations).length + ' of ' + evidenceItems.length],
      ['Model consistent causes', count, count === 0 ? 'danger' : count === 1 ? 'success' : 'signal'],
      ['Model suggested discriminator', next?.label ?? 'No remaining split', next ? 'signal' : undefined],
      ['Decision in the exercise', decision, 'primary'],
    ]} />
    <Scope>Observed confirmed or contradicted synthetic evidence · Model five single-fault signatures · Decision next test and recovery hold.</Scope>
    <p className="lab-caption">A manual selection overrides the case for that observation. The suggested test separates the remaining candidates most evenly, and each consistent block shows whether it survives a yes or a no. The rules omit interacting faults and measurement errors. An explanation that survives needs separate confirmation.</p>
    <Ledger label="Inspect evidence and model signatures" columns={['Observation claim', 'Your evidence', ...hypotheses.map(item => item.label)]}
      rows={evidenceItems.map(item => [item.label, evidenceLabel(observations[item.id]), ...hypotheses.map(hypothesis => evidenceLabel(hypothesis.expects[item.id]))])} />
  </OpsLab>;
}
