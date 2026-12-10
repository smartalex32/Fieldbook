import React, { useState } from 'react';
import { Axes, Metrics } from '../../../components/lab/PlotKit.jsx';
import { Choice, Controls, DataTable, Lab, Mark, Range, Trace, metres, primary, secondary, warning } from './LabParts.jsx';
import {
  delayFromRange, detectReturns, detection, fmcwBeat, fmcwResolution, foldedRange, forestWaveform,
  maxDetectableRange, phaseAmbiguity, phaseTrials, pulsedTrials, pulsesInAir, rangeFromDelay,
  rangeResolution, receivedPower, unambiguousRange,
} from './ranging-models.js';

export function RangingLab({ initialMode = 'pulse', initialRange = 600 }) {
  const [mode, setMode] = useState(initialMode);
  const [range, setRange] = useState(initialRange);
  const [prf, setPrf] = useState(200);
  const [jitter, setJitter] = useState(100);
  const [bias, setBias] = useState(0);
  const [bin, setBin] = useState(100);
  const [fine, setFine] = useState(30);
  const [coarse, setCoarse] = useState('near');
  const [phaseNoise, setPhaseNoise] = useState(0.5);
  const [bandwidth, setBandwidth] = useState(1);
  const pulsed = mode === 'pulse';
  const swept = mode === 'sweep';
  const rate = prf * 1000;
  const modulation = fine * 1e6;
  const coarseModulation = coarse === 'near' ? 1e6 : 0.1e6;
  const results = pulsed
    ? pulsedTrials({ rangeM: range, jitterPs: jitter, biasPs: bias, binPs: bin })
    : phaseTrials({ rangeM: range, modulationHz: modulation, coarseModulationHz: coarseModulation, phaseNoiseDeg: phaseNoise });
  const readings = pulsed ? results.readings : results.unwrapped;
  const deviations = readings.map((reading, i) => [i + 1, (reading - range) * 100]);
  const bound = Math.max(1, Math.ceil(Math.max(...deviations.map(pair => Math.abs(pair[1])))));
  const fmcw = fmcwBeat(range, bandwidth * 1e9, 0.001);
  return <Lab frame="Sensor line of sight · one-way range from the instrument"
    note="Synthetic hard target with vacuum light speed and seeded noise. Pulsed trials assume the correct echo assignment. The coarse phase tone has a finite range interval. A lower coarse frequency widens that interval and increases range noise for the same phase noise. The sweep assumes a stationary target.">
    <Controls>
      <Choice label="Ranging mode" value={mode} set={setMode} options={{ pulse: 'Pulsed time of flight', phase: 'Two-tone phase', sweep: 'Frequency sweep' }} />
      <Range label="True range" value={range} set={setRange} min={0} max={1200} step={0.5} unit="m" />
      {pulsed ? <>
        <Range label="Pulse repetition rate" value={prf} set={setPrf} min={50} max={700} step={50} unit="kHz" />
        <Range label="Timing jitter" value={jitter} set={setJitter} min={0} max={500} step={25} unit="ps" />
        <Range label="Timing bias" value={bias} set={setBias} min={-500} max={500} step={25} unit="ps" />
        <Range label="Timing bin" value={bin} set={setBin} min={0} max={400} step={25} unit="ps" />
      </> : swept ? <Range label="Optical bandwidth in 1 ms" value={bandwidth} set={setBandwidth} min={0.25} max={4} step={0.25} unit="GHz" /> : <>
        <Range label="Fine modulation frequency" value={fine} set={setFine} min={10} max={100} step={5} unit="MHz" />
        <Choice label="Coarse modulation frequency" value={coarse} set={setCoarse} options={{ near: '1 MHz', far: '0.1 MHz' }} />
        <Range label="Phase noise" value={phaseNoise} set={setPhaseNoise} min={0} max={5} step={0.25} unit="°" />
      </>}
    </Controls>
    {swept ? <>
      <Axes responsive label="Sweep beat frequency increases with range" xLabel="Range (m)" yLabel="Beat (kHz)"
        xDomain={[0, 1200]} yDomain={[0, 33000]} xTicks={[0, 400, 800, 1200]} yTicks={[0, 11000, 22000, 33000]}>
        {(x, y) => <>
          <Trace values={[[0, 0], [1200, fmcwBeat(1200, bandwidth * 1e9, 0.001) / 1000]]} x={x} y={y} />
          <Mark x={x(range)} y={y(fmcw / 1000)} tone={secondary} shape="diamond" />
        </>}
      </Axes>
      <Metrics items={[[ 'Beat frequency', (fmcw / 1000).toFixed(2) + ' kHz'], ['Ideal range separation', metres(fmcwResolution(bandwidth * 1e9))]]} />
      <DataTable title="Inspect example beat frequencies" headers={['Range (m)', 'Beat (Hz)']}
        rows={[0, range, 1200].map((r, i) => [i === 1 ? r + ' (target)' : r, fmcwBeat(r, bandwidth * 1e9, 0.001).toFixed(1)])} />
    </> : <>
      <Axes responsive label="Trial range error about the true range" xLabel="Trial" yLabel="Error (cm)"
        xDomain={[1, readings.length]} yDomain={[-bound, bound]} xTicks={[1, 10, 20, 30, 40]} yTicks={[-bound, 0, bound]}>
        {(x, y) => <>
          <Trace values={deviations} x={x} y={y} />
          <Trace values={[[1, 0], [readings.length, 0]]} x={x} y={y} tone={secondary} dash="5 4" />
        </>}
      </Axes>
      <Metrics items={[
        ...(pulsed ? [
          ['Round-trip delay', (delayFromRange(range) * 1e6).toFixed(3) + ' μs'],
          ['Ambiguity interval', metres(unambiguousRange(rate))],
          ['Folded range', metres(foldedRange(range, rate))],
          ['Later pulses emitted', pulsesInAir(range, rate)],
          ['Range bin', metres(rangeFromDelay(bin * 1e-12))],
        ] : [
          ['Fine interval', metres(phaseAmbiguity(modulation))],
          ['Coarse interval', metres(phaseAmbiguity(coarseModulation))],
          ['Coarse wrap', results.coarseStatus],
          ['Fine-cycle risk', results.cycleRisk ? 'Three standard deviations reach half a fine interval' : 'Below the three-standard-deviation screen'],
          ['Wrong-cycle trials', results.cycleSlips + ' of ' + readings.length],
          ['First folded trial', metres(results.wrapped[0])],
          ['First two-tone trial', metres(readings[0])],
        ]),
        ['Mean error', metres(results.bias)], ['Standard deviation', metres(results.std)], ['RMSE', metres(results.rmse)],
      ]} />
      <DataTable title="Inspect range trials" headers={['Trial', 'Reading (m)', 'Error (cm)']}
        rows={readings.map((reading, i) => [i + 1, reading.toFixed(4), deviations[i][1].toFixed(3)])} />
    </>}
  </Lab>;
}

