import React, { useMemo, useState } from 'react';
import { abs } from './complex.js';
import { Area, Arrow, c, ControlGroup, Curve, Dot, Drawing, FigurePlot, Guide, Key, Lab, Legend, Mark, Metrics, PlotStage, samples, Segmented, Select, show, showIn, Slider, StagePair, tone } from './LabParts.jsx';
import { apertureCut, apertureDirectivity, aperturePatternAt, circularTaperEfficiency, circularTapers, rectangularTaperEfficiency, rectangularTapers, stripWeight } from './aperture-models.js';
import { hornShare, patchImpedance, pointingLossDb } from './field-models.js';
import { reflectorGain, ruzeEfficiency, wavelength } from './link-models.js';
import { fractionalBandwidth, gammaOf } from './matching-models.js';

const radians = degrees => degrees * Math.PI / 180;
const inDb = ratio => 10 * Math.log10(ratio);
const FLOOR = -40;
const floored = value => Math.max(FLOOR, 20 * Math.log10(Math.max(value, 1e-9)));

const squareFields = ['Uniform', 'Cosine, both ways', 'Cosine squared, both ways'];

export function ApertureLab() {
  const [shape, setShape] = useState('circular');
  const [taper, setTaper] = useState('0');
  const [size, setSize] = useState(10);
  const [look, setLook] = useState(4);
  const round = shape === 'circular';
  const tapers = round ? circularTapers : rectangularTapers;
  // The list holds places, so a change of shape keeps the same strength of taper.
  const active = Object.keys(tapers)[taper];
  const { cut, efficiency } = useMemo(() => ({
    cut: apertureCut({ shape, taper: active, sizeWavelengths: size }),
    efficiency: shape === 'circular' ? circularTaperEfficiency(active) : rectangularTaperEfficiency(active) ** 2,
  }), [shape, active, size]);
  const directivity = apertureDirectivity(round ? Math.PI * size ** 2 / 4 : size ** 2, efficiency);
  const here = aperturePatternAt({ shape, taper: active, sizeWavelengths: size }, look);
  const turns = size * Math.sin(radians(look));
  const weight = s => stripWeight({ shape, taper: active }, s);
  const wave = s => weight(s) * Math.cos(Math.PI * turns * s);
  const half = cut.hpbwDeg / 2;

  return <Lab caption="Each strip of the opening sends a wave toward the chosen direction. Straight ahead they all agree. To the side the path length changes across the opening, so some strips push while others pull. The area above the line minus the area below it is what the far receiver gets.">
    <StagePair>
      <PlotStage formula="Across the opening" status={`${show(turns, 2)} wavelengths of delay`}><Drawing height={286} maxWidth={440} label={`Strip contributions across an opening ${size} wavelengths wide, seen from ${show(look, 1)} degrees. The path changes by ${show(turns, 2)} wavelengths from edge to edge, and ${show(100 * here, 1)} percent of the most possible field is left.`}>{width => <FigurePlot x={46} y={34} w={width - 66} h={194} xDomain={[-1, 1]} yDomain={[-1.1, 1.1]} xTicks={[[-0.96, 'edge'], [0, 'centre'], [0.94, 'edge']]} yTicks={[-1, 0, 1]} xLabel="Place across the opening" yLabel="Strip field">{(px, py) => <>
        <Area points={samples(s => Math.max(0, wave(s)), -1, 1, 400)} px={px} py={py} tone={tone.sent} base={0} /><Area points={samples(s => Math.min(0, wave(s)), -1, 1, 400)} px={px} py={py} tone={tone.fault} base={0} />
        <Curve points={samples(weight, -1, 1, 200)} px={px} py={py} tone={c.ink} width={1.6} dash="5 4" /><Curve points={samples(wave, -1, 1, 400)} px={px} py={py} tone={tone.sent} width={2.4} /><path d={`M${px(-1)} ${py(0)}H${px(1)}`} stroke={c.ink} strokeWidth="1.4" /></>}</FigurePlot>}</Drawing><Key><Legend items={[['adds, above the line', tone.sent, 'band'], ['cancels, below it', tone.fault, 'band'], ['strength without delay', c.ink, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="Every direction" status={`beam ${show(cut.hpbwDeg, 1, '°')} wide`}><Drawing height={286} maxWidth={440} label={`Far pattern. The half-power beamwidth is ${show(cut.hpbwDeg, 1)} degrees. At ${show(look, 1)} degrees the level is ${show(floored(here), 1)} decibels.`}>{width => <FigurePlot x={46} y={34} w={width - 66} h={194} xDomain={[-45, 45]} yDomain={[FLOOR, 0]} xTicks={[-45, -30, -15, 0, 15, 30, 45]} yTicks={[-40, -30, -20, -10, 0]} xLabel="Angle from straight ahead (°)" yLabel="Level (dB)">{(px, py) => <>
        <rect x={px(-half)} y={py(0)} width={px(half) - px(-half)} height={py(FLOOR) - py(0)} fill={tone.limit} fillOpacity=".2" />
        <Curve points={cut.thetas.map((a, i) => [a, floored(cut.values[i])]).filter(([a]) => Math.abs(a) <= 45)} px={px} py={py} tone={tone.total} width={2.4} /><Guide d={`M${px(look)} ${py(FLOOR)}V${py(0)}`} color={c.ink} /><Dot x={px(look)} y={py(floored(here))} r={6} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['pattern', tone.total], ['above half power', tone.limit, 'band'], ['chosen direction', tone.total, 'dot']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Opening"><Segmented label="Shape" value={shape} options={[['circular', 'Round'], ['rectangular', 'Square']]} onChange={setShape} /><Select name="Field across the opening" value={taper} options={Object.values(tapers).map(({ label }, place) => [String(place), round ? label : squareFields[place]])} onChange={setTaper} /><Slider name={round ? 'Diameter' : 'Side'} min={4} max={30} value={size} onChange={setSize} format={showIn('λ')} /></ControlGroup>
    <ControlGroup title="Reading"><Slider name="Chosen direction" min={0} max={45} step={0.5} value={look} onChange={setLook} format={showIn('°', 1)} /></ControlGroup>
    <Metrics items={[['Half-power beamwidth', show(cut.hpbwDeg, 1, '°')], ['Null to null', show(cut.firstNullDeg, 1, '°')], ['Highest sidelobe', show(cut.sidelobeDb, 1, 'dB')], ['Taper efficiency', show(efficiency, 3)], ['Directivity', show(inDb(directivity), 2, 'dBi')], ['Level this way', here < 0.001 ? 'below −60 dB' : show(20 * Math.log10(here), 1, 'dB')]]} />
  </Lab>;
}

const planes = [['uniform', 'E-plane, even field'], ['cosine', 'H-plane, cosine field']];

export function HornLab() {
  const [mouth, setMouth] = useState(3);
  const [flare, setFlare] = useState(6);
  const [plane, setPlane] = useState('uniform');
  const useful = w => w * hornShare(w, flare, plane, 120);
  const most = plane === 'uniform' ? 1 : 8 / Math.PI ** 2;
  const best = Math.sqrt((plane === 'uniform' ? 2 : 3) * flare);
  const lag = mouth ** 2 / (8 * flare);
  const kept = useful(mouth) / (mouth * most);

  return <Lab caption="Wavefronts spread out from the point where the walls would meet, so they reach the mouth curved. The field at the edges of the mouth is late. A wider mouth collects more area but also makes the edges later, and beyond the best width the extra area does more harm than good.">
    <StagePair>
      <PlotStage formula="Inside the horn, to scale" status={`edges ${show(lag, 2, 'λ')} late`}><Drawing height={width => 8 * Math.min(27, (width - 40) / 13) + 74} maxWidth={440} label={`A horn whose walls meet ${flare} wavelengths behind a mouth ${show(mouth, 1)} wavelengths wide. The edge wave travels about ${show(lag, 2)} wavelengths farther.`}>{(width, height) => {
        const u = Math.min(27, (width - 40) / 13); const [x, y] = [24, height / 2 - 6]; const end = x + flare * u; const slope = Math.atan(mouth / 2 / flare); const throat = Math.min(0.35, 0.8 / mouth);
        const arc = r => `M${(x + u * r * Math.cos(slope)).toFixed(1)} ${(y - u * r * Math.sin(slope)).toFixed(1)}A${u * r} ${u * r} 0 0 1 ${(x + u * r * Math.cos(slope)).toFixed(1)} ${(y + u * r * Math.sin(slope)).toFixed(1)}`;
        return <><path d={`M${x} ${y}L${end} ${y - u * mouth / 2}M${x} ${y}L${end} ${y + u * mouth / 2}`} stroke={tone.frame} strokeWidth="1.6" strokeDasharray="3 4" /><path d={[-1, 1].map(k => `M${x + (end - x) * throat} ${y + k * u * mouth / 2 * throat}L${end} ${y + k * u * mouth / 2}`).join('')} stroke={tone.frame} strokeWidth="4" />
          <path d={Array.from({ length: flare }, (_, k) => k + 1).filter(r => r > flare * throat).map(arc).join('')} fill="none" stroke={tone.sent} strokeWidth="2.2" /><Guide d={`M${end} ${y - u * mouth / 2}V${y + u * mouth / 2}`} color={tone.limit} width={2.2} /><Dot x={x} y={y} r={3.5} color={c.ink} />
          <Mark x={12} y={height - 8} anchor="start">{`depth ${flare} λ`}</Mark><Mark x={width - 12} y={height - 8} anchor="end">{`mouth ${show(mouth, 1)} λ`}</Mark></>; }}</Drawing><Key><Legend items={[['one wavefront per λ', tone.sent], ['mouth', tone.limit, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="What a wider mouth buys" status={mouth > best * 1.03 ? 'past the best width' : mouth < best * 0.97 ? 'below the best width' : 'near the best width'}><Drawing height={290} maxWidth={440} label={`Useful width against mouth width. At ${show(mouth, 1)} wavelengths the useful width is ${show(useful(mouth), 2)} wavelengths. The usual design target is ${show(best, 1)} wavelengths.`}>{width => <FigurePlot x={46} y={34} w={width - 66} h={198} xDomain={[0, 8]} yDomain={[0, 8]} xTicks={[0, 2, 4, 6, 8]} yTicks={[0, 2, 4, 6, 8]} xLabel="Mouth width (λ)" yLabel="Useful width (λ)">{(px, py) => <><Curve points={[[0, 0], [8, 8 * most]]} px={px} py={py} tone={tone.total} width={2} dash="6 4" /><Curve points={samples(useful, 0.05, 8, 90)} px={px} py={py} tone={tone.sent} width={2.8} /><Guide d={`M${px(best)} ${py(0)}V${py(8)}`} color={tone.limit} width={2} /><Dot x={px(mouth)} y={py(useful(mouth))} r={6.5} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['with late edges', tone.sent], ['if edges were on time', tone.total, 'dashed'], ['design target', tone.limit, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Horn"><Slider name="Mouth width" min={1} max={8} step={0.1} value={mouth} onChange={setMouth} format={showIn('λ', 1)} /><Slider name="Depth from apex to mouth" min={4} max={12} value={flare} onChange={setFlare} format={showIn('λ')} /><Segmented label="Cut through the horn" value={plane} options={planes} onChange={setPlane} /></ControlGroup>
    <Metrics items={[['Extra path at the edge', show(lag, 3, 'λ')], ['Edge field is late by', show(360 * lag, 0, '°')], ['Kept after late edges', show(100 * kept, 0, '%')], ['Design target width', show(best, 1, 'λ')]]} />
  </Lab>;
}

export function DishLab() {
  const [diameter, setDiameter] = useState(1.2);
  const [frequency, setFrequency] = useState(12);
  const [error, setError] = useState(0.5);
  const [offset, setOffset] = useState(0.3);
  const gain = (ghz, rough) => inDb(reflectorGain(diameter, ghz * 1e9, 0.6) * (rough ? ruzeEfficiency(error / 1000, ghz * 1e9) : 1));
  const beamwidth = 70 * wavelength(frequency * 1e9) / diameter;
  const surface = -inDb(ruzeEfficiency(error / 1000, frequency * 1e9));
  const pointing = pointingLossDb(offset, beamwidth);
  const missed = offset > beamwidth;
  const peak = gain(frequency, true);
  const clip = value => Math.max(10, value);
  const reach = beamwidth * Math.sqrt(30 / 12);

  return <Lab caption="A bigger dish or a higher frequency gives more gain and a narrower beam. The same dish then needs a smoother surface and steadier aim. The bumps in the drawing are far larger than life. The aiming rule holds only inside the main beam.">
    <StagePair>
      <PlotStage formula="Aim" status={missed ? 'the target is outside the beam' : `aiming costs ${show(pointing, 2, 'dB')}`}><Drawing height={330} maxWidth={440} label={`A ${show(diameter, 1)} metre dish. The beam is ${show(beamwidth, 2)} degrees wide and the target is ${show(offset, 2)} degrees from its centre.`}>{width => { const tall = 18 * diameter; const [x, y] = [width / 2 - 30, 62]; return <>
        <path d={'M' + samples(t => t, -1, 1, 80).map(([t]) => `${(x + 0.42 * tall * t * t + Math.min(2.4, 0.1 * tall) * error * Math.sin(23 * t) * (1 - t * t)).toFixed(1)} ${(y + tall * t).toFixed(1)}`).join('L')} fill="none" stroke={c.ink} strokeWidth="3" /><path d={`M${x + 0.42 * tall} ${y - tall}L${x + 0.62 * tall} ${y}L${x + 0.42 * tall} ${y + tall}`} fill="none" stroke={tone.frame} strokeWidth="1.4" /><circle cx={x + 0.62 * tall} cy={y} r="3.5" fill={tone.sent} />
        {[-0.7, 0, 0.7].map(t => <Arrow key={t} x1={x + 0.62 * tall + 14} y1={y + tall * t} x2={x + 0.62 * tall + 62} y2={y + tall * t} color={tone.sent} width={2} />)}<Mark x={12} y={20} anchor="start">{`${show(diameter, 1)} m across`}</Mark>
        <FigurePlot x={46} y={150} w={width - 66} h={122} xDomain={[-2, 2]} yDomain={[-30, 0]} xTicks={[-2, -1, 0, 1, 2]} yTicks={[-30, -20, -10, 0]} xLabel="Angle from the aim (°)" yLabel="Beam (dB)">{(px, py) => <><Curve points={samples(a => -pointingLossDb(a, beamwidth), -Math.min(2, reach), Math.min(2, reach), 100)} px={px} py={py} tone={tone.sent} width={2.6} /><Guide d={`M${px(offset)} ${py(-30)}V${py(0)}`} color={tone.limit} width={2.4} />{!missed && <Dot x={px(offset)} y={py(-pointing)} r={6} />}</>}</FigurePlot></>; }}</Drawing><Key><Legend items={[['main beam', tone.sent], ['target', tone.limit, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="Gain against frequency" status={surface > 3 ? 'the surface is too rough' : `${show(peak, 1, 'dBi')} at the centre`}><Drawing height={330} maxWidth={440} label={`Gain against frequency for a perfect and a rough surface. At ${frequency} gigahertz roughness costs ${show(surface, 2)} decibels.`}>{width => <FigurePlot x={46} y={34} w={width - 66} h={238} xDomain={[2, 30]} yDomain={[10, 60]} xTicks={[2, 10, 20, 30]} yTicks={[10, 20, 30, 40, 50, 60]} xLabel="Frequency (GHz)" yLabel="Gain (dBi)">{(px, py) => <><Curve points={samples(f => gain(f, false), 2, 30, 80)} px={px} py={py} tone={tone.total} width={2} dash="6 4" /><Curve points={samples(f => clip(gain(f, true)), 2, 30, 120)} px={px} py={py} tone={tone.sent} width={2.8} /><Dot x={px(frequency)} y={py(clip(peak))} r={6.5} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['this surface', tone.sent], ['perfect surface', tone.total, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Dish"><Slider name="Dish diameter" min={0.6} max={3} step={0.1} value={diameter} onChange={setDiameter} format={showIn('m', 1)} /><Slider name="Surface error" min={0} max={1.5} step={0.1} value={error} onChange={setError} format={showIn('mm rms', 1)} /></ControlGroup>
    <ControlGroup title="Use"><Slider name="Frequency" min={2} max={30} value={frequency} onChange={setFrequency} format={showIn('GHz')} /><Slider name="Aiming error" min={0} max={1} step={0.05} value={offset} onChange={setOffset} format={showIn('°', 2)} /></ControlGroup>
    <Metrics items={[['Gain of a perfect dish', show(gain(frequency, false), 1, 'dBi')], ['Lost to roughness', show(surface, 2, 'dB')], ['Beamwidth', show(beamwidth, 2, '°')], ['Lost to aiming', missed ? 'outside the beam' : show(pointing, 2, 'dB')], ['Gain toward the target', missed ? 'outside the beam' : show(peak - pointing, 1, 'dBi')]]} />
  </Lab>;
}

export function PatchLab() {
  const [inset, setInset] = useState(0);
  const [edge, setEdge] = useState(250);
  const [q, setQ] = useState(40);
  const feed = edge * Math.cos(Math.PI * inset) ** 2;
  const reflectionAt = ratio => gammaOf(patchImpedance({ edge, inset, q, ratio }));
  const level = ratio => Math.max(-30, 20 * Math.log10(Math.max(abs(reflectionAt(ratio)), 1e-6)));
  const band = fractionalBandwidth(reflectionAt, -10, [0.9, 1.1]);
  const returned = 100 * abs(reflectionAt(1)) ** 2;

  return <Lab caption="The voltage under the patch is high at both ends and zero in the middle. The current is the other way round. Resistance is voltage divided by current, so moving the feed inward lowers it. Move the feed until it matches the 50 Ω line. The Q sets how quickly the match is lost away from resonance.">
    <StagePair>
      <PlotStage formula="Along the patch" status={`feed sees ${show(feed, 0, 'Ω')}`}><Drawing height={320} maxWidth={440} label={`Patch from above, fed ${show(inset, 2)} of its length in from one end, with the voltage and current along it. The feed resistance is ${show(feed, 0)} ohms.`}>{width => { const [x1, x2] = [54, width - 24]; const at = x1 + (x2 - x1) * inset; const t = 44; return <>
        <path d={`M${x1} ${t}H${x2}V${t + 86}H${x1}V${t + 54}H${at}V${t + 32}H${x1}Z`} fill={c.ink} fillOpacity=".14" stroke={c.ink} strokeWidth="2" /><path d={`M12 ${t + 43}H${at}`} stroke={tone.sent} strokeWidth="7" /><Dot x={at} y={t + 43} r={5.5} /><Mark x={(x1 + x2) / 2} y={26}>patch from above</Mark>
        <FigurePlot x={x1} y={172} w={x2 - x1} h={96} xDomain={[0, 1]} yDomain={[-1.1, 1.1]} xTicks={[[0.03, 'end'], [0.5, 'middle'], [0.96, 'end']]} yTicks={[-1, 0, 1]} yLabel="Relative size">{(px, py) => <><Curve points={samples(s => Math.cos(Math.PI * s), 0, 1, 80)} px={px} py={py} tone={tone.sent} width={2.8} /><Curve points={samples(s => Math.sin(Math.PI * s), 0, 1, 80)} px={px} py={py} tone={tone.current} width={2.4} dash="6 4" /><Guide d={`M${px(inset)} ${py(-1.1)}V${py(1.1)}`} color={tone.limit} width={2} /></>}</FigurePlot></>; }}</Drawing><Key><Legend items={[['voltage', tone.sent], ['current', tone.current, 'dashed'], ['feed', tone.limit, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="Reflection near resonance" status={band ? `usable over ${show(100 * band.width, 1, '%')}` : 'never below −10 dB'}><Drawing height={320} maxWidth={440} label={`Reflection against frequency. At resonance ${show(returned, 1)} percent of the power returns.${band ? ` The level stays below −10 decibels over ${show(100 * band.width, 1)} percent of the resonant frequency.` : ''}`}>{width => <FigurePlot x={46} y={34} w={width - 66} h={228} xDomain={[0.9, 1.1]} yDomain={[-30, 0]} xTicks={[0.9, 0.95, [1, '1'], 1.05, 1.1]} yTicks={[-30, -20, -10, 0]} xLabel="Frequency / resonance" yLabel="Reflection (dB)">{(px, py) => <>{band && <rect x={px(band.low)} y={py(0)} width={px(band.high) - px(band.low)} height={py(-30) - py(0)} fill={tone.limit} fillOpacity=".18" />}<Guide d={`M${px(0.9)} ${py(-10)}H${px(1.1)}`} color={tone.limit} width={2} /><Curve points={samples(level, 0.9, 1.1, 200)} px={px} py={py} tone={tone.back} width={2.8} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['reflection', tone.back], ['−10 dB limit', tone.limit, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Feed"><Slider name="Feed depth y₀/L" min={0} max={0.5} step={0.005} value={inset} onChange={setInset} format={showIn('', 3)} /></ControlGroup>
    <ControlGroup title="Patch"><Slider name="Resistance at the end" min={150} max={300} step={10} value={edge} onChange={setEdge} format={showIn('Ω')} /><Slider name="Resonance Q" min={20} max={100} step={5} value={q} onChange={setQ} /></ControlGroup>
    <Metrics items={[['Feed resistance', show(feed, 1, 'Ω')], ['Returned at resonance', show(returned, 1, '%')], ['Depth on a 28.8 mm patch', show(28.8 * inset, 1, 'mm')], ['Band below −10 dB', band ? show(100 * band.width, 1, '%') : 'none']]} />
  </Lab>;
}
