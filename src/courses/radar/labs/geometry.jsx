import React, { useRef, useState } from 'react';
import { Legend, Metrics, Slider, color, fixed } from '../../../components/lab/PlotKit.jsx';
import './extra.css';

const radians = angle => angle * Math.PI / 180;
const clamp = (n, low, high) => Math.max(low, Math.min(high, n));

export function Geometry() {
  const [bearing, setBearing] = useState(47);
  const [distance, setDistance] = useState(12);
  const [height, setHeight] = useState(5);
  const [baseline, setBaseline] = useState(9);
  const [azimuth, setAzimuth] = useState(-32);
  const [inclination, setInclination] = useState(29);
  const drag = useRef(null);
  const origin = [0, 0, 0];
  const receiver = [baseline, 0, 0];
  const east = distance * Math.sin(radians(bearing));
  const north = distance * Math.cos(radians(bearing));
  const cloud = [east, north, height];
  const txRange = Math.hypot(...cloud);
  const rxRange = Math.hypot(east - baseline, north, height);
  const cosAz = Math.cos(radians(azimuth));
  const sinAz = Math.sin(radians(azimuth));
  const cosEl = Math.cos(radians(inclination));
  const sinEl = Math.sin(radians(inclination));
  const project = ([x, y, z]) => {
    const across = (x - 5) * cosAz - (y - 5) * sinAz;
    const depth = (x - 5) * sinAz + (y - 5) * cosAz;
    return [310 + 10 * across, 184 - 10 * (z * cosEl + depth * sinEl)];
  };
  const line = (start, end) => {
    const a = project(start), b = project(end);
    return `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
  };
  const originPixel = project(origin);
  const receiverPixel = project(receiver);
  const cloudPixel = project(cloud);
  const gridSteps = [-4, 0, 4, 8, 12, 16];
  function keyRotate(event) {
    const steps = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, 4], ArrowDown: [0, -4] };
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    setAzimuth(previous => previous + step[0]);
    setInclination(previous => clamp(previous + step[1], 10, 70));
  }
  return <div className="extra-lab">
    <figure className="lab-figure extra-plot">
      <svg className="orbit-plot" viewBox="0 0 623 310" tabIndex={0} role="img"
           aria-label="Rotatable three-dimensional diagram of two ground sensors and a cloud. Use arrow keys to change the view."
           onKeyDown={keyRotate} onPointerDown={event => {
             if (event.button !== 0) return;
             drag.current = { x: event.clientX, y: event.clientY, azimuth, inclination };
             event.currentTarget.setPointerCapture(event.pointerId);
           }} onPointerMove={event => {
             if (!drag.current) return;
             setAzimuth(drag.current.azimuth + (event.clientX - drag.current.x) * .75);
             setInclination(clamp(drag.current.inclination - (event.clientY - drag.current.y) * .55, 10, 70));
           }} onLostPointerCapture={() => { drag.current = null; }}>
        <path d={`M${project([-4, -4, 0]).join(',')}L${project([16, -4, 0]).join(',')}L${project([16, 16, 0]).join(',')}L${project([-4, 16, 0]).join(',')}Z`}
              fill="var(--panel)" stroke="var(--line)" />
        {gridSteps.map(value => <g key={value}>
          <path d={line([value, -4, 0], [value, 16, 0])} className="gridline" />
          <path d={line([-4, value, 0], [16, value, 0])} className="gridline" />
        </g>)}
        <path d={line(origin, receiver)} stroke="var(--muted)" strokeDasharray="4 4" />
        <path d={line([east, north, 0], cloud)} stroke="var(--muted)" strokeDasharray="4 4" />
        <path d={line(origin, cloud)} stroke={color.lime} strokeWidth="2.3" />
        <path d={line(receiver, cloud)} stroke={color.teal} strokeWidth="2.3" />
        <circle cx={originPixel[0]} cy={originPixel[1]} r="6" fill={color.lime} />
        <text x={originPixel[0] - 9} y={originPixel[1] + 20} textAnchor="end">A · Transmit</text>
        <circle cx={receiverPixel[0]} cy={receiverPixel[1]} r="6" fill={color.teal} />
        <text x={receiverPixel[0] + 9} y={receiverPixel[1] + 19}>B · Receive</text>
        <circle cx={cloudPixel[0]} cy={cloudPixel[1]} r="13" fill={color.amber} opacity=".15" />
        <circle cx={cloudPixel[0]} cy={cloudPixel[1]} r="6" fill={color.amber} />
        <text x={cloudPixel[0] + 13} y={cloudPixel[1] - 10}>Cloud volume</text>
      </svg>
    </figure>
    <Legend items={ [['Outbound path', color.lime], ['Return path', color.teal], ['Scatterer', color.amber]] } />
    <div className="lab-controls">
      <Slider name="Horizontal range" min={3} max={15} value={distance} format={v => v + ' km'} onChange={setDistance} />
      <Slider name="Azimuth from north" min={0} max={90} value={bearing} format={v => v + '°'} onChange={setBearing} />
      <Slider name="Height above sensors" min={1} max={10} value={height} format={v => v + ' km'} onChange={setHeight} />
      <Slider name="Sensor separation" min={3} max={16} value={baseline} format={v => v + ' km'} onChange={setBaseline} />
    </div>
    <Metrics items={ [['Slant range from A', fixed(txRange, 2) + ' km'], ['Slant range to B', fixed(rxRange, 2) + ' km'],
      ['Excess over direct path', fixed(txRange + rxRange - baseline, 2) + ' km']] } />
    <p className="lab-caption">Drag the view or focus the diagram and use arrow keys. This flat-Earth model separates slant range from horizontal range. The receiver measures excess delay against the direct A–B path. A single path sum constrains the position to an ellipsoid when the two sensors are separate.</p>
  </div>;
}
