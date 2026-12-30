import React, { useId, useState } from 'react';
import { StagePair, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider, fixed } from '../../../components/lab/PlotKit.jsx';
import { Arrow } from '../../../components/lab/FigureKit.jsx';
import { Bench, Label, Playback, Schematic, Trace, niceScale, sampleCurve, tone, usePlayhead } from '../../../components/lab/Apparatus.jsx';
import { cartCollision, crateForces, oscillatorGain, oscillatorPeak, oscillatorPhase, projectile, releaseHeightStep } from './models.js';

/** Hatched solid ground or wall used under apparatus drawings. */
function Ground({ x, y, width }) {
  const pattern = 'pfe-hatch-' + useId().replace(/:/g, '');
  return <g>
    <defs>
      <pattern id={pattern} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="8" stroke={tone.muted} strokeWidth="1.4" />
      </pattern>
    </defs>
    <rect x={x} y={y} width={width} height="10" fill={`url(#${pattern})`} opacity="0.7" />
    <line x1={x} x2={x + width} y1={y} y2={y} stroke={tone.muted} strokeWidth="2" />
  </g>;
}
/* ───────────────────────── Breakaway force and sliding ───────────────────────── */

const trackMetres = 1;

function CrateScene({ mass, pull, result, travel }) {
  const scale = 80 / Math.max(result.normal, pull);
  const deck = 178;
  const metre = 100;
  const crateX = 16 + travel * metre;
  const crateW = 62;
  const crateH = 50;
  const middle = deck - crateH / 2;
  const fbd = [300, 140];
  const tag = (lines, x, y, anchor, fill) => <g>
    {lines.map((line, index) => <Label key={line} x={x} y={y + index * 17} anchor={anchor} size={index ? 14 : 14.5}
      weight={index ? 500 : 650} fill={fill} mono={index > 0}>{line}</Label>)}
  </g>;
  const arrows = [
    { value: result.normal, dx: 0, dy: -1, tone: tone.teal, text: ['Normal', fixed(result.normal, 1) + ' N'] },
    { value: result.normal, dx: 0, dy: 1, tone: tone.muted, text: ['Weight', fixed(result.normal, 1) + ' N'] },
    { value: pull, dx: 1, dy: 0, tone: tone.blue, text: ['Pull', pull + ' N'] },
    { value: result.friction, dx: -1, dy: 0, tone: tone.amber, text: ['Friction', fixed(result.friction, 2) + ' N'] },
  ];
  return <Schematic height={262}
    label={`Crate of ${mass} kilograms on a level deck pulled with ${pull} newtons. ${result.sliding ? 'It slides' : 'It stays at rest'}. The free-body diagram shows normal force and weight of ${fixed(result.normal, 1)} newtons, pull ${pull} newtons and friction ${fixed(result.friction, 1)} newtons on one scale.`}>
    <Label x={12} y={24} anchor="start" size={15}>Side view</Label>
    <Ground x={6} y={deck} width={190} />
    {[0, 1].map(mark => <g key={mark}>
      <line x1={16 + mark * metre} x2={16 + mark * metre} y1={deck + 12} y2={deck + 20} stroke={tone.muted} strokeWidth="1.5" />
      <Label x={16 + mark * metre} y={deck + 38} size={14} weight={500} fill={tone.muted} mono>{mark + ' m'}</Label>
    </g>)}
    <rect x={crateX} y={deck - crateH} width={crateW} height={crateH} rx="3" fill={tone.card} stroke={tone.ink} strokeWidth="2" />
    <Label x={crateX + crateW / 2} y={middle + 5} size={15}>{mass} kg</Label>
    <line x1={crateX + crateW} y1={middle} x2={190} y2={middle} stroke={tone.blue} strokeWidth="2.4" />
    <circle cx={190} cy={middle} r="5" fill={tone.blue} />
    <Label x={190} y={99} anchor="end" size={14.5} fill={tone.blue}>pull</Label>
    {result.sliding && <Arrow x1={crateX + 6} y1={deck - crateH - 18} x2={crateX + 46} y2={deck - crateH - 18} color={tone.ink} width={2} />}
    <Label x={12} y={79} anchor="start" size={14} weight={550}
      fill={result.sliding ? tone.ink : tone.muted}>{result.sliding ? 'sliding' : pull === 0 ? 'no pull' : 'held by friction'}</Label>

    <line x1="206" x2="206" y1="36" y2="246" stroke={tone.grid} strokeWidth="1" />
    <Label x={216} y={24} anchor="start" size={15}>Forces on the crate</Label>
    {arrows.map(({ value, dx, dy, tone: stroke, text }) => {
      const length = value * scale;
      const tip = [fbd[0] + dx * length, fbd[1] + dy * length];
      const at = dy < 0 ? [fbd[0] + 10, 62, 'start']
        : dy > 0 ? [fbd[0] + 10, 201, 'start']
          : dx > 0 ? [394, fbd[1] - 34, 'end'] : [214, fbd[1] + 26, 'start'];
      return <g key={text[0]}>
        {length >= 1 && <Arrow x1={fbd[0]} y1={fbd[1]} x2={tip[0]} y2={tip[1]} color={stroke} width={2.8} head={Math.min(10,length*.7)} />}
        {tag(text, at[0], at[1], at[2], stroke)}
      </g>;
    })}
    <circle cx={fbd[0]} cy={fbd[1]} r="2" fill={tone.ink} />
    <Label x={200} y={256} size={13.5} weight={500} fill={tone.muted}>Arrows share one scale, resized to fit</Label>
  </Schematic>;
}

