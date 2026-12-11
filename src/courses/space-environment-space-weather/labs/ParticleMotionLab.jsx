import React, { useMemo, useState } from 'react';
import { CONSTANTS, SPECIES, dipoleMagnitude, driftPeriod, gyration, lossCone, mirrorLatitude, traceParticle } from './models.js';
import { Band, chart, Controls, Curve, ExactValues, indexed, Metrics, ModelNote, number, Plot, Select, Slider, unit } from './views.jsx';

const speciesOptions = [['proton', SPECIES.proton.label], ['electron', SPECIES.electron.label]];
const dipoleEnergy = [.1, .5, 1, 5, 10, 25, 50];

function TracePlot({ trace, radius }) {
  const points = trace.points.map(([, x, y]) => [x, y]);
  const scale = Math.max(radius * 2.25, 1);
  const x = value => 165 + 105 * value / scale;
  const y = value => 103 - 105 * value / scale;
  return <figure className="lab-figure extra-plot square-plot">
    <svg viewBox="0 0 340 224" role="img" aria-label="Uniform-field trace projected perpendicular to the magnetic field">
      <g transform="translate(0 -14)">
        <path d="M55 117h220M165 20v194" fill="none" stroke="currentColor" opacity=".35" />
        <Curve points={points} x={x} y={value => y(value) + 14} />
        <circle cx="165" cy="117" r="4" fill={chart.physical} />
      </g>
      <text x="170" y="206" textAnchor="middle">Perpendicular view · origin marked</text>
    </svg>
  </figure>;
}

function Uniform() {
  const [species, setSpecies] = useState('proton');
  const [energy, setEnergy] = useState(10);
  const [pitch, setPitch] = useState(90);
  const [field, setField] = useState(100);
  const settings = { energyEv: energy * 1e3, pitchDeg: pitch, fieldT: field * 1e-9, species };
  const exact = gyration(settings);
  const trace = traceParticle({ ...settings, mode: 'uniform', stepsPerGyration: 64 });
  const lowField = gyration({ ...settings, fieldT: settings.fieldT * .9 }).gyroradius;
  const highField = gyration({ ...settings, fieldT: settings.fieldT * 1.1 }).gyroradius;
  return <>
    <Controls>
      <Select name="Particle species" value={species} onChange={setSpecies} options={speciesOptions} />
      <Slider name="Kinetic energy" value={energy} onChange={setEnergy} min={1} max={1000} format={unit('keV')} />
      <Slider name="Pitch angle" value={pitch} onChange={setPitch} min={0} max={90} step={5} format={unit('°')} />
      <Slider name="Field strength" value={field} onChange={setField} min={20} max={300} step={10} format={unit('nT')} />
    </Controls>
    <TracePlot trace={trace} radius={exact.gyroradius} />
    <Metrics items={[
      ['Physics · gyroradius', number(exact.gyroradius / 1e3) + ' km'],
      ['Sensitivity · radius for ±10% field', number(highField / 1e3) + '–' + number(lowField / 1e3) + ' km'],
      ['Physics · gyrofrequency', number(exact.frequency) + ' Hz'],
      ['Along-field travel per gyroperiod', number(exact.parallelSpeed * exact.period / 1e3) + ' km'],
      ['Turning sense viewed from +field', pitch === 0 ? 'Straight motion' : species === 'proton' ? 'Clockwise' : 'Counterclockwise'],
    ]} />
    <ModelNote>Dashed line shows the numerical Boris trace projected onto the perpendicular plane. The magnetic field is uniform and static. This magnetic-only model holds speed fixed. The radius range is a sensitivity check under a hypothetical field variation.</ModelNote>
    <ExactValues title="Inspect particle trace coordinates" columns={['Time (s)', 'X (km)', 'Y (km)', 'Along field (km)']}
      rows={trace.points.filter((_, i) => i % 24 === 0 || i === trace.points.length - 1).map(([t, ...coords]) => [number(t, 5), ...coords.map(value => number(value / 1e3, 5))])} />
  </>;
}

