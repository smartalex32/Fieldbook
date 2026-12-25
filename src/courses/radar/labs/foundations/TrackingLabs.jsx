import React, { useMemo, useState } from 'react';
import { assign, estimates, gateDistance, pairCost, rangeResponse, resolution, SCAN, SCANS, trackBuoy } from './tracking-models.js';
import { Area, c, ChipToggle, ControlGroup, Curve, Dots, Drawing, evenScale, FigurePlot, Guide, inUnit, Key, Lab, Legend, Line, Mark, Metrics, Playback, PlotStage, samples, Segmented, Select, show, signed, Slider, Step, tone, usePlayhead } from './parts.jsx';

const hill = (at, sd) => x => Math.exp(-((x - at) ** 2) / (2 * sd * sd)) / sd;

export function TrackingLab() {
  const [trust, setTrust] = useState(6);
  const [change, setChange] = useState(0.2);
  const [gap, setGap] = useState(false);
  const clock = usePlayhead({ duration: (SCANS - 1) * SCAN, rate: 6, step: SCAN, initial: 6 * SCAN });
  const run = useMemo(() => trackBuoy({ trust, change, gap }), [trust, change, gap]);
  const k = Math.min(SCANS - 1, Math.floor(clock.time / SCAN + 1e-6)); const now = run.scans[k]; const past = run.scans.slice(0, k + 1);
  const sd = Math.sqrt(now.predictionVariance); const after = Math.sqrt(now.variance); const seen = now.reading !== null;
  const curves = [['prediction', hill(0, sd), tone.truth, '7 4'], ...(seen ? [['reading', hill(now.innovation, trust), tone.echo], ['new estimate', hill(now.gain * now.innovation, after), c.ink]] : [])];
  const reach = run.scans.some(s => Math.abs(s.innovation ?? 0) > 40) ? 90 : 45;
  const top = 1 / Math.min(sd, after, seen ? trust : Infinity);
  return <Lab caption="The buoy drifts away at 2 m/s and turns back after 36 s at 1 m/s. The errors of the readings are a fixed sample with a scatter of 6 m. The filter does not know about the turn. In the lower chart the highest curve always fills the same height.">
    <PlotStage formula="Distance of the buoy over time" status={`scan ${k + 1} of ${SCANS}`}><Drawing height={300} label={`At ${now.time} seconds the prediction is ${show(now.prediction, 0)} metres, ${seen ? `the reading ${show(now.reading, 0)} metres and the estimate ${show(now.estimate, 0)} metres` : 'there is no reading, and the estimate stays at the prediction'}. The true distance is ${show(now.truth, 0)} metres.`}>{w => <FigurePlot x={48} y={32} w={w - 64} h={214} xDomain={[0, 72]} yDomain={[60, 230]} xTicks={[0, 18, 36, 54, 72]} yTicks={[100, 150, 200]} yLabel="Distance (m)" xLabel="Time (s)">{(px, py) => <>
      <Curve points={[[0, 100], [36, 172], [72, 136]]} px={px} py={py} tone={tone.ground} dash="3 4" />
      {past.map(s => <path key={s.time} d={`M${px(s.time)} ${py(Math.max(60, s.estimate - 2 * Math.sqrt(s.variance)))}V${py(Math.min(230, s.estimate + 2 * Math.sqrt(s.variance)))}`} stroke={c.ink} strokeWidth="7" strokeOpacity=".16" />)}
      {k > 0 && <Curve points={past.map(s => [s.time, s.estimate])} px={px} py={py} tone={c.ink} />}
      <Dots points={past.filter(s => s.reading !== null).map(s => [px(s.time), py(s.reading)])} color={tone.echo} r={3.6} />
      <circle cx={px(now.time)} cy={py(now.prediction)} r="6.5" fill={c.plot} stroke={tone.truth} strokeWidth="2.4" />
    </>}</FigurePlot>}</Drawing><Key><Legend items={[['true distance', tone.ground, 'dotted'], ['prediction for this scan', tone.truth, 'open'], ['reading', tone.echo, 'marker'], ['estimate', c.ink], ['likely range of the estimate', c.ink, 'band']]} /></Key></PlotStage>
    <Playback clock={clock} stepLabel="Next scan" readout={`${now.time} of 72 s`} />
    <PlotStage formula="This scan, seen from the prediction" status={seen ? `the reading gets ${show(100 * now.gain, 0, '%')}` : 'no reading'} tone={seen ? 'primary' : 'signal'}><Drawing height={196} label={curves.map(([name]) => name).join(', ')}>{w => <FigurePlot x={16} y={18} w={w - 32} h={124} xDomain={[-reach, reach]} yDomain={[0, 1.08]} xTicks={reach > 45 ? [[-80, '−80'], [-40, '−40'], 0, 40, 80] : [[-40, '−40'], [-20, '−20'], 0, 20, 40]} yTicks={[]} xLabel="Distance from the prediction (m)">{(px, py) => curves.map(([name, f, color, dash]) => <g key={name}><Area points={samples(x => f(x) / top, -reach, reach, 360)} px={px} py={py} base={0} tone={color} opacity={0.1} /><Curve points={samples(x => f(x) / top, -reach, reach, 360)} px={px} py={py} tone={color} dash={dash} /></g>)}</FigurePlot>}</Drawing><Key><Legend items={curves.map(([name, , color, dash]) => [name, color, dash ? 'dashed' : undefined])} /></Key></PlotStage>
    <Step>{seen ? `Predicted ${show(now.prediction, 1)} m, read ${show(now.reading, 1)} m. The difference is ${signed(now.innovation, 1, 'm')}. The estimate moves by ${signed(now.gain * now.innovation, 1, 'm')} to ${show(now.estimate, 1, 'm')}.` : `No reading in this scan. The estimate stays at the prediction of ${show(now.prediction, 1, 'm')} and becomes less certain.`}</Step>
    <ControlGroup title="What the filter assumes"><Slider name="Scatter of the readings" min={2} max={20} value={trust} onChange={setTrust} format={inUnit('m')} /><Slider name="Allowed change of motion" min={0.02} max={1.5} step={0.02} value={change} onChange={setChange} format={inUnit('m/s²', 2)} /></ControlGroup>
    <ControlGroup title="Scene"><ChipToggle label="Lose the readings from 45 s to 57 s" checked={gap} onChange={setGap} /></ControlGroup>
    <Metrics items={[['Error of the estimates, all scans', show(run.estimateError, 1, 'm')], ['Error of the readings, all scans', show(run.readingError, 1, 'm')], ['Scatter after this scan', show(after, 1, 'm')]]} />
  </Lab>;
}