export function ForcesLab() {
  const [mass, setMass] = useState(10);
  const [pull, setPull] = useState(35);
  const [coefficient, setCoefficient] = useState(0.50);
  const result = crateForces(mass, pull, coefficient);
  const travelTime = result.sliding ? Math.sqrt(2 * trackMetres / result.acceleration) : 0;
  const playhead = usePlayhead({ duration: travelTime, rate: Math.min(1, travelTime / 1.5 || 1), step: travelTime / 10 });
  const travel = result.sliding ? Math.min(trackMetres, 0.5 * result.acceleration * playhead.time ** 2) : 0;
  const pulls = sampleCurve(0, 200, value => value, 400).map(([value]) => [value, crateForces(mass, value, coefficient)]);
  const restRows = pulls.filter(([, state]) => !state.sliding);
  const slideRows = pulls.filter(([, state]) => state.sliding);
  return <Bench
    controls={<>
      <Slider name="Crate mass" value={mass} min={2} max={30} onChange={setMass} format={value => `${value} kg`} />
      <Slider name="Pull" value={pull} min={0} max={200} onChange={setPull} format={value => `${value} N`} />
      <Slider name="Static friction coefficient" value={coefficient} min={0} max={0.8} step={0.01}
        onChange={setCoefficient} format={value => value.toFixed(2)} />
    </>}
    metrics={[
      ['Crate motion', result.sliding ? 'Sliding' : 'At rest', result.sliding ? 'signal' : 'success'],
      ['Breakaway threshold', `${result.breakaway.toFixed(2)} N`],
      ['Opposing friction', `${result.friction.toFixed(2)} N`],
      ['Acceleration', `${result.acceleration.toFixed(3)} m/s²`],
    ]}
    takeaway="Up to the threshold, friction matches the pull. Beyond it, the crate accelerates. Sliding friction is 75% of the threshold, so it stays zero on a frictionless deck."
    notes="Each selected pull starts with the crate at rest on a level surface. The horizontal pull is the only driving force. Kinetic friction is 75% of the static limit. Playback shows the first metre of travel in real time, or slowed when the crate is fast.">
    <StagePair>
      <PlotStage formula="Largest friction = μₛ × weight" status={result.sliding ? 'SLIDING' : 'AT REST'} tone={result.sliding ? 'signal' : 'success'}>
        <CrateScene mass={mass} pull={pull} result={result} travel={travel} />
        <Playback playhead={playhead}
          readout={result.sliding ? `t ${fixed(playhead.time, 2)} s · ${fixed(travel, 2)} m travelled` : 'At rest · nothing to play'} />
      </PlotStage>
      <PlotStage formula="Net force = pull − friction" status={`BREAKAWAY ${fixed(result.breakaway, 2)} N`}
        captionLeft={`Pull ${pull} N · net ${fixed(result.net, 1)} N`} captionRight="Dot: selected pull">
        <Trace label="Friction and net force on the crate as the pull increases, with the breakaway threshold marked"
          xLabel="Pull (N)" yLabel="Force (N)" xRange={[0, 200]} yRange={[0, 200]}
          xTicks={[0, 50, 100, 150, 200]} yTicks={[0, 50, 100, 150, 200]}
          lines={[
            { name: 'Friction', data: restRows.map(([p, state]) => [p, state.friction]), tone: tone.amber },
            { data: slideRows.map(([p, state]) => [p, state.friction]), tone: tone.amber },
            { name: 'Net force', data: restRows.map(([p, state]) => [p, state.net]), tone: tone.blue, pattern: 'dashed' },
            { data: slideRows.map(([p, state]) => [p, state.net]), tone: tone.blue, pattern: 'dashed' },
          ]}
          limits={[{ name: 'Breakaway threshold', value: result.breakaway, vertical: true, tone: tone.muted }]}
          cursor={pull}
          markers={[{ at: [pull, result.friction], tone: tone.amber }, { at: [pull, result.net], tone: tone.blue }]} />
      </PlotStage>
    </StagePair>
  </Bench>;
}

