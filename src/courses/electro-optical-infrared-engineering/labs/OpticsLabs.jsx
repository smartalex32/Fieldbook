import React, { useState } from 'react';
import { airyBrightness, defocusedMarks, imageGrating, circularPupilMtf, thinLens } from './models.js';
import { Arrow, c, ControlGroup, Curve, Dot, Drawing, FigurePlot, greyOf, Guide, Key, Lab, Legend, Lens, Line, Mark, Metrics, Picture, PlotStage, samples, show, showIn, Slider, StagePair, tone } from './LabParts.jsx';

const mm = 1e-3;
const sensorMm = 50;

export function RayLab({ initialObjectMm = 200 }) {
  const [objectMm, setObject] = useState(initialObjectMm);
  const [focalMm, setFocal] = useState(40);
  const [apertureMm, setAperture] = useState(12);
  const setup = { objectDistanceM: objectMm * mm, focalLengthM: focalMm * mm, apertureM: apertureMm * mm, sensorDistanceM: sensorMm * mm };
  const lens = thinLens(setup);
  const imageMm = lens.imageDistanceM / mm;
  const blurMm = lens.blurDiameterM / mm;
  const imageHeight = 10 * lens.magnification;
  const state = blurMm < 0.05 ? 'in focus on the sensor' : imageMm > sensorMm ? 'focus falls behind the sensor' : 'focus falls before the sensor';
  const picture = defocusedMarks({ ...setup, spacingM: 10 * mm, markM: 3 * mm, cellM: 0.25 * mm, columns: 72, rows: 72 });

  return <Lab caption="An ideal thin lens in air. Heights are stretched compared with lengths. The sensor stays 50 mm behind the lens. The sensor picture shows the size of the blur, not its brightness. The blur leaves out diffraction and lens errors.">
    <StagePair>
      <PlotStage formula="Rays from the top of a card" status={state} statusLive><Drawing height={270} maxWidth={520} label={`A card ${objectMm} millimetres in front of a lens of focal length ${focalMm} millimetres. The rays meet ${show(imageMm, 1)} millimetres behind the lens. The sensor is at 50 millimetres.`}>{width => { const s = (width - 24) / 366; const x = at => 12 + (at + 260) * s; const [y, k] = [126, 4]; const end = Math.max(imageMm, sensorMm) + 0.0001; const height = (edge, at) => edge + (imageHeight - edge) * at / imageMm; const edges = [apertureMm / 2, 0, -apertureMm / 2]; return <>
        <Line d={`M8 ${y}H${width - 8}`} color={c.grid} width={1.6} dash="4 5" /><Lens x={x(0)} y={y} h={122} bulge={8} /><Line d={`M${x(0)} ${y - 66}V${y - apertureMm / 2 * k - 2}M${x(0)} ${y + apertureMm / 2 * k + 2}V${y + 66}`} width={5} />{edges.map(edge => <path key={edge} d={`M${x(-objectMm)} ${y - 10 * k}L${x(0)} ${y - edge * k}L${x(end)} ${y - height(edge, end) * k}`} fill="none" stroke={tone.light} strokeWidth="2" />)}
        <Line d={`M${x(sensorMm)} ${y - 66}V${y + 78}`} color={tone.reading} width={2.4} dash="6 4" />{blurMm >= 0.05 && <Line d={`M${x(sensorMm)} ${y - height(edges[0], sensorMm) * k}V${y - height(edges[2], sensorMm) * k}`} color={tone.fault} width={6} />}<Arrow x1={x(-objectMm)} y1={y} x2={x(-objectMm)} y2={y - 10 * k} color={c.ink} width={3.2} head={9} /><Dot x={x(imageMm)} y={y - imageHeight * k} color={tone.total} /><Mark x={x(-objectMm)} y={y + 20} anchor={objectMm > 230 ? 'start' : 'middle'}>card</Mark><Mark x={x(0) - 6} y={20} anchor="end">lens</Mark><Mark x={x(sensorMm)} y={y + 96} color={tone.reading}>sensor</Mark><Guide d={`M${x(-objectMm)} ${y + 28}V${y + 122}M${x(0)} ${y + 70}V${y + 122}`} /><Line d={`M${x(-objectMm)} ${y + 116}H${x(0)}`} width={1.6} /><Mark x={x(-objectMm / 2)} y={y + 136}>{show(objectMm, 0, 'mm')}</Mark></>; }}</Drawing><Key><Legend items={[['rays', tone.light], ['where they meet', tone.total, 'dot'], ['sensor', tone.reading, 'dashed'], ...(blurMm >= 0.05 ? [['blur', tone.fault]] : [])]} /></Key></PlotStage>
      <PlotStage formula="Three marks as the sensor records them" status={blurMm < 0.05 ? 'sharp' : `each mark spreads to ${show(blurMm, 1, 'mm')}`}><Drawing height={270} maxWidth={440} label={`The sensor image of three small marks. Each point is spread over ${show(blurMm, 2)} millimetres.`}>{width => { const cell = 3; const left = width / 2 - 36 * cell; return <><Picture x={left} y={14} cell={cell} rows={picture} max={1.3} /><Line d={`M${left + 8} 248H${left + 8 + 20 * cell}`} color={c.ink} width={3} /><Mark x={left + 16 + 20 * cell} y={253} anchor="start">5 mm on the sensor</Mark></>; }}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Card"><Slider name="Object distance" min={80} max={260} step={5} value={objectMm} onChange={setObject} format={showIn('mm')} /></ControlGroup>
    <ControlGroup title="Lens"><Slider name="Focal length" min={25} max={45} value={focalMm} onChange={setFocal} format={showIn('mm')} /><Slider name="Lens opening" min={4} max={20} value={apertureMm} onChange={setAperture} format={showIn('mm')} /></ControlGroup>
    <Metrics items={[['Best image plane', show(imageMm, 1, 'mm')], ['Sensor plane', '50 mm'], ['Defocus diameter', show(blurMm, 2, 'mm')], ['Magnification', show(lens.magnification, 2, '×')]]} />
  </Lab>;
}

