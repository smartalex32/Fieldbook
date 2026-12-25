import React, { useState } from 'react';
import { absorbanceReading, DETECTOR_CURRENT_LIMIT_UA, DETECTOR_RESPONSIVITY, detectorReading, weakLightTrace } from './models.js';
import { Bar, c, ControlGroup, Curve, Detector, Dot, Drawing, FigurePlot, Glass, Guide, Key, Lab, Legend, Line, Mark, Metrics, PlotStage, samples, Segmented, show, showIn, Slider, StagePair, tone } from './LabParts.jsx';

const maxPower = 40;
const full = DETECTOR_CURRENT_LIMIT_UA / DETECTOR_RESPONSIVITY;

export function DetectorLab() {
  const [power, setPower] = useState(1);
  const [bandwidth, setBandwidth] = useState(1000);
  const { signalUa, outputUa, shotPa, electronicsPa, noisePa, signalToNoise, clipped } = detectorReading(power, bandwidth);
  const range = clipped ? 'clipped' : power === 0 ? 'no light' : power === full ? 'at the ceiling' : 'in the linear range';
  const rows = [['reading', outputUa * 1e6, tone.reading], ['total noise', noisePa, tone.fault], ['electronics', electronicsPa, tone.fault], ['shot noise', shotPa, tone.light]];

  return <Lab caption="A made-up receiver for 632.8 nm light. It gives 0.40 µA for each microwatt, has 1 nA of dark current and electronics noise of 20 pA per square root hertz, and stops at 10 µA. Noise values are root-mean-square and describe the current before any clipping.">
    <StagePair>
      <PlotStage formula="Light in, current out" status={range} statusLive><Drawing height={280} maxWidth={440} label={`Current against light power. At ${show(power, 2)} microwatts the straight-line prediction is ${show(signalUa, 2)} microamperes and the readout shows ${show(outputUa, 2)}.`}>{width => <FigurePlot x={42} y={36} w={width - 62} h={190} xDomain={[0, maxPower]} yDomain={[0, 16]} xTicks={[0, 10, 20, 30, 40]} yTicks={[0, 5, 10, 15]} xLabel="Light power (µW)" yLabel="Current (µA)">{(px, py) => <><Guide d={`M${px(0)} ${py(10)}H${px(maxPower)}`} color={tone.limit} dash="2 4" width={2.2} /><Curve points={[[0, 0], [maxPower, 16]]} px={px} py={py} tone={tone.light} dash="6 4" /><Curve points={[[0, 0], [full, 10], [maxPower, 10]]} px={px} py={py} tone={tone.reading} width={3.2} />{clipped && <Dot x={px(power)} y={py(signalUa)} color={tone.light} open />}<Dot x={px(power)} y={py(outputUa)} r={6} color={tone.reading} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['readout', tone.reading], ['without a ceiling', tone.light, 'dashed'], ['ceiling', tone.limit, 'dotted']]} /></Key></PlotStage>
      <PlotStage formula="Signal and noise on one scale" status={clipped ? 'ratio not valid' : `signal-to-noise ${show(signalToNoise, signalToNoise < 100 ? 1 : 0)}`}><Drawing height={280} maxWidth={440} label={`On a scale where each step is ten times: reading ${show(outputUa, 2)} microamperes, total noise ${show(noisePa, 0)} picoamperes, from electronics ${show(electronicsPa, 0)} and shot noise ${show(shotPa, 1)}.`}>{width => { const w = width - 34; const px = pa => 14 + w * (Math.log10(pa)) / 7.2; return <>
        {[[0, '1 pA'], [3, '1 nA'], [6, '1 µA']].map(([power10, name]) => <g key={name}><Guide d={`M${px(10 ** power10)} 14V236`} color={c.grid} width={1.4} /><Mark x={px(10 ** power10)} y={258} anchor={power10 ? 'middle' : 'start'} mono>{name}</Mark></g>)}
        {rows.map(([name, pa, color], k) => { const y = 46 + 56 * k; const on = pa >= 1; return <g key={name}><Mark x={14} y={y - 12} anchor="start" color={color}>{name}</Mark><Line d={`M14 ${y}H${on ? px(pa) : 14}`} color={color} width={3} dash={k > 1 ? '7 4' : undefined} />{on ? <Dot x={px(pa)} y={y} r={6} color={color} /> : <Mark x={24} y={y + 6} anchor="start" color={c.muted}>{pa ? 'below 1 pA' : 'none'}</Mark>}</g>; })}<Mark x={width / 2} y={276} color={c.muted}>1,000 times between grid lines</Mark></>; }}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Receiver"><Slider name="Incident optical power" min={0} max={maxPower} step={0.25} value={power} onChange={setPower} format={showIn('µW', 2)} /><Slider name="Equivalent noise bandwidth" min={100} max={5000} step={100} value={bandwidth} onChange={setBandwidth} format={showIn('Hz')} /></ControlGroup>
    <Metrics items={[['Readout current', show(outputUa, 2, 'µA')], ['Shot noise', show(shotPa, 1, 'pA')], ['Total noise', show(noisePa, 1, 'pA')], ['Signal-to-noise ratio', clipped ? 'Not valid while clipped' : power === 0 ? 'No signal' : show(signalToNoise, 1)]]} />
  </Lab>;
}

