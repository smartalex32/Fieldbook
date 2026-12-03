import React, { useId, useRef, useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { Choice, Range } from './Controls.jsx';
import { contrastRatio, exceedance, forecastDots, forecastMean, forecastDeviation, targetModel } from './models.js';

export function TargetLab() {
  const [distance, setDistance] = useState(240);
  const [width, setWidth] = useState(24);
  const [choices, setChoices] = useState('4');
  const model = targetModel(distance, width, Number(choices));
  return <div className="ux-lab">
    <div className="ux-inline">
      <Range label="Target distance" unit="CSS px" value={distance} onChange={setDistance} min={40} max={320} step={20} />
      <Range label="Target width" unit="CSS px" value={width} onChange={setWidth} min={16} max={64} step={8} />
      <Choice label="Equally likely choices" value={choices} onChange={setChoices} options={[2, 4, 8, 16].map(n => [n, n])} />
    </div>
    <svg viewBox="0 0 400 86" role="img" aria-label={`Start and target centres separated by ${distance} pixels, target width ${width} pixels`}>
      <line x1="28" x2={28 + distance} y1="28" y2="28" stroke="var(--muted)" strokeDasharray="4 3" />
      <circle cx="28" cy="28" r="6" fill="var(--accent)" />
      <rect x={28 + distance - width / 2} y="13" width={width} height="30" fill="none" stroke="var(--accent)" strokeWidth="3" />
      <text x="28" y="66" textAnchor="middle" fill="var(--text)">Start</text>
      <text x={28 + distance} y="66" textAnchor="middle" fill="var(--text)">Target</text>
    </svg>
    <Metrics items={[
      ['Index of difficulty', model.difficulty.toFixed(2) + ' bit'],
      ['Predicted movement', model.movement.toFixed(0) + ' ms'],
      ['Stimulus entropy', model.entropy.toFixed(2) + ' bit'],
      ['Predicted choice', model.choice.toFixed(0) + ' ms'],
    ]} />
  </div>;
}

export function AccessibilityLab() {
  const [foreground, setForeground] = useState('#666666');
  const [background, setBackground] = useState('#222222');
  const [size, setSize] = useState(24);
  const [updates, setUpdates] = useState(0);
  const dialog = useRef(null);
  const trigger = useRef(null);
  const title = useId();
  const ratio = contrastRatio(foreground, background);
  function palette(text, surface) {
    setForeground(text);
    setBackground(surface);
  }
  return <div className="ux-lab">
    <div className="ux-inline">
      <label className="ux-control">Foreground <input type="color" value={foreground} onChange={event => setForeground(event.target.value)} /></label>
      <label className="ux-control">Background <input type="color" value={background} onChange={event => setBackground(event.target.value)} /></label>
      <Range label="Geometry sample side" unit="CSS px" value={size} onChange={setSize} min={16} max={48} step={4} />
    </div>
    <div className="ux-inline">
      <button className="button" type="button" onClick={() => palette('#666666', '#222222')}>Use low contrast</button>
      <button className="button" type="button" onClick={() => palette('#f5f5f5', '#222222')}>Use high contrast</button>
      <button className="button" type="button" onClick={() => palette('#777777', '#ffffff')}>Use near threshold</button>
    </div>
    <p className="ux-panel" aria-hidden="true" style={{ color: foreground, background }}>North 07 · stale since 09:03 UTC</p>
    <p>Target geometry sample, without a pointer action. <span className="ux-target-sample" style={{ width: size, height: size }} aria-hidden="true" /></p>
    <Metrics items={[
      ['Contrast ratio', ratio.toFixed(3) + ':1'],
      ['AA normal text', ratio >= 4.5 ? 'Meets 4.5:1' : 'Below 4.5:1'],
      ['AA large text', ratio >= 3 ? 'Meets 3:1' : 'Below 3:1'],
      ['24 × 24 size check alone', size >= 24 ? 'Meets dimensions' : 'Below dimensions'],
    ]} />
    <div className="ux-inline">
      <button className="button" ref={trigger} type="button" onClick={() => dialog.current.showModal()}>Open station details</button>
      <button className="button" type="button" onClick={() => setUpdates(updates + 1)}>Refresh view</button>
    </div>
    <p role="status">{updates > 0 && `Refresh ${updates} complete. Last North 07 observation 09:01 UTC. Data stale.`}</p>
    <dialog className="ux-dialog" ref={dialog} aria-labelledby={title} onClose={() => trigger.current.focus()}>
      <h3 id={title}>North 07 station details</h3>
      <p>Last observation 09:01 UTC. Observation age 180 s.</p>
      <form method="dialog"><button className="button">Close details</button></form>
    </dialog>
  </div>;
}

export function UncertaintyLab() {
  const [mode, setMode] = useState('interval');
  const [threshold, setThreshold] = useState(15);
  const intervalHalfWidth = 1.645 * forecastDeviation;
  const position = value => 32 + value * 16;
  return <div className="ux-lab">
    <div className="ux-inline">
      <Choice label="Encoding" value={mode} onChange={setMode} options={ [['interval', '90% prediction interval'], ['dots', 'Quantile dots']] } />
      <Range label="Threshold" unit="m/s" value={threshold} onChange={setThreshold} min={6} max={18} step={0.5} />
    </div>
    <svg viewBox="0 0 450 130" role="img" aria-label={`Wind forecast with ${mode === 'interval' ? 'central 90% interval from 7.1 to 16.9 m/s' : '20 dots from 6.1 to 17.9 m/s'} and threshold ${threshold} m/s`}>
      <line x1={position(0)} x2={position(24)} y1="92" y2="92" stroke="var(--muted)" />
      {[0, 6, 12, 18, 24].map(speed => <text x={position(speed)} y="114" textAnchor="middle" fill="var(--text)" key={speed}>{speed}</text>)}
      {mode === 'interval' ? <>
        <line x1={position(forecastMean - intervalHalfWidth)} x2={position(forecastMean + intervalHalfWidth)} y1="58" y2="58" stroke="var(--accent)" strokeWidth="7" />
        <circle cx={position(forecastMean)} cy="58" r="8" fill="var(--text)" />
      </> : forecastDots.map((value, index) => <circle key={value} cx={position(value)} cy={index % 2 === 0 ? 46 : 68} r="4.5" fill="var(--accent)" />)}
      <line x1={position(threshold)} x2={position(threshold)} y1="28" y2="92" stroke="var(--text)" strokeDasharray="4 4" />
      <text x={position(threshold)} y="20" textAnchor="middle" fill="var(--text)">Threshold</text>
    </svg>
    <p>Horizontal axis · next observed wind speed (m/s)</p>
    <Metrics items={[
      ['Model chance above threshold', (100 * exceedance(threshold)).toFixed(1) + '%'],
      ...(mode === 'dots' ? [['Dots above threshold', forecastDots.filter(value => value > threshold).length + ' / 20']] : []),
    ]} />
  </div>;
}
