import React, { useId, useMemo, useState } from 'react';
import { ChipToggle, ControlGroup, LabInstrument, PlaybackBar, PlotStage, usePlayback } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Dot, Label, Line, Sector, Track, Triad, view } from '../figures/parts.jsx';
import { ascendingCrossing, hyperbolaGuides, orbitElements, orbitReading, orbitSize, sweptArc } from './orbit-geometry.js';
import { EARTH_RADIUS, orbitPath, RAD } from './orbit-model.js';

const degrees = value => Math.round(value) + '°';
const km = metres => Math.round(metres / 1000).toLocaleString('en-GB') + ' km';
const components = (vector, digits) => vector.map(v => Number((v / 1000).toFixed(digits))).join(', ');
const lab = 'var(--lab-plot)';

function EnergyGauge({ energy }) {
  const x = value => 16 + (value + 32) * 5.5;
  const zero = x(0);
  return <svg role="img" aria-label={`Specific energy ` + energy.toFixed(2) + ' MJ/kg. Escape begins at zero.'}
    viewBox="0 0 360 59" style={{ width: '100%', maxWidth: 460, alignSelf: 'center' }}>
    <Line from={[x(-32), 15]} to={[x(20), 15]} color={c.grid} width={9} />
    <Line from={[zero, 15]} to={[x(energy), 15]} color={c.primary} width={9} />
    {[-30, -15, 0, 15].map(tick => <g key={tick}>
      <Line from={[x(tick), 6]} to={[x(tick), 26]} color={tick === 0 ? c.ink : c.axis} />
      <Label x={x(tick)} y={45} halo={lab} size={15}>{tick > 0 ? '+' : ''}{tick}</Label>
    </g>)}
    <Dot at={[x(energy), 15]} color={c.accent} surface={lab} r={6} />
    <Label x={353} y={45} anchor="end" halo={lab} size={14}>MJ/kg</Label>
  </svg>;
}

// The camera looks towards Earth. Split a crossing segment at zero camera depth.
function DepthTrack({ vectors, project, camera, width, color, dash }) {
  const az = camera.azimuth*RAD, el = camera.elevation*RAD;
  const depth = ([x,y,z]) => (x*Math.sin(az)-y*Math.cos(az))*Math.cos(el)+z*Math.sin(el);
  const groups = [[vectors[0]]];
  for (let i=1;i<vectors.length;i++) {
    const p=vectors[i-1], q=vectors[i];
    const a=depth(p), b=depth(q);
    if ((a<0)!==(b<0)) {
      const crossing=p.map((v,j)=>v+(q[j]-v)*a/(a-b));
      groups.at(-1).push(crossing);
      groups.push([crossing]);
    }
    groups.at(-1).push(q);
  }
  return groups.map((part,i)=>{
    const far = (depth(vectors[0])<0) !== Boolean(i%2);
    return <g key={i} opacity={far ? 0.5 : 1}>
      <Track vectors={part} project={project} color={color} width={far ? width*0.65 : width} dash={dash} />
    </g>;
  });
}