/* ───────────────────────── Marker flight and landing ───────────────────────── */

const gravity = 9.8;

function bestRangeAngle(speed, height) {
  if (speed === 0) return 0;
  return Math.atan(speed / Math.sqrt(speed ** 2 + 2 * gravity * height)) * 180 / Math.PI;
}

export function TrajectoryLab() {
  const [speed, setSpeed] = useState(10);
  const [angle, setAngle] = useState(45);
  const [height, setHeight] = useState(1.2);
  const shot = projectile(speed, angle, height);
  const best = bestRangeAngle(speed, height);
  const bestShot = projectile(speed, best, height);
  const path = Array.from({ length: 121 }, (_, index) => shot.at(index / 120 * shot.time));
  const bestPath = Array.from({ length: 121 }, (_, index) => bestShot.at(index / 120 * bestShot.time));
  const playhead = usePlayhead({ duration: shot.time, rate: 1, step: shot.time / 12 });
  const t = playhead.time;
  const radians = angle * Math.PI / 180;
  const vx = angle === 90 ? 0 : speed * Math.cos(radians);
  const vy = speed * Math.sin(radians) - gravity * t;
  const now = shot.at(t);
  const peakTime = Math.max(0, speed * Math.sin(radians) / gravity);
  const vyLanding = speed * Math.sin(radians) - gravity * shot.time;
  const showBest = Math.abs(best - angle) >= 1 && speed > 0;
  // The frame depends on speed and height only, so angle changes are compared on the same axes.
  const arrowSeconds = 0.3;
  const vMax = Math.max(1, Math.sqrt(speed ** 2 + 2 * gravity * height));
  const xs = niceScale(0, Math.max(1, bestShot.range + speed * arrowSeconds), 4);
  // A tangent can overshoot the apex by at most half g times the squared arrow time.
  const ys = niceScale(-vMax * arrowSeconds, Math.max(1, height + speed ** 2 / (2 * gravity) + gravity * arrowSeconds ** 2 / 2), 5);
  const ts = niceScale(0, Math.max(0.5, projectile(speed, 90, height).time), 4);
  const vs = niceScale(-vMax, vMax, 4);
  return <Bench
    controls={<>
      <Slider name="Launch speed" value={speed} min={0} max={16} step={0.1} onChange={setSpeed} format={value => `${value} m/s`} />
      <Slider name="Launch angle" value={angle} min={0} max={90} onChange={setAngle} format={value => `${value}°`} />
      <Slider name="Release height" value={height} min={0} max={3} step={releaseHeightStep} onChange={setHeight} format={value => `${Number(value.toFixed(3))} m`} />
    </>}
    metrics={[
      ['Flight time', `${shot.time.toFixed(2)} s`],
      ['Landing range', `${shot.range.toFixed(2)} m`],
      ['Peak above landing plane', `${shot.peak.toFixed(2)} m`],
      ['Maximum-range angle', speed > 0 ? `${best.toFixed(1)}°` : 'No horizontal motion'],
    ]}
    takeaway="Horizontal speed stays constant. With upwards positive, vertical velocity falls by 9.8 m/s each second. For a non-zero launch speed, releasing above the landing plane puts the best angle for range below 45°."
    notes="Constant downward gravity at 9.8 m/s², with level ground and no drag or wind. The axes use different scales. The axes rescale only with speed and height, so angle changes share one frame. The arrow shows the current velocity scaled to 0.3 s. At landing it points below the ground line to show the downward component just before impact.">
    <StagePair>
      <PlotStage formula="Flight above level ground" status={`RANGE ${fixed(shot.range, 2)} m`}
        captionLeft={`t ${fixed(t, 2)} s of ${fixed(shot.time, 2)} s`} captionRight="Axes not equal">
        <Trace label="Marker path from release to ground contact, with the path at the maximum-range angle for comparison"
          xLabel="Horizontal distance (m)" yLabel="Height (m)" xRange={xs.domain} yRange={ys.domain}
          xTicks={xs.ticks} yTicks={ys.ticks} height={252}
          limits={[{ value: 0, name: 'Ground', tone: tone.axis, pattern: 'solid' }]}
          lines={[
            { name: `Selected ${angle}°`, data: path, tone: tone.blue },
            ...(showBest ? [{ name: `Maximum range ${fixed(best, 1)}°`, data: bestPath, tone: tone.muted, pattern: 'dashed', width: 1.8 }] : []),
          ]}
          markers={[
            { at: [shot.range, 0], tone: tone.teal, name: 'Landing' },
            { at: [vx * peakTime, shot.peak], tone: tone.amber, name: 'Peak', r: 4.5 },
          ]}
          overlay={(x, y) => <g>
            {height > 0 && <line x1={x(0)} x2={x(0)} y1={y(0)} y2={y(height)} stroke={tone.ink} strokeWidth="4" strokeLinecap="round" />}
            {shot.time > 0 && Math.hypot(vx, vy) > 1e-8 && <Arrow x1={x(now[0])} y1={y(now[1])} x2={x(now[0] + vx * arrowSeconds)} y2={y(now[1] + vy * arrowSeconds)}
              color={tone.violet} width={2.2} head={Math.min(8, .6 * Math.hypot(x(vx * arrowSeconds)-x(0), y(vy * arrowSeconds)-y(0)))} />}
            <circle cx={x(now[0])} cy={y(now[1])} r="6.5" fill={tone.ink} stroke={tone.plot} strokeWidth="2" />
          </g>} />
        <Playback playhead={playhead} readout={shot.time > 0 ? `x ${fixed(now[0], 2)} m · y ${fixed(now[1], 2)} m` : 'No flight to play'} />
      </PlotStage>
      <PlotStage formula="Velocity components" status={`LANDS AT ${fixed(Math.hypot(vx, vyLanding), 1)} m/s`}
        captionLeft={`Horizontal ${fixed(vx, 2)} · vertical ${fixed(vy, 2)} m/s`} captionRight="Cursor: playback time">
        <Trace label="Horizontal and vertical velocity components against time during the flight"
          xLabel="Time (s)" yLabel="Velocity (m/s)" xRange={ts.domain} yRange={vs.domain}
          xTicks={ts.ticks} yTicks={vs.ticks} height={252}
          lines={[
            { name: 'Horizontal velocity', data: [[0, vx], [shot.time, vx]], tone: tone.teal },
            { name: 'Vertical velocity', data: [[0, speed * Math.sin(radians)], [shot.time, vyLanding]], tone: tone.violet, pattern: 'dashed' },
          ]}
          limits={[{ value: 0, tone: tone.axis, pattern: 'solid' }]}
          cursor={t}
          markers={[{ at: [t, vx], tone: tone.teal }, { at: [t, vy], tone: tone.violet }]} />
      </PlotStage>
    </StagePair>
  </Bench>;
}

