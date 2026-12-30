import React, { useMemo, useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { usePlayback } from '../../../components/lab/LabBench.jsx';
import {
  Arrow, CfdLab, Chart, Controls, DualStage, ExactValues, PlaybackBar, PlotLine, PlotStage, Schematic, SeriesKey, Tag, Takeaway, ink, samples,
} from './LabParts.jsx';
import { cylinderField, cylinderRadius, cylinderSurface, water } from './flow-models.js';

const angles = samples(0, 360, 73);
const fieldSamples = [[-2.16, 0], [0, 1.62], [1.08, 1.08], [2.16, 0]];
const centre = [200, 146];
const radius = 44;
const toX = value => centre[0] + value * radius;
const toY = value => centre[1] - value * radius;
const streamValues = [0.25, 0.7, 1.3, 2.0];
const seeds = [-2.6, -1.7, -1.0, -0.45, -0.12, 0.12, 0.45, 1.0, 1.7, 2.6];

/** Height of the stream-function contour ψ/(U R) = c at x, above the body (both in radii). */
function streamHeight(x, c) {
  let low = Math.sqrt(Math.max(0, 1 - x * x));
  let high = c + 1.5;
  for (let i = 0; i < 40; i++) {
    const mid = (low + high) / 2;
    if (mid * (1 - 1 / (x * x + mid * mid)) < c) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

const streamlines = streamValues.map(c => samples(-4.2, 4.2, 85).map(x => [x, streamHeight(x, c)]));

function advect([x, y], dt) {
  const at = (px, py) => cylinderField(px, py, 1) ?? { u: 0, v: 0 };
  const a = at(x, y);
  const b = at(x + a.u * dt / 2, y + a.v * dt / 2);
  return [x + b.u * dt, y + b.v * dt];
}

const startParticles = () => seeds.map(y => [-4.1, y]);

function FieldBench({ speed, angle, particles }) {
  const radians = angle * Math.PI / 180;
  const surface = angles.filter(value => value % 15 === 0 && value < 360);
  return <Schematic height={300} label={'Cylinder in a stream at ' + speed + ' m/s, with numbered velocity arrows, pressure arrows, tracers and surface angle ' + angle + ' degrees'}>
    {streamlines.flatMap((line, index) => [1, -1].map(sign => <polyline key={index + ':' + sign}
      points={line.map(([x, y]) => toX(x).toFixed(1) + ',' + toY(sign * y).toFixed(1)).join(' ')}
      fill="none" stroke={ink.fluid} strokeWidth="1.5" strokeOpacity="0.55" />))}
    <path d={`M${toX(-4.2)} ${centre[1]}H${toX(-1)}M${toX(1)} ${centre[1]}H${toX(4.2)}`} stroke={ink.fluid} strokeWidth="1.5" strokeOpacity="0.55" />
    {surface.map(value => {
      const { coefficient } = cylinderSurface(value, speed);
      const r = value * Math.PI / 180;
      const length = 9 * Math.abs(coefficient);
      if (length < 2) return null;
      const [cx, cy] = [Math.cos(r), -Math.sin(r)];
      const inner = [centre[0] + cx * (radius + 2), centre[1] + cy * (radius + 2)];
      const outer = [centre[0] + cx * (radius + 2 + length), centre[1] + cy * (radius + 2 + length)];
      const suction = coefficient < 0;
      return <Arrow key={value} x1={suction ? inner[0] : outer[0]} y1={suction ? inner[1] : outer[1]}
        x2={suction ? outer[0] : inner[0]} y2={suction ? outer[1] : inner[1]}
        color={suction ? ink.suction : ink.reference} width={1.6} head={5.5} />;
    })}
    <circle cx={centre[0]} cy={centre[1]} r={radius} fill={ink.surface} stroke={ink.text} strokeWidth="2.4" />
    <path d={`M${centre[0] + 24 * Math.cos(radians)} ${centre[1] - 24 * Math.sin(radians)}L${centre[0] + radius * Math.cos(radians)} ${centre[1] - radius * Math.sin(radians)}`}
      stroke={ink.muted} strokeDasharray="3 3" />
    <circle data-reading="Surface angle" cx={centre[0] + radius * Math.cos(radians)} cy={centre[1] - radius * Math.sin(radians)}
      r="6" fill="var(--chart-secondary)" stroke={ink.plot} strokeWidth="2" />
    {particles.map(([x, y], index) => <circle key={index} cx={toX(x)} cy={toY(y)} r="3.4" fill="var(--chart-violet)" stroke={ink.plot} strokeWidth="1" />)}
    {fieldSamples.map(([x, y], index) => {
      const { u, v } = cylinderField(x, y, speed);
      return <g key={index} data-vector={index + 1}>
        <Arrow x1={toX(x)} y1={toY(y)} x2={toX(x + u)} y2={toY(y + v)} color={ink.text} width={2} head={Math.min(7, radius * Math.hypot(u,v) * .6)} />
        <line x1={toX(x)} x2={toX(x)} y1="32" y2={toY(y)-3} stroke={ink.muted} strokeDasharray="3 3"/>
        <Tag x={toX(x)} y={24} size={15} mono>{String(index + 1)}</Tag>
      </g>;
    })}
    <Tag x={centre[0]} y={centre[1] + 5} size={14} mono>{angle + '°'}</Tag>
    <Tag x={centre[0]} y={271} size={14} fill={ink.suction}>Suction over the shoulders</Tag>
    <path d="M74 274L156 146M326 274L244 146" stroke={ink.reference} strokeWidth="1.3" strokeDasharray="4 3" fill="none"/>
    <Tag x={toX(-1)-10} y={292} anchor="end" size={15} fill={ink.reference}>Front · 180°</Tag>
    <Tag x={toX(1)+10} y={292} anchor="start" size={15} fill={ink.reference}>Rear · 0°</Tag>
  </Schematic>;
}

export default function CylinderLab() {
  const [speed, setSpeed] = useState(0.5);
  const [angle, setAngle] = useState(90);
  const [playing, setPlaying] = useState(false);
  const [particles, setParticles] = useState(startParticles);
  usePlayback({
    playing,
    onTick: dt => setParticles(current => current.map((point, index) => {
      // Positions are in cylinder radii. Show one second of flow in five seconds.
      const halfStep = dt * speed / (10 * cylinderRadius);
      const next = advect(advect(point, halfStep), halfStep);
      return next[0] > 4.2 ? [-4.1, seeds[index]] : next;
    })),
  });
  const selected = cylinderSurface(angle, speed);
  const { coefficient } = selected;
  const status = coefficient < 0 ? 'SUCTION' : coefficient > 0 ? 'ABOVE FREESTREAM' : 'FREESTREAM PRESSURE';
  const field = useMemo(() => fieldSamples.map(([x, y]) => cylinderField(x, y, speed)), [speed]);
  return <CfdLab>
    <DualStage>
      <PlotStage formula="Surface speed = 2U |sin θ|" status={'Cp ' + coefficient.toFixed(2)} tone={coefficient < 0 ? 'signal' : 'success'}>
        <FieldBench speed={speed} angle={angle} particles={particles} />
        <div className="cfd-stage-foot">
          <PlaybackBar playing={playing} onTogglePlay={() => setPlaying(on => !on)}
            onReset={() => { setPlaying(false); setParticles(startParticles()); }}
            readout="Tracer motion at one fifth of real speed" />
        </div>
      </PlotStage>
      <PlotStage formula="Cp = 1 − 4 sin²θ" status={status} tone={coefficient < 0 ? 'signal' : 'success'}
        captionLeft="Shading marks pressure below the freestream value.">
        <Chart label="Exact cylinder pressure coefficient with the selected angle marked" xLabel="Surface angle (°)" yLabel="Pressure coefficient Cp"
          xDomain={[0, 360]} yDomain={[-3.4, 1.4]} xTicks={[0, 90, 180, 270, 360]} yTicks={[-3, -2, -1, 0, 1]}>
          {(x, y, top, bottom, left, right) => <>
            <rect x={left} y={y(0)} width={right - left} height={y(-3.4) - y(0)} fill={ink.suction} fillOpacity="0.07" />
            <line x1={left} x2={right} y1={y(0)} y2={y(0)} stroke={ink.wall} />
            <PlotLine name="Cylinder pressure coefficient" x={x} y={y}
              points={angles.map(value => [value, cylinderSurface(value, speed).coefficient])} />
            <line x1={x(angle)} x2={x(angle)} y1={top} y2={bottom} stroke={ink.text} strokeOpacity="0.5" strokeDasharray="4 3" />
            <circle data-reading="Pressure coefficient" cx={x(angle)} cy={y(selected.coefficient)} r="5.5" fill="var(--text)" stroke={ink.plot} strokeWidth="2" />
          </>}
        </Chart>
        <SeriesKey entries={[['Exact surface Cp (same for any speed)', 'reference']]} />
      </PlotStage>
    </DualStage>
    <Controls>
      <Slider name="Cylinder freestream speed (m/s)" min={0.05} max={0.8} step={0.05} value={speed}
        onChange={setSpeed} format={value => value.toFixed(2) + ' m/s'} />
      <Slider name="Surface angle (degrees)" min={0} max={360} step={5} value={angle}
        onChange={setAngle} format={value => value + '°'} />
    </Controls>
    <Metrics items={[
      ['Surface speed', selected.speed.toFixed(2) + ' m/s'],
      ['Pressure coefficient', coefficient.toFixed(2)],
      ['Pressure relative to freestream', selected.relativePressure.toFixed(2) + ' Pa'],
      ['Water Reynolds number · context', (water.density * speed * 2 * cylinderRadius / water.viscosity).toFixed(0)],
    ]} />
    <Takeaway>Flow stops at the front and back (Cp = 1) and reaches twice the freestream speed over the shoulders (Cp = −3). The pressure pattern is mirror-symmetric front to back, so this ideal model predicts no drag. Real water separates behind the body and leaves a low-pressure wake.</Takeaway>
    <p className="lab-caption">Water flows from left to right with no wake in this model. Exact potential-flow teaching field around a 0.10 m diameter cylinder in nominal water. Surface arrows point outwards for suction and inwards for pressure above freestream, scaled by |Cp|. The numbered velocity arrows use a fixed scale and match the field table. Their lengths grow with freestream speed while the pressure coefficients stay the same. The slip-wall model omits wall shear, separation and the wake. Its zero net force is an ideal symmetry result.</p>
    <ExactValues label="Selected vectors outside the cylinder" columns={['Field position', 'x (m)', 'y (m)', 'x velocity (m/s)', 'y velocity (m/s)']}
      rows={fieldSamples.map(([x, y], index) => [index + 1, (x * cylinderRadius).toFixed(3), (y * cylinderRadius).toFixed(3),
        field[index].u.toFixed(4), field[index].v.toFixed(4)])} />
    <ExactValues label="Cylinder surface values" columns={['Angle (°)', 'Speed (m/s)', 'Pressure coefficient', 'Relative pressure (Pa)']}
      rows={[...new Set([0, 90, 180, 270, angle])].sort((a, b) => a - b).map(value => {
        const sample = cylinderSurface(value, speed);
        return [value, sample.speed.toFixed(4), sample.coefficient.toFixed(4), sample.relativePressure.toFixed(3)];
      })} />
  </CfdLab>;
}