const earthKm = CONSTANTS.earthRadius / 1e3;
const radians = Math.PI / 180;

function ShellPlot({ shell, mirror, foot, lost }) {
  const earth = 127 / shell;
  const x = value => 94 + earth * value;
  const y = value => 113 - earth * value;
  const points = (max) => indexed(81, i => {
    const latitude = (i - 40) * max / 40 * radians;
    const radius = shell * Math.cos(latitude) ** 2;
    return [radius * Math.cos(latitude), radius * Math.sin(latitude)];
  });
  const mirrorCoords = points(Math.min(mirror, foot));
  return <figure className="lab-figure extra-plot square-plot">
    <svg viewBox="0 0 264 226" role="img" aria-label={lost ? 'Dipole shell reaching the model atmosphere before a mirror' : 'Dipole shell with a trapped bounce segment and mirror points'}>
      <circle cx={x(0)} cy={y(0)} r={earth} fill={chart.physical} fillOpacity=".22" />
      <circle cx={x(0)} cy={y(0)} r={earth * (1 + 100 / earthKm)} fill="none" stroke={chart.physical} strokeWidth="2" />
      <line x1="20" x2="242" y1="113" y2="113" stroke="currentColor" opacity=".35" strokeDasharray="2 4" />
      <Curve points={points(foot)} x={x} y={y} stroke={chart.physical} dash="2 4" />
      <Curve points={mirrorCoords} x={x} y={y} stroke={lost ? chart.decision : chart.nominal} />
      {[mirrorCoords[0], mirrorCoords.at(-1)].map(([a, b], i) => <rect key={i} x={x(a) - 3.3} y={y(b) - 3.3}
        width="6.6" height="6.6" transform={'rotate(45 ' + x(a) + ' ' + y(b) + ')'} fill={lost ? chart.decision : chart.nominal} />)}
      <text x="132" y="203" textAnchor="middle">Diamonds mark {lost ? 'loss boundary' : 'mirror points'}</text>
      <text x="132" y="220" textAnchor="middle">Centred dipole model</text>
    </svg>
  </figure>;
}

function MirrorRatio({ shell, pitch, mirrors }) {
  const field = indexed(65, i => {
    const lat = i * 65 / 64;
    return [lat, Math.log10(dipoleMagnitude(shell, lat) / dipoleMagnitude(shell, 0))];
  });
  const lower = field.map(([lat, ratio]) => [lat, ratio + Math.log10(.9)]);
  const upper = field.map(([lat, ratio]) => [lat, ratio + Math.log10(1.1)]);
  const mirrorField = Math.log10(1 / Math.sin(pitch * radians) ** 2);
  return <Plot label="Dipole field ratio versus latitude with a ten percent sensitivity band and mirror condition"
    xLabel="Magnetic latitude (°)" yLabel="log₁₀ field ratio" xDomain={[0, 65]} yDomain={[-.1, 3]}
    xTicks={[0, 15, 30, 45, 60]} yTicks={[0, 1, 2, 3]}>
    {(x, y) => <>
      <Band lower={lower} upper={upper} x={x} y={y} />
      <Curve points={field} x={x} y={y} />
      <Curve points={[[0, mirrorField], [65, mirrorField]]} x={x} y={y} stroke={chart.decision} dash="none" />
      {mirrors <= 65 && <circle cx={x(mirrors)} cy={y(mirrorField)} r="4" fill={chart.decision} />}
    </>}
  </Plot>;
}