/* ───────────────────────── Cart momentum and retained energy ───────────────────────── */

const incomingMass = 2;
const beforeSeconds = 1;
const afterSeconds = 1.5;

function cartWidth(mass) {
  return 44 + 6 * Math.sqrt(mass);
}

function TrackScene({ time, positions, velocities, masses, range, momentum }) {
  const widths = masses.map(cartWidth);
  const left = 16 + widths[0];
  const right = 384 - widths[1];
  const px = value => left + (value - range[0]) * (right - left) / (range[1] - range[0]);
  const rail = 168;
  const maxSpeed = 8;
  const carts = [
    { x0: px(positions[0]) - widths[0], tone: tone.blue, name: 'Incoming', pattern: 'solid' },
    { x0: px(positions[1]), tone: tone.teal, name: 'Target', pattern: 'dashed' },
  ];
  return <Schematic height={242}
    label={`Track view ${time < 0 ? 'before' : 'after'} contact. Incoming cart moves at ${fixed(velocities[0], 2)} metres per second and the target at ${fixed(velocities[1], 2)} metres per second.`}>
    <Label x={12} y={24} anchor="start" size={15}>{time < 0 ? 'Before contact' : 'After contact'}</Label>
    <Label x={388} y={24} anchor="end" size={14} weight={500} fill={tone.muted} mono>{`t ${fixed(time, 2)} s`}</Label>
    <line x1={px(0)} x2={px(0)} y1={124} y2={rail + 6} stroke={tone.muted} strokeDasharray="3 4" />
    <Label x={px(0)} y={rail + 42} size={14} weight={500} fill={tone.muted}>contact point</Label>
    <Ground x={14} y={rail + 14} width={372} />
    {carts.map(({ x0, tone: stroke, name, pattern }, index) => {
      const width = widths[index];
      const v = velocities[index];
      const arrowLength = 70 * Math.abs(v) / maxSpeed;
      const mid = x0 + width / 2;
      return <g key={name}>
        <rect x={x0} y={rail - 40} width={width} height={36} rx="4" fill={stroke} fillOpacity="0.18" stroke={stroke}
          strokeWidth="2.2" strokeDasharray={pattern === 'dashed' ? '6 3' : undefined} />
        <circle cx={x0 + 9} cy={rail + 3} r="6" fill={tone.plot} stroke={tone.ink} strokeWidth="1.6" />
        <circle cx={x0 + width - 9} cy={rail + 3} r="6" fill={tone.plot} stroke={tone.ink} strokeWidth="1.6" />
        <Label x={mid} y={rail - 17} size={14.5}>{masses[index]} kg</Label>
        {arrowLength >= 1 && <Arrow x1={mid - Math.sign(v) * arrowLength / 2} y1={rail - 58 - index * 30}
          x2={mid + Math.sign(v) * arrowLength / 2} y2={rail - 58 - index * 30} color={stroke} width={2.6} head={Math.min(9,arrowLength*.7)} />}
        <Label x={Math.min(352,Math.max(48,mid))} y={rail - 66 - index * 30} size={14} fill={stroke} mono>{Math.abs(v) < 0.005 ? 'at rest' : `${fixed(v, 2)} m/s`}</Label>
      </g>;
    })}
    <Label x={200} y={232} size={14} weight={500} fill={tone.muted}>{`Momentum ${fixed(momentum, 2)} kg·m/s throughout`}</Label>
  </Schematic>;
}

