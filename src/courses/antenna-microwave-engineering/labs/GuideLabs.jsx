import React, { useState } from 'react';
import { abs } from './complex.js';
import { Area, Arrow, c, ControlGroup, Curve, Dot, Drawing, FigurePlot, Guide, Key, Lab, Legend, Line, Mark, Metrics, PlayCycle, PlotStage, samples, Segmented, Select, show, showIn, Slider, StagePair, tone, useCycle } from './LabParts.jsx';
import { loadedQ, resonatorTransmission } from './field-models.js';
import { bands, bounceAngleDeg, C0, cutoffHz, modes, propagation, singleModeWindow, transverseVector } from './waveguide-models.js';

const bandOptions = Object.entries(bands).map(([key, { label }]) => [key, label]);
const range = [4, 26];

function GuideControls({ band, setBand, frequency, setFrequency }) {
  return <><Select name="Waveguide" value={band} options={bandOptions} onChange={setBand} /><Slider name="Operating frequency" min={range[0]} max={range[1]} step={0.5} value={frequency} onChange={setFrequency} format={showIn('GHz', 1)} /></>;
}

export function WaveguideLab() {
  const [band, setBand] = useState('wr90');
  const [modeKey, setModeKey] = useState('TE10');
  const [frequency, setFrequency] = useState(10);
  const { a, b } = bands[band];
  const mode = modes.find(({ key }) => key === modeKey);
  const cutoffs = modes.map(each => ({ ...each, ghz: cutoffHz({ a, b, ...each }) / 1e9 }));
  const passing = cutoffs.filter(({ ghz }) => frequency > ghz);
  const cutoff = cutoffs.find(({ key }) => key === modeKey).ghz;
  const passes = frequency > cutoff;
  const window = singleModeWindow({ a, b });

  return <Lab caption="Each mode is one field shape that fits between the metal walls. A shape with more changes across the opening needs a shorter wave, so its cutoff frequency is higher. Every mode whose cutoff lies below the operating frequency can travel, and a clean guide lets only one through.">
    <StagePair>
      <PlotStage formula={`Electric field of ${modeKey}`} status={passes ? 'this mode travels' : 'this mode dies away'}><Drawing height={width => 10.16 * Math.min(16, (width - 40) / 22.86) + 74} maxWidth={440} label={`Cross-section ${show(1000 * a, 2)} by ${show(1000 * b, 2)} millimetres with arrows for the electric field of ${modeKey}. ${passes ? 'The mode travels' : 'The mode dies away'} at ${show(frequency, 1)} gigahertz.`}>{(width, height) => {
        const u = Math.min(16, (width - 40) / 22.86); const [w, h] = [1000 * a * u, 1000 * b * u]; const [x, y] = [(width - w) / 2, (height - 26 - h) / 2]; const [columns, rows] = [9, 3]; const reach = 0.43 * Math.min(h / rows, w / columns);
        return <><rect x={x} y={y} width={w} height={h} fill={tone.sent} fillOpacity=".06" stroke={tone.frame} strokeWidth="5" />
          {Array.from({ length: columns * rows }, (_, k) => { const [i, j] = [k % columns, Math.floor(k / columns)]; const [cx, cy] = [(i + 0.5) / columns, (j + 0.5) / rows]; const [ex, ey] = transverseVector({ ...mode, a, b }, cx, 1 - cy); const [px, py] = [x + w * cx, y + h * cy];
            return Math.hypot(ex, ey) > 0.12 && <Arrow key={k} x1={px - ex * reach} y1={py + ey * reach} x2={px + ex * reach} y2={py - ey * reach} color={tone.sent} width={2} head={5} />; })}
          <Mark x={width / 2} y={height - 8}>{`${show(1000 * a, 2)} × ${show(1000 * b, 2)} mm, to scale`}</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Which modes can travel" status={`${passing.length} of 5 travel`}><Drawing height={270} maxWidth={440} label={`Cutoff of five modes against frequency. At ${show(frequency, 1)} gigahertz ${passing.length ? passing.map(({ key }) => key).join(', ') + ' can travel' : 'none can travel'}.`}>{width => <FigurePlot x={58} y={20} w={width - 78} h={192} xDomain={[0, 40]} yDomain={[0, 5]} xTicks={[0, 10, 20, 30, 40]} yTicks={modes.map(({ key }, i) => [4.5 - i, key])} xLabel="Frequency (GHz)">{(px, py) => <>
        {cutoffs.map(({ key, ghz }, i) => <g key={key}><rect x={px(ghz)} y={py(4.8 - i)} width={px(40) - px(ghz)} height={py(0) - py(0.6)} fill={key === modeKey ? tone.sent : c.muted} fillOpacity={key === modeKey ? 0.42 : 0.2} stroke={key === modeKey ? tone.sent : c.muted} strokeWidth="1.6" /><circle cx={px(frequency)} cy={py(4.5 - i)} r="5.5" fill={frequency > ghz ? tone.limit : c.plot} stroke={tone.limit} strokeWidth="2.2" /></g>)}
        <Guide d={`M${px(frequency)} ${py(0)}V${py(5)}`} color={tone.limit} width={2} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['range where the chosen mode travels', tone.sent, 'band'], ['travels here', tone.limit, 'dot'], ['dies away here', tone.limit, 'open']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Guide and frequency"><GuideControls {...{ band, setBand, frequency, setFrequency }} /></ControlGroup>
    <ControlGroup title="Field shape"><Segmented label="Mode" value={modeKey} options={modes.map(({ key }) => [key, key])} onChange={setModeKey} /></ControlGroup>
    <Metrics items={[['Cutoff of this mode', show(cutoff, 3, 'GHz')], ['Status', passes ? 'Travels' : 'Below cutoff'], ['TE20 and TE01 cut off at', `${show(cutoffs[1].ghz, 3)} and ${show(cutoffs[2].ghz, 3, 'GHz')}`], ['Only TE10 travels between', `${show(window.lowHz / 1e9, 2)} and ${show(window.highHz / 1e9, 2, 'GHz')}`]]} />
  </Lab>;
}

const viewMm = 120;

export function DispersionLab() {
  const [band, setBand] = useState('wr90');
  const [frequency, setFrequency] = useState(10);
  const clock = useCycle({ step: 30, seconds: 3 });
  const { a, b } = bands[band];
  const at = ghz => propagation({ a, b, m: 1, n: 0, frequencyHz: ghz * 1e9 });
  const now = at(frequency);
  const fc = now.fc / 1e9;
  const phase = clock.time * Math.PI / 180;
  const free = 1000 * C0 / (frequency * 1e9);
  const field = z => now.propagates ? Math.cos(phase - 2 * Math.PI * z / (1000 * now.guideWavelength)) : Math.cos(phase) * 10 ** (-(now.attenuationDbPerMm ?? 0) * z / 20);
  const angle = bounceAngleDeg(now.fc, frequency * 1e9);
  const legs = () => {
    // A ray of fixed length crosses the guide from wall to wall. Its progress along the axis is the group velocity.
    const [forward, sideways] = [Math.cos(angle * Math.PI / 180), Math.sin(angle * Math.PI / 180)]; const wide = 1000 * a; const points = [[0, 0]];
    for (let done = 0; done < viewMm - 1e-6;) { const leg = Math.min(viewMm - done, wide / sideways); done += leg; const [z, side] = points.at(-1); points.push([z + leg * forward, points.length % 2 ? side + leg * sideways : side - leg * sideways]); }
    return points;
  };

  return <Lab caption="The TE10 mode acts like a plane wave that bounces between the side walls. Near cutoff it bounces almost straight across, so it makes little progress: energy moves slowly, while the crests of the pattern along the guide are far apart and slide by faster than light. Below cutoff nothing travels and the field only fades.">
    <StagePair>
      <PlotStage formula="Along the guide, seen from above" status={now.propagates ? `bounces at ${show(angle, 0, '°')} to the axis` : 'fades without travelling'}><Drawing height={318} maxWidth={440} label={now.propagates ? `Bouncing path at ${show(angle, 0)} degrees to the axis. The guide wavelength is ${show(1000 * now.guideWavelength, 1)} millimetres and the free-space wavelength is ${show(free, 1)} millimetres.` : `The field fades by ${show(now.attenuationDbPerMm, 2)} decibels per millimetre.`}>{width => {
        const u = (width - 66) / viewMm; const wide = 1000 * a * u; const top = 40; const points = now.propagates ? legs() : []; const at2 = ([z, side]) => [46 + z * u, top + 6 + side * u];
        return <><Mark x={12} y={22} anchor="start">{now.propagates ? 'path while light covers 120 mm' : 'no path: the wave is too long to fit'}</Mark><Line x1={46} x2={width - 20} y={top + 6 + wide / 2} gap={wide} />
          {points.length > 2 && <path d={'M' + points.slice(0, -1).map(p => at2(p).map(v => v.toFixed(1)).join(' ')).join('L')} fill="none" stroke={tone.sent} strokeWidth="2.4" strokeLinejoin="round" />}{points.length > 1 && <Arrow x1={at2(points.at(-2))[0]} y1={at2(points.at(-2))[1]} x2={at2(points.at(-1))[0]} y2={at2(points.at(-1))[1]} color={tone.sent} width={2.4} head={8} />}
          <FigurePlot x={46} y={164} w={width - 66} h={104} xDomain={[0, viewMm]} yDomain={[-1.1, 1.1]} xTicks={[0, 40, 80, 120]} yTicks={[-1, 0, 1]} xLabel="Distance along the guide (mm)" yLabel="Field on the centre line">{(px, py) => <><Curve points={samples(z => Math.cos(phase - 2 * Math.PI * z / free), 0, viewMm, 240)} px={px} py={py} tone={c.muted} width={1.6} dash="4 4" /><Curve points={samples(field, 0, viewMm, 240)} px={px} py={py} tone={tone.sent} width={2.8} /></>}</FigurePlot></>; }}</Drawing><Key><Legend items={[['in the guide', tone.sent], ['in open air', c.muted, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="Two speeds" status={now.propagates ? `energy at ${show(now.groupVelocityOverC, 2)} c` : 'no speed below cutoff'}><Drawing height={318} maxWidth={440} label={`Phase and group velocity against frequency, with cutoff at ${show(fc, 2)} gigahertz.${now.propagates ? ` At ${show(frequency, 1)} gigahertz they are ${show(now.phaseVelocityOverC, 2)} and ${show(now.groupVelocityOverC, 2)} times the speed of light.` : ''}`}>{width => <FigurePlot x={46} y={34} w={width - 66} h={226} xDomain={range} yDomain={[0, 3]} xTicks={[4, 10, 16, 22]} yTicks={[0, 1, 2, 3]} xLabel="Frequency (GHz)" yLabel="Speed / c">{(px, py) => { const from = Math.max(range[0], fc / Math.sqrt(1 - 1 / 9) + 1e-6); return <>
        <rect x={px(range[0])} y={py(3)} width={px(Math.max(range[0], fc)) - px(range[0])} height={py(0) - py(3)} fill={c.muted} fillOpacity=".16" /><Guide d={`M${px(range[0])} ${py(1)}H${px(range[1])}`} color={c.ink} />
        <Curve points={samples(f => at(f).phaseVelocityOverC, from, range[1], 120)} px={px} py={py} tone={tone.back} width={2.6} dash="7 4" /><Curve points={samples(f => f <= fc ? 0 : at(f).groupVelocityOverC, fc, range[1], 160)} px={px} py={py} tone={tone.sent} width={2.8} />
        <Guide d={`M${px(frequency)} ${py(0)}V${py(3)}`} color={tone.limit} width={2} />{now.propagates && <><Dot x={px(frequency)} y={py(now.groupVelocityOverC)} r={6} color={tone.sent} />{now.phaseVelocityOverC < 3 && <Dot x={px(frequency)} y={py(now.phaseVelocityOverC)} r={6} color={tone.back} open />}</>}</>; }}</FigurePlot>}</Drawing><Key><Legend items={[['energy (group)', tone.sent], ['crests (phase)', tone.back, 'dashed'], ['below cutoff', c.muted, 'band']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Guide and frequency"><GuideControls {...{ band, setBand, frequency, setFrequency }} /></ControlGroup>
    <ControlGroup title="Moment"><Slider name="Moment in the cycle" min={0} max={360} value={Math.floor(clock.time)} onChange={clock.seek} format={showIn('°')} /><PlayCycle clock={clock} noun="wave" /></ControlGroup>
    <Metrics items={[['Cutoff', show(fc, 3, 'GHz')], ['Guide wavelength', now.propagates ? show(1000 * now.guideWavelength, 2, 'mm') : 'none'], ['Phase and group speed', now.propagates ? `${show(now.phaseVelocityOverC, 3)} and ${show(now.groupVelocityOverC, 3)} c` : 'none'],
      now.propagates ? ['Wave impedance', show(now.waveImpedance, 1, 'Ω')] : ['Fades by', show(now.attenuationDbPerMm, 3, 'dB/mm')]]} />
  </Lab>;
}

export function ResonatorLab() {
  const [unloaded, setUnloaded] = useState(1000);
  const [external, setExternal] = useState(1000);
  const loaded = loadedQ(unloaded, external);
  const peak = 1 - loaded / unloaded;
  const centre = 2450;
  const through = offset => abs(resonatorTransmission({ unloaded, external, ratio: 1 + offset / centre }));
  const level = offset => Math.max(-40, 20 * Math.log10(through(offset)));
  const width = centre / loaded;
  const peakDb = 20 * Math.log10(peak);
  const left = (cycles, q) => Math.exp(-2 * Math.PI * cycles / q);
  const heat = 100 * loaded / unloaded;

  return <Lab caption="Stop feeding the resonator and its stored energy drains in two ways: into heat inside it and out through its ports. Slower draining means a higher Q and a narrower peak. Weak coupling makes the peak narrow, but then the energy stays long enough for heat to take a large share.">
    <StagePair>
      <PlotStage formula="After the signal stops" status={`${show(heat, 0, '%')} ends as heat`}><Drawing height={306} maxWidth={440} label={`Stored energy against cycles after the signal stops. Of the energy, ${show(heat, 0)} percent becomes heat and the rest leaves through the ports.`}>{w => <>
        <FigurePlot x={46} y={34} w={w - 66} h={146} xDomain={[0, 400]} yDomain={[0, 100]} xTicks={[0, 100, 200, 300, 400]} yTicks={[0, 50, 100]} xLabel="Cycles after the signal stops" yLabel="Energy left (%)">{(px, py) => <><Area points={samples(n => 100 * left(n, loaded), 0, 400, 120)} px={px} py={py} tone={tone.total} base={0} /><Curve points={samples(n => 100 * left(n, loaded), 0, 400, 120)} px={px} py={py} tone={tone.total} width={2.8} /><Curve points={samples(n => 100 * left(n, unloaded), 0, 400, 120)} px={px} py={py} tone={tone.fault} width={2} dash="6 4" /></>}</FigurePlot>
        {(() => { const cut = 12 + (w - 24) * heat / 100; return <><rect x={12} y={256} width={cut - 12} height="20" fill={tone.fault} fillOpacity=".2" stroke={tone.fault} strokeWidth="1.6" strokeDasharray="4 3" /><rect x={cut} y={256} width={w - 12 - cut} height="20" fill={tone.sent} fillOpacity=".4" stroke={tone.sent} strokeWidth="1.6" /><Mark x={12} y={298} anchor="start" color={tone.fault}>{`heat ${show(heat, 0, '%')}`}</Mark><Mark x={w - 12} y={298} anchor="end">{`out of the ports ${show(100 - heat, 0, '%')}`}</Mark></>; })()}</>}</Drawing><Key><Legend items={[['with its ports', tone.total], ['heat loss alone', tone.fault, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="Passed from port to port" status={`${show(width, width < 10 ? 1 : 0, 'MHz')} wide`}><Drawing height={306} maxWidth={440} label={`Transmission around 2450 megahertz. The peak loses ${show(-peakDb, 2)} decibels and the half-power width is ${show(width, 1)} megahertz.`}>{w => <FigurePlot x={46} y={34} w={w - 66} h={214} xDomain={[-30, 30]} yDomain={[-40, 0]} xTicks={[-30, -15, 0, 15, 30]} yTicks={[-40, -30, -20, -10, 0]} xLabel="Away from 2450 MHz (MHz)" yLabel="Transmission (dB)">{(px, py) => { const [from, to] = [Math.max(-30, -width / 2), Math.min(30, width / 2)]; return <><rect x={px(from)} y={py(0)} width={px(to) - px(from)} height={py(-40) - py(0)} fill={tone.limit} fillOpacity=".18" /><Curve points={samples(level, -30, 30, 300)} px={px} py={py} tone={tone.back} width={2.8} /><Dot x={px(0)} y={py(Math.max(-40, peakDb))} /></>; }}</FigurePlot>}</Drawing><Key><Legend items={[['transmission', tone.back], ['half-power band', tone.limit, 'band']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Resonator"><Slider name="Unloaded Q (its own losses)" min={100} max={3000} step={50} value={unloaded} onChange={setUnloaded} /><Slider name="External Q (its ports)" min={100} max={3000} step={50} value={external} onChange={setExternal} /></ControlGroup>
    <Metrics items={[['Loaded Q', show(loaded, 0)], ['Insertion loss at the peak', show(-peakDb, 2, 'dB')], ['Half-power bandwidth', show(width, 2, 'MHz')]]} />
  </Lab>;
}