export function SignalLab({ initialThreshold = 4 }) {
  const [range, setRange] = useState(500);
  const [reflectance, setReflectance] = useState(30);
  const [extinction, setExtinction] = useState(0.2);
  const [diameter, setDiameter] = useState(8);
  const [factor, setFactor] = useState(initialThreshold);
  const [background, setBackground] = useState(1.5);
  const config = { peakPowerW: 30, reflectance: reflectance / 100,
    apertureDiameterM: diameter / 100, extinctionPerKm: extinction };
  const signalW = receivedPower({ ...config, rangeM: range });
  const result = detection({ signalW, darkNoiseW: 1e-9, backgroundNoiseW: background * 1e-9, thresholdFactor: factor });
  const farthest = maxDetectableRange(config, result.threshold);
  const plotRanges = Array.from({ length: 76 }, (_, i) => 100 + 20 * i);
  const curve = plotRanges.map(rangeM => [rangeM, receivedPower({ ...config, rangeM }) * 1e9]);
  const max = Math.max(10, Math.ceil(curve[0][1] / 10) * 10);
  return <Lab frame="Sensor line of sight · perpendicular diffuse target"
    note="The target fills the footprint. Peak transmitted power is 30 W, efficiency is 0.5, and dark noise is 1 nW standard deviation. Independent Gaussian samples approximate the threshold decision. Signal-dependent shot noise is outside this model.">
    <Controls>
      <Range label="Target range" value={range} set={setRange} min={100} max={1600} step={25} unit="m" />
      <Range label="Diffuse reflectance" value={reflectance} set={setReflectance} min={2} max={80} unit="%" />
      <Range label="Atmospheric extinction" value={extinction} set={setExtinction} min={0} max={1.5} step={0.1} unit="per km" />
      <Range label="Receiver aperture diameter" value={diameter} set={setDiameter} min={2} max={16} unit="cm" />
      <Range label="Threshold factor" value={factor} set={setFactor} min={1} max={6} step={0.25} unit="σ" />
      <Range label="Background noise" value={background} set={setBackground} min={0} max={6} step={0.5} unit="nW" />
    </Controls>
    <Axes responsive label="Echo power with distance and dashed receiver threshold"
      xLabel="Range (m)" yLabel="Power (nW)" xDomain={[100, 1600]} yDomain={[0, Math.max(max, 40)]}
      xTicks={[100, 600, 1100, 1600]} yTicks={[0, Math.max(max, 40) / 2, Math.max(max, 40)]}>
      {(x, y) => <>
        <Trace values={curve} x={x} y={y} />
        <Trace values={[[100, result.threshold * 1e9], [1600, result.threshold * 1e9]]} x={x} y={y} tone={warning} dash="5 4" />
        <Mark x={x(range)} y={y(signalW * 1e9)} shape="diamond" tone={secondary} />
      </>}
    </Axes>
    <Metrics items={[
      ['Signal', (signalW * 1e9).toFixed(2) + ' nW'],
      ['Threshold', (result.threshold * 1e9).toFixed(2) + ' nW'],
      ['Detection probability', (100 * result.probability).toFixed(2) + '%'],
      ['Single-sample false alarm', (100 * result.falseAlarm).toPrecision(3) + '%'],
      ['Mean meets threshold through', metres(farthest)],
    ]} />
    <DataTable title="Inspect signal and threshold" headers={['Range (m)', 'Mean echo (nW)', 'Threshold (nW)']}
      rows={[range, 500, 1000, 1600].map(r => [r, (receivedPower({ ...config, rangeM: r }) * 1e9).toFixed(3), (result.threshold * 1e9).toFixed(3)])} />
  </Lab>;
}

