import React, { useMemo, useState } from 'react';
import { Arrow, Bed, Boat, c, ChipToggle, ControlGroup, Curve, Drawing, FigurePlot, Guide, inUnit, Key, Lab, Legend, Mark, Metrics, PlotStage, School, Select, show, signed, Slider, StagePair, tone } from './LabParts.jsx';
import { echoTrace, rayPresets, swathErrors, swathReconstruction } from './models.js';

/** Echo strength down the page, drawn as the widest and narrowest value in each band of pixels. */
function outline(values, rows, x, y) {
  const size = Math.max(1, Math.ceil(values.length / rows));
  return 'M' + Array.from({ length: Math.ceil(values.length / size) }, (_, k) => { const part = values.slice(k * size, (k + 1) * size); return size === 1 ? `${x(part[0])} ${y(k)}` : `${x(Math.min(...part))} ${y(k * size)}L${x(Math.max(...part))} ${y((k + 0.5) * size)}`; }).join('L');
}

export function EchoLab({ initialMethod = 'matched' }) {
  const [depth, setDepth] = useState(20);
  const [pulseMs, setPulseMs] = useState(0.5);
  const [noiseRms, setNoiseRms] = useState(0.08);
  const [method, setMethod] = useState(initialMethod);
  const [assumedSpeed, setAssumedSpeed] = useState(1500);
  const [school, setSchool] = useState(true);
  const { step, envelope, filtered, bottomTime, detectedTime, reportedDepth, depthError, resolution } = useMemo(
    () => echoTrace({ depth, pulseMs, noiseRms, method, assumedSpeed, school }), [depth, pulseMs, noiseRms, method, assumedSpeed, school]);
  const [top, tall] = [40, 208];
  const seconds = (envelope.length - 1) * step;
  const at = time => top + tall * time / seconds;
  const real = metres => at(metres / 750);
  const matched = method === 'matched';
  const widest = Math.max(1.1, ...envelope);
  const right = Math.abs(depthError ?? 1) < 0.5;
  return <Lab caption={`Time runs down in both pictures, and the depths on the left are the real ones. ${matched ? 'The solid line shows how well the sent pulse fits at each moment, and the pick is its highest point.' : 'The pick is the first moment at which the echo strength reaches the dashed line.'} The first 2 ms are ignored because the ping itself is still ringing.`}>
    <StagePair>
      <PlotStage formula="Under the boat"><Drawing height={270} maxWidth={440} label={`The bed is ${depth} metres below the sounder.${school ? ` Fish swim at ${show(depth * 0.4, 0)} metres.` : ''} The sounder reports ${reportedDepth === null ? 'nothing' : show(reportedDepth, 2) + ' metres'}.`}>{width => <>
        <rect x="46" y={top - 12} width={width - 54} height={real(depth) - top + 12} fill={tone.water} fillOpacity=".13" /><Bed points={[[46, real(depth)], [width - 8, real(depth)]]} base={262} /><Boat x={96} y={top - 11} />
        {[0, depth * 0.4, depth].map((metres, k) => <g key={k}><path d={`M40 ${real(metres)}h6`} stroke={tone.frame} strokeWidth="1.8" /><Mark x={36} y={real(metres) + 5} anchor="end" color={c.muted}>{show(metres, 0)}</Mark></g>)}<Mark x={8} y={18} anchor="start">m</Mark>
        <Arrow x1={96} y1={top + 4} x2={96} y2={real(depth) - 4} color={tone.sent} />{school && <School x={122} y={real(depth * 0.4)} s={0.8} />}
        {reportedDepth !== null && <><path d={`M60 ${Math.min(264, real(reportedDepth))}H${width - 8}`} stroke={right ? tone.derived : tone.fault} strokeWidth="2.6" strokeDasharray="8 5" /><Mark x={width - 14} y={real(reportedDepth) > 200 ? real(reportedDepth) - 9 : real(reportedDepth) + 19} anchor="end" color={right ? tone.derived : tone.fault}>{`reported ${show(reportedDepth, 2, 'm')}`}</Mark></>}
      </>}</Drawing></PlotStage>
      <PlotStage formula="What the sounder records" status={detectedTime === null ? 'no pick' : `pick at ${show(detectedTime * 1000, 2, 'ms')}`}><Drawing height={270} maxWidth={440} label={`Echo strength down the page. The bed echo begins at ${show(bottomTime * 1000, 2)} milliseconds.`}>{width => { const x = value => (46 + value * (width - 66) / widest).toFixed(1); const y = k => (at(k * step)).toFixed(1); const score = detectedTime === null ? 0 : (matched ? filtered : envelope)[Math.round(detectedTime / step)]; return <>
        {[0, bottomTime / 2, bottomTime].map(time => <g key={time}><path d={`M40 ${at(time)}h6`} stroke={tone.frame} strokeWidth="1.8" /><Mark x={36} y={at(time) + 5} anchor="end" color={c.muted}>{show(time * 1000, 0)}</Mark></g>)}<Mark x={8} y={18} anchor="start">ms</Mark><Mark x={x(widest / 2)} y={18}>strength of the echo</Mark>
        <path d={`M46 ${top}V${top + tall}`} stroke={tone.frame} strokeWidth="1.8" />
        <path d={outline(envelope, 210, x, y)} fill="none" stroke={tone.echo} strokeWidth={matched ? 1 : 1.6} strokeOpacity={matched ? 0.7 : 1} />
        {matched ? <path d={outline(filtered, 210, x, y)} fill="none" stroke={tone.derived} strokeWidth="2.6" /> : <Guide d={`M${x(0.5)} ${top}V${top + tall}`} color={tone.limit} width={2.2} dash="7 4" />}
        {detectedTime !== null && <><circle cx={x(score)} cy={at(detectedTime)} r="7" fill="none" stroke={right ? tone.derived : tone.fault} strokeWidth="3" /></>}</>; }}</Drawing><Key><Legend items={[['record', tone.echo], matched ? ['fit of the pulse', tone.derived] : ['threshold, dashed', tone.limit], ['ring: the pick', right ? tone.derived : tone.fault]]} /></Key></PlotStage>
    </StagePair>
    <Select name="How to pick the echo" value={method} onChange={setMethod} options={[['matched', 'Best fit of the pulse'], ['threshold', 'First crossing of a threshold']]} />
    <ControlGroup title="Water"><Slider name="Real depth below the sounder" min={5} max={60} step={5} value={depth} onChange={setDepth} format={inUnit('m')} />
      <Slider name="Noise, compared with the bed echo" min={0} max={0.5} step={0.01} value={noiseRms} onChange={setNoiseRms} format={value => show(100 * value, 0, '%')} /><ChipToggle label="Fish under the boat" checked={school} onChange={setSchool} /></ControlGroup>
    <ControlGroup title="Sounder"><Slider name="Pulse length" min={0.1} max={3} step={0.1} value={pulseMs} onChange={setPulseMs} format={inUnit('ms', 1)} />
      <Slider name="Assumed sound speed" min={1450} max={1550} value={assumedSpeed} onChange={setAssumedSpeed} format={inUnit('m/s')} /></ControlGroup>
    <Metrics items={[['Reported depth', reportedDepth === null ? 'no pick' : show(reportedDepth, 2, 'm')], ['Error', depthError === null ? 'no pick' : signed(depthError, 2, 'm')], ['Echoes closer than this overlap', show(resolution, 2, 'm')]]} />
  </Lab>;
}