const names = ['A', 'B'];
const boats = [[0, 0], [10, 0]];
export function GatingLab() {
  const [east, setEast] = useState(4);
  const [north, setNorth] = useState(4);
  const [second, setSecond] = useState(true);
  const [gateId, setGate] = useState('9.21');
  const [method, setMethod] = useState('nearest');
  const gate = Number(gateId); const spreadXY = [4, 10]; const readings = [[east, north], ...(second ? [[-6, 5]] : [])];
  const costs = boats.map(b => readings.map(r => gateDistance(b, r, spreadXY))); const pairs = assign(costs, gate, method); const open = pairs.filter(p => p === null).length;
  return <Lab caption="Two boats, A and B, are predicted 10 m apart. Readings are expected to scatter by 4 m east to west and by 10 m north to south. The allowed distance is the largest squared distance that a reading may have. A track without a reading is charged that same value.">
    <PlotStage formula="Map with the predicted positions" status={open ? `${open === 2 ? 'both tracks' : `track ${names[pairs.indexOf(null)]}`} without a reading` : 'both tracks have a reading'} tone={open ? 'signal' : 'success'}><Drawing height={340} maxWidth={620} label={names.map((n, t) => `Track ${n}: ${pairs[t] === null ? 'no reading' : `reading ${pairs[t] + 1}`}`).join('. ')}>{w => { const [px, py, u] = evenScale({ x: 8, y: 8, w: w - 16, h: 324 }, [-26, 36], [-40, 40]); return <>
      {boats.map(([x, y], t) => <g key={t}><ellipse cx={px(x)} cy={py(y)} rx={u * 4 * Math.sqrt(gate)} ry={u * 10 * Math.sqrt(gate)} fill={t ? tone.i : tone.truth} fillOpacity=".08" stroke={t ? tone.i : tone.truth} strokeWidth="2" strokeDasharray={t ? '3 4' : '7 4'} /></g>)}
      {pairs.map((r, t) => r !== null && <Line key={t} d={`M${px(boats[t][0])} ${py(boats[t][1])}L${px(readings[r][0])} ${py(readings[r][1])}`} color={c.ink} width={3.4} />)}
      {boats.map(([x, y], t) => <g key={t}><circle cx={px(x)} cy={py(y)} r="7" fill={c.plot} stroke={t ? tone.i : tone.truth} strokeWidth="2.6" /><Mark x={px(x)} y={py(y) + 25}>{names[t]}</Mark></g>)}
      {readings.map(([x, y], k) => { const used = pairs.includes(k); return <g key={k}><circle cx={px(x)} cy={py(y)} r="6" fill={used ? tone.echo : c.plot} stroke={tone.echo} strokeWidth="2.4" /><Mark x={px(x)} y={py(y) - 12}>{k + 1}</Mark></g>; })}
      <Line d={`M14 326h${u * 10}`} color={c.ink} /><Mark x={14} y={316} anchor="start">10 m</Mark>
    </>; }}</Drawing><Key><Legend items={[['gate of A', tone.truth, 'dashed'], ['gate of B', tone.i, 'dotted'], ['reading in use', tone.echo, 'marker'], ['chosen pair', c.ink]]} /></Key></PlotStage>
    <Segmented label="How to form pairs" value={method} onChange={setMethod} options={[['nearest', 'A first, nearest reading'], ['total', 'Lowest total']]} />
    <ControlGroup title="Readings"><Slider name="Reading 1, east" min={-20} max={30} value={east} onChange={setEast} format={inUnit('m')} /><Slider name="Reading 1, north" min={-28} max={35} value={north} onChange={setNorth} format={inUnit('m')} /><ChipToggle label="Reading 2 arrives" checked={second} onChange={setSecond} /></ControlGroup>
    <ControlGroup title="Gate"><Select name="Allowed squared distance" value={gateId} onChange={setGate} options={[['5.99', '5.99, keeps 95%'], ['9.21', '9.21, keeps 99%'], ['13.82', '13.82, keeps 99.9%']]} /></ControlGroup>
    <Metrics items={[...costs.flatMap((row, t) => row.map((v, r) => [`${names[t]} to reading ${r + 1}`, show(v, 2), pairs[t] === r ? 'success' : v > gate ? 'danger' : undefined])), ['Total of this choice', show(pairCost(costs, pairs, gate), 2)]]} />
  </Lab>;
}