export function ReturnsLab() {
  const [width, setWidth] = useState(4);
  const [height, setHeight] = useState(2);
  const [threshold, setThreshold] = useState(0.2);
  const [deadTime, setDeadTime] = useState(4);
  const [profile, setProfile] = useState('forest');
  const hasCanopy = profile === 'forest';
  const surfaces = forestWaveform({
    pulseWidthNs: width, understoreyHeightM: height, canopyHeightM: 22,
    canopyAmplitude: hasCanopy ? 0.55 : 0, understoreyAmplitude: hasCanopy ? 0.35 : 0,
  });
  const returns = detectReturns(surfaces.samples, threshold, deadTime);
  const groundTime = surfaces.surfaces[2].timeNs;
  return <Lab frame="Vertical sensor transect · height relative to local ground"
    note="Time is relative to a gate start, so the time-derived ranges are offsets from the gate’s reference range. The model adds noiseless Gaussian echoes on a 0.1 ns grid and finds peaks above a threshold.">
    <Controls>
      <Choice label="Target profile" value={profile} set={setProfile} options={{ forest: 'Open forest', bare: 'Bare flat ground' }} />
      <Range label="Pulse width at half maximum" value={width} set={setWidth} min={2} max={12} unit="ns" />
      {hasCanopy && <Range label="Understorey height" value={height} set={setHeight} min={0} max={10} step={0.25} unit="m" />}
      <Range label="Detection threshold" value={threshold} set={setThreshold} min={0.05} max={0.95} step={0.05} unit="relative" />
      <Range label="Receiver dead time" value={deadTime} set={setDeadTime} min={0} max={30} unit="ns" />
    </Controls>
    <Axes responsive label="Echo waveform with dashed threshold and diamonds at detected peaks" xLabel="Time from gate start (ns)" yLabel="Relative echo"
      xDomain={[0, 190]} yDomain={[0, 1.2]} xTicks={[0, 40, 80, 120, 160, 190]} compactXTicks={[0, 80, 160, 190]} yTicks={[0, 0.4, 0.8, 1.2]}>
      {(x, y) => <>
        <Trace values={surfaces.samples} x={x} y={y} />
        <Trace values={[[0, threshold], [190, threshold]]} x={x} y={y} tone={warning} dash="5 4" />
        {returns.map((entry, i) => <g key={entry.timeNs}>
          <Mark x={x(entry.timeNs)} y={y(entry.amplitude)} shape="diamond" tone={secondary} />
          <text className="lidar-label" x={x(entry.timeNs)} y={y(entry.amplitude) - 10} textAnchor="middle">R{i + 1}</text>
        </g>)}
      </>}
    </Axes>
    <Metrics items={[
      ['Detected peaks', returns.length], ['Ideal separation scale', metres(rangeResolution(width))],
      ['Pulse count', 1], ['Ground echo centre', groundTime.toFixed(1) + ' ns'],
    ]} />
    <DataTable title="Inspect detected returns" headers={['Return', 'Time (ns)', 'Range offset (m)', 'Apparent height (m)', 'Amplitude']}
      rows={returns.length ? returns.map((entry, i) => [
        (i + 1) + ' of ' + returns.length, entry.timeNs.toFixed(1),
        rangeFromDelay(entry.timeNs * 1e-9).toFixed(3),
        ((groundTime - entry.timeNs) / surfaces.nsPerMetre).toFixed(3), entry.amplitude.toFixed(3),
      ]) : [['No peaks crossed threshold', '—', '—', '—', '—']]} />
  </Lab>;
}
