import React, { useId, useState } from 'react';
import { Axes, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { ExactValues, PlotLine, samples } from './LabParts.jsx';
import { cylinderField, cylinderRadius, cylinderSurface, water } from './flow-models.js';

const grid = samples(-2.16, 2.16, 9);
const stations = grid.flatMap(y => grid.map(x => [x, y])).filter(([x, y]) => Math.hypot(x, y) >= 1.22);
const angles = samples(0, 360, 73);
const fieldSamples = [[-2.16, 0], [0, 1.62], [1.08, 1.08], [2.16, 0]];
const radialToX = value => 160 + value * 54;
const radialToY = value => 144 - value * 54;

export default function CylinderLab() {
  const [speed, setSpeed] = useState(0.5);
  const [angle, setAngle] = useState(90);
  const arrow = useId();
  const selected = cylinderSurface(angle, speed);
  const radians = angle * Math.PI / 180;
  return <div className="extra-lab cfd-lab">
    <div className="lab-controls">
      <Slider name="Cylinder freestream speed (m/s)" min={0.05} max={0.8} step={0.05} value={speed}
        onChange={setSpeed} format={value => value.toFixed(2) + ' m/s'} />
      <Slider name="Surface angle (degrees)" min={0} max={360} step={5} value={angle}
        onChange={setAngle} format={value => value + '°'} />
    </div>
    <p className="lab-caption">Exact potential-flow teaching field around a 0.10 m diameter cylinder in nominal water. The arrows are scaled by freestream speed. The slip-wall model omits wall shear, separation and the wake. Its zero net force is an ideal symmetry result.</p>
    <Metrics items={[
      ['Surface speed', selected.speed.toFixed(2) + ' m/s'],
      ['Pressure coefficient', selected.coefficient.toFixed(2)],
      ['Pressure relative to freestream', selected.relativePressure.toFixed(2) + ' Pa'],
      ['Water Reynolds number · context', (water.density * speed * 2 * cylinderRadius / water.viscosity).toFixed(0)],
    ]} />
    <figure className="lab-figure extra-plot square-plot cfd-field">
      <svg viewBox="0 0 320 320" role="img" aria-label="Analytical velocity arrows around a circle, with the selected angle marked on the surface">
        <defs><marker id={arrow} viewBox="0 0 9 9" refX="7" refY="4.5" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M0 0L8 4.5L0 9Z" fill="var(--chart-blue)" />
        </marker></defs>
        {stations.map(([x, y]) => {
          const velocity = cylinderField(x, y, speed);
          return <line key={x + ':' + y} x1={radialToX(x)} x2={radialToX(x + 0.25 * velocity.u / speed)}
            y1={radialToY(y)} y2={radialToY(y + 0.25 * velocity.v / speed)} stroke="var(--chart-blue)"
            strokeWidth="1.6" markerEnd={'url(#' + arrow + ')'} />;
        })}
        <circle cx="160" cy="144" r="54" fill="var(--surface)" stroke="var(--chart-axis)" strokeWidth="2" />
        <circle data-reading="Surface angle" cx={radialToX(Math.cos(radians))} cy={radialToY(Math.sin(radians))}
          r="5" fill="var(--chart-secondary)" stroke="var(--plot)" strokeWidth="2" />
        <text x="160" y="300" textAnchor="middle" style={{ fontSize: 16 }}>Freestream left to right</text>
      </svg>
    </figure>
    <Axes label="Exact cylinder pressure coefficient with the selected angle marked" xLabel="Surface angle (°)" yLabel="Pressure coefficient"
      xDomain={[0, 360]} yDomain={[-3.4, 1.4]} xTicks={[0, 90, 180, 270, 360]}
      compactXTicks={[0, 90, 180, 270, 360]} yTicks={[-3, -2, -1, 0, 1]} responsive>
      {(x, y) => <>
        <PlotLine name="Cylinder pressure coefficient" x={x} y={y}
          points={angles.map(value => [value, cylinderSurface(value, speed).coefficient])} />
        <circle data-reading="Pressure coefficient" cx={x(angle)} cy={y(selected.coefficient)} r="5" fill="var(--text)" />
      </>}
    </Axes>
    <ExactValues label="Selected vectors outside the cylinder" columns={['Field position', 'x (m)', 'y (m)', 'x velocity (m/s)', 'y velocity (m/s)']}
      rows={fieldSamples.map(([x, y], index) => {
        const velocity = cylinderField(x, y, speed);
        return [index + 1, (x * cylinderRadius).toFixed(3), (y * cylinderRadius).toFixed(3),
          velocity.u.toFixed(4), velocity.v.toFixed(4)];
      })} />
    <ExactValues label="Cylinder surface values" columns={['Angle (°)', 'Speed (m/s)', 'Pressure coefficient', 'Relative pressure (Pa)']}
      rows={[...new Set([0, 90, 180, 270, angle])].sort((a, b) => a - b).map(value => {
        const sample = cylinderSurface(value, speed);
        return [value, sample.speed.toFixed(4), sample.coefficient.toFixed(4), sample.relativePressure.toFixed(3)];
      })} />
  </div>;
}
