import React, { useMemo, useState } from 'react';
import { DEG } from './physics.js';
import { COLOR } from './palette.js';
import { fix } from './numeric.js';
import { niceTicks, curve } from './plot-math.js';
import { Slider, Choice, Metric, Figure, LabFrame } from './controls.jsx';
import { Plot } from './Plot.jsx';
import { computePattern } from './array-model.js';
import { PatternCanvas } from './PatternCanvas.jsx';

export function ArrayLab({ theme }) {
  const [nx, setNx] = useState(16);
  const [ny, setNy] = useState(16);
  const [d, setD] = useState(0.5);
  const [theta0, setTheta0] = useState(25);
  const [phi0, setPhi0] = useState(30);
  const [taper, setTaper] = useState('uniform');
  const [range, setRange] = useState(40);
  const [view, setView] = useState({ yaw: 35, pitch: 24 });

  const pat = useMemo(() => computePattern({ nx, ny, d, theta0, phi0, taper, range }), [nx, ny, d, theta0, phi0, taper, range]);

  const cutScan = [];
  const cutScanX = [];
  const cutCross = [];
  const cutCrossX = [];
  for (let i = 0; i < pat.scanAng.length; i += 2) {
    const a = pat.scanAng[i];
    cutScanX.push(a - pat.scanPeakAngle);
    cutScan.push(pat.scanDb[i]);
    cutCrossX.push(a);
    cutCross.push(pat.crossDb[i]);
  }

  const label = `Interactive 3D radiation pattern of a ${nx} by ${ny} element array steered to ${fix(theta0, 0)} degrees off boresight toward azimuth ${fix(phi0, 0)} degrees. Main beam ${pat.hpbwScan ? fix(pat.hpbwScan, 1) + ' degrees wide' : 'wide'}. Drag to rotate, or use the arrow keys when focused.`;

  const cutFigure = (
    <Plot
      xDomain={[-90, 90]}
      yDomain={[-range, 3]}
      yTicks={niceTicks(-range, 0, 5)}
      xTicks={[-90, -60, -30, 0, 30, 60, 90]}
      xLabel="Angle from beam peak (degrees)"
      yLabel="Gain (dB re peak)"
      aspect={0.5}
      minHeight={210}
      maxHeight={320}
      title="Pattern cuts through the beam"
      desc={`Scan-plane cut: half-power beamwidth ${pat.hpbwScan ? fix(pat.hpbwScan, 1) : 'beyond the visible hemisphere'} degrees, strongest sidelobe ${pat.psl === null ? 'not present' : fix(pat.psl, 1) + ' decibels'}. Cross-scan beamwidth ${pat.hpbwCross ? fix(pat.hpbwCross, 1) : 'wide'} degrees.`}
    >
      {({ fx, fy, w }) => (
        <g>
          <line x1="0" x2={w} y1={fy(-3.01)} y2={fy(-3.01)} stroke={COLOR.rose} strokeWidth="1.5" strokeDasharray="6 4" />
          <path d={curve(cutCrossX, cutCross, fx, fy, 3000)} fill="none" stroke={COLOR.teal} strokeWidth="2" strokeLinejoin="round" />
          <path d={curve(cutScanX, cutScan, fx, fy, 3000)} fill="none" stroke={COLOR.lime} strokeWidth="2.4" strokeLinejoin="round" />
        </g>
      )}
    </Plot>
  );

  const metrics = [
    <Metric key="dir" label="Directivity" value={fix(pat.dirDbi, 1)} unit="dBi" note={`Scan loss ${fix(pat.scanLossDb, 1)} dB`} />,
    <Metric key="hs" label="Beamwidth, scan plane" value={pat.hpbwScan ? fix(pat.hpbwScan, 1) : '>'} unit={pat.hpbwScan ? '°' : 'visible'} note="Half-power (−3 dB)" />,
    <Metric key="hc" label="Beamwidth, cross-scan" value={pat.hpbwCross ? fix(pat.hpbwCross, 1) : '>'} unit={pat.hpbwCross ? '°' : 'visible'} note="Half-power (−3 dB)" />,
    <Metric key="psl" label="Strongest sidelobe" value={pat.psl === null ? 'none' : fix(pat.psl, 1)} unit={pat.psl === null ? '' : 'dB'} tone={pat.psl !== null && pat.psl > -6 ? 'warn' : undefined} note="Scan-plane cut" />,
    <Metric
      key="gl"
      label="Grating lobes"
      value={pat.grating ? 'Visible' : 'None'}
      tone={pat.grating ? 'warn' : 'ok'}
      note={pat.grating ? `Spacing ${fix(d, 2)}λ is too wide for this steer` : `Safe up to ≈${fix(1 / (1 + Math.sin(theta0 * DEG)), 2)}λ here`}
    />,
    <Metric key="el" label="Elements" value={String(nx * ny)} note={`${nx} × ${ny}, ${fix(nx * d, 1)}λ × ${fix(ny * d, 1)}λ`} />,
  ];

  const controls = (
    <>
      <Slider label="Elements along x" value={nx} min={2} max={32} step={1} format={(v) => fix(v, 0)} onChange={setNx} hint="A wider aperture makes a narrower beam." />
      <Slider label="Elements along y" value={ny} min={2} max={32} step={1} format={(v) => fix(v, 0)} onChange={setNy} />
      <Slider label="Element spacing" unit="λ" value={d} min={0.25} max={1} step={0.01} format={(v) => fix(v, 2)} onChange={setD} hint="Above ≈ 0.5λ steered beams sprout grating lobes." />
      <Slider label="Steer angle θ₀" unit="°" value={theta0} min={0} max={75} step={1} format={(v) => fix(v, 0)} onChange={setTheta0} hint="Angle from boresight, set electronically with phase." />
      <Slider label="Steer azimuth φ₀" unit="°" value={phi0} min={0} max={360} step={1} format={(v) => fix(v, 0)} onChange={setPhi0} />
      <Choice
        label="Amplitude taper"
        value={taper}
        onChange={setTaper}
        options={[
          { value: 'uniform', label: 'Uniform' },
          { value: 'hamming', label: 'Hamming' },
          { value: 'hann', label: 'Hann' },
        ]}
        hint="Tapering trades beamwidth for lower sidelobes."
      />
      <Slider label="Display range" unit="dB" value={range} min={20} max={60} step={5} format={(v) => fix(v, 0)} onChange={setRange} hint="Dynamic range mapped onto the 3D surface radius." />
      <Slider label="View azimuth" unit="°" value={Math.round(view.yaw)} min={-180} max={180} step={1} format={(v) => fix(v, 0)} onChange={(yaw) => setView((v) => ({ ...v, yaw }))} hint="Same as dragging the 3D view sideways." />
      <Slider label="View elevation" unit="°" value={Math.round(view.pitch)} min={-25} max={89} step={1} format={(v) => fix(v, 0)} onChange={(pitch) => setView((v) => ({ ...v, pitch }))} />
      <div className="lab-control lab-buttons" role="group" aria-label="View presets">
        <button type="button" onClick={() => setView({ yaw: 35, pitch: 24 })}>
          Reset view
        </button>
        <button type="button" onClick={() => setView({ yaw: 0, pitch: 89 })}>
          Top view
        </button>
        <button type="button" onClick={() => setView({ yaw: 0, pitch: 0 })}>
          Side view
        </button>
      </div>
    </>
  );

  return (
    <LabFrame
      id="array"
      label="Phased-array antenna pattern"
      controls={controls}
      metrics={metrics}
      status={`${nx} by ${ny} array steered to ${fix(theta0, 0)} degrees. Directivity ${fix(pat.dirDbi, 1)} dBi. Scan-plane beamwidth ${pat.hpbwScan ? fix(pat.hpbwScan, 1) + ' degrees' : 'beyond horizon'}. ${pat.grating ? 'Grating lobes are visible.' : 'No grating lobes.'}`}
    >
      <Figure
        title="3D radiation pattern — drag to rotate"
        className="lab-figure-3d"
        caption="Surface radius is gain on a dB scale (outer shell = 0 dB, centre = the display floor). The orange line is the commanded beam direction; the orange square is the array face."
      >
        <PatternCanvas pat={pat} view={view} onView={setView} label={label} theme={theme} />
        <div className="lab-colorbar" aria-hidden="true">
          <span>−{range} dB</span>
          <i />
          <span>0 dB</span>
        </div>
      </Figure>
      <Figure
        title="Beam and sidelobe cuts"
        legend={[
          { label: 'Scan-plane cut', color: COLOR.lime },
          { label: 'Cross-scan cut', color: COLOR.teal },
          { label: '−3 dB', color: COLOR.rose, dash: '6 4', width: 1.8 },
        ]}
        caption={'The scan-plane cut passes through boresight and the beam. The beam narrows as the aperture grows and broadens by about \\(1/\\cos\\theta_0\\) when steered through angle \\(\\theta_0\\).'}
      >
        {cutFigure}
      </Figure>
    </LabFrame>
  );
}
