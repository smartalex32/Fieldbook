import React, { useState } from 'react';
import { Arrow, c, ControlGroup, Curve, Dot, Drawing, FigurePlot, Guide, Key, Lab, Legend, Mark, Metrics, PlayCycle, PlotStage, samples, show, Slider, Span, StagePair, tone, useCycle } from './LabParts.jsx';
import { normalisedField, planeWave, probePositions } from './models.js';

const probes = [['A', probePositions[0], tone.back], ['B', probePositions[1], tone.total]];

export default function WaveLab() {
  const [frequency, setFrequency] = useState(300);
  const [permittivity, setPermittivity] = useState(1);
  const clock = useCycle({ step: 30 });
  const phase = clock.time;
  const { speed, wavelength } = planeWave(frequency * 1e6, permittivity);
  const period = 1000 / frequency;
  const now = phase / 360 * period;
  const at = (position, timeNs) => normalisedField(position, wavelength, 360 * timeNs / period);
  const delay = 1e9 * (probes[1][1] - probes[0][1]) / speed;
  const firstPeak = position => (1e9 * position / speed) % period;
  const peakA = firstPeak(probes[0][1]);

  return <Lab caption="The first picture is the wave along its path at one moment. The second is what each probe records as time passes. Both probes record the same shape, and B records it later. Playback always takes three seconds per cycle, whatever the real frequency.">
    <StagePair>
      <PlotStage formula="Along the path" status={`one wavelength is ${show(wavelength, 3, 'm')}`}><Drawing height={246} maxWidth={440} label={`Electric field along two metres at source phase ${Math.floor(phase)} degrees. Crests are ${show(wavelength, 3)} metres apart and move to the right.`}>{width => <FigurePlot x={38} y={36} w={width - 56} h={156} xDomain={[0, 2]} yDomain={[-1.25, 1.25]} xTicks={[0, 0.5, 1, 1.5, 2]} yTicks={[-1, 0, 1]} xLabel="Position (m)" yLabel="E / peak">{(px, py) => <>
        {Array.from({ length: 19 }, (_, k) => 0.1 * (k + 1)).map(x => { const v = at(x, now); return Math.abs(v) > 0.12 && <Arrow key={x} x1={px(x)} y1={py(0)} x2={px(x)} y2={py(v)} color={tone.sent} width={1.2} head={5} />; })}
        <Curve points={samples(x => at(x, now), 0, 2, 160)} px={px} py={py} tone={tone.sent} width={2.8} />
        {probes.map(([name, x, color]) => <g key={name}><Guide d={`M${px(x)} ${py(-1.2)}V${py(1.2)}`} color={color} /><Dot x={px(x)} y={py(at(x, now))} r={6} color={color} /><Mark x={px(x)} y={py(1.25) - 5} color={color}>{name}</Mark></g>)}
        <Arrow x1={px(1.5)} y1={24} x2={px(1.95)} y2={24} color={tone.sent} width={2.2} /></>}</FigurePlot>}</Drawing></PlotStage>
      <PlotStage formula="At the two probes" status={`B is ${show(delay, 2, 'ns')} later`}><Drawing height={246} maxWidth={440} label={`Field at probe A and probe B over ten nanoseconds. B repeats A ${show(delay, 2)} nanoseconds later.`}>{width => <FigurePlot x={38} y={36} w={width - 56} h={156} xDomain={[0, 10]} yDomain={[-1.25, 1.25]} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[-1, 0, 1]} xLabel="Time (ns)" yLabel="E / peak">{(px, py) => <>
        {probes.map(([name, x, color], k) => <Curve key={name} points={samples(t => at(x, t), 0, 10, 200)} px={px} py={py} tone={color} dash={k ? '7 4' : undefined} />)}
        <Span x1={px(peakA)} y1={py(1.12)} x2={px(peakA + delay)} y2={py(1.12)} color={c.ink} width={1.8} head={6} />
        <Guide d={`M${px(now)} ${py(-1.2)}V${py(1.2)}`} color={c.ink} dash="none" width={1.4} />
        {probes.map(([name, x, color]) => <Dot key={name} x={px(now)} y={py(at(x, now))} r={5.5} color={color} />)}</>}</FigurePlot>}</Drawing><Key><Legend items={[['probe A', tone.back], ['probe B', tone.total, 'dashed'], ['this moment', c.ink]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Wave and material">
      <Slider name="Frequency (MHz)" min={150} max={600} step={25} value={frequency} onChange={setFrequency} />
      <Slider name="Relative permittivity (ratio)" min={1} max={4} step={0.25} value={permittivity} onChange={setPermittivity} />
    </ControlGroup>
    <ControlGroup title="Moment in the cycle">
      <Slider name="Source phase (°)" min={0} max={360} value={Math.floor(phase)} onChange={clock.seek} />
      <PlayCycle clock={clock} />
    </ControlGroup>
    <Metrics items={[['Wavelength', wavelength.toFixed(3) + ' m'], ['Phase speed', (speed / 1e6).toFixed(1) + ' × 10⁶ m/s'], ['Delay over 1 m', (1e9 / speed).toFixed(2) + ' ns']]} />
  </Lab>;
}