export function CollisionLab() {
  const [targetMass, setTargetMass] = useState(2);
  const [speed, setSpeed] = useState(3);
  const [restitution, setRestitution] = useState(0.6);
  const result = cartCollision(incomingMass, targetMass, speed, restitution);
  const playhead = usePlayhead({ duration: beforeSeconds + afterSeconds, rate: 1, step: 0.25 });
  const time = playhead.time - beforeSeconds;
  const incomingAt = t => (t < 0 ? speed * t : result.incomingAfter * t);
  const targetAt = t => (t < 0 ? 0 : result.targetAfter * t);
  const velocities = time < 0 ? [speed, 0] : [result.incomingAfter, result.targetAfter];
  const y = niceScale(Math.min(-speed * beforeSeconds, result.incomingAfter * afterSeconds, 0),
    Math.max(result.targetAfter * afterSeconds, 1), 5);
  const retained = result.afterEnergy / result.beforeEnergy;
  const rebound = result.incomingAfter < -1e-9;
  return <Bench
    controls={<>
      <Slider name="Target cart mass" value={targetMass} min={0.5} max={8} step={0.5}
        onChange={setTargetMass} format={value => `${value} kg`} />
      <Slider name="Incoming speed" value={speed} min={0.5} max={5} step={0.1}
        onChange={setSpeed} format={value => `${value} m/s`} />
      <Slider name="Restitution" value={restitution} min={0} max={1} step={0.05}
        onChange={setRestitution} format={value => value.toFixed(2)} />
    </>}
    metrics={[
      ['Incoming cart after', `${result.incomingAfter.toFixed(2)} m/s`, rebound ? 'signal' : undefined],
      ['Target cart after', `${result.targetAfter.toFixed(2)} m/s`],
      ['Total momentum', `${result.momentum.toFixed(2)} kg·m/s`],
      ['Kinetic energy retained', `${(100 * retained).toFixed(1)}%`],
    ]}
    takeaway="Momentum is the same before and after contact for every setting. For the same two carts, higher restitution keeps more kinetic energy. The masses matter too. A heavy enough target with a springy enough bumper sends the incoming cart back."
    notes="One-dimensional contact with a 2 kg incoming cart and an initially stationary target. External impulse is negligible. Contact is treated as instantaneous at t = 0. Position scales adjust to fit the trip. Velocity arrows use a fixed scale. On the chart each line's slope is that cart's velocity.">
    <StagePair>
      <PlotStage formula="m₁u₁ = m₁v₁ + m₂v₂" status={rebound ? 'INCOMING CART REBOUNDS' : restitution === 0 ? 'CARTS MOVE TOGETHER' : Math.abs(result.incomingAfter)<1e-9 ? 'INCOMING CART STOPS' : 'BOTH CARTS MOVE ON'}
        tone={rebound ? 'signal' : 'primary'}>
        <TrackScene time={time} positions={[incomingAt(time), targetAt(time)]} velocities={velocities}
          masses={[incomingMass, targetMass]} range={y.domain} momentum={result.momentum} />
        <Playback playhead={playhead} readout={`${time < 0 ? 'Approach' : 'After contact'} · t ${fixed(time, 2)} s`} />
      </PlotStage>
      <PlotStage formula="e = (v₂ − v₁) / u₁" status={`${fixed(100 * retained, 1)}% KINETIC ENERGY RETAINED`}
        captionLeft="Slope = velocity" captionRight="Cursor: playback time">
        <Trace label="Position of each cart's contact face against time, before and after the collision"
          xLabel="Time from contact (s)" yLabel="Position (m)" xRange={[-beforeSeconds, afterSeconds]} yRange={y.domain}
          xTicks={[-1, -0.5, 0, 0.5, 1, 1.5]} compactXTicks={[-1, 0, 1, 1.5]} yTicks={y.ticks} height={252}
          lines={[
            { name: 'Incoming cart', data: [[-beforeSeconds, incomingAt(-beforeSeconds)], [0, 0], [afterSeconds, incomingAt(afterSeconds)]], tone: tone.blue },
            { name: 'Target cart', data: [[-beforeSeconds, 0], [0, 0], [afterSeconds, targetAt(afterSeconds)]], tone: tone.teal, pattern: 'dashed' },
          ]}
          limits={[{ name: 'Contact', value: 0, vertical: true, tone: tone.muted }]}
          cursor={time}
          markers={[{ at: [time, incomingAt(time)], tone: tone.blue }, { at: [time, targetAt(time)], tone: tone.teal }]} />
      </PlotStage>
    </StagePair>
  </Bench>;
}

