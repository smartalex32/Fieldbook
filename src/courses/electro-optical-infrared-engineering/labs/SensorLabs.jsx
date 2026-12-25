import React, { useState } from 'react';
import { calibratedArray, exposureBudget, pixelCharge, repeatedReadings } from './models.js';
import { c, CellMark, ControlGroup, Curve, Dot, Dots, Drawing, FigurePlot, Guide, Key, Lab, Legend, Line, Mark, Metrics, Picture, PlotStage, samples, Segmented, show, showIn, Slider, spread, StagePair, tone, Well } from './LabParts.jsx';

const near5 = value => (Math.round(value / 5) * 5).toLocaleString('en-GB');
const [dotX, dotY] = [spread(160, 1), spread(160, 6)];

export function PixelLab() {
  const [wavelengthNm, setWavelength] = useState(550);
  const [irradiance, setIrradiance] = useState(0.01);
  const [exposure, setExposure] = useState(2);
  const [efficiency, setEfficiency] = useState(0.6);
  const { photonJ, photons, electrons } = pixelCharge({ irradiance, pitchM: 5e-6, exposureS: exposure / 1000, wavelengthM: wavelengthNm * 1e-9, efficiency });
  const perDot = 100;
  const [arrive, collected] = [Math.round(photons / perDot), Math.round(electrons / perDot)];

  return <Lab caption="One 5 µm square pixel that is fully lit. Each dot stands for 100 photons or 100 electrons. The dots are placed at random and show how many, not where.">
    <StagePair>
      <PlotStage formula="Photons in, electrons kept" status={photons ? `about ${near5(electrons)} electrons` : 'no light yet'} statusLive><Drawing height={290} maxWidth={440} label={`About ${near5(photons)} photons arrive and about ${near5(electrons)} electrons are collected.`}>{width => { const x = width / 2; const w = Math.min(190, width - 70); return <><Mark x={x} y={18} color={tone.light}>{`about ${near5(photons)} photons arrive`}</Mark>{Array.from({ length: arrive }, (_, k) => <circle key={k} cx={x - w / 2 + 8 + (w - 16) * dotX[k]} cy={30 + 78 * dotY[k]} r="3.2" fill={tone.light} />)}<Well x={x} y={128} w={w} h={118} parts={[[Math.min(1, electrons / 10000), tone.reading]]} />{Array.from({ length: collected }, (_, k) => <circle key={k} cx={x - w / 2 + 10 + (w - 20) * dotX[(k + 40) % 160]} cy={138 + 98 * dotY[(k + 40) % 160]} r="3.2" fill="none" stroke={tone.reading} strokeWidth="2" />)}<Mark x={x} y={272} color={tone.reading}>{`about ${near5(electrons)} electrons collected`}</Mark></>; }}</Drawing><Key><Legend items={[['100 photons', tone.light, 'dot'], ['100 electrons', tone.reading, 'open']]} /></Key></PlotStage>
      <PlotStage formula="Signal against exposure" status={show(exposure, 1, 'ms')}><Drawing height={290} maxWidth={440} label={`Photons and electrons grow in proportion to exposure. At ${show(exposure, 1)} milliseconds there are about ${near5(photons)} photons and ${near5(electrons)} electrons.`}>{width => <FigurePlot x={52} y={36} w={width - 70} h={200} xDomain={[0, 4]} yDomain={[0, 10000]} xTicks={[0, 1, 2, 3, 4]} yTicks={[[0, '0'], [2500, '2500'], [5000, '5000'], [7500, '7500'], [10000, '10000']]} xLabel="Exposure (ms)" yLabel="Count in one pixel">{(px, py) => { const rate = photons / (exposure || 1); const slope = exposure ? rate : pixelCharge({ irradiance, pitchM: 5e-6, exposureS: 0.001, wavelengthM: wavelengthNm * 1e-9, efficiency }).photons; return <><Curve points={[[0, 0], [4, 4 * slope]]} px={px} py={py} tone={tone.light} dash="7 4" /><Curve points={[[0, 0], [4, 4 * slope * efficiency]]} px={px} py={py} tone={tone.reading} /><Dot x={px(exposure)} y={py(photons)} color={tone.light} open /><Dot x={px(exposure)} y={py(electrons)} color={tone.reading} /></>; }}</FigurePlot>}</Drawing><Key><Legend items={[['photons', tone.light, 'dashed'], ['electrons', tone.reading]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Light"><Slider name="Wavelength" min={450} max={900} step={10} value={wavelengthNm} onChange={setWavelength} format={showIn('nm')} /><Slider name="Irradiance" min={0} max={0.02} step={0.001} value={irradiance} onChange={setIrradiance} format={showIn('W/m²', 3)} /></ControlGroup>
    <ControlGroup title="Pixel"><Slider name="Exposure" min={0} max={4} step={0.5} value={exposure} onChange={setExposure} format={showIn('ms', 1)} /><Slider name="Quantum efficiency" min={0} max={1} step={0.05} value={efficiency} onChange={setEfficiency} format={value => show(value, 2)} /></ControlGroup>
    <Metrics items={[['Energy of one photon', `${show(photonJ * 1e19, 2)} × 10⁻¹⁹ J`], ['Photons arriving, mean', near5(photons)], ['Electrons collected, mean', near5(electrons)]]} />
  </Lab>;
}

const [fullWell, darkRate, readNoise] = [6000, 1800, 5];

export function ExposureLab() {
  const [milliseconds, setMilliseconds] = useState(5);
  const [signalK, setSignal] = useState(80);
  const [backgroundK, setBackground] = useState(20);
  const model = ms => exposureBudget({ exposureS: ms / 1000, signalRate: signalK * 1000, backgroundRate: backgroundK * 1000, darkRate, readNoise, fullWell });
  const now = model(milliseconds);
  const fullAt = fullWell / ((signalK + backgroundK) * 1000 + darkRate) * 1000;
  const end = Math.min(60, fullAt);
  const share = now.charge / fullWell;
  const clip = Math.max(1, share);
  const background = milliseconds * backgroundK;
  const dark = milliseconds * darkRate / 1000;

  return <Lab caption="A made-up pixel that holds 6,000 electrons. It gathers 1,800 electrons a second with no light at all, and its readout adds 5 electrons of root-mean-square noise. The model uses average charge, so a real pixel can overflow slightly earlier.">
    <StagePair>
      <PlotStage formula="Charge in the pixel" status={now.saturated ? 'full: the reading is clipped' : `${show(100 * share, 0, '%')} full`} statusLive><Drawing height={290} maxWidth={440} label={`The pixel holds ${show(Math.min(now.charge, fullWell), 0)} of 6000 electrons. Signal ${show(now.signal, 0)}, background ${show(background, 0)}, dark ${show(dark, 0)} before any clipping.`}>{width => { const x = width / 2; const w = Math.min(130, width - 140); return <><Well x={x} y={48} w={w} h={200} parts={[[now.signal / fullWell / clip, tone.light], [background / fullWell / clip, tone.second, '5 3'], [dark / fullWell / clip, tone.frame]]} /><Mark x={x} y={30} color={now.saturated ? tone.fault : c.ink}>full at 6,000</Mark>{now.saturated && <Line d={`M${x - w / 2 - 4} 46C${x - w / 2 - 26} 46 ${x - w / 2 - 26} 80 ${x - w / 2 - 26} 104M${x + w / 2 + 4} 46C${x + w / 2 + 26} 46 ${x + w / 2 + 26} 80 ${x + w / 2 + 26} 104`} color={tone.fault} width={3} dash="6 4" />}<Mark x={x} y={274}>{now.saturated ? 'charge beyond this is lost' : `${Math.round(now.charge).toLocaleString('en-GB')} electrons`}</Mark></>; }}</Drawing><Key><Legend items={[['signal', tone.light, 'band'], ['background', tone.second, 'band'], ['dark', tone.frame, 'band']]} /></Key></PlotStage>
      <PlotStage formula="Signal-to-noise ratio" status={now.saturated ? 'no valid ratio' : show(now.snr, 1)}><Drawing height={290} maxWidth={440} label={`Signal-to-noise ratio against exposure. ${now.saturated ? 'The pixel is full at this exposure.' : `It is ${show(now.snr, 2)} at ${milliseconds} milliseconds.`} The pixel fills at ${show(fullAt, 1)} milliseconds.`}>{width => <FigurePlot x={42} y={36} w={width - 60} h={200} xDomain={[0, 60]} yDomain={[0, 80]} xTicks={[0, 15, 30, 45, 60]} yTicks={[0, 20, 40, 60, 80]} xLabel="Exposure (ms)" yLabel="Signal-to-noise ratio">{(px, py) => <>{end < 60 && <rect x={px(end)} y={py(80)} width={px(60) - px(end)} height={py(0) - py(80)} fill={tone.fault} fillOpacity=".18" />}<Curve points={samples(ms => model(ms).snr ?? 0, 0, end - 0.01, 120)} px={px} py={py} tone={tone.total} /><Guide d={`M${px(milliseconds)} ${py(0)}V${py(80)}`} />{!now.saturated && <Dot x={px(milliseconds)} y={py(now.snr)} color={tone.total} />}</>}</FigurePlot>}</Drawing><Key><Legend items={[['ratio', tone.total], ...(end < 60 ? [['pixel full', tone.fault, 'band']] : [])]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Exposure"><Slider name="Exposure" min={0} max={60} value={milliseconds} onChange={setMilliseconds} format={showIn('ms')} /></ControlGroup>
    <ControlGroup title="Light, in electrons each second"><Slider name="Signal rate" min={5} max={150} value={signalK} onChange={setSignal} format={value => `${value},000`} /><Slider name="Background rate" min={0} max={150} value={backgroundK} onChange={setBackground} format={value => value ? `${value},000` : '0'} /></ControlGroup>
    <Metrics items={[['Mean signal before clipping', `${show(now.signal, 0)} electrons`], ['Mean charge / full well', show(100 * share, 1, '%')], ['Signal-to-noise ratio', now.saturated ? 'Saturated' : show(now.snr, 2)], ['Full well reached at', show(fullAt, 1, 'ms')]]} />
  </Lab>;
}

const views = { raw: ['Raw readings', 'DN'], offsetOnly: ['Offset removed', 'DN'], corrected: ['Gain and offset removed', 'W/(m²·sr)'] };

export function CorrectionLab() {
  const [view, setView] = useState('raw');
  const [drift, setDrift] = useState(0);
  const [contrast, setContrast] = useState(4);
  const [range, setRange] = useState('wide');
  const { pixels, worst } = calibratedArray({ driftDn: drift, contrast });
  const [middle, half] = { raw: [540, 150], offsetOnly: [410, 150], corrected: [41, 15] }[view];
  const reach = range === 'wide' ? half : half / 3;
  const [low, high] = [middle - reach, middle + reach];
  const rows = pixels.map(row => row.map(pixel => (pixel[view] - low) / (high - low)));
  const held = value => Math.min(high, Math.max(low, value));
  const line = pixels[5].map((pixel, k) => [k + 1, held(pixel[view])]);
  const clipped = pixels.flat().some(pixel => pixel[view] < low || pixel[view] > high);
  const state = view !== 'corrected' ? 'false stripes from uneven pixels' : drift === 0 ? 'only the scene is left' : worst < 0.03 * (high - low) ? 'small error, hard to see' : 'stripes return with the drift';

  return <Lab caption="A made-up array of 18 by 12 pixels looks at an even wall with one warmer patch. Each column responds a little differently. The corrections come from two reference readings of every pixel. Black and white are set by the display range, and values beyond it are drawn at its edge.">
    <StagePair>
      <PlotStage formula={views[view][0]} status={state} statusLive><Drawing height={270} maxWidth={440} label={`Picture made from ${views[view][0].toLowerCase()}: ${state}. The display runs from ${show(low, 0)} to ${show(high, 0)}.`}>{width => { const cell = Math.min(15, (width - 24) / 18); const x = (width - 18 * cell) / 2; const y = 12; return <><Picture x={x} y={y} cell={cell} rows={rows} max={1} /><CellMark x={x} y={y} cell={cell} row={5} col={0} cols={18} tone={tone.limit} width={2.2} />{Array.from({ length: 40 }, (_, k) => { const g = Math.round(255 * k / 39); return <rect key={k} x={x + k * 18 * cell / 40} y={y + 12 * cell + 16} width={18 * cell / 40 + 0.3} height={12} fill={`rgb(${g} ${g} ${g})`} />; })}<rect x={x} y={y + 12 * cell + 16} width={18 * cell} height={12} fill="none" stroke={c.axis} strokeWidth="1.4" /><Mark x={x} y={y + 12 * cell + 46} anchor="start" mono>{show(low, 0)}</Mark><Mark x={x + 18 * cell} y={y + 12 * cell + 46} anchor="end" mono>{show(high, 0)}</Mark><Mark x={width / 2} y={y + 12 * cell + 46}>{views[view][1]}</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Values along the outlined row" status={view === 'corrected' ? `largest error ${show(worst, 1)}` : 'not yet a radiance'}><Drawing height={270} maxWidth={440} label={`The outlined row from ${show(low, 0)} to ${show(high, 0)} ${views[view][1]}.`}>{width => <FigurePlot x={48} y={36} w={width - 64} h={180} xDomain={[0.5, 18.5]} yDomain={[low, high]} xTicks={[1, 6, 12, 18]} yTicks={[low, middle, high].map(value => [value, show(value, 0)])} xLabel="Pixel along the row" yLabel={views[view][1]}>{(px, py) => <>{view === 'corrected' && <Curve points={pixels[5].flatMap((pixel, k) => [[k + 0.5, held(pixel.radiance)], [k + 1.5, held(pixel.radiance)]])} px={px} py={py} tone={tone.light} dash="6 4" />}<Curve points={line} px={px} py={py} tone={tone.reading} /><Dots points={line.map(([k, value]) => [px(k), py(value)])} r={3.4} color={tone.reading} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['values', tone.reading], ...(view === 'corrected' ? [['true scene', tone.light, 'dashed']] : [])]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Processing"><Segmented label="Correction" value={view} options={[['raw', 'Raw'], ['offsetOnly', 'Offset removed'], ['corrected', 'Gain and offset removed']]} onChange={setView} /></ControlGroup>
    <ControlGroup title="Display"><Segmented label="Display range" value={range} options={[['wide', 'Wide'], ['narrow', 'Narrow']]} onChange={setRange} /></ControlGroup>
    <ControlGroup title="Array and scene"><Slider name="Offset drift since calibration" min={0} max={30} step={2} value={drift} onChange={setDrift} format={showIn('DN')} /><Slider name="Patch above the wall" min={0} max={8} step={1} value={contrast} onChange={setContrast} format={showIn('W/(m²·sr)')} /></ControlGroup>
    <Metrics items={[['Display limits', `${show(low, 0)} to ${show(high, 0)}`], ['Pixels beyond the display', clipped ? 'some shown as plain black or white' : 'none'], ['Largest error after correction', show(worst, 2, 'W/(m²·sr)')], ['Calibration state', drift ? `drifted by up to ${drift} DN` : 'as calibrated']]} />
  </Lab>;
}

export function RepeatsLab() {
  const [count, setCount] = useState(3);
  const [bias, setBias] = useState(0.4);
  const [scatter, setScatter] = useState(0.1);
  const { readings, average, residual, standardError } = repeatedReadings({ count, biasK: bias, scatterK: scatter });
  const within = Math.abs(residual) <= 2 * standardError;
  const [low, high] = [301.4, 304.6];

  return <Lab caption="Repeated readings of a steady reference at 303.0 K, from a fixed list of random numbers. The band is two standard errors each side of the average. The standard error is the scatter divided by the square root of the number of readings.">
    <StagePair>
      <PlotStage formula="Every reading so far" status={`${count} ${count === 1 ? 'reading' : 'readings'}`}><Drawing height={280} maxWidth={440} label={`${count} readings scattered about ${show(303 + bias, 2)} kelvin. The reference is 303.0.`}>{width => <FigurePlot x={50} y={36} w={width - 66} h={190} xDomain={[0, 51]} yDomain={[low, high]} xTicks={[1, 10, 20, 30, 40, 50]} yTicks={[302, 303, 304].map(value => [value, value.toFixed(0)])} xLabel="Reading number" yLabel="Temperature (K)">{(px, py) => <><Guide d={`M${px(0)} ${py(303)}H${px(51)}`} color={tone.limit} width={2.2} dash="7 4" /><Dots points={readings.map((value, k) => [px(k + 1), py(Math.min(high, Math.max(low, value)))])} r={3.6} color={tone.reading} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['reading', tone.reading, 'dot'], ['reference', tone.limit, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="The average as readings are added" status={within ? 'agrees with the reference' : 'bias stands out from the scatter'} statusLive><Drawing height={280} maxWidth={440} label={`The average of ${count} readings is ${show(average, 2)} kelvin, with a standard error of ${show(standardError, 3)}. ${within ? 'It agrees with the reference within two standard errors.' : 'It differs from the reference by more than two standard errors.'}`}>{width => <FigurePlot x={50} y={36} w={width - 66} h={190} xDomain={[0, 51]} yDomain={[low, high]} xTicks={[1, 10, 20, 30, 40, 50]} yTicks={[302, 303, 304].map(value => [value, value.toFixed(0)])} xLabel="Number of readings averaged" yLabel="Average (K)">{(px, py) => { const running = Array.from({ length: count }, (_, k) => { const model = repeatedReadings({ count: k + 1, biasK: bias, scatterK: scatter }); return [k + 1, model.average, model.standardError]; }); const inside = value => Math.min(high, Math.max(low, value)); return <><path d={'M' + [...running.map(([k, mean, error]) => [k, inside(mean + 2 * error)]), ...running.toReversed().map(([k, mean, error]) => [k, inside(mean - 2 * error)])].map(([k, value]) => `${px(k).toFixed(1)} ${py(value).toFixed(1)}`).join('L') + 'Z'} fill={tone.fault} fillOpacity=".22" /><Guide d={`M${px(0)} ${py(303)}H${px(51)}`} color={tone.limit} width={2.2} dash="7 4" />{count > 1 && <Curve points={running.map(([k, mean]) => [k, inside(mean)])} px={px} py={py} tone={tone.total} />}<path d={`M${px(count)} ${py(inside(average - 2 * standardError))}V${py(inside(average + 2 * standardError))}`} stroke={tone.fault} strokeWidth="2.4" /><Dot x={px(count)} y={py(inside(average))} color={tone.total} /></>; }}</FigurePlot>}</Drawing><Key><Legend items={[['average', tone.total], ['two standard errors', tone.fault, 'band'], ['reference', tone.limit, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Measurement"><Slider name="Number of readings" min={1} max={50} value={count} onChange={setCount} format={value => String(value)} /></ControlGroup>
    <ControlGroup title="Instrument"><Slider name="Bias" min={-0.6} max={0.6} step={0.1} value={bias} onChange={value => setBias(Math.round(value * 10) / 10)} format={showIn('K', 1)} /><Slider name="Scatter of one reading" min={0.05} max={0.4} step={0.05} value={scatter} onChange={setScatter} format={showIn('K', 2)} /></ControlGroup>
    <Metrics items={[['Average reading', show(average, 2, 'K')], ['Average minus reference', (residual > 0.004 ? '+' : '') + show(residual, 2, 'K')], ['Standard error of the average', show(standardError, 3, 'K')]]} />
  </Lab>;
}
