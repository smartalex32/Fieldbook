import React, { useEffect, useState } from 'react';
import { Axes, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { normalisedField, planeWave } from './models.js';

const motionPreference = '(prefers-reduced-motion: reduce)';
const positions = Array.from({ length: 121 }, (_, index) => index / 60);
const visualCycleMs = 3000;

export default function WaveLab() {
  const [frequency, setFrequency] = useState(300);
  const [permittivity, setPermittivity] = useState(1);
  const [phase, setPhase] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => globalThis.matchMedia?.(motionPreference)?.matches ?? false);

  useEffect(() => {
    const media = window.matchMedia(motionPreference);
    const update = event => {
      setReducedMotion(event.matches);
      if (event.matches) setPlaying(false);
    };
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!playing || reducedMotion) return;
    let frame;
    let last;
    const advance = now => {
      if (last !== undefined) {
        const phaseAdvance = 360 * (now - last) / visualCycleMs;
        setPhase(previous => (previous + phaseAdvance) % 360);
      }
      last = now;
      frame = requestAnimationFrame(advance);
    };
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [playing, reducedMotion]);

  const { speed, wavelength } = planeWave(frequency * 1e6, permittivity);
  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Frequency (MHz)" min={150} max={600} step={25} value={frequency} onChange={setFrequency} />
      <Slider name="Relative permittivity (ratio)" min={1} max={4} step={0.25} value={permittivity} onChange={setPermittivity} />
      <Slider name="Source phase (°)" min={0} max={360} value={Math.floor(phase)} onChange={value => {
        setPlaying(false);
        setPhase(value);
      }} />
    </div>
    <button style={{ justifySelf: 'start' }} className="button" type="button" disabled={reducedMotion} onClick={() => setPlaying(value => !value)}>
      {playing ? 'Pause wave' : 'Play wave'}
    </button>
    {reducedMotion && <p>Reduced motion is active. Use Source phase to advance the snapshot.</p>}
    <Axes square label="Travelling electric field versus position. Crests move toward positive position as source phase advances."
      xLabel="Position (m)" yLabel="E / peak E" xDomain={[0, 2]} yDomain={[-1.1, 1.1]}
      xTicks={[0, 0.5, 1, 1.5, 2]} yTicks={[-1, 0, 1]}>
      {(x, y) => <polyline fill="none" stroke={color.lime} strokeWidth="2.5"
        points={positions.map(position => x(position) + ',' + y(normalisedField(position, wavelength, phase))).join(' ')} />}
    </Axes>
    <Metrics items={[
      ['Wavelength', wavelength.toFixed(3) + ' m'],
      ['Phase speed', (speed / 1e6).toFixed(1) + ' × 10⁶ m/s'],
      ['Delay over 1 m', (1e9 / speed).toFixed(2) + ' ns'],
    ]} />
    <p className="lab-caption">One linearly polarised plane wave in a homogeneous, non-magnetic, lossless medium. The chart samples its electric field along the direction of travel. Playback uses a three-second visual cycle at every frequency.</p>
  </div>;
}
