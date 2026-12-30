import React, { useMemo, useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow } from '../../../components/lab/FigureKit.jsx';
import { PlotStage, StagePair } from '../../../components/lab/LabBench.jsx';
import { Bench, Label, Playback, Schematic, Trace, tone, usePlayhead } from '../../../components/lab/Apparatus.jsx';
import { vibrationSum } from './models.js';

const seconds = Array.from({ length: 101 }, (_, i) => i / 100);
const traces = [
  { key: 'first', name: 'First', tone: tone.blue, pattern: 'dotted' },
  { key: 'second', name: 'Second', tone: tone.teal, pattern: 'dashed' },
  { key: 'sum', name: 'Sum', tone: tone.lime, pattern: 'solid' },
];
const mm = value => (Math.abs(value) < 0.005 ? 0 : value).toFixed(2) + ' mm';

function VectorSum({ result, time, phase }) {
  const real = result.sample(time);
  // A quarter-cycle delay gives the sine component of each cosine.
  const imag = result.sample(time - 0.25);
  const x = key => 146 + real[key] * 29;
  const y = key => 139 - imag[key] * 29;
  const angle = time * 2 * Math.PI;
  // Offset the return arrow perpendicular to the first at cancellation.
  const gap = result.phaseDegrees === null ? 10 : 0;
  const arcTip = a => [x('first') + 27 * Math.cos(a), y('first') - 27 * Math.sin(a)];
  return <Schematic width={370} height={280} label={'Head-to-tail vectors at ' + time.toFixed(2) +
    ' s. Horizontal sum ' + mm(real.sum) + '.'}>
    {[58, 116].map(r => <circle key={r} cx="146" cy="139" r={r} stroke={tone.grid} fill="none" />)}
    <path d="M16 139H276 M146 9V269" stroke={tone.axis} strokeDasharray="3 4" />
    {phase !== 0 && <>
      <path d={'M' + arcTip(angle) + ' A27 27 0 0 ' + (phase > 0 ? 0 : 1) + ' ' + arcTip(angle + phase * Math.PI / 180)}
        fill="none" stroke={tone.muted} strokeWidth="2" />
      <path d={'M' + x('first') + ' ' + y('first') + 'L' + arcTip(angle)} stroke={tone.muted} strokeDasharray="2 3" />
    </>}
    <path d={'M' + x('sum') + ' ' + y('sum') + 'V139'} stroke={tone.lime} strokeWidth="2" strokeDasharray="4 4" />
    <Arrow x1={146} y1={139} x2={x('sum')} y2={y('sum')} width={5} head={Math.min(12, result.magnitude * 18)} color={tone.lime} />
    <Arrow x1={146} y1={139} x2={x('first')} y2={y('first')} width={3} head={11} dashed="2 3" color={tone.blue} />
    <g transform={`translate(${gap * Math.sin(angle)} ${gap * Math.cos(angle)})`}>
      <Arrow x1={x('first')} y1={y('first')} x2={x('sum')} y2={y('sum')} width={3} head={11} dashed="7 4" color={tone.teal} />
    </g>
    <circle cx={x('sum')} cy={139} r="5" fill={tone.lime} stroke={tone.plot} strokeWidth="2" />
    <Label x={362} y={24} anchor="end" size={15}>At {time.toFixed(2)} s</Label>
    {traces.map(({ key, name, tone: fill }, i) => <g key={key}>
      <Label x={362} y={58 + 76 * i} anchor="end" size={16} fill={fill}>{name}</Label>
      <Label x={362} y={80 + 76 * i} anchor="end" size={15}>{mm(real[key])}</Label>
    </g>)}
  </Schematic>;
}

export default function PhasorLab() {
  const [phase, setPhase] = useState(60);
  const clock = usePlayhead({ duration: 1, rate: 0.125, step: 0.05 });
  const result = useMemo(() => vibrationSum(phase), [phase]);
  const lines = useMemo(() => {
    const samples = seconds.map(result.sample);
    return traces.map(t => ({ ...t, data: seconds.map((s, i) => [s, samples[i][t.key]]) }));
  }, [result]);
  const cancelled = result.phaseDegrees === null;
  const sample = result.sample(clock.time);
  return <Bench controls={<Slider name="Relative phase (°)" value={phase} min={-180} max={180} step={5}
    format={value => value + '°'} onChange={setPhase} />}
    metrics={[
      ['Sum peak', mm(result.magnitude)],
      ['Sum phase', cancelled ? 'Undefined' : result.phaseDegrees.toFixed(1) + '°'],
    ]}
    takeaway={cancelled ? 'The arrows cancel at every instant. The gap between them is only for clarity. The zero vector has no phase.' :
      'The horizontal components add to ' + mm(sample.sum) + ' now. The length of the sum arrow gives the peak, ' + mm(result.magnitude) + '.'}
    notes="Each vibration peaks at 2 mm and turns once per second. Playback slows the cycle eightfold. The model adds both contributions linearly at one measurement point.">
    <StagePair>
      <PlotStage formula="Head to tail" status={'Δφ = ' + phase + '°'} captionLeft="Values show horizontal displacement now. The rings mark peaks of 2 and 4 mm.">
        <VectorSum result={result} time={clock.time} phase={phase} />
      </PlotStage>
      <PlotStage formula="x = x₁ + x₂" status={cancelled ? 'Cancellation' : mm(sample.sum)}>
        <Trace label="Two vibration contributions and their sum over one second" xLabel="Time (s)" yLabel="Displacement (mm)"
          xRange={[0, 1]} yRange={[-4, 4]} xTicks={[0, 0.25, 0.5, 0.75, 1]} yTicks={[-4, -2, 0, 2, 4]}
          cursor={clock.time} lines={lines}
          markers={[{ at: [clock.time, sample.sum], tone: tone.lime }]} />
      </PlotStage>
    </StagePair>
    <Playback playhead={clock} readout={clock.time.toFixed(2) + ' s'} />
  </Bench>;
}