const extentMm = 0.12;

export function ImagingLab({ initialWavelengthNm = 550, initialPitchUm = 8, initialFrequency = 45 }) {
  const [wavelengthNm, setWavelength] = useState(initialWavelengthNm);
  const [apertureMm, setAperture] = useState(12);
  const [pitchUm, setPitch] = useState(initialPitchUm);
  const [frequency, setFrequency] = useState(initialFrequency);
  const grating = imageGrating({ focalLengthM: 0.024, apertureM: apertureMm * mm, wavelengthM: wavelengthNm * 1e-9, pitchM: pitchUm * 1e-6, frequencyPerM: frequency * 1000 });
  const pitchMm = pitchUm * mm;
  const at = Array.from({ length: Math.floor((extentMm + 1e-9) / pitchMm) + 1 }, (_, k) => k * pitchMm);
  // The strip of readings reaches the end of the picture, so it may need one more pixel than the plot.
  const strip = Array.from({ length: Math.ceil(extentMm / pitchMm + 0.5 - 1e-9) }, (_, k) => k * pitchMm);
  const kept = grating.preSamplingMtf;
  const aliased = frequency * 1000 > grating.nyquistPerM + 1e-7;
  const lost = kept < 0.01;
  const state = lost ? 'pattern blurred away' : aliased ? (kept < 0.05 ? 'very faint false pattern' : 'false pattern') : kept < 0.3 ? 'faint but true pattern' : 'true pattern';
  const pattern = <PlotStage formula="Stripes on the sensor, then as recorded" status={state} statusLive><Drawing height={346} maxWidth={440} label={`A stripe pattern of ${frequency} cycles per millimetre, blurred by the lens and sampled by pixels ${pitchUm} micrometres apart: ${state}.`}>{width => { const [x, w] = [42, width - 58]; const sx = position => x + w * position / extentMm; const bars = 160; return <>
    <Mark x={x} y={16} anchor="start">image from the lens</Mark>{Array.from({ length: bars }, (_, k) => <rect key={k} x={x + w * k / bars} y={24} width={w / bars + 0.4} height={26} fill={greyOf(255 * grating.opticalAt((k + 0.5) / bars * extentMm * mm))} />)}<Mark x={x} y={70} anchor="start">recorded by the pixels</Mark>{strip.map(position => { const left = Math.max(0, position - pitchMm / 2); const right = Math.min(extentMm, position + pitchMm / 2); return <rect key={position} x={sx(left)} y={78} width={sx(right) - sx(left) + 0.3} height={26} fill={greyOf(255 * grating.pixelAverageAt(position * mm))} />; })}
    <FigurePlot x={x} y={140} w={w} h={156} xDomain={[0, extentMm]} yDomain={[0, 1]} xTicks={[0, 0.04, 0.08, 0.12]} yTicks={[0, 0.5, 1]} xLabel="Position on the sensor (mm)" yLabel="Relative light">{(px, py) => <><Curve points={samples(position => grating.opticalAt(position * mm), 0, extentMm, 360)} px={px} py={py} tone={tone.light} width={2} />{aliased && !lost && <Curve points={samples(position => 0.5 + (grating.pixelAverageAt(0) - 0.5) * Math.cos(2 * Math.PI * grating.sampledFrequencyPerM * position * mm), 0, extentMm, 200)} px={px} py={py} tone={tone.total} dash="7 4" />}{at.map(position => <Dot key={position} x={px(position)} y={py(grating.pixelAverageAt(position * mm))} r={3.6} color={tone.reading} />)}</>}</FigurePlot></>; }}</Drawing><Key><Legend items={[['from the lens', tone.light], ['pixel readings', tone.reading, 'dot'], ...(aliased && !lost ? [['false pattern', tone.total, 'dashed']] : [])]} /></Key></PlotStage>;

  const cutoff = grating.cutoffPerM / 1000;
  const nyquist = grating.nyquistPerM / 1000;
  const transfer = <PlotStage formula="Share of contrast that survives" status={`${show(100 * kept, 0, '%')} kept`}><Drawing height={346} maxWidth={440} label={`Contrast kept against stripe frequency. At ${frequency} cycles per millimetre the lens keeps ${show(grating.opticalMtf, 3)} and lens with pixel keep ${show(kept, 3)}. The grid limit is ${show(nyquist, 1)}.`}>{width => { const share = value => { const u = Math.PI * value * pitchMm; return u === 0 ? 1 : Math.abs(Math.sin(u) / u); }; const lensShare = value => circularPupilMtf(value, cutoff); return <FigurePlot x={42} y={36} w={width - 60} h={260} xDomain={[0, 130]} yDomain={[0, 1]} xTicks={[0, 40, 80, 120]} yTicks={[0, 0.25, 0.5, 0.75, 1]} xLabel="Stripe frequency (cycles/mm)" yLabel="Contrast kept">{(px, py) => <>{nyquist < 130 && <rect x={px(nyquist)} y={py(1)} width={px(130) - px(nyquist)} height={py(0) - py(1)} fill={tone.fault} fillOpacity=".14" />}<Curve points={samples(lensShare, 0, 130, 160)} px={px} py={py} tone={tone.light} /><Curve points={samples(value => lensShare(value) * share(value), 0, 130, 160)} px={px} py={py} tone={tone.total} dash="8 4" /><Guide d={`M${px(frequency)} ${py(0)}V${py(grating.opticalMtf)}`} /><Dot x={px(frequency)} y={py(grating.opticalMtf)} color={tone.light} /><Dot x={px(frequency)} y={py(kept)} color={tone.total} /></>}</FigurePlot>; }}</Drawing><Key><Legend items={[['lens', tone.light], ['lens and pixel', tone.total, 'dashed'], ...(nyquist < 130 ? [['too fine for the grid', tone.fault, 'band']] : [])]} /></Key></PlotStage>;

  return <Lab caption="A steady stripe pattern imaged by an ideal 24 mm lens in air, at best focus, onto square pixels with no gaps. Real lenses with wide openings keep less contrast than this.">
    <StagePair>{pattern}{transfer}</StagePair>
    <ControlGroup title="Light and lens"><Slider name="Vacuum wavelength" min={400} max={14000} step={50} value={wavelengthNm} onChange={setWavelength} format={showIn('nm')} /><Slider name="Pupil diameter" min={4} max={24} value={apertureMm} onChange={setAperture} format={showIn('mm')} /></ControlGroup>
    <ControlGroup title="Pixels and pattern"><Slider name="Pixel pitch" min={4} max={32} value={pitchUm} onChange={setPitch} format={showIn('µm')} /><Slider name="Grating frequency" min={5} max={100} value={frequency} onChange={setFrequency} format={showIn('cycles/mm')} /></ControlGroup>
    <Metrics items={[['Airy radius', show(grating.airyRadiusM * 1e6, 2, 'µm')], ['Optical cutoff', show(cutoff, 1, 'cycles/mm')], ['Nyquist', show(nyquist, 1, 'cycles/mm')], ['Optical transfer', show(grating.opticalMtf, 3)], ['Pre-sampling transfer', show(kept, 3)], [aliased ? 'Alias frequency' : 'Sampled frequency', lost ? 'Pattern lost' : show(grating.sampledFrequencyPerM / 1000, 1, 'cycles/mm')]]} />
  </Lab>;
}

