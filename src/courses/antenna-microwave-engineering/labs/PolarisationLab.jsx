import React, { useId, useMemo, useState } from 'react';
import { Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { ellipse, fieldAt, polarisationLossFactor, receiverTrace, receivers, toDb, trace, waveJones } from './polarisation-models.js';
import { DataDisclosure, Line, SelectControl, fixed } from './plots.jsx';

const lossText = plf => (plf === 0 ? '0.000 (−∞ dB, cross-polar null)' : fixed(plf, 3) + ' (' + fixed(toDb(plf), 2).replace('-', '−') + ' dB)');
const jonesText = ([[a, b], [c, d]]) => fixed(a, 3) + (b >= 0 ? ' + ' : ' − ') + fixed(Math.abs(b), 3) + 'j, ' + fixed(c, 3) + (d >= 0 ? ' + ' : ' − ') + fixed(Math.abs(d), 3) + 'j';

export default function PolarisationLab({ initialRatio = 1, initialDelta = -90, initialReceiver = 'rhcp' }) {
  const arrowMarker = useId();
  const [ratio, setRatio] = useState(initialRatio);
  const [delta, setDelta] = useState(initialDelta);
  const [phase, setPhase] = useState(60);
  const [receiver, setReceiver] = useState(initialReceiver);
  const model = useMemo(() => {
    const wave = waveJones(ratio, delta);
    const e = ellipse(ratio, delta);
    const plf = polarisationLossFactor(wave, receivers[receiver].jones);
    return { wave, e, plf, wavePoints: trace(ratio, delta), receiverPoints: receiverTrace(receiver) };
  }, [ratio, delta, receiver]);
  const tip = fieldAt(ratio, delta, phase);
  // The plane is drawn as seen looking along the propagation direction: Ex to the right, Ey downward.
  const map = ([x, y]) => [150 + 108 * x, 150 + 108 * y];
  const [tipX, tipY] = map(tip);
  const majorRadius = Math.max(...model.wavePoints.map(([x, y]) => Math.hypot(x, y)));
  const tilt = model.e.tiltDeg * Math.PI / 180;
  const tiltText = model.e.tiltDeg === null ? 'Undefined for a circle' : fixed(model.e.tiltDeg, 1) + '°';
  const rotation = model.e.kind === 'Linear' ? 'No rotation' : model.e.sense.startsWith('Right') ? 'Clockwise' : 'Counter-clockwise';
  const axis = (angle, radius) => [-1, 1].map(sign => [sign * radius * Math.cos(angle), sign * radius * Math.sin(angle)]);
  const major = axis(tilt, majorRadius);
  const minor = axis(tilt + Math.PI / 2, majorRadius / model.e.axialRatio);
  const axialText = Number.isFinite(model.e.axialRatioDb) ? fixed(model.e.axialRatioDb, 2) + ' dB' : '∞ dB (linear)';
  const rows = [
    ['Field tip at the selected phase (Ex, Ey)', tip.map(value => fixed(value, 3)).join(', ')],
    ['Rotation as viewed along travel', rotation],
    ['Wave Jones vector (Ex, Ey)', jonesText(model.wave)],
    ['Receiving antenna vector', jonesText(receivers[receiver].jones)],
    ['PLF = |w · a*|²', fixed(model.plf, 4)],
    ['Axial ratio', axialText],
    ['Tilt angle τ', tiltText],
  ];

  return <div className="extra-lab antenna-lab">
    <div className="lab-controls">
      <Slider name="Amplitude ratio Ey/Ex" min={0} max={2} step={0.1} value={ratio} format={v => fixed(v, 1)} onChange={setRatio} />
      <Slider name="Phase difference δ = φy − φx" min={-180} max={180} step={15} value={delta} format={v => v + '°'} onChange={setDelta} />
      <Slider name="Wave phase ωt" min={0} max={360} step={15} value={phase} format={v => v + '°'} onChange={setPhase} />
      <SelectControl label="Receiving antenna" value={receiver} onChange={setReceiver} options={Object.entries(receivers).map(([key, { label }]) => [key, label])} />
    </div>
    <Metrics items={[
      ['Polarisation', model.e.kind],
      ['Sense (IEEE)', model.e.sense + ' · ' + rotation],
      ['Axial ratio', axialText],
      ['Tilt angle τ', tiltText],
      ['Loss factor PLF', lossText(model.plf)],
    ]} />
    <Legend items={[['Wave ellipse (solid)', color.lime], ['Field now (arrow)', color.blue], ['Receiver-matched ellipse (dashed)', color.teal], ['Ellipse axes (dotted)', color.muted]]} />
    <figure className="lab-figure extra-plot square-plot antenna-plot">
      <svg viewBox="0 0 300 300" role="img"
        aria-label={'Polarisation ellipse viewed along the direction of travel. Ex is horizontal and Ey points downward. ' + model.e.kind + ', ' + model.e.sense + ', axial ratio ' + axialText + ', tilt ' + tiltText + '. ' + rotation + '.'}>
        <defs><marker id={arrowMarker} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="userSpaceOnUse">
          <path d="M0 0L8 4L0 8Z" fill={color.blue} />
        </marker></defs>
        <line className="spoke" x1="20" y1="150" x2="280" y2="150" />
        <line className="spoke" x1="150" y1="20" x2="150" y2="280" />
        <text className="plot-label" x="282" y="146" textAnchor="end">Ex</text>
        <text className="plot-label" x="156" y="276">Ey (downward)</text>
        {model.e.tiltDeg !== null && <Line points={major} map={map} tone={color.muted} dash="2 3" width={1.4} />}
        {model.e.kind === 'Elliptical' && <Line points={minor} map={map} tone={color.muted} dash="2 3" width={1.4} />}
        <Line points={model.receiverPoints} map={map} tone={color.teal} dash="6 4" width={1.8} />
        <Line points={model.wavePoints} map={map} tone={color.lime} width={2.6} />
        {Math.hypot(...tip) > 1e-9
          ? <line x1="150" y1="150" x2={tipX} y2={tipY} stroke={color.blue} strokeWidth="2.4"
              markerEnd={`url(#${arrowMarker})`} vectorEffect="non-scaling-stroke" />
          : <circle cx="150" cy="150" r="3" fill={color.blue} />}
      </svg>
    </figure>
    <p className="lab-caption">The picture looks along the direction the wave travels, as in the IEEE definition: a field tip that turns clockwise on screen is right-handed.
      The model is a single frequency plane wave. The receiver label names the wave polarisation the antenna accepts best, so a matched pair gives PLF = 1.</p>
    <DataDisclosure caption="Jones vectors and loss factor" columns={['Quantity', 'Value']} rows={rows} />
  </div>;
}