function OrbitView({ elements, size, phase, reading, camera, showSweep }) {
  const clip = useId();
  const { eccentricity: e, inclination, raan } = elements;
  const spatial = Boolean(camera);
  const hasNode = spatial && inclination > 0 && inclination < Math.PI;
  const crossing = hasNode && ascendingCrossing(elements);
  const track = useMemo(() => orbitPath(elements), [elements]);
  const sweep = useMemo(() => showSweep ? sweptArc(elements, phase * RAD, -1 / 20, 0) : [], [elements, phase, showSweep]);
  // Centre the whole ellipse. Camera motion and phase never set the zoom.
  const extent = size.far ? (elements.periapsis + size.far) / 2 : size.limit;
  const scale = 134 / extent;
  const raw = view(0, 0, scale, camera?.azimuth, camera?.elevation);
  const [dx, dy] = size.far ? raw(track[0].map((a, i) => (a + track[(track.length - 1) / 2][i]) / 2)) : [0, 0];
  const project = view(180 - dx, 166 - dy, scale, camera?.azimuth, camera?.elevation);
  const centre = project([0, 0, 0]);
  const point = project(reading.position);
  const earth = EARTH_RADIUS * scale;
  const tip = project(reading.position.map((value, i) => value + reading.velocity[i] * 24 / scale / reading.speed));
  const equator = useMemo(() => orbitPath({ periapsis: EARTH_RADIUS, eccentricity: 0 }), []);
  const node = [Math.cos(raan) * size.limit, Math.sin(raan) * size.limit, 0];
  const title = spatial ? 'Three-dimensional Earth orbit in an orthographic view' : 'Orbit in its own plane';
  const guide = e > 1 ? hyperbolaGuides(elements, extent) : [];
  return <>
    <svg role="img" aria-label={title} viewBox="0 0 360 358" style={{ width: '100%', maxWidth: 460, alignSelf: 'center' }}>
      <desc>{size.category} path with Earth at the focus. The craft is {km(reading.radius)} from the centre. The arrow shows the projected direction of travel.</desc>
      <clipPath id={clip}><circle cx="180" cy="166" r="160" /></clipPath>
      <g clipPath={`url(#` + clip + ')'}>
        {guide.map(([a, b], i) => <Line key={i} from={project(a)} to={project(b)} dash="8 4 2 4" color={c.violet} />)}
        <circle cx={centre[0]} cy={centre[1]} r={earth} fill={c.secondary} fillOpacity=".09" stroke={c.secondary} strokeWidth="1.5" />
        {spatial && <DepthTrack camera={camera} vectors={equator} project={project} color={c.secondary} width={1.8} dash="5 4" />}
        {hasNode && <Line from={project(node.map(v => -v))} to={project(node)} color={c.muted} dash="4 5" />}
        {sweep.length > 0 && <Sector arc={sweep} project={project} color={c.accent} />}
        {spatial ? <DepthTrack camera={camera} vectors={track} project={project} width={3} /> : <Track vectors={track} project={project} width={3} />}
        <Line from={centre} to={point} color={c.ink} width={1.8} />
        <Dot at={centre} color={c.ink} surface={lab} r={3} />
        {e > 0 && <Dot at={project(track[(track.length - 1) / 2])} color={c.violet} r={4.5} surface={lab} />}
        {size.far && e > 0 && <Dot at={project(track[0])} color={c.muted} r={4.5} surface={lab} />}
        {crossing && <rect x="-5" y="-5" width="10" height="10" transform={`translate(` + project(crossing) + ') rotate(45)'}
          fill={c.secondary} stroke={lab} strokeWidth="1.5" />}
        {Math.hypot(point[0] - tip[0], point[1] - tip[1]) > 7 &&
          <Arrow x1={point[0]} y1={point[1]} x2={tip[0]} y2={tip[1]} width={3.3} head={10} color={c.accent} />}
        <Dot at={point} surface={lab} r={6.5} />
      </g>
      {spatial && <Triad x={50} y={53} {...camera} surface={lab} />}
      <path d="M14 334v10m0-5h67m0-5v10" stroke={c.ink} strokeWidth="1.7" fill="none" />
      <Label x={88} y={344} anchor="start" halo={lab} size={15}>{km(extent / 2)}</Label>
    </svg>
    <div style={{ padding: '0.5rem 0.75rem 0.75rem' }}>
      <Legend items={[
        ['Craft', c.primary, 'dot'], ['Direction', c.accent, 'solid'], ['Earth', c.secondary, 'open'],
        ...(e > 0 ? [['Nearest', c.violet, 'dot']] : []),
        ...(size.far && e > 0 ? [['Farthest', c.muted, 'dot']] : []),
        ...(spatial ? [['Equator', c.secondary, 'dashed'], ['Far side · faint', c.muted, 'solid']] : []),
        ...(hasNode ? [['Node line', c.muted, 'dashed']] : []),
        ...(crossing ? [['Northward crossing', c.secondary, 'diamond']] : []),
        ...(e > 1 ? [['Asymptotes', c.violet, 'dashdot']] : []),
      ]} />
      {spatial && <p className="lab-caption" style={{ marginTop: '0.65rem' }}>{!hasNode ? 'The orbit lies in the equatorial plane. There is no ascending node.'
        : !crossing ? 'The visible branch has no northward crossing.'
        : 'The diamond marks the northward crossing.'} {e === 0 && 'The circle has no unique nearest point.'}</p>}
    </div>
  </>;
}