export function EstimationLab() {
  const [bandwidth, setBandwidth] = useState(1);
  const [snrDb, setSnrDb] = useState(20);
  const [offset, setOffset] = useState(0);
  const [looks, setLooks] = useState(1);
  const [pair, setPair] = useState(false);
  const second = pair ? 75 : 0; const result = useMemo(() => estimates({ bandwidth, snrDb, offset, looks, second }), [bandwidth, snrDb, offset, looks, second]);
  const width = resolution(bandwidth); const hidden = result.values.filter(v => Math.abs(v) > 80).length;
  return <Lab caption={`The echo of the first buoy is at zero. The spectrum is flat, and the scatter is the smallest that theory allows for one echo.${pair ? ' The second echo is equally strong and in phase. The lower chart then shows the first strong peak, with the scatter of a single echo.' : ''}`}>
    <PlotStage formula="Shape of the received echo" status={pair ? (bandwidth > 2.5 ? 'two peaks' : 'one merged peak') : 'one peak'} tone={pair && bandwidth <= 2.5 ? 'danger' : 'primary'}><Drawing height={230} label={`Echo with a resolution of ${show(width, 0)} metres.${pair ? ' A second buoy is 75 metres farther away.' : ''}`}>{w => <FigurePlot x={20} y={32} w={w - 40} h={142} xDomain={[-240, 240]} yDomain={[0, 2.1]} xTicks={[[-200, '−200'], [-100, '−100'], 0, 100, 200]} yTicks={[]} yLabel="Strength" xLabel="Distance from the first buoy (m)">{(px, py) => <>
      {[0, ...(pair ? [75] : [])].map(x => <Guide key={x} d={`M${px(x)} ${py(0)}V${py(2.05)}`} color={tone.truth} />)}
      <Curve points={samples(x => rangeResponse(x, bandwidth, second), -240, 240, 600)} px={px} py={py} tone={tone.echo} />
    </>}</FigurePlot>}</Drawing><Key><Legend items={[['received echo', tone.echo], [pair ? 'true distances' : 'true distance', tone.truth, 'dashed']]} /></Key></PlotStage>
    <PlotStage formula={looks > 1 ? `40 results, each the mean of ${looks} looks` : '40 results from one look each'} status={`scatter ${show(result.scatter, 1, 'm')}`}><Drawing height={170} label={`The results lie around ${show(result.bias, 1)} metres with a scatter of ${show(result.scatter, 1)} metres.${hidden ? ` ${hidden} results lie outside the chart.` : ''}`}>{w => <FigurePlot x={20} y={32} w={w - 40} h={84} xDomain={[-80, 80]} yDomain={[0, 1]} xTicks={[[-80, '−80'], [-40, '−40'], 0, 40, 80]} yTicks={[]} xLabel="Error of the result (m)">{(px, py) => <>
      <Guide d={`M${px(0)} ${py(0)}V${py(1)}`} color={tone.truth} width={2} />
      {hidden > 0 && <Mark x={px(80)} y={20} anchor="end" color={tone.fault}>{`${hidden} of 40 lie outside the chart`}</Mark>}
      {result.values.map((v, k) => Math.abs(v) <= 80 && <circle key={k} cx={px(v)} cy={py(0.12 + 0.76 * ((k * 7) % 40) / 39)} r="3.6" fill={tone.echo} fillOpacity=".7" />)}
      <Line d={`M${px(result.bias)} ${py(0)}V${py(1)}`} color={c.ink} width={2.4} />
    </>}</FigurePlot>}</Drawing><Key><Legend items={[['one result', tone.echo, 'marker'], ['mean result', c.ink], ['true distance', tone.truth, 'dashed']]} /></Key></PlotStage>
    <ControlGroup title="Radar"><Slider name="Bandwidth" min={1} max={10} step={0.5} value={bandwidth} onChange={setBandwidth} format={inUnit('MHz', 1)} /><Slider name="Signal-to-noise ratio" min={10} max={40} value={snrDb} onChange={setSnrDb} format={inUnit('dB')} /><Slider name="Fixed error of the instrument" min={0} max={30} value={offset} onChange={setOffset} format={inUnit('m')} /></ControlGroup>
    <ControlGroup title="Measurement"><Slider name="Looks averaged" min={1} max={16} value={looks} onChange={setLooks} format={String} /><ChipToggle label="Second buoy 75 m farther" checked={pair} onChange={setPair} /></ControlGroup>
    <Metrics items={[['Resolution', show(width, 0, 'm')], ['Scatter of the results', show(result.scatter, 1, 'm')], ['Shift of the mean', show(result.bias, 1, 'm')], ['Total RMS error', show(result.rmse, 1, 'm')]]} />
  </Lab>;
}
