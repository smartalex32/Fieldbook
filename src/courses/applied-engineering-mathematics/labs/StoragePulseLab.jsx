import React, { useMemo, useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow } from '../../../components/lab/FigureKit.jsx';
import { PlotStage, StagePair } from '../../../components/lab/LabBench.jsx';
import { Bench, Label, Playback, Schematic, Trace, tone, usePlayhead } from '../../../components/lab/Apparatus.jsx';
import { basin, screeningLimits, storagePulse } from './models.js';

const depth = { key: 'depth', label: 'Depth (m)', ticks: [0, 0.5, 1, 1.5, 2], unit: 'm' };
const discharge = { key: 'discharge', label: 'Outflow (m³/s)', ticks: [0, 0.2, 0.4, 0.6, 0.8], unit: 'm³/s' };
const seconds = Array.from({ length: 121 }, (_, i) => i * 7.5);

function Basin({ curves, inflow, time }) {
  const filling = time < basin.pulseDuration;
  const compared = curves.length > 1;
  return <Schematic width={360} height={compared ? 210 : 165} label={'Basin section at ' + time.toFixed(0) + ' seconds. ' +
    curves.map(c => c.name + ' depth ' + c.now.depth.toFixed(4) + ' m, flow ' + c.now.discharge.toFixed(3) + ' m³/s').join('. ')}>
    <Label x={9} y={21} anchor="start" size={16}>{filling ? 'Inflow ' + inflow.toFixed(2) + ' m³/s' : 'Inflow off'}</Label>
    <Label x={351} y={21} anchor="end" size={16}>Outlet flow (m³/s)</Label>
    <Arrow x1={31} y1={31} x2={31} y2={60} color={filling ? tone.blue : tone.grid} head={10} width={3} />
    <path d="M8 37V125H172V37" fill="none" stroke={tone.ink} strokeWidth="2.5" />
    {compared && <path d="M8 77H172 M283 36V122" stroke={tone.signal} strokeDasharray="3 3" strokeWidth="2" />}
    {curves.map(({ name, now, tone: ink, pattern }, i) => {
      const left = compared ? 10 + i * 81 : 10;
      const y = 125 - now.depth * 40;
      const bar = 58 + i * 46;
      return <g key={name}>
        <rect x={left} y={y} width={compared ? 79 : 160} height={125 - y} fill={ink} fillOpacity=".3" />
        <path d={'M' + left + ' ' + y + 'h' + (compared ? 79 : 160)} stroke={ink} strokeWidth="3"
          strokeDasharray={pattern === 'dashed' ? '6 3' : undefined} />
        <Label x={left + (compared ? 39 : 80)} y={146} size={14}>{now.depth.toFixed(4)} m</Label>
        <path d={'M215 ' + bar + 'h136'} stroke={tone.grid} strokeWidth="9" />
        <path d={'M215 ' + bar + 'h' + now.discharge * 170} stroke={ink} strokeWidth="9" />
        <Label x={215} y={bar - 10} anchor="start" size={15}>{name}</Label>
        <Label x={351} y={bar - 10} anchor="end" size={15}>{now.discharge.toFixed(3)}</Label>
        {compared && <Label x={left + 39} y={166} fill={ink} size={15}>{name}</Label>}
      </g>;
    })}
    <Label x={215} y={compared ? 137 : 88} anchor="start" size={14}>0</Label>
    <Label x={351} y={compared ? 137 : 88} anchor="end" size={14}>0.80</Label>
    <Arrow x1={174} y1={116} x2={206} y2={116} color={tone.muted} />
    {compared && <>
      <path d="M12 191H44" stroke={tone.signal} strokeDasharray="3 3" strokeWidth="2" />
      <Label x={52} y={196} anchor="start" size={15}>Limits at 1.20 m and 0.40 m³/s</Label>
    </>}
  </Schematic>;
}

