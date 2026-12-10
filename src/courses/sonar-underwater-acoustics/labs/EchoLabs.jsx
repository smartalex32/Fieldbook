import React, { useMemo, useState } from 'react';
import { Axes, Legend, Metrics, Slider, color, fixed } from '../../../components/lab/PlotKit.jsx';
import { DataTable, Line, Select, units } from './LabControls.jsx';
import { echoTrace, rayPresets, sonarBudget, surveyOrders, swathErrors, swathReconstruction, transmissionLoss } from './models.js';

const rose = 'var(--chart-rose, var(--chart-warning))';

export function EchoLab({ initialMethod = 'matched' }) {
  const [depth, setDepth] = useState(20);
  const [pulseMs, setPulseMs] = useState(0.5);
  const [noiseRms, setNoiseRms] = useState(0.08);
  const [method, setMethod] = useState(initialMethod);
  const [assumedSpeed, setAssumedSpeed] = useState(1500);
  const [school, setSchool] = useState(true);
  const result = echoTrace({ depth, pulseMs, noiseRms, method, assumedSpeed, school });
  const { step, envelope, filtered, bottomTime, schoolTime, captureEnd, bottomCaptured,
    detectedTime, reportedDepth, depthError, resolution, snrDb } = result;
  const xMax = Math.ceil((envelope.length - 1) * step * 1000 / 10) * 10;
  const yMax = Math.max(1.5, Math.ceil(2 * Math.max(...envelope)) / 2);
  const mark = (name, seconds, tone, x, y) => <g key={name}>
    <line x1={x(seconds * 1000)} x2={x(seconds * 1000)} y1={y(0)} y2={y(yMax)} stroke={tone} strokeDasharray="5 4" />
  </g>;
  const rows = [
    ...(school ? [['School arrival', schoolTime, 'Synthetic truth']] : []),
    ['Bottom arrival', bottomTime, bottomCaptured ? 'Synthetic truth' : 'Outside the complete capture window'],
    ['Detector pick', detectedTime, reportedDepth == null ? 'No pick' : fixed(reportedDepth, 3) + ' m reported'],
  ];
  return <div className="extra-lab">
    <div className="sonar-controls">
      <Slider name="True depth below head" min={5} max={200} step={5} value={depth} onChange={setDepth} format={units('m')} />
      <Slider name="Pulse duration" min={0.1} max={3} step={0.1} value={pulseMs} onChange={setPulseMs} format={units('ms')} />
      <Slider name="Noise relative to bottom echo" min={0} max={0.5} step={0.01} value={noiseRms} onChange={setNoiseRms} />
      <Slider name="Assumed sound speed" min={1450} max={1550} value={assumedSpeed} onChange={setAssumedSpeed} format={units('m/s')} />
      <Select name="Detector" value={method} onChange={setMethod} options={[[ 'matched', 'Pulse-matched envelope peak' ], [ 'threshold', 'First threshold crossing' ]]} />
      <label><input type="checkbox" checked={school} onChange={event => setSchool(event.target.checked)} /> Include fish school echo</label>
    </div>
    <Axes responsive label="Recorded envelope, pulse-matched scores and echo pick through time"
      xLabel="Elapsed time (ms)" yLabel="Relative amplitude" xDomain={[0, xMax]} yDomain={[0, yMax]}
      xTicks={[0, xMax / 4, xMax / 2, 3 * xMax / 4, xMax]} yTicks={[0, 0.5, 1, yMax]}>
      {(x, y) => <>
        <Line rows={envelope.map((v, index) => [index * step * 1000, v])} x={x} y={y} stroke={color.muted} />
        {method === 'matched'
          ? <Line rows={filtered.map((v, index) => [index * step * 1000, v])} x={x} y={y} stroke={color.lime} />
          : <line x1={x(0)} x2={x(xMax)} y1={y(0.5)} y2={y(0.5)} stroke={color.amber} strokeDasharray="2 3" />}
        {bottomTime <= captureEnd && mark('Bottom', bottomTime, color.blue, x, y)}
        {detectedTime != null && <circle cx={x(detectedTime * 1000)}
          cy={y((method === 'matched' ? filtered : envelope)[Math.round(detectedTime / step)])} r="5" fill={color.teal} stroke="var(--plot)" />}
      </>}
    </Axes>
    <Legend items={[[ 'Envelope (thin)', color.muted ], [method === 'matched' ? 'Matched score (solid)' : 'Threshold (dotted)', method === 'matched' ? color.lime : color.amber],
      [ 'True bottom arrival (dashed)', color.blue ], [ 'Detector pick (dot)', color.teal ]]} />
    <Metrics items={[
      ['Reported depth below head', reportedDepth == null ? 'No pick' : fixed(reportedDepth, 3) + ' m'],
      ['Bottom pulse capture', bottomCaptured ? 'Complete' : 'Truncated · no sounding'],
      ['Depth bias', depthError == null ? '—' : fixed(depthError, 3) + ' m'],
      ['Pulse range resolution', fixed(resolution, 3) + ' m'],
      ['Input bottom-to-noise ratio', noiseRms === 0 ? 'No added noise' : fixed(snrDb, 1) + ' dB'],
    ]} />
    <DataTable title="Inspect echo times" columns={['Event', 'Time (ms)', 'Interpretation']}
      rows={rows.map(([name, seconds, description]) => [name, seconds == null ? '—' : fixed(1000 * seconds, 3), description])} />
    <p className="lab-caption">True speed is 1500 m/s over a flat bottom. Samples are spaced 0.05 ms apart, with at most 6000 samples. Seeded noise and a rectangular envelope approximate the returns. Both detectors ignore the first 2 ms. A clipped capture can contain earlier echoes with no valid bottom sounding.</p>
  </div>;
}