const pointFocalMm = 24;
const pupils = [4, 24];
// Pixels drawn smaller than this would hide the rings, so only a corner of the grid is shown.
const smallestPixel = 12;

export function PointLab() {
  const [wavelengthNm, setWavelength] = useState(550);
  const [apertureMm, setAperture] = useState(12);
  const [pitchUm, setPitch] = useState(8);
  const radiusUm = (nm, pupilMm) => imageGrating({ focalLengthM: pointFocalMm * mm, apertureM: pupilMm * mm, wavelengthM: nm * 1e-9, pitchM: pitchUm * 1e-6, frequencyPerM: 0 }).airyRadiusM * 1e6;
  const airyUm = radiusUm(wavelengthNm, apertureMm);
  const windowUm = [12, 60, 240].find(size => size >= 2.2 * airyUm);
  const cells = 60;
  const spot = samples(value => airyBrightness(value * windowUm * 1.22 / (2 * airyUm)), 0, Math.SQRT2, 400).map(([, value]) => Math.sqrt(value));
  const spotRows = Array.from({ length: cells }, (_, r) => Array.from({ length: cells }, (_, k) => spot[Math.min(400, Math.round(Math.hypot((r + 0.5) / 30 - 1, (k + 0.5) / 30 - 1) / Math.SQRT2 * 400))]));
  const across = 2 * airyUm / pitchUm;

  return <Lab caption="An ideal 24 mm lens in air at best focus, with light of a single wavelength. The point is very small and very far away. Real lenses with wide openings make a larger spot than this.">
    <StagePair>
      <PlotStage formula="The image of a single point" status={`dark ring at ${show(airyUm, 2, 'µm')}`} statusLive><Drawing height={346} maxWidth={440} label={`The Airy pattern in a square ${windowUm} micrometres wide. Its first dark ring has a radius of ${show(airyUm, 2)} micrometres. Pixels are ${pitchUm} micrometres apart.`}>{width => { const side = Math.min(width - 24, 264); const x = (width - side) / 2; const y = 12; const s = side / windowUm; const pixel = pitchUm * s; const small = pixel < smallestPixel; const steps = Math.floor(windowUm / 2 / pitchUm - 0.5); const count = Math.floor(48 / pixel); return <>
        <Picture x={x} y={y} cell={side / cells} rows={spotRows} max={1} /><clipPath id="airy-window"><rect x={x} y={y} width={side} height={side} /></clipPath>{small
          ? <path d={Array.from({ length: count + 1 }, (_, k) => `M${x + k * pixel} ${y}v${count * pixel}M${x} ${y + k * pixel}h${count * pixel}`).join('')} fill="none" stroke={tone.reading} strokeWidth=".9" />
          : <g clipPath="url(#airy-window)" stroke={tone.reading} strokeWidth="1.6">{Array.from({ length: Math.max(0, 2 * steps + 2) }, (_, k) => (k - steps - 0.5) * pixel + side / 2).map(offset => <path key={offset} d={`M${x + offset} ${y}v${side}M${x} ${y + offset}h${side}`} />)}</g>}<circle cx={x + side / 2} cy={y + side / 2} r={airyUm * s} fill="none" stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" />
        <Line d={`M${x} ${y + side + 18}h${side / 4}`} color={c.ink} width={3} /><Mark x={x + side / 4 + 10} y={y + side + 23} anchor="start">{show(windowUm / 4, 0, 'µm')}</Mark><Mark x={x + side} y={y + side + 23} anchor="end" color={c.muted}>scale steps to fit</Mark><Mark x={x} y={y + side + 50} anchor="start" color={c.muted}>{pitchUm > windowUm ? 'one pixel is larger than this view' : small ? 'pixels are shown in one corner' : 'rings are brightened to show'}</Mark></>; }}</Drawing><Key><Legend items={[['first dark ring', tone.limit, 'dashed'], ...(pitchUm <= windowUm ? [['pixel edges', tone.reading]] : [])]} /></Key></PlotStage>
      <PlotStage formula="Spot size for every pupil" status={across >= 1 ? `disc is ${show(across, 1)} pixels wide` : 'disc fits inside one pixel'}><Drawing height={346} maxWidth={440} label={`Airy radius against pupil diameter for ${wavelengthNm} nanometre light. At ${apertureMm} millimetres it is ${show(airyUm, 2)} micrometres. Half the pupil gives twice the radius.`}>{width => <FigurePlot x={44} y={36} w={width - 62} h={252} xDomain={pupils} yDomain={[-0.4, 2.1]} xTicks={[4, 8, 12, 16, 20, 24]} yTicks={[[0, '1'], [1, '10'], [2, '100']]} xLabel="Pupil diameter (mm)" yLabel="Airy radius (µm)">{(px, py) => { const level = nm => samples(pupil => Math.log10(radiusUm(nm, pupil)), ...pupils, 60); return <>{wavelengthNm !== 550 && <Curve points={level(550)} px={px} py={py} tone={c.muted} dash="2 4" />}<Curve points={level(wavelengthNm)} px={px} py={py} tone={tone.light} width={3} /><Dot x={px(apertureMm)} y={py(Math.log10(airyUm))} color={tone.limit} r={6} /></>; }}</FigurePlot>}</Drawing><Key><Legend items={[['this wavelength', tone.light], ...(wavelengthNm !== 550 ? [['550 nm, to compare', c.muted, 'dotted']] : []), ['each step is ×10', c.axis]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Light and lens"><Slider name="Vacuum wavelength" min={400} max={14000} step={50} value={wavelengthNm} onChange={setWavelength} format={showIn('nm')} /><Slider name="Pupil diameter" min={pupils[0]} max={pupils[1]} value={apertureMm} onChange={setAperture} format={showIn('mm')} /></ControlGroup>
    <ControlGroup title="Sensor"><Slider name="Pixel pitch" min={4} max={32} value={pitchUm} onChange={setPitch} format={showIn('µm')} /></ControlGroup>
    <Metrics items={[['Airy radius', show(airyUm, 2, 'µm')], ['F-number', `f/${show(pointFocalMm / apertureMm, 1)}`], ['Disc width in pixels', show(across, 2)]]} />
  </Lab>;
}