/* ───────────────────────── Driven response and damping ───────────────────────── */

const pixelsPerStatic = 3.5;

function OscillatorScene({ gain, lagDegrees, phase, drive }) {
  const lag = lagDegrees * Math.PI / 180;
  const omegaT = drive > 0 ? 2 * Math.PI * phase : 0;
  const force = Math.cos(omegaT);
  const displacement = gain * Math.cos(omegaT - lag);
  const wall = 34;
  const rest = 204;
  const massX = rest + displacement * pixelsPerStatic;
  const massW = 54;
  const springY = 74;
  const damperY = 120;
  const coils = 9;
  const spring = Array.from({ length: coils * 2 + 1 }, (_, index) => {
    const x = wall + 14 + (massX - wall - 28) * index / (coils * 2);
    const yy = springY + (index === 0 || index === coils * 2 ? 0 : index % 2 ? -9 : 9);
    return `${index ? 'L' : 'M'}${x.toFixed(1)} ${yy}`;
  }).join(' ');
  const cylinderEnd = 132;
  const piston = massX - 114;
  const reach = drive ? gain * pixelsPerStatic : 0;
  const stripTop = 208;
  const stripH = 66;
  const wave = offset => Array.from({ length: 121 }, (_, index) => {
    const s = index / 120 * 2;
    const value = drive > 0 ? Math.cos(2 * Math.PI * (s - 2 + phase) - offset) : 1;
    return `${index ? 'L' : 'M'}${(28 + index * 2.95).toFixed(1)} ${(stripTop + stripH / 2 - 26 * value).toFixed(1)}`;
  }).join(' ');
  const forceTip = massX + massW + 4 + force * 44;
  return <Schematic height={302}
    label={`Mass on a spring and damper driven by a sinusoidal force. Displacement gain ${fixed(gain, 2)} and the displacement lags the force by ${fixed(lagDegrees, 0)} degrees.`}>
    <Label x={12} y={24} anchor="start" size={15}>Mount model</Label>
    <rect x={wall - 12} y={44} width={12} height={100} fill={tone.muted} fillOpacity="0.3" stroke={tone.muted} />
    <path d={spring} fill="none" stroke={tone.blue} strokeWidth="2.3" strokeLinejoin="round" />
    <path d={`M${wall} ${springY}H${wall + 14}M${massX - 14} ${springY}H${massX}`} stroke={tone.blue} strokeWidth="2.3" />
    <path d={`M${wall} ${damperY}H${wall + 14}M${wall + 14} ${damperY - 11}H${cylinderEnd}M${wall + 14} ${damperY + 11}H${cylinderEnd}M${wall + 14} ${damperY - 11}V${damperY + 11}`}
      fill="none" stroke={tone.amber} strokeWidth="2.3" />
    <path data-part="piston-and-rod" d={`M${piston} ${damperY - 8}V${damperY + 8}M${piston} ${damperY}H${massX}`} stroke={tone.amber} strokeWidth="2.3" />
    <Label x={wall + 4} y={springY - 18} anchor="start" size={14} fill={tone.blue}>spring</Label>
    <Label x={wall + 4} y={damperY + 32} anchor="start" size={14} fill={tone.amber}>damper</Label>
    {drive > 0 && <g>
      <rect x={rest - reach} y={48} width={2 * reach} height={113} fill={tone.teal} fillOpacity={0.18} />
      {[-1, 1].map(side => <line key={side} x1={rest + side * reach} x2={rest + side * reach} y1={48} y2={161} stroke={tone.teal} strokeWidth={1.7} />)}
    </g>}
    <line x1={rest} x2={rest} y1={40} y2={161} stroke={tone.muted} strokeDasharray="3 3" />
    <rect x={massX} y={52} width={massW} height={90} rx="4" fill={tone.card} stroke={tone.ink} strokeWidth="2" />
    <Label x={massX + massW / 2} y={102} size={15}>mass</Label>
    <line x1={rest + pixelsPerStatic} x2={rest + pixelsPerStatic} y1={146} y2={161} stroke={tone.ink} strokeWidth={2} />
    <Label x={rest - 5} y={176} anchor="end" size={14} fill={tone.muted}>Rest</Label>
    <Label x={rest + 5} y={176} anchor="start" size={14}>1× steady bend</Label>
    <Label x={383} y={94} anchor="end" size={14} fill={tone.teal}>{drive ? 'Travel' : 'Steady'}</Label>
    <Label x={383} y={114} anchor="end" size={14} fill={tone.teal}>{drive ? '±' + fixed(gain, 2) + '×' : '1×'}</Label>
    {Math.abs(force) > 0.08 && <Arrow x1={massX + massW + 4} y1={40} x2={forceTip} y2={40} color={tone.violet} width={2.8} head={Math.min(10, Math.abs(force)*26)} />}
    <Label x={Math.min(396, massX + massW + 6)} y={27} anchor={massX + massW + 56 > 396 ? 'end' : 'start'} size={14} fill={tone.violet}>force</Label>

    <Label x={28} y={stripTop - 8} anchor="start" size={13.5} fill={tone.violet}>force (dashed)</Label>
    <Label x={376} y={stripTop - 8} anchor="end" size={13.5} fill={tone.ink}>{`displacement · lag ${fixed(lagDegrees, 0)}°`}</Label>
    <rect x={28} y={stripTop} width={354} height={stripH} rx="4" fill="none" stroke={tone.grid} />
    <line x1={28} x2={382} y1={stripTop + stripH / 2} y2={stripTop + stripH / 2} stroke={tone.grid} />
    <path d={wave(0)} fill="none" stroke={tone.violet} strokeWidth="2.2" strokeDasharray="6 4" />
    <path d={wave(lag)} fill="none" stroke={tone.ink} strokeWidth="2.6" />
    <Label x={205} y={stripTop + stripH + 20} size={13.5} weight={500} fill={tone.muted}>{drive ? 'last two cycles · each trace to its own peak' : 'Steady force and displacement coincide'}</Label>
  </Schematic>;
}

