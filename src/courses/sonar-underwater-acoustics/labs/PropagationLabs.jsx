import React, { useState } from 'react';
import { AngleArc, Arrow, burst, c, ControlGroup, Curve, Drawing, FigurePlot, Guide, inUnit, Key, Lab, Legend, Mark, Metrics, PlotStage, Select, show, signed, Slider, StagePair, tone } from './LabParts.jsx';
import { rayleighReflection, seabeds, sonarBudget, transmissionLoss } from './models.js';

const rad = Math.PI / 180;
const frequencies = [0.5, 1, 2, 5, 10, 25, 50, 100, 200, 300, 400];

/** Pulse with its size and its place in the cycle set by the reflection. */
function Pulse({ x1, x2, y, a, turn = 0, color }) {
  return <path d={'M' + Array.from({ length: 61 }, (_, k) => { const t = k / 60; return `${(x1 + (x2 - x1) * t).toFixed(1)} ${(y - a * burst(t) * Math.cos(2 * Math.PI * 3 * (t - 0.5) + turn)).toFixed(1)}`; }).join('L')} fill="none" stroke={color} strokeWidth="2.4" />;
}

export function ReflectionLab() {
  const [interfaceKey, setInterfaceKey] = useState('sand');
  const [angle, setAngle] = useState(50);
  const other = seabeds[interfaceKey];
  const at = grazingDeg => rayleighReflection({ density2: other.density, speed2: other.soundSpeed, grazingDeg });
  const { magnitude, phaseDeg, bottomLossDb, criticalDeg } = at(angle);
  const back = magnitude ** 2;
  const into = 1 - back;
  const cosine = Math.cos(angle * rad) * other.soundSpeed / 1500;
  const enters = into > 1e-9 && cosine <= 1;
  const air = interfaceKey === 'air';
  const sign = air ? -1 : 1;
  const name = other.label.replace(/ \(.*| above.*/, '').toLowerCase();
  return <Lab caption="A thicker line carries more power. The two pulses compare the sound that arrives with the sound that turns back, and a flipped pulse means that pressure and suction have changed places. Right at the boundary with air almost nothing gets across.">
    <StagePair>
      <PlotStage formula={air ? 'Water below air' : `Water over ${name}`} status={`${show(100 * back, 1, '%')} turned back`}><Drawing height={262} maxWidth={440} label={`Sound meets ${name} at ${angle} degrees from level. ${show(100 * back, 1)} percent of the power turns back.`}>{width => { const [x, y] = [width / 2, air ? 86 : 118]; const edge = air ? y - 78 : y + 78; const r = Math.min(100, width / 2 - 14); const [dx, dy] = [r * Math.cos(angle * rad), -sign * r * Math.sin(angle * rad)]; const gap = angle > 75 ? 9 : 0; const t = enters ? Math.acos(cosine) : 0; return <>
        <rect x="8" y={air ? y : 14} width={width - 16} height="104" fill={tone.water} fillOpacity=".13" /><rect x="8" y={Math.min(y, edge)} width={width - 16} height="78" fill={tone.frame} fillOpacity={air ? 0.1 : 0.32} /><path d={`M8 ${y}H${width - 8}`} stroke={tone.frame} strokeWidth="2.4" />
        {!gap && <Guide d={`M${x - r - 4} ${y - 3 * sign}H${x}`} />}
        <Arrow x1={x - dx - gap} y1={y + dy} x2={x - gap} y2={y} color={tone.sent} width={7} head={14} />
        {back > 0.0005 && <Arrow x1={x + gap} y1={y} x2={x + gap + dx} y2={y + dy} color={tone.echo} width={1.4 + 5.6 * back} head={6 + 8 * back} />}
        {enters && into > 0.0005 && <Arrow x1={x} y1={y} x2={x + 72 * Math.cos(t)} y2={y + sign * 72 * Math.sin(t)} color={tone.sent} width={1.4 + 5.6 * into} head={6 + 8 * into} />}
        {angle <= 75 && angle >= 10 && <AngleArc cx={x} cy={y} r={44} startDeg={air ? 180 - angle : 180} endDeg={air ? 180 : 180 + angle} color={tone.derived} />}
        <Mark x={18} y={air ? y - 60 : edge - 10} anchor="start">{name}</Mark><Mark x={18} y={air ? y + 94 : 32} anchor="start">water</Mark>
        <Pulse x1={16} x2={width / 2 - 12} y={226} a={24} color={tone.sent} /><Pulse x1={width / 2 + 12} x2={width - 16} y={226} a={24 * magnitude} turn={(phaseDeg ?? 0) * rad} color={tone.echo} /></>; }}</Drawing><Key><Legend items={[['arrives or goes on', tone.sent], ['turned back', tone.echo]]} /></Key></PlotStage>
      <PlotStage formula="At every angle"><Drawing height={262} maxWidth={440} label={`Share of pressure turned back against angle. ${criticalDeg === null ? 'No angle gives a full reflection by this rule.' : `All of it turns back below ${show(criticalDeg, 1)} degrees.`}`}>{width => <FigurePlot x={50} y={32} w={width - 68} h={176} xDomain={[0, 90]} yDomain={[0, 1.05]} xTicks={[0, 30, 60, 90]} yTicks={[[0, '0'], [0.5, '0.5'], [1, '1']]} xLabel="Angle from level (°)" yLabel="Pressure turned back">{(px, py) => <>
        {criticalDeg !== null && <><rect x={px(0)} y={py(1.05)} width={px(criticalDeg) - px(0)} height={py(0) - py(1.05)} fill={tone.limit} fillOpacity=".14" /><Guide d={`M${px(criticalDeg)} ${py(0)}V${py(1.05)}`} color={tone.limit} width={2} /></>}
        <Curve points={Array.from({ length: 181 }, (_, k) => [k / 2, at(k / 2).magnitude])} px={px} py={py} tone={tone.echo} />
        <circle cx={px(angle)} cy={py(magnitude)} r="6" fill={tone.echo} stroke="var(--plot)" strokeWidth="1.5" />{criticalDeg !== null && <Mark x={px(criticalDeg) + 6} y={py(0.1)} anchor="start" color={tone.limit}>{`limit ${show(criticalDeg, 1)}°`}</Mark>}</>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Select name="Beyond the water" value={interfaceKey} onChange={setInterfaceKey} options={Object.entries(seabeds).map(([key, { label }]) => [key, label])} />
    <ControlGroup title="Direction"><Slider name="Angle from level" min={2} max={90} value={angle} onChange={setAngle} format={value => value + '°'} /></ControlGroup>
    <Metrics items={[['Pressure turned back', phaseDeg === null ? 'none' : show(magnitude, 3)], ['Shift within the cycle', phaseDeg === null ? 'no echo' : show(Math.abs(phaseDeg), 0, '°')], ['Power turned back', show(100 * back, 1, '%')], ['Level lost', bottomLossDb === null ? 'no echo' : show(Math.max(0, bottomLossDb), 1, 'dB')]]} />
  </Lab>;
}

const tick = (top, count) => Array.from({ length: count + 1 }, (_, k) => Math.round(top * k / count));

// One scale for every frequency, so a larger loss always looks larger.
const top = 240;
function LossCurves({ options, range, loss }) {
  const off = loss.total > top;
  const rows = Array.from({ length: 101 }, (_, k) => { const r = Math.max(5, k * 50); return [r / 1000, transmissionLoss({ ...options, range: r })]; });
  return <PlotStage formula="Loss on the way out"><Drawing height={258} maxWidth={440} label={`Loss against distance. At ${range} metres it is ${show(loss.total, 1)} decibels.`}>{width => <FigurePlot x={52} y={32} w={width - 72} h={172} xDomain={[0, 5]} yDomain={[0, top]} xTicks={[0, 1, 2, 3, 4, 5]} yTicks={tick(top, 4)} xLabel="Distance (km)" yLabel="Loss (dB)">{(px, py) => <>
    <Guide d={`M${px(range / 1000)} ${py(0)}V${py(top)}`} />
    <Curve points={rows.map(([r, l]) => [r, l.spreadingDb])} px={px} py={py} tone={tone.water} dash="7 5" /><Curve points={rows.map(([r, l]) => [r, l.absorptionDb]).filter(([, l]) => l <= top)} px={px} py={py} tone={tone.fault} dash="2 5" /><Curve points={rows.map(([r, l]) => [r, l.total]).filter(([, l]) => l <= top)} px={px} py={py} tone={tone.sent} />
    {off ? <><Arrow x1={px(range / 1000)} y1={py(top) + 26} x2={px(range / 1000)} y2={py(top) + 2} color={tone.sent} /><Mark x={px(range / 1000) + (range > 2500 ? -10 : 10)} y={py(top) + 20} anchor={range > 2500 ? 'end' : 'start'} color={tone.sent}>{`${show(loss.total, 0)} dB`}</Mark></> : <circle cx={px(range / 1000)} cy={py(loss.total)} r="6" fill={tone.sent} stroke="var(--plot)" strokeWidth="1.5" />}</>}</FigurePlot>}</Drawing><Key><Legend items={[['both together', tone.sent], ['spreading, dashed', tone.water], ['turned to heat, dotted', tone.fault]]} /></Key></PlotStage>;
}

/** Fronts on their way to the receiver. Each one is drawn weaker by the loss up to there. */
function Journey({ options, range, loss }) {
  const duct = options.spreading === 'cylindrical';
  return <PlotStage formula="What the journey costs" status={show(loss.total, 1, 'dB')}><Drawing height={258} maxWidth={440} label={`Spreading costs ${show(loss.spreadingDb, 1)} decibels and heat costs ${show(loss.absorptionDb, 1)} decibels.`}>{width => { const [x0, x1, y] = [30, width - 30, 84]; const bar = width - 32; const split = bar * loss.spreadingDb / top; const heat = Math.min(bar - split, bar * loss.absorptionDb / top); return <>
    <rect x="8" y={duct ? y - 34 : 14} width={width - 16} height={duct ? 68 : 140} fill={tone.water} fillOpacity=".13" />{duct && <path d={`M8 ${y - 34}H${width - 8}M8 ${y + 34}H${width - 8}`} stroke={tone.water} strokeWidth="2" />}
    {Array.from({ length: 8 }, (_, k) => { const share = (k + 1) / 9; const half = duct ? 32 : 8 + 58 * share; const lost = transmissionLoss({ ...options, range: Math.max(1, range * share) }).total; const x = x0 + (x1 - x0) * share; const bow = duct ? 5 : 4 + 12 * share; return <path key={k} d={`M${x - bow} ${y - half}Q${x + bow} ${y} ${x - bow} ${y + half}`} fill="none" stroke={tone.sent} strokeWidth="2.6" strokeOpacity={Math.max(0.12, 1 - lost / 130)} />; })}
    <circle cx={x0 - 6} cy={y} r="7" fill={tone.sent} /><rect x={x1} y={y - 11} width="12" height="22" rx="6" fill="var(--plot)" stroke={tone.echo} strokeWidth="2.4" />
    <Mark x={width / 2} y={duct ? y + 58 : 146}>{range < 1000 ? `${range} m` : show(range / 1000, 2, 'km')}</Mark>
    <rect x="16" y="186" width={bar} height="24" fill={c.muted} fillOpacity=".12" /><rect x="16" y="186" width={split} height="24" fill={tone.water} fillOpacity=".5" stroke={tone.water} strokeWidth="1.6" /><rect x={16 + split} y="186" width={heat} height="24" fill={tone.fault} fillOpacity=".4" stroke={tone.fault} strokeWidth="1.6" />
    <Mark x={16} y={178} anchor="start" color={tone.water}>{`spreading ${show(loss.spreadingDb, 1)}`}</Mark><Mark x={width - 16} y={230} anchor="end" color={tone.fault}>{`heat ${show(loss.absorptionDb, 1, 'dB')}`}</Mark></>; }}</Drawing></PlotStage>;
}

const margin = 10;
const floor = 0;
/** Levels from the source down to the receiver, beside the noise that the echo or call must beat. */
function Ladder({ mode, sourceLevel, noiseLevel, directivityIndex, targetStrength, loss, budget }) {
  const steps = mode === 'active'
    ? [['ping', sourceLevel], ['way out', sourceLevel - loss], ['target', sourceLevel - loss + targetStrength], ['way back', budget.receivedLevel]]
    : [['source', sourceLevel], ['way here', budget.receivedLevel]];
  const y = level => 190 - Math.max(floor, Math.min(230, level)) * 0.7;
  const needed = budget.noiseTerm + margin;
  return <PlotStage formula="Levels along the way" status={`${budget.signalExcess >= 0 ? 'heard' : 'missed'}, ${signed(budget.signalExcess, 1, 'dB')}`} tone={budget.signalExcess >= 0 ? 'primary' : 'danger'}><Drawing height={270} maxWidth={440} label={`The received level is ${show(budget.receivedLevel, 1)} decibels. Detection needs ${show(needed, 0)} decibels.`}>{width => { const slot = (width - 88) / steps.length; const x = k => 10 + slot * k; return <>
    <rect x={width - 72} y={y(budget.noiseTerm)} width="60" height={192 - y(budget.noiseTerm)} fill={tone.fault} fillOpacity=".3" stroke={tone.fault} strokeWidth="1.6" />
    <path d={`M10 ${y(needed)}H${width - 12}`} stroke={tone.limit} strokeWidth="2.2" strokeDasharray="6 4" /><path d={`M8 192H${width - 8}`} stroke={tone.frame} strokeWidth="1.8" />
    {steps.map(([name, level], k) => { const color = k === steps.length - 1 ? tone.echo : tone.sent; return <g key={name}>{k > 0 && <Guide d={`M${x(k) + 4} ${y(steps[k - 1][1])}V${y(level)}`} />}<rect x={x(k) + 4} y={y(level)} width={slot - 8} height={Math.max(2, 192 - y(level))} fill={color} fillOpacity=".25" /><path d={`M${x(k) + 4} ${y(level)}H${x(k) + slot - 4}`} stroke={color} strokeWidth="4" /><Mark x={x(k) + slot / 2} y={y(level) - 9}>{show(level, 0)}</Mark><Mark x={x(k) + slot / 2} y={k % 2 ? 228 : 210} color={c.muted}>{name}</Mark></g>; })}
    <Mark x={width - 42} y={210} color={tone.fault}>noise</Mark><Mark x={width - 42} y={228} color={tone.fault}>{show(budget.noiseTerm, 0)}</Mark><Mark x={12} y={256} anchor="start" color={tone.limit}>{`dashed: needs ${show(needed, 0)} dB`}</Mark></>; }}</Drawing></PlotStage>;
}

export function PropagationLab({ initialMode = 'passive', showBudget = false }) {
  const [frequencyIndex, setFrequencyIndex] = useState(4);
  const [range, setRange] = useState(1000);
  const [temperature, setTemperature] = useState(10);
  const [spreading, setSpreading] = useState('spherical');
  const [mode, setMode] = useState(initialMode);
  const [sourceLevel, setSourceLevel] = useState(210);
  const [noiseLevel, setNoiseLevel] = useState(60);
  const [directivityIndex, setDirectivityIndex] = useState(15);
  const [targetStrength, setTargetStrength] = useState(-10);
  const options = { frequencyKHz: frequencies[frequencyIndex], temperature, spreading };
  const loss = transmissionLoss({ ...options, range });
  const budget = sonarBudget({ mode, sourceLevel, noiseLevel, directivityIndex, targetStrength, detectionThreshold: margin, transmissionLoss: loss.total });
  const path = <ControlGroup title="Path">
    <Slider name="Frequency" min={0} max={frequencies.length - 1} value={frequencyIndex} onChange={setFrequencyIndex} format={index => frequencies[index] + ' kHz'} />
    <Slider name="Distance" min={5} max={5000} step={5} value={range} onChange={setRange} format={inUnit('m')} />
    {!showBudget && <Slider name="Water temperature" min={2} max={30} value={temperature} onChange={setTemperature} format={inUnit('°C')} />}
  </ControlGroup>;
  if (!showBudget) return <Lab caption="An arrow at the top of the chart means that the loss is too large to fit. Fronts are drawn fainter as the level falls. The full width of the bar is 240 dB. In the trapped layer the sound spreads in every direction for the first 100 m and only sideways after that.">
    <StagePair><Journey options={options} range={range} loss={loss} /><LossCurves options={options} range={range} loss={loss} /></StagePair>
    <Select name="Room to spread" value={spreading} onChange={setSpreading} options={[['spherical', 'Open water'], ['cylindrical', 'Trapped layer']]} />{path}
    <Metrics items={[['Absorption', show(loss.alpha, 2, 'dB per km')], ['Spreading', show(loss.spreadingDb, 2, 'dB')], ['Turned to heat', show(loss.absorptionDb, 2, 'dB')], ['Total, one way', show(loss.total, 2, 'dB')]]} />
  </Lab>;
  return <Lab caption={`Each block ends at the level in decibels at that point. The noise block is already lowered by the listening gain. The dashed line lies ${margin} dB above it, which is the margin needed to detect the sound. Levels below 0 dB sit on the floor of the picture, but their numbers are correct. An arrow at the top of the loss chart means that the loss is too large to fit.`}>
    <StagePair><Ladder {...{ mode, sourceLevel, noiseLevel, directivityIndex, targetStrength, budget }} loss={loss.total} /><LossCurves options={options} range={range} loss={loss} /></StagePair>
    <Select name="Sonar" value={mode} onChange={setMode} options={[['passive', 'Only listen'], ['active', 'Send a ping']]} />{path}
    <ControlGroup title="Levels"><Slider name="Source level" min={140} max={225} value={sourceLevel} onChange={setSourceLevel} format={inUnit('dB')} />
      {mode === 'active' && <Slider name="Target strength" min={-50} max={10} value={targetStrength} onChange={setTargetStrength} format={inUnit('dB')} />}</ControlGroup>
    <ControlGroup title="Noise"><Slider name="Noise level" min={40} max={120} value={noiseLevel} onChange={setNoiseLevel} format={inUnit('dB')} />
      <Slider name="Listening gain of the beam" min={0} max={30} value={directivityIndex} onChange={setDirectivityIndex} format={inUnit('dB')} /></ControlGroup>
    <Metrics items={[['Loss, one way', show(loss.total, 1, 'dB')], ['Received level', show(budget.receivedLevel, 1, 'dB')], ['Above the noise', signed(budget.snr, 1, 'dB')], ['Spare after the margin', signed(budget.signalExcess, 1, 'dB')]]} />
  </Lab>;
}