function ResponsePlot({ signal, curves, time }) {
  const { key, label, ticks, unit } = signal;
  const capTime = curves[1]?.model.capTime;
  const limits = [{ value: basin.pulseDuration, vertical: true, tone: tone.muted, pattern: 'dotted' }];
  if (curves.length > 1) limits.push({ value: screeningLimits[key], tone: tone.signal, name: screeningLimits[key].toFixed(2) + ' ' + unit + ' limit' });
  return <PlotStage formula={key === 'depth' ? 'Water level' : 'Discharge'} status={curves.map(c => c.now[key].toFixed(key === 'depth' ? 4 : 3)).join(' / ') + ' ' + unit}>
    <Trace label={label + ' during the inflow pulse and drawdown'} xLabel="Time (s)" yLabel={label}
      xRange={[0, 900]} yRange={[0, ticks.at(-1)]} xTicks={[0, 150, 300, 450, 600, 750, 900]}
      compactXTicks={[0, 300, 600, 900]} yTicks={ticks} cursor={time} limits={limits}
      lines={curves.map(c => ({ ...c, data: c.samples.map(([t, point]) => [t, point[key]]) }))}
      markers={curves.map(c => ({ at: [time, c.now[key]], tone: c.tone }))}
      overlay={(x, y) => capTime != null &&
        [capTime, curves[1].model.releaseTime].map((t, i) => (
          <rect key={i} x={x(t) - 4} y={y(curves[1].model.sample(t)[key]) - 4} width="8" height="8" fill={tone.lime} />
        ))} />
  </PlotStage>;
}

function peakCheck(model) {
  const margin = screeningLimits.depth - model.peakDepth;
  const flow = model.peakDischarge - screeningLimits.discharge;
  return Math.abs(margin).toFixed(4) + ' m ' + (margin < 0 ? 'above' : 'below') + ' the depth limit, ' +
    (flow === 0 ? 'at the flow limit' : Math.abs(flow).toFixed(3) + ' m³/s ' + (flow > 0 ? 'above' : 'below') + ' the flow limit');
}

export default function StoragePulseLab({ compareCap = false }) {
  const [inflow, setInflow] = useState(0.5);
  const [coefficient, setCoefficient] = useState(0.5);
  const clock = usePlayhead({ duration: 900, rate: 60, step: 30, initial: basin.pulseDuration });
  const curves = useMemo(() => {
    const alternatives = [{ name: 'Linear', tone: tone.blue, pattern: 'solid', capped: false }];
    if (compareCap) alternatives.push({ name: 'Capped', tone: tone.teal, pattern: 'dashed', capped: true });
    return alternatives.map(c => {
      const model = storagePulse({ inflow, coefficient, capped: c.capped });
      const times = model.capTime === null ? seconds : [...seconds, model.capTime, model.releaseTime].sort((a, b) => a - b);
      return { ...c, model, samples: times.map(t => [t, model.sample(t)]) };
    });
  }, [inflow, coefficient, compareCap]);
  const series = curves.map(c => ({ ...c, now: c.model.sample(clock.time) }));
  const capTime = curves[1]?.model.capTime;
  return <Bench controls={<>
      <Slider name="Pulse inflow (m³/s)" value={inflow} min={0.2} max={0.8} step={0.05}
        format={value => value.toFixed(2) + ' m³/s'} onChange={setInflow} />
      <Slider name="Outlet coefficient (m²/s)" value={coefficient} min={0.25} max={1} step={0.05}
        format={value => value.toFixed(2) + ' m²/s'} onChange={setCoefficient} />
    </>}
    metrics={curves.flatMap(({ name, model }) => [
      [name + ' peak depth', model.peakDepth.toFixed(4) + ' m'],
      [name + ' peak outflow', model.peakDischarge.toFixed(3) + ' m³/s'],
    ])}
    takeaway={compareCap ? 'The linear outlet peaks ' + peakCheck(curves[0].model) + '. The capped outlet peaks ' + peakCheck(curves[1].model) + '.' :
      'After inflow stops, the depth falls to about 37% of its peak in ' + (basin.area / coefficient).toFixed(0) + ' s. A weaker outlet takes longer to drain.'}
    notes="The basin starts at 0.20 m over 100 m². The outlet coefficient (m²/s) times depth (m) gives linear flow (m³/s). The dotted vertical line marks shutoff at 300 s. The model omits overflow, infiltration and downstream backwater.">
    <PlotStage formula="A · dh/dt = inflow − outflow" status={clock.time < basin.pulseDuration ? 'Inflow on' : 'Inflow off'}
      captionLeft={compareCap && (capTime === null ? 'The cap never binds, so the traces coincide.' :
        'Squares mark the start and end of the cap at ' + capTime.toFixed(1) + ' and ' + curves[1].model.releaseTime.toFixed(1) + ' s. The two sections compare alternative outlets.')}>
      <Basin curves={series} inflow={inflow} time={clock.time} />
      <Playback playhead={clock} readout={clock.time.toFixed(0) + ' s'} />
    </PlotStage>
    <StagePair>
      <ResponsePlot signal={depth} curves={series} time={clock.time} />
      <ResponsePlot signal={discharge} curves={series} time={clock.time} />
    </StagePair>
  </Bench>;
}
