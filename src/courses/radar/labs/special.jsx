import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color, fixed } from '../../../components/lab/PlotKit.jsx';
import './extra.css';

function Fmcw() {
  const [distance, setDistance] = useState(36);
  const [bandwidth, setBandwidth] = useState(75);
  const [duration, setDuration] = useState(2);
  const delay = distance / 150;
  const beat = bandwidth * delay / duration;
  const comparisonTime = (delay + duration) / 2;
  const frequency = time => time * bandwidth / duration;
  return <div className="extra-lab">
    <Axes label="Linear sweep and delayed sweep. Their frequency difference is constant in the overlap."
      xLabel="Time from sweep start (μs)" yLabel="Frequency offset (MHz)" xTicks={[0, 1, 2, 3, 4, 5, 6]}
      yTicks={[0, 25, 50, 75, 100, 125, 150]} xDomain={[0, 6]} yDomain={[0, 150]}>
      {(x, y) => <>
        <path d={`M${x(0)} ${y(0)}L${x(duration)} ${y(bandwidth)}`} fill="none" stroke={color.lime} strokeWidth="2.6" />
        <path d={`M${x(delay)} ${y(0)}L${x(duration + delay)} ${y(bandwidth)}`} fill="none" stroke={color.teal} strokeWidth="2.6" />
        <line x1={x(comparisonTime)} x2={x(comparisonTime)} y1={y(frequency(comparisonTime - delay))}
          y2={y(frequency(comparisonTime))} stroke={color.amber} strokeWidth="2.6" />
        {[comparisonTime - delay, comparisonTime].map(time => <circle key={time} cx={x(comparisonTime)} cy={y(frequency(time))} r="3" fill={color.amber} />)}
      </>}
    </Axes>
    <Legend items={ [['Transmit chirp', color.lime], ['Reflector echo', color.teal], ['Beat frequency', color.amber]] } />
    <div className="lab-controls">
      <Slider name="Reflector range" value={distance} min={5} max={120} format={v => v + ' m'} onChange={setDistance} />
      <Slider name="Sweep bandwidth" value={bandwidth} min={25} max={150} step={5} format={v => v + ' MHz'} onChange={setBandwidth} />
      <Slider name="Sweep duration" value={duration} min={1} max={5} step={.1} format={v => fixed(v) + ' μs'} onChange={setDuration} />
    </div>
    <Metrics items={ [['Round trip delay', fixed(delay, 3) + ' μs'], ['Beat frequency', fixed(beat, 2) + ' MHz'],
      ['Nominal range resolution', fixed(150 / bandwidth, 2) + ' m']] } />
    <p className="lab-caption">For a stationary reflector, the beat frequency is sweep slope times round-trip delay. Motion introduces an additional Doppler term. This simulation shows a single ideal ramp and one reflection.</p>
  </div>;
}

function noiseCells(nonuniform) {
  let state = 5074;
  return Array.from({ length: 96 }, (_, i) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const uniform = (state + 1) / 4294967297;
    const background = nonuniform && i >= 50 ? 3.2 : 1;
    const reflector = i === 37 ? 16 : (i === 67 ? 24 : 0);
    return -Math.log(uniform) * background + reflector;
  });
}