const errors = { uniform: 'Same wrong speed for aiming and for depth', profile: 'Wrong speed below the head only', probe: 'Wrong speed at the head only', 'no-cast': 'No profile: surface speed used all the way down' };
const stretches = [200, 100, 50, 20, 10, 5, 2, 1];
const [allowance, orderName] = ['order1a', 'Order 1a'];

export function SwathLab({ initialError = 'uniform' }) {
  const [depth, setDepth] = useState(20);
  const [speedBias, setSpeedBias] = useState(14);
  const [halfAngleDeg, setHalfAngleDeg] = useState(55);
  const [preset, setPreset] = useState('summer');
  const [errorType, setErrorType] = useState(initialError);
  const { rows, allowed, outer, nadir, worst } = useMemo(() => swathReconstruction({ depth, speedBias, halfAngleDeg, preset, order: allowance, errorType }), [depth, speedBias, halfAngleDeg, preset, errorType]);
  const found = rows.filter(row => row.error !== null);
  const largest = Math.abs(worst.error);
  const stretch = stretches.find(factor => largest * factor <= depth * 0.3) ?? 1;
  const reach = 1.06 * Math.max(depth * 0.3, ...found.map(row => Math.max(Math.abs(row.trueAcross), Math.abs(row.estimatedAcross))));
  const top = Math.max(0.2, Math.ceil(Math.max(largest, allowed) * 11) / 10);
  const drawn = (width, project) => ({ x: metres => width / 2 + metres * (width / 2 - 14) / reach, y: metres => 48 + metres * 132 / depth, ...project });
  return <Lab caption={`The bed is really flat. Dots show where the survey places it.${largest > 1e-9 && stretch > 1 ? ` Their height errors are drawn ${stretch} times too large.` : ''} The shaded band in the chart is the ${orderName} limit for this depth.`}>
    <StagePair>
      <PlotStage formula="Where the fan meets the bed"><Drawing height={262} maxWidth={440} label={`Fan of ${rows.length} beams over a flat bed at ${depth} metres. The edge beam is ${outer.error === null ? 'lost' : show(outer.error, 2) + ' metres wrong'}.`}>{width => { const { x, y } = drawn(width); const place = row => [x(row.estimatedAcross), y(depth + row.error * stretch)]; return <>
        <rect x="8" y={y(0)} width={width - 16} height={y(depth) - y(0)} fill={tone.water} fillOpacity=".13" /><Bed points={[[8, y(depth)], [width - 8, y(depth)]]} base={y(depth) + 52} /><Boat x={width / 2} y={y(0)} s={0.8} />
        {rows.filter(row => row.trueAcross !== null).map(row => <path key={row.beam} d={`M${width / 2} ${y(0) + 8}L${x(row.trueAcross)} ${y(depth)}`} stroke={tone.sent} strokeWidth="1.5" strokeOpacity=".7" />)}
        {found.length > 1 && <path d={'M' + found.map(row => place(row).map(v => v.toFixed(1)).join(' ')).join('L')} fill="none" stroke={tone.fault} strokeWidth="2.4" strokeDasharray="6 4" />}
        {found.map(row => <circle key={row.beam} cx={place(row)[0]} cy={place(row)[1]} r="4" fill={tone.fault} />)}
        <Mark x={width / 2} y={256}>{`${show(2 * Math.abs(found.at(-1).trueAcross), 0)} m wide at ${depth} m`}</Mark></>; }}</Drawing><Key><Legend items={[['sound on its way', tone.sent], ['bed on the map, dashed', tone.fault]]} /></Key></PlotStage>
      <PlotStage formula="Error across the fan"><Drawing height={262} maxWidth={440} label={`Height error against beam angle. The centre is ${show(nadir.error, 2)} metres wrong. The limit is ${show(allowed, 2)} metres.`}>{width => <FigurePlot x={58} y={32} w={width - 76} h={174} xDomain={[-halfAngleDeg, halfAngleDeg]} yDomain={[top, -top]} xTicks={[-halfAngleDeg, 0, halfAngleDeg]} yTicks={[[-top, show(-top, 1)], [0, '0'], [top, '+' + show(top, 1)]]} xLabel="Beam angle (°)" yLabel="Depth error (m)">{(px, py) => <>
        <rect x={px(-halfAngleDeg)} y={py(-allowed)} width={px(halfAngleDeg) - px(-halfAngleDeg)} height={py(allowed) - py(-allowed)} fill={tone.limit} fillOpacity=".18" /><Guide d={`M${px(-halfAngleDeg)} ${py(0)}H${px(halfAngleDeg)}`} color={c.ink} />
        {found.length > 1 && <Curve points={found.map(row => [row.beam, row.error])} px={px} py={py} tone={tone.fault} />}{found.map(row => <circle key={row.beam} cx={px(row.beam)} cy={py(row.error)} r="3.6" fill={tone.fault} />)}</>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Select name="What is wrong" value={errorType} onChange={setErrorType} options={Object.keys(swathErrors).map(key => [key, errors[key]])} />
    {errorType !== 'uniform' && <Select name="Real water" value={preset} onChange={setPreset} options={['constant', 'mixed', 'summer', 'duct'].map(key => [key, rayPresets[key].label])} />}
    <ControlGroup title="Survey">{errorType !== 'no-cast' && <Slider name="Speed error" min={-30} max={30} step={2} value={speedBias} onChange={setSpeedBias} format={value => signed(value, 0, 'm/s')} />}
      <Slider name="Depth of the bed" min={10} max={100} step={5} value={depth} onChange={setDepth} format={inUnit('m')} />
      <Slider name="Edge beam from straight down" min={15} max={65} step={5} value={halfAngleDeg} onChange={setHalfAngleDeg} format={value => value + '°'} /></ControlGroup>
    <Metrics items={[['Error straight down', signed(nadir.error, 2, 'm')], ['Error at the edge', outer.error === null ? 'beam lost' : signed(outer.error, 2, 'm')], [`Limit for ${orderName}`, '±' + show(allowed, 2, 'm')]]} />
  </Lab>;
}