function Dipole({ mode }) {
  const drift = mode === 'drift';
  const [species, setSpecies] = useState('proton');
  const [energy, setEnergy] = useState(4);
  const [pitch, setPitch] = useState(drift ? 90 : 30);
  const [shell, setShell] = useState(4);
  const energyEv = dipoleEnergy[energy] * 1e6;
  const mirror = mirrorLatitude(pitch);
  const loss = lossCone(shell);
  const lost = pitch <= loss.pitchDeg;
  const fieldT = dipoleMagnitude(shell, 0);
  const gyro = gyration({ energyEv, species, fieldT, pitchDeg: pitch });
  const trace = useMemo(() => drift && !lost && species === 'proton'
    ? traceParticle({ mode: 'dipole', L: shell, energyEv, pitchDeg: pitch, species, maxSteps: 60000 }) : null,
  [drift, lost, species, shell, energyEv, pitch]);
  const sampled = trace?.points.map(([, x, y]) => [x / CONSTANTS.earthRadius, y / CONSTANTS.earthRadius]);
  const orbitRadius = Math.max(shell * 1.25, ...sampled?.flatMap(point => point.map(Math.abs)) ?? []);
  return <>
    <Controls>
      <Select name="Particle species" value={species} onChange={setSpecies} options={speciesOptions} />
      <Slider name="Kinetic energy" value={energy} onChange={setEnergy} min={0} max={dipoleEnergy.length - 1} format={i => dipoleEnergy[i] + ' MeV'} />
      <Slider name="Equatorial pitch" value={pitch} onChange={setPitch} min={5} max={90} step={5} format={unit('°')} />
      <Slider name="Dipole shell L" value={shell} onChange={setShell} min={1.5} max={6.5} step={.5} format={unit('Earth radii')} />
    </Controls>
    <ShellPlot shell={shell} mirror={mirror} foot={loss.footLatitudeDeg} lost={lost} />
    {sampled ? <Plot label="Boris proton trace projected onto the magnetic equator" xLabel="X (Earth radii)" yLabel="Y (Earth radii)" square
      xDomain={[-orbitRadius, orbitRadius]} yDomain={[-orbitRadius, orbitRadius]} xTicks={[-shell, 0, shell]} yTicks={[-shell, 0, shell]}>
      {(x, y) => <><circle cx={x(0)} cy={y(0)} r={x(1) - x(0)} fill={chart.physical} fillOpacity=".3" />
        <Curve points={sampled} x={x} y={y} /></>}
    </Plot> : <MirrorRatio shell={shell} pitch={pitch} mirrors={mirror} />}
    <Metrics items={[
      ['Model · equatorial field', number(fieldT * 1e6) + ' µT'],
      ['Physics · local gyroradius', number(gyro.gyroradius / 1e3) + ' km'],
      ['Gyroradius as a fraction of shell radius', number(100 * gyro.gyroradius / (shell * CONSTANTS.earthRadius)) + '%'],
      ['Model · mirror latitude', lost ? 'Below 100 km boundary' : '±' + number(mirror) + '°'],
      ['Model · loss-cone limit', number(loss.pitchDeg) + '°'],
      ['Model outcome', lost ? 'Precipitates in the loss cone' : 'Trapped in this idealisation'],
      ...(drift && !lost ? [['Analytic drift estimate', number(driftPeriod({ energyEv, L: shell, pitchDeg: pitch, species })) + ' s ' + (species === 'proton' ? 'westward' : 'eastward')]] : []),
      ...(trace ? [['Numerical trace', trace.capped ? 'Step cap reached' : Math.abs(trace.longitudeTravelledDeg) >= 360 ? 'Full turn in ' + number(trace.time) + ' s' : 'Trace stopped before one turn']] : []),
    ]} />
    <ModelNote>The centred, untilted dipole has a 100 km loss boundary and no electric field. The guiding-centre mirror assumes small gyroradius. Finite gyroradius and launch phase can shift the numerical trajectory, particularly at high energy or larger shells. The field-ratio band shifts the ideal field ratio by ±10% for illustration. A proton drift trace uses at most 60,000 steps. The electron case uses the guiding-centre estimate in drift mode.</ModelNote>
    <ExactValues title="Inspect magnetic field and trapping values" columns={['Latitude', 'Field (µT)', 'Field ratio']}
      rows={[0, 15, 30, 45, 60].map(lat => [lat + '°', number(dipoleMagnitude(shell, lat) * 1e6), number(dipoleMagnitude(shell, lat) / fieldT)])} />
  </>;
}

export default function ParticleMotionLab({ mode = 'uniform' }) {
  return <div className="extra-lab">{mode === 'uniform' ? <Uniform /> : <Dipole mode={mode} />}</div>;
}
