import React, { useState } from 'react';
import { DETECTOR_CURRENT_LIMIT_UA, DETECTOR_RESPONSIVITY, detectorReading } from './models.js';
import { Curve, ExactValues, format, Lab, Metrics, Plot, Point, Slider, tone } from './views.jsx';

const maxPower = 40;
const currentLimit = DETECTOR_CURRENT_LIMIT_UA;
const ua = format('µA', 2);

export default function DetectorLab() {
  const [power, setPower] = useState(1);
  const [bandwidth, setBandwidth] = useState(1000);
  const reading = detectorReading(power, bandwidth);
  const transitionPower = currentLimit / DETECTOR_RESPONSIVITY;
  return <Lab caption="This is a synthetic 632.8 nm unity-gain receiver with 0.40 A/W responsivity, 1 nA dark current and white electronics noise of 20 pA per square root hertz. The readout clips at 10 µA. Noise is reported as root-mean-square (RMS) amplitude. Real detectors have wavelength-dependent response and additional noise."
    controls={<>
      <Slider name="Incident optical power" value={power} onChange={setPower} min={0} max={maxPower} step={.25} format={format('µW', 2)} />
      <Slider name="Equivalent noise bandwidth" value={bandwidth} onChange={setBandwidth} min={100} max={5000} step={100} format={format('Hz', 0)} />
    </>}>
    <Plot label="Virtual photodiode current versus optical power with readout ceiling"
      xLabel="Incident power (µW)" yLabel="Current (µA)"
      xDomain={[0, maxPower]} yDomain={[0, 16]} xTicks={[0, 5, 10, 15, 20, 25, 30, 35, 40]} compactXTicks={[0, 10, 20, 30, 40]}
      yTicks={[0, 4, 8, 12, 16]}>
      {(x, y) => <>
        <Curve points={[[0, 0], [maxPower, detectorReading(maxPower, bandwidth).signalUa]]} x={x} y={y} />
        <Curve points={[[0, 0], [transitionPower, currentLimit], [maxPower, currentLimit]]} x={x} y={y} stroke={tone.reference} dash="none" />
        <Curve points={[[0, currentLimit], [maxPower, currentLimit]]} x={x} y={y} stroke={tone.threshold} dash="8 3 2 3" />
        <Point x={x(power)} y={y(reading.outputUa)} />
      </>}
    </Plot>
    <Metrics items={[
      ['Model · readout current', ua(reading.outputUa)],
      ['Model · shot noise before clipping', format('pA RMS', 1)(reading.shotPa)],
      ['Model · total noise before clipping', format('pA RMS', 1)(reading.noisePa)],
      ['Model · signal-to-noise amplitude ratio', reading.clipped ? 'Unavailable while clipped'
        : power === transitionPower ? 'Unresolved at the readout ceiling' : power === 0 ? '0 · no signal' : reading.signalToNoise.toFixed(1)],
      ['Decision · readout range', reading.clipped ? 'Clipped' : power === 0 ? 'No incident signal' : power === transitionPower ? 'At the readout ceiling' : 'Linear range'],
    ]} />
    <p>The dashed line is ideal photocurrent without a ceiling. The solid line shows the model readout. The dash-dot line is its ceiling and the circle marks the result.</p>
    <ExactValues columns={['Input (µW)', 'Linear current (µA)', 'Readout (µA)', 'Noise before clipping (pA RMS)']}
      rows={[...new Set([0, 1, transitionPower, power, maxPower])].sort((a, b) => a - b).map(input => {
        const value = detectorReading(input, bandwidth);
        return [input.toFixed(2), value.signalUa.toFixed(2), value.outputUa.toFixed(2), value.noisePa.toFixed(1)];
      })} />
  </Lab>;
}