export function NoiseLab() {
  const [power, setPower] = useState(2.5);
  const [bandwidth, setBandwidth] = useState('4000');
  const { points, signalPa, noisePa } = weakLightTrace(power, Number(bandwidth));
  const ratio = signalPa / noisePa;
  const clear = ratio >= 3 ? 'steps stand clear' : ratio >= 1.4 ? 'steps can be seen' : 'steps are hard to see';

  return <Lab caption="The same receiver as in the photodiode lesson, with much weaker light. The light goes on and off every 10 ms. A narrower bandwidth averages each reading over a longer time. That works here because the light changes slowly enough to survive the averaging.">
    <StagePair>
      <PlotStage formula="What the receiver records" status={power ? clear : 'no light, only noise'} statusLive><Drawing height={280} maxWidth={440} label={`A record of 40 milliseconds. The light adds ${show(signalPa, 0)} picoamperes when it is on, and the noise is ${show(noisePa, 0)} picoamperes. ${power ? clear : 'no light'}.`}>{width => <FigurePlot x={42} y={36} w={width - 60} h={190} xDomain={[0, 40]} yDomain={[-5, 9]} xTicks={[0, 10, 20, 30, 40]} yTicks={[[-4, '−4'], 0, 4, 8]} xLabel="Time (ms)" yLabel="Current (nA)">{(px, py) => <>{power > 0 && [0, 20].map(t => <rect key={t} x={px(t)} y={py(9)} width={px(10) - px(0)} height={py(-5) - py(9)} fill={tone.light} fillOpacity=".12" />)}<Curve points={points.map(([t, pa]) => [t, pa / 1000])} px={px} py={py} tone={tone.reading} width={points.length > 100 ? 1.4 : 2.4} />{power > 0 && <Curve points={[[0, signalPa / 1000], [10, signalPa / 1000], [10, 0], [20, 0], [20, signalPa / 1000], [30, signalPa / 1000], [30, 0], [40, 0]]} px={px} py={py} tone={tone.light} dash="6 4" width={2.4} />}</>}</FigurePlot>}</Drawing><Key><Legend items={[['reading', tone.reading], ...(power > 0 ? [['true signal', tone.light, 'dashed'], ['light on', tone.light, 'band']] : [])]} /></Key></PlotStage>
      <PlotStage formula="Signal against noise" status={`ratio ${show(ratio, 1)}`}><Drawing height={280} maxWidth={440} label={`Signal ${show(signalPa, 0)} picoamperes and noise ${show(noisePa, 0)} picoamperes.`}>{width => <FigurePlot x={52} y={36} w={width - 72} h={190} xDomain={[0, 2]} yDomain={[0, 4000]} xTicks={[[0.5, 'signal'], [1.5, 'noise']]} yTicks={[0, 1000, 2000, 3000, 4000]} yLabel="Current (pA)">{(px, py) => <><Bar x={px(0.5)} base={py(0)} w={56} h={py(0) - py(signalPa)} color={tone.light} text={signalPa > 3700 ? undefined : show(signalPa, 0)} /><Bar x={px(1.5)} base={py(0)} w={56} h={py(0) - py(noisePa)} color={tone.fault} text={show(noisePa, 0)} /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Light"><Slider name="Light power when on" min={0} max={10} step={0.5} value={power} onChange={setPower} format={showIn('nW', 1)} /></ControlGroup>
    <ControlGroup title="Receiver"><Segmented label="Noise bandwidth" value={bandwidth} options={[['4000', '4,000 Hz'], ['1000', '1,000 Hz'], ['250', '250 Hz']]} onChange={setBandwidth} /></ControlGroup>
    <Metrics items={[['Signal current', show(signalPa, 0, 'pA')], ['Noise, root-mean-square', show(noisePa, 0, 'pA')], ['Signal-to-noise ratio', show(ratio, 1)]]} />
  </Lab>;
}

const unitAbsorbance = -Math.log10(0.25);

export function AbsorbanceLab() {
  const [length, setLength] = useState(1);
  const [strength, setStrength] = useState(1);
  const [stray, setStray] = useState(0);
  const absorbance = unitAbsorbance * length * strength;
  const { transmittance, shownAbsorbance, shownTransmittance } = absorbanceReading(absorbance, stray / 100);
  const share = value => value >= 0.1 ? show(100 * value, 1, '%') : show(100 * value, value < 0.001 ? 3 : 2, '%');
  const gap = absorbance - shownAbsorbance;

  return <Lab caption="At a length of 1 cm and a relative concentration of 1, this sample passes one quarter of the light, as in the worked example. Stray light reaches the detector without crossing the sample. The instrument cannot tell the two apart.">
    <StagePair>
      <PlotStage formula="Light through the sample" status={`${share(transmittance)} gets through`} statusLive><Drawing height={260} maxWidth={440} label={`Light crosses ${show(length, 1)} centimetres of sample. ${share(transmittance)} gets through${stray ? `, and ${show(stray, 1)} percent more goes round it as stray light` : ''}.`}>{width => { const [a, y, h] = [70, 126, 90]; const reach = (width - 160) * length / 2; const end = width - 34; const top = samples(t => h / 2 * 10 ** (-absorbance * t), 0, 1, 50).map(([t, v]) => [a + reach * t, v]); const out = Math.max(0.6, h / 2 * transmittance); return <>
        <path d={`M8 ${y - h / 2}H${a}` + top.map(([x, v]) => `L${x.toFixed(1)} ${(y - v).toFixed(1)}`).join('') + `L${end} ${y - out}V${y + out}` + [...top].reverse().map(([x, v]) => `L${x.toFixed(1)} ${(y + v).toFixed(1)}`).join('') + `L${a} ${y + h / 2}H8Z`} fill={tone.light} fillOpacity=".45" /><Glass x={a} y={y - 62} w={reach} h={124} />{stray > 0 && <Line d={`M8 ${y - 72}H${end - 4}V${y - 24}`} color={tone.fault} width={Math.max(1.4, h * stray / 100)} dash="8 4" />}<Detector x={end} y={y} h={56} /><Mark x={a} y={y + 86} anchor="start">{`sample, ${show(length, 1, 'cm')}`}</Mark><Mark x={8} y={y + 116} anchor="start" color={c.muted}>band thickness follows the power</Mark></>; }}</Drawing><Key><Legend items={[['light', tone.light, 'band'], ...(stray ? [['stray light', tone.fault, 'dashed']] : [])]} /></Key></PlotStage>
      <PlotStage formula="What the instrument shows" status={gap < 0.01 ? 'reading is true' : `reads ${show(gap, 2)} too low`}><Drawing height={260} maxWidth={440} label={`Absorbance against concentration. The true value is ${show(absorbance, 3)} and the instrument shows ${show(shownAbsorbance, 3)}.`}>{width => <FigurePlot x={42} y={36} w={width - 62} h={170} xDomain={[0, 4]} yDomain={[0, 5]} xTicks={[0, 1, 2, 3, 4]} yTicks={[0, 1, 2, 3, 4, 5]} xLabel="Relative concentration" yLabel="Absorbance">{(px, py) => <><Curve points={[[0, 0], [4, 4 * unitAbsorbance * length]]} px={px} py={py} tone={tone.light} dash="6 4" /><Curve points={samples(at => absorbanceReading(unitAbsorbance * length * at, stray / 100).shownAbsorbance, 0, 4, 90)} px={px} py={py} tone={tone.reading} width={3} /><Dot x={px(strength)} y={py(absorbance)} color={tone.light} open /><Dot x={px(strength)} y={py(shownAbsorbance)} r={4.5} color={tone.reading} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['true', tone.light, 'dashed'], ['shown', tone.reading]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Sample"><Slider name="Path length" min={0.5} max={2} step={0.5} value={length} onChange={setLength} format={showIn('cm', 1)} /><Slider name="Relative concentration" min={0} max={4} step={0.25} value={strength} onChange={setStrength} format={value => show(value, 2)} /></ControlGroup>
    <ControlGroup title="Instrument"><Slider name="Stray light" min={0} max={2} step={0.5} value={stray} onChange={setStray} format={showIn('%', 1)} /></ControlGroup>
    <Metrics items={[['Share through the sample', share(transmittance)], ['True absorbance', show(absorbance, 3)], ['Share the detector reports', share(shownTransmittance)], ['Displayed absorbance', show(shownAbsorbance, 3)]]} />
  </Lab>;
}
