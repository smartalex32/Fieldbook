import React, { useState } from 'react';
import { Amplifier, Arrow, ArrowSum, Bar, Box, c, ChipToggle, ControlGroup, Curve, Dipole, Dot, Drawing, FigurePlot, Guide, Key, Lab, Legend, Mark, Metrics, PlotStage, samples, show, showIn, Slider, Span, StagePair, tone, Wave } from './LabParts.jsx';
import { cascade, linkBudget, planeWave, thermalNoiseDbm, toDb, twoPaths } from './models.js';

const lowest = -30;
export function TwoPathLab() {
  const [excess, setExcess] = useState(0);
  const [amplitude, setAmplitude] = useState(0.7);
  const [frequency, setFrequency] = useState(2.4);
  const [flipped, setFlipped] = useState(false);
  const wavelengthM = planeWave(frequency * 1e9, 1).wavelength;
  const at = cm => twoPaths({ excessM: cm / 100, wavelengthM, amplitude, flipped });
  const level = cm => Math.max(lowest, toDb(Math.max(1e-9, at(cm).power)));
  const now = at(excess);
  const gain = toDb(Math.max(1e-9, now.power));
  const gainText = gain <= lowest ? 'below −30 dB' : (gain > 0.05 ? '+' : '') + show(gain, 1, 'dB');

  return <Lab caption="The direct wave and an echo reach the same antenna. Every extra wavelength of path turns the echo’s arrow once. Where the arrows point the same way the signal grows, and where they oppose it fades.">
    <StagePair>
      <PlotStage formula="Two copies add" status={`echo turned ${show(-now.phase % 360, 0, '°')}`}><Drawing height={292} maxWidth={440} label={`The echo is turned ${show(-now.phase % 360, 0)} degrees from the direct wave. Together they make ${show(now.amplitude, 2)} of the direct amplitude.`}>{width => { const [x1, x2] = [62, width - 14]; const turn = Math.PI / 180; const scale = Math.min(50, (width - 60) / 3); const [ox, oy] = [width / 2 - scale, 237]; return <>
        {[['direct', 34, 1, 0, tone.sent], ['echo', 84, amplitude, now.phase, tone.back], ['sum', 142, now.amplitude, now.angle, tone.total]].map(([name, y, size, phase, color], k) => <g key={name}><Guide d={`M${x1} ${y}H${x2}`} width={1.1} /><Wave x1={x1} x2={x2} y={y} a={18 * size} cycles={2} phase={Math.PI / 2 + phase * turn} color={color} width={k === 2 ? 3 : 2.2} dash={k === 1 ? '7 4' : undefined} /><Mark x={12} y={y + 5} anchor="start" color={color}>{name}</Mark></g>)}
        <path d={`M12 184H${width - 12}`} stroke={c.grid} strokeWidth="1.4" /><circle cx={ox + scale} cy={oy} r={Math.max(0.1, scale * amplitude)} fill="none" stroke={tone.back} strokeWidth="1.2" strokeDasharray="4 4" />
        <Arrow x1={ox} y1={oy} x2={ox + scale} y2={oy} color={tone.sent} width={3} />{amplitude > 0.04 && <Arrow x1={ox + scale} y1={oy} x2={ox + scale * (1 + amplitude * Math.cos(now.phase * turn))} y2={oy - scale * amplitude * Math.sin(now.phase * turn)} color={tone.back} width={3} dashed="7 3" />}{now.amplitude > 0.06 && <Arrow x1={ox} y1={oy + 5} x2={ox + scale * now.amplitude * Math.cos(now.angle * turn)} y2={oy + 5 - scale * now.amplitude * Math.sin(now.angle * turn)} color={tone.total} width={4} head={11} />}</>; }}</Drawing></PlotStage>
      <PlotStage formula="Received power as the path grows" status={gainText}><Drawing height={292} maxWidth={440} label={`Received power against extra path length. At ${show(excess, 2)} centimetres it is ${gainText} compared with the direct wave alone.`}>{width => <FigurePlot x={48} y={36} w={width - 68} h={200} xDomain={[0, 25]} yDomain={[lowest, 8]} xTicks={[0, 5, 10, 15, 20, 25]} yTicks={[-30, -20, -10, 0]} xLabel="Extra path length (cm)" yLabel="Compared with direct alone (dB)">{(px, py) => <>
        <Guide d={`M${px(0)} ${py(0)}H${px(25)}`} color={tone.sent} width={2} /><Curve points={samples(level, 0, 25, 400)} px={px} py={py} tone={tone.total} width={2.8} /><Guide d={`M${px(excess)} ${py(lowest)}V${py(8)}`} color={c.muted} /><Dot x={px(excess)} y={py(level(excess))} r={6.5} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['both copies', tone.total], ['direct alone', tone.sent, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Echo"><Slider name="Extra path length" min={0} max={25} step={0.25} value={excess} onChange={setExcess} format={showIn('cm', 2)} /><Slider name="Echo amplitude" min={0} max={1} step={0.05} value={amplitude} onChange={setAmplitude} format={value => value.toFixed(2)} /><ChipToggle label="Reflection flips the echo" checked={flipped} onChange={setFlipped} /></ControlGroup>
    <ControlGroup title="Signal"><Slider name="Frequency" min={1} max={6} step={0.1} value={frequency} onChange={setFrequency} format={showIn('GHz', 1)} /></ControlGroup>
    <Metrics items={[['Wavelength', show(100 * wavelengthM, 2, 'cm')], ['Sum of the arrows', show(now.amplitude, 2)], ['Power change', gainText]]} />
  </Lab>;
}

const formatDb = value => show(value, 2, 'dB');
const formatDbm = value => show(value, 2, 'dBm');
const [transmitDbm, antennaDb] = [20, 6];

export function LinkLab() {
  const [frequency, setFrequency] = useState(2.4);
  const [distance, setDistance] = useState(1);
  const [bandwidth, setBandwidth] = useState(1);
  const [loss, setLoss] = useState(3);
  const model = { frequencyHz: frequency * 1e9, distanceM: distance * 1000, bandwidthHz: bandwidth * 1e6, extraLossDb: loss };
  const result = linkBudget(model);
  const sent = transmitDbm + antennaDb;
  const stops = [['sent', transmitDbm], ['antenna', sent], ['path', sent - result.pathLossDb], ['antenna', sent - result.pathLossDb + antennaDb], ['losses', result.receiveDbm]];
  const closes = result.marginDb >= 0;

  return <Lab caption="Follow the level from the transmitter to the receiver input. Each antenna adds 6 dB, the path takes away far more, and the other losses take the rest. The link works on paper when the last level lies above the sensitivity, which is 13 dB above the noise.">
    <StagePair>
      <PlotStage formula="Step by step" status={closes ? `${show(result.marginDb, 1, 'dB')} to spare` : `${show(-result.marginDb, 1, 'dB')} short`} tone={closes ? 'positive' : 'warning'}><Drawing height={300} maxWidth={440} label={`Signal level at five points, from ${transmitDbm} dBm at the transmitter to ${show(result.receiveDbm, 1)} dBm at the receiver input. The sensitivity is ${show(result.sensitivityDbm, 1)} dBm.`}>{width => { const [left, right] = [46, width - 12]; const step = (right - left) / 5; const y = dbm => 34 + (35 - dbm) * 1.36; const x = k => left + step * (k + 0.5); return <>
        <Mark x={10} y={18} anchor="start">Level (dBm)</Mark>{[0, -40, -80, -120].map(v => <g key={v}><path d={`M${left} ${y(v)}H${right}`} stroke={c.grid} strokeWidth="1.2" /><Mark x={left - 6} y={y(v) + 4.5} anchor="end" color={c.muted} mono>{String(v).replace('-', '−')}</Mark></g>)}
        <rect x={left} y={y(result.noiseDbm)} width={right - left} height={y(-125) - y(result.noiseDbm)} fill={tone.fault} fillOpacity=".14" /><Guide d={`M${left} ${y(result.sensitivityDbm)}H${right}`} color={tone.limit} width={2.4} dash="7 4" />
        {stops.map(([name, level], k) => <g key={k}>{k > 0 && <Guide d={`M${x(k - 1) + step * 0.5} ${y(stops[k - 1][1])}V${y(level)}`} color={c.muted} dash="3 3" />}<path d={`M${x(k) - step * 0.5} ${y(level)}h${step}`} stroke={k < 2 ? tone.sent : tone.back} strokeWidth="4" /><Mark x={x(k)} y={276}>{width < 330 ? ['sent', 'ant.', 'path', 'ant.', 'loss'][k] : name}</Mark></g>)}
        <Dot x={x(4)} y={y(result.receiveDbm)} color={tone.back} r={6} /></>; }}</Drawing><Key><Legend items={[['on its way out', tone.sent], ['after the path', tone.back], ['sensitivity', tone.limit, 'dashed'], ['noise', tone.fault, 'band']]} /></Key></PlotStage>
      <PlotStage formula="At every distance" status={`${show(distance, 2, 'km')}`}><Drawing height={300} maxWidth={440} label={`Receiver input level against distance. At ${show(distance, 2)} kilometres it is ${show(result.receiveDbm, 1)} dBm.`}>{width => <FigurePlot x={52} y={36} w={width - 72} h={206} xDomain={[0, 4]} yDomain={[-125, -40]} xTicks={[0, 1, 2, 3, 4]} yTicks={[-120, -100, -80, -60, -40]} xLabel="Distance (km)" yLabel="Receiver input (dBm)">{(px, py) => <>
        <rect x={px(0)} y={py(result.noiseDbm)} width={px(4) - px(0)} height={py(-125) - py(result.noiseDbm)} fill={tone.fault} fillOpacity=".14" /><Guide d={`M${px(0)} ${py(result.sensitivityDbm)}H${px(4)}`} color={tone.limit} width={2.4} dash="7 4" /><Curve points={samples(km => linkBudget({ ...model, distanceM: km * 1000 }).receiveDbm, 0.25, 4, 90)} px={px} py={py} tone={tone.back} width={2.8} /><Dot x={px(distance)} y={py(result.receiveDbm)} color={tone.back} r={6.5} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['receiver input', tone.back], ['sensitivity', tone.limit, 'dashed'], ['noise', tone.fault, 'band']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Path"><Slider name="Frequency (GHz)" min={0.6} max={6} step={0.1} value={frequency} onChange={setFrequency} /><Slider name="Distance (km)" min={0.25} max={4} step={0.25} value={distance} onChange={setDistance} /></ControlGroup>
    <ControlGroup title="Receiver and losses"><Slider name="Noise bandwidth (MHz)" min={0.25} max={5} step={0.25} value={bandwidth} onChange={setBandwidth} /><Slider name="Additional loss (dB)" min={0} max={30} value={loss} onChange={setLoss} /></ControlGroup>
    <Metrics items={[['Free-space loss', formatDb(result.pathLossDb)], ['Receiver input', formatDbm(result.receiveDbm)], ['Input-referred noise', formatDbm(result.noiseDbm)], ['Sensitivity', formatDbm(result.sensitivityDbm)], ['Link margin', formatDb(result.marginDb)]]} />
  </Lab>;
}

const [laterNoiseDb, requiredSnrDb] = [8, 13];
export function ReceiverLab() {
  const [cableFirst, setCableFirst] = useState(false);
  const [cableDb, setCableDb] = useState(3);
  const [gainDb, setGainDb] = useState(20);
  const [bandwidth, setBandwidth] = useState(1);
  const cable = { name: 'cable', gainDb: -cableDb, noiseDb: cableDb };
  const amplifier = { name: 'amplifier', gainDb, noiseDb: 1 };
  const chain = [...(cableFirst ? [cable, amplifier] : [amplifier, cable]), { name: 'electronics', gainDb: 0, noiseDb: laterNoiseDb }];
  const { parts, factor, noiseDb } = cascade(chain);
  const thermal = thermalNoiseDbm(bandwidth * 1e6);
  const floor = thermal + noiseDb;
  const weakest = floor + requiredSnrDb;
  // The first stage's factor counts the source's own noise, which is the 1 in every noise factor.
  const names = ['source', ...chain.map(stage => stage.name)];
  const shares = [1, parts[0] - 1, ...parts.slice(1)].map(part => 100 * part / factor);

  return <Lab caption="The bars divide all the noise at the antenna connector between the source and the three stages. Noise added after a large gain counts for little there. Put a lossy cable first and the receiver’s own share grows.">
    <StagePair>
      <PlotStage formula="Who adds the noise" status={`noise figure ${show(noiseDb, 2, 'dB')}`}><Drawing height={296} maxWidth={440} label={`Order: ${chain.map(stage => stage.name).join(', ')}. The source makes ${show(shares[0], 0)} percent of the noise.`}>{width => { const xs = [0.26, 0.55, 0.84].map(k => k * width); const y = 50; return <>
        <path d={`M20 ${y}H${width - 20}`} stroke={tone.frame} strokeWidth="2.4" /><Dipole x={18} y={y} h={40} />{chain.map(({ name }, k) => name === 'amplifier' ? <Amplifier key={name} x={xs[k]} y={y} s={1.15} color={tone.sent} /> : <Box key={name} x={xs[k] - 26} y={y - 17} w={52} h={34} tone={name === 'cable' ? tone.limit : c.ink} />)}{chain.map(({ name }, k) => <Mark key={name} x={xs[k] - (k === 2 ? 4 : 0)} y={92}>{name === 'electronics' ? 'the rest' : name}</Mark>)}{chain.map(({ name, gainDb: own }, k) => name !== 'electronics' && <Mark key={name} x={xs[k]} y={22} color={c.muted}>{(own > 0 ? '+' : '') + show(own, 0, 'dB')}</Mark>)}
        <path d={`M14 262H${width - 14}`} stroke={tone.frame} strokeWidth="2" />{shares.map((share, k) => { const at = width * (0.14 + 0.24 * k); return <g key={k}><Bar x={at} base={262} w={width * 0.15} h={1.25 * share} color={k ? tone.fault : c.muted} text={share < 1 ? 'under 1%' : show(share, 0, '%')} /><Mark x={at} y={282}>{names[k] === 'amplifier' ? 'amp' : names[k] === 'electronics' ? 'rest' : names[k]}</Mark></g>; })}</>; }}</Drawing></PlotStage>
      <PlotStage formula="Weakest signal" status={`needs ${show(weakest, 1, 'dBm')}`}><Drawing height={296} maxWidth={440} label={`Source noise is ${show(thermal, 1)} dBm. The receiver raises it to ${show(floor, 1)} dBm. The signal must reach ${show(weakest, 1)} dBm.`}>{width => { const y = dbm => 34 + (-75 - dbm) * 4.6; const [x1, x2] = [56, width - 14]; const mid = x1 + (x2 - x1) * 0.2; return <>
        <Mark x={10} y={18} anchor="start">Level (dBm)</Mark>{[-80, -90, -100, -110, -120].map(v => <g key={v}><path d={`M${x1} ${y(v)}H${x2}`} stroke={c.grid} strokeWidth="1.2" /><Mark x={x1 - 6} y={y(v) + 4.5} anchor="end" color={c.muted} mono>{String(v).replace('-', '−')}</Mark></g>)}
        <rect x={x1} y={y(thermal)} width={x2 - x1} height={y(-126) - y(thermal)} fill={c.muted} fillOpacity=".25" /><rect x={x1} y={y(floor)} width={x2 - x1} height={y(thermal) - y(floor)} fill={tone.fault} fillOpacity=".3" /><path d={`M${x1} ${y(floor)}H${x2}`} stroke={tone.fault} strokeWidth="2.6" /><path d={`M${x1} ${y(weakest)}H${x2}`} stroke={tone.limit} strokeWidth="3" strokeDasharray="7 4" /><Span x1={mid} y1={y(floor) - 2} x2={mid} y2={y(weakest) + 2} /><Mark x={mid + 12} y={(y(floor) + y(weakest)) / 2 + 5} anchor="start">13 dB needed</Mark></>; }}</Drawing><Key><Legend items={[['noise from the source', c.muted, 'band'], ['added by the receiver', tone.fault, 'band'], ['weakest usable signal', tone.limit, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Chain"><ChipToggle label="Cable comes first" checked={cableFirst} onChange={setCableFirst} /><Slider name="Cable loss" min={0} max={10} value={cableDb} onChange={setCableDb} format={showIn('dB')} /><Slider name="Amplifier gain" min={5} max={30} value={gainDb} onChange={setGainDb} format={showIn('dB')} /></ControlGroup>
    <ControlGroup title="Filter"><Slider name="Noise bandwidth" min={0.25} max={5} step={0.25} value={bandwidth} onChange={setBandwidth} format={showIn('MHz', 2)} /></ControlGroup>
    <Metrics items={[['Noise figure', show(noiseDb, 2, 'dB')], ['Noise power', show(floor, 1, 'dBm')], ['Weakest usable signal', show(weakest, 1, 'dBm')]]} />
  </Lab>;
}