export default function OrbitElementsLab({ spatial = true }) {
  const [periapsis, setPeriapsis] = useState(7000);
  const [eccentricity, setEccentricity] = useState(0.2);
  const [inclination, setInclination] = useState(spatial ? 55 : 0);
  const [raan, setRaan] = useState(spatial ? 35 : 0);
  const [argument, setArgument] = useState(spatial ? 25 : 0);
  const [phase, setPhase] = useState(45);
  const [azimuth, setAzimuth] = useState(220);
  const [elevation, setElevation] = useState(30);
  const [playing, setPlaying] = useState(false);
  const [showSweep, setShowSweep] = useState(false);
  const elements = useMemo(() => orbitElements(periapsis, eccentricity, inclination, raan, argument),
    [periapsis, eccentricity, inclination, raan, argument]);
  const size = orbitSize(elements);
  const { maxPhase, duration, far } = size;
  const reading = orbitReading(elements, phase);
  const energy = size.energy / 1e6;
  const closed = eccentricity < 1;
  const circularTilt = spatial && eccentricity === 0 && inclination > 0 && inclination < 180;
  const finished = !closed && phase >= maxPhase;
  function changePhase(value) {
    setPlaying(false);
    setPhase(value);
  }
  function changeShape(value) {
    setEccentricity(value);
    const limit = orbitSize({ ...elements, eccentricity: value }).maxPhase;
    changePhase(Math.max(-limit, Math.min(limit, value < 1 ? Math.round(phase) : phase)));
    if (value >= 1) setShowSweep(false);
  }
  function advance(step) {
    const next = phase + step;
    if (closed) setPhase(next > 180 ? next - 360 : next);
    else {
      setPhase(Math.min(next, maxPhase));
      if (next >= maxPhase) setPlaying(false);
    }
  }
  usePlayback({ playing, onTick: dt => advance(36 * dt) });
  const stopAndSet = set => value => { setPlaying(false); set(value); };

  return <LabInstrument>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: '1rem', alignItems: 'start' }}>
      <div style={{ display: 'grid', gap: '0.75rem', minWidth: 0 }}>
        <PlotStage formula={spatial ? 'View from space' : 'Orbit plane'} status={size.category} statusLive
          captionLeft={closed ? 'Full circuit' : 'Cut off at ' + km(size.limit)} captionRight={'Radius ' + km(reading.radius)}>
          <OrbitView {...{ elements, size, phase, reading, showSweep }} camera={spatial ? { azimuth, elevation } : null} />
        </PlotStage>
      </div>
      <div style={{ display: 'grid', gap: '0.75rem', minWidth: 0 }}>
        <div className="lab-controls">
          {spatial && <ControlGroup title="Orbit angles">
            <Slider name="RAAN (Ω)" value={raan} min={0} max={360} format={degrees} onChange={stopAndSet(setRaan)} />
            <Slider name="Inclination (i)" value={inclination} min={0} max={180} format={degrees} onChange={stopAndSet(setInclination)} />
            <Slider name="Argument of periapsis (ω)" value={argument} min={0} max={360} format={degrees} onChange={stopAndSet(setArgument)} />
          </ControlGroup>}
          <ControlGroup title="Shape and phase">
            <Slider name="Eccentricity" value={eccentricity} min={0} max={1.6} step={0.01} format={v => v.toFixed(2)} onChange={changeShape} />
            <Slider name="True anomaly (ν)" value={phase} min={-maxPhase} max={maxPhase} step={closed ? 1 : 'any'} format={degrees} onChange={changePhase} />
            <Slider name="Periapsis radius" value={periapsis} min={6500} max={14000} step={100} format={v => km(v * 1000)} onChange={stopAndSet(setPeriapsis)} />
          </ControlGroup>
        </div>
        {circularTilt && <p className="lab-caption" role="status">
          From the node the craft is {degrees((argument + phase + 360) % 360)} around the circle.
          Its northward coordinate is {km(reading.position[2])}.
        </p>}
        <PlaybackBar playing={playing} onTogglePlay={() => setPlaying(!playing)} disabled={finished}
          onStep={() => { setPlaying(false); advance(15); }} onReset={() => changePhase(45)}
          stepLabel="+15°" readout={'Phase ' + degrees(phase) + ' · ' + (reading.speed / 1000).toFixed(2) + ' km/s'} />
        <PlotStage formula="Specific energy" status={energy.toFixed(2) + ' MJ/kg'} statusLive>
          <EnergyGauge energy={energy} />
        </PlotStage>
        <p className="lab-caption">{closed
          ? 'Negative energy keeps the craft bound. The farthest radius is ' + km(far) + '.'
          : eccentricity === 1 ? 'At zero energy the craft just escapes. Its speed tends to zero far away.'
            : 'Positive energy leaves the craft moving even very far away.'}
          {!closed && ' There is no farthest point. The drawing stops at four times the nearest radius.'}</p>
        {closed && <ChipToggle label="Shade the last 1/20 of a lap in time" checked={showSweep} onChange={setShowSweep} />}
        {spatial && <ControlGroup title="Camera">
          <Slider name="Camera azimuth" value={azimuth} min={0} max={360} format={degrees} onChange={setAzimuth} />
          <Slider name="Camera elevation" value={elevation} min={-90} max={90} format={degrees} onChange={setElevation} />
        </ControlGroup>}
      </div>
    </div>
    <Metrics items={[
      ['Conic', size.category], ['Radius', km(reading.radius)], ['Speed', (reading.speed / 1000).toFixed(3) + ' km/s'],
      ['Specific energy', energy.toFixed(2) + ' MJ/kg'],
      closed ? ['Apoapsis radius', km(far)] : ['Drawing limit', km(size.limit)],
      ['Period', closed ? (duration / 60).toFixed(1) + ' min' : 'Open path'],
      ['Escape speed here', (reading.escape / 1000).toFixed(3) + ' km/s'],
      ['Inertial position x, y, z', components(reading.position, 1) + ' km'],
      ['Inertial velocity x, y, z', components(reading.velocity, 3) + ' km/s'],
    ]} />
    <p className="lab-caption">Playback scans angles at a steady rate. Equal angle steps can take different flight times.
      The scale bar changes to fit larger paths. {spatial && 'Earth is transparent. An arrow pointing straight at or away from the camera disappears.'}
      {showSweep && ' The shaded patch covers the previous twentieth of the orbital period.'}</p>
  </LabInstrument>;
}