export function OscillatorLab() {
  const [natural, setNatural] = useState(5);
  const [damping, setDamping] = useState(0.15);
  const [drive, setDrive] = useState(5);
  const gain = frequency => oscillatorGain(natural, damping, frequency);
  const peak = oscillatorPeak(natural, damping);
  const lag = oscillatorPhase(natural, damping, drive);
  const playhead = usePlayhead({ duration: 1, rate: 0.5, step: 1 / 8, loop: true, disabled: drive === 0 });
  const selectedGain = gain(drive);
  const nearPeak = selectedGain >= 0.9 * gain(peak) && selectedGain > 1.5;
  return <Bench
    controls={<>
      <Slider name="Natural frequency" value={natural} min={2} max={8} step={0.1} onChange={setNatural} format={value => `${value} Hz`} />
      <Slider name="Damping ratio" value={damping} min={0.05} max={1.2} step={0.05}
        onChange={setDamping} format={value => value.toFixed(2)} />
      <Slider name="Drive frequency" value={drive} min={0} max={12} step={0.1} onChange={setDrive} format={value => `${value} Hz`} />
    </>}
    metrics={[
      ['Gain at selected drive', `${selectedGain.toFixed(2)}×`, nearPeak ? 'signal' : undefined],
      ['Peak gain', `${gain(peak).toFixed(2)}×`],
      ['Peak frequency', peak ? `${peak.toFixed(2)} Hz` : 'Static maximum'],
      ['Displacement lag', `${lag.toFixed(1)}°`],
    ]}
    takeaway="With light damping, driving near the natural frequency can amplify the motion. More damping lowers the peak and shifts it towards lower frequencies. At a damping ratio of 1/√2 or more, a steady force gives the largest displacement."
    notes="Single mode with linear stiffness and viscous damping, under steady sinusoidal forcing. The peak includes the static limit. Gain is relative to static displacement. The animation is slowed to one drive cycle every two seconds and the mass travel is drawn to a fixed scale. Watch the left edge of the mass. Shading marks its full swing around rest. The two traces below are scaled separately to compare timing.">
    <StagePair>
      <PlotStage formula="m ẍ + b ẋ + k x = F₀ cos ωt" status={nearPeak ? 'NEAR RESONANCE' : drive === natural ? 'AT NATURAL' : drive < natural ? 'BELOW NATURAL' : 'ABOVE NATURAL'}
        tone={nearPeak ? 'signal' : 'primary'}>
        <OscillatorScene gain={selectedGain} lagDegrees={lag} phase={playhead.time} drive={drive} />
        <Playback playhead={playhead} readout={drive > 0 ? `Slowed · cycle ${fixed(playhead.time, 2)}` : 'Constant force · static deflection'} />
      </PlotStage>
      <PlotStage formula="G = 1 / √((1 − r²)² + (2ζr)²)" status={`GAIN ${fixed(selectedGain, 2)}×`}
        captionLeft={`r = ${fixed(drive / natural, 2)}`} captionRight="Teal: peak · amber: selected">
        <Trace label="Steady displacement gain versus drive frequency, with the natural frequency and peak marked"
          xLabel="Drive frequency (Hz)" yLabel="Displacement gain" xRange={[0, 12]} yRange={[0, 12]}
          xTicks={[0, 3, 6, 9, 12]} yTicks={[0, 3, 6, 9, 12]}
          lines={[{ name: 'Steady gain', data: sampleCurve(0, 12, frequency => Math.min(12.5, gain(frequency)), 360), tone: tone.blue }]}
          limits={[{ name: 'Natural frequency', value: natural, vertical: true, tone: tone.muted, pattern: 'dotted' }]}
          cursor={drive}
          markers={[{ at: [peak, gain(peak)], tone: tone.teal, name: 'Peak' }, { at: [drive, selectedGain], tone: tone.amber, name: 'Selected drive' }]} />
      </PlotStage>
    </StagePair>
  </Bench>;
}