function Cfar() {
  const [nonuniform, setNonuniform] = useState(true);
  const [neighbors, setNeighbors] = useState(7);
  const [logProbability, setLogProbability] = useState(-2);
  const cells = noiseCells(nonuniform);
  const guard = 2;
  const count = 2 * neighbors;
  const multiplier = count * (10 ** (-logProbability / count) - 1);
  const threshold = cells.map((_, i) => {
    if (i - neighbors - guard < 0 || i + neighbors + guard >= cells.length) return null;
    let sum = 0;
    for (let j = guard + 1; j <= guard + neighbors; j++) sum += cells[i - j] + cells[i + j];
    return multiplier * sum / count;
  });
  const detected = cells.map((power, i) => threshold[i] !== null && power > threshold[i]);
  const upper = 10 * Math.ceil(Math.max(...cells, ...threshold) / 10);
  return <div className="extra-lab">
    <Axes label="Range cells with an adaptive cell-averaging threshold. Dots show cells over threshold."
      xLabel="Range cell index" yLabel="Linear relative power" xDomain={[0, 95]} yDomain={[0, upper]}
      xTicks={[0, 15, 30, 45, 60, 75, 95]} yTicks={[0, upper / 4, upper / 2, 3 * upper / 4, upper]}>
      {(x, y) => <>
        {cells.map((power, i) => <line key={i} x1={x(i)} x2={x(i)} y1={y(0)} y2={y(power)} stroke={color.teal} strokeWidth="1.7" />)}
        <path d={'M' + threshold.flatMap((power, i) => power === null ? [] : [x(i) + ' ' + y(power)]).join('L')}
          fill="none" stroke={color.amber} strokeWidth="2.2" />
        {cells.map((power, i) => detected[i] && <circle key={i} cx={x(i)} cy={y(power)} r="3.5" fill={color.lime} />)}
      </>}
    </Axes>
    <Legend items={ [['Measured cells', color.teal], ['Adaptive threshold', color.amber], ['Threshold crossings', color.lime]] } />
    <div className="lab-controls">
      <Slider name="Training cells per side" value={neighbors} min={3} max={14} onChange={setNeighbors} />
      <Slider name="Design false alarm rate" value={logProbability} min={-4} max={-1} step={.1}
        format={v => fixed(100 * 10 ** v, 3) + '%'} onChange={setLogProbability} />
      <label className="extra-check"><input type="checkbox" checked={nonuniform} onChange={event => setNonuniform(event.target.checked)} />
        Higher background beyond cell 49</label>
    </div>
    <Metrics items={ [['Threshold multiplier', fixed(multiplier, 2)], ['Cells over threshold', String(detected.filter(Boolean).length)],
      ['Guard cells per side', String(guard)]] } />
    <p className="lab-caption">A cell-averaging detector estimates local background power from both sides. Its design false alarm rate assumes independent exponential noise with a common mean. Switch on the background step to see why the estimate can fail near a boundary. Cells near the ends have insufficient training data.</p>
  </div>;
}

function Matching() {
  const [load, setLoad] = useState(100);
  const reference = 50;
  const gamma = (load - reference) / (load + reference);
  const points = Array.from({ length: 241 }, (_, i) => i / 120);
  return <div className="extra-lab">
    <Axes label="Voltage standing-wave envelope along a lossless line. A matched line has a flat envelope."
      xLabel="Distance from load (wavelengths)" yLabel="Normalized voltage amplitude" xDomain={[0, 2]} yDomain={[0, 2]}
      xTicks={[0, .5, 1, 1.5, 2]} yTicks={[0, .5, 1, 1.5, 2]}>
      {(x, y) => <>
        <path d={`M${x(0)} ${y(1)}H${x(2)}`} fill="none" stroke={color.teal} strokeDasharray="5 4" />
        <path d={'M' + points.map(z => x(z) + ' ' + y(Math.sqrt(1 + gamma ** 2 + 2 * gamma * Math.cos(4 * Math.PI * z)))).join('L')}
          fill="none" stroke={color.lime} strokeWidth="2.7" />
      </>}
    </Axes>
    <Legend items={ [['Standing-wave envelope', color.lime], ['Incident amplitude', color.teal]] } />
    <div className="lab-controls">
      <Slider name="Resistive load" value={load} min={10} max={200} step={5} format={v => v + ' Ω'} onChange={setLoad} />
    </div>
    <Metrics items={ [['Voltage reflection coefficient', fixed(gamma, 3)], ['Reflected power', fixed(100 * gamma ** 2) + '%'],
      ['Voltage standing-wave ratio', fixed((1 + Math.abs(gamma)) / (1 - Math.abs(gamma)), 2)]] } />
    <p className="lab-caption">The model assumes a lossless 50 Ω line and a purely resistive load. Set the load to 50 Ω for a flat envelope and zero reflected power. Compare 25 Ω with 100 Ω to see equal reflected power with opposite reflection phase.</p>
  </div>;
}

export const specialLabs = { fmcw: Fmcw, cfar: Cfar, matching: Matching };