const profiles = ['constant', 'mixed', 'summer', 'duct'];

export function SwathLab({ initialError = 'uniform' }) {
  const [depth, setDepth] = useState(20);
  const [speedBias, setSpeedBias] = useState(14);
  const [halfAngleDeg, setHalfAngleDeg] = useState(55);
  const [sourceLevel, setSourceLevel] = useState(210);
  const [order, setOrder] = useState('order1a');
  const [preset, setPreset] = useState('summer');
  const [errorType, setErrorType] = useState(initialError);
  const result = useMemo(() => swathReconstruction({ depth, speedBias, halfAngleDeg, preset, order, errorType }),
    [depth, speedBias, halfAngleDeg, preset, order, errorType]);
  const { rows, allowed, surfaceSpeed, outer, worst, nadir, pass } = result;
  const axesDepth = Math.max(1, Math.ceil(2 * Math.max(Math.abs(worst.error), allowed)) / 2);
  const across = Math.max(5, Math.ceil(Math.max(...rows.flatMap(row => [Math.abs(row.trueAcross ?? 0), Math.abs(row.estimatedAcross ?? 0)])) / 5) * 5);
  const echoes = rows.map(row => {
    if (!row.hitBottom) return { ...row, slant: null, excess: null };
    // Effective range proxy for the documented constant-speed loss comparison.
    const slant = row.twoWayTime * surfaceSpeed / 2;
    const loss = transmissionLoss({ range: slant, frequencyKHz: 100 });
    return {
      ...row, slant,
      excess: sonarBudget({ mode: 'active', sourceLevel, transmissionLoss: loss.total, targetStrength: -10,
        noiseLevel: 60, directivityIndex: 15, detectionThreshold: 10 }).signalExcess,
    };
  });
  const completed = rows.filter(row => row.error != null);
  const screen = completed.length < rows.length ? 'Incomplete swath' : pass ? 'Within limit' : 'Exceeds limit';
  const reading = (number, digits = 2, unit = '') => number == null ? '—' : fixed(number, digits) + unit;

  return <div className="extra-lab">
    <div className="sonar-controls">
      <Slider name="True seabed depth below surface" min={10} max={100} step={5} value={depth} onChange={setDepth} format={units('m')} />
      <Select name="Reconstruction assumption" value={errorType} onChange={setErrorType} options={Object.entries(swathErrors)} />
      {errorType !== 'uniform' && <Select name="True profile" value={preset} onChange={setPreset}
        options={profiles.map(key => [key, rayPresets[key].label])} />}
      {errorType !== 'no-cast' && <Slider name="Assumed speed bias" min={-30} max={30} step={2} value={speedBias} onChange={setSpeedBias} format={units('m/s')} />}
      <Slider name="Outer beam angle from vertical" min={15} max={65} step={5} value={halfAngleDeg} onChange={setHalfAngleDeg}
        format={value => '±' + value + '°'} />
      <Slider name="Source level" min={180} max={225} step={5} value={sourceLevel} onChange={setSourceLevel} format={units('dB re 1 µPa·m')} />
      <Select name="IHO S-44 Edition 6.2.0 survey order" value={order} onChange={setOrder}
        options={Object.entries(surveyOrders).map(([key, entry]) => [key, entry.label])} />
    </div>
    <Axes responsive label="Depth-downward swath comparing true and reconstructed seabed with a vertical tolerance band"
      xLabel="Cross-track offset (m)" yLabel="Depth below surface (m ↓)"
      xDomain={[-across, across]} yDomain={[depth + axesDepth, depth - axesDepth]}
      xTicks={[-across, 0, across]} yTicks={[depth - axesDepth, depth, depth + axesDepth]}>
      {(x, y) => <>
        <rect x={x(-across)} y={y(depth - allowed)} width={x(across) - x(-across)}
          height={y(depth + allowed) - y(depth - allowed)} fill={color.amber} opacity="0.18" />
        <Line rows={[[-across, depth], [across, depth]]} x={x} y={y} stroke={color.teal} />
        {rows.slice(1).map((row, index) => {
          const prior = rows[index];
          return row.error == null || prior.error == null ? null : <Line key={row.beam}
            rows={[[prior.estimatedAcross, prior.estimatedDepth], [row.estimatedAcross, row.estimatedDepth]]}
            x={x} y={y} stroke={rose} dash="6 4" />;
        })}
      </>}
    </Axes>
    <Axes responsive label="Absolute depth bias by beam angle and the selected vertical allowance"
      xLabel="Beam angle from vertical (°)" yLabel="Absolute depth bias (m)" xDomain={[0, halfAngleDeg]}
      yDomain={[0, axesDepth]} xTicks={[0, halfAngleDeg / 2, halfAngleDeg]} yTicks={[0, axesDepth / 2, axesDepth]}>
      {(x, y) => <>
        {completed.filter(row => row.beam >= 0).map(row => <circle key={row.beam}
          cx={x(row.beam)} cy={y(Math.abs(row.error))} r="3" fill={rose} />)}
        <line x1={x(0)} x2={x(halfAngleDeg)} y1={y(allowed)} y2={y(allowed)} stroke={color.amber} strokeDasharray="2 3" />
      </>}
    </Axes>
    <Legend items={[[ 'True bed (solid)', color.teal ], [ 'Reconstructed depth (dashed) or bias (dots)', rose ], [ 'Vertical limit (band or dotted)', color.amber ]]} />
    <Metrics items={[
      ['Nadir two-way time', fixed(nadir.twoWayTime * 1000, 3) + ' ms'],
      ['Outer beam depth bias', outer.error == null ? outer.reason : reading(outer.error, 3, ' m')],
      ['Maximum vertical allowance at 95%', fixed(allowed, 3) + ' m'],
      ['Isolated bias screen for these beams', screen],
      ['Active echo excess at nadir', reading(echoes[Math.floor(echoes.length / 2)].excess, 1, ' dB')],
    ]} />
    <DataTable title="Inspect reconstructed beam depths and echo excess" columns={['Beam (°)', 'Time (ms)', 'Effective range (m)', 'Reconstructed depth (m)', 'Depth bias (m)', 'Echo excess (dB)', 'Availability']}
      rows={echoes.map(row => [fixed(row.beam, 1), reading(row.twoWayTime == null ? null : row.twoWayTime * 1000),
        reading(row.slant), reading(row.estimatedDepth, 3), reading(row.error, 3), reading(row.excess, 1), row.reason ?? 'Sounding'])} />
    <p className="lab-caption">The head is 1 m below a still surface over a flat bed. The screen uses true water depth as a stand-in for reduced depth and compares a single bias with the S-44 total vertical uncertainty allowance. Survey compliance needs the full uncertainty and coverage evidence. The illustrative 100 kHz echo budget uses time and surface speed for a range proxy, reflector strength −10 dB, noise 60 dB re 1 µPa, directivity 15 dB and required margin 10 dB.</p>
  </div>;
}
