import React from 'react';
import { Arrow } from '../../../components/lab/FigureKit.jsx';
import { Label, Schematic, tone } from '../../../components/lab/Apparatus.jsx';
import { Legend, fixed } from '../../../components/lab/PlotKit.jsx';
import { project, radians } from './geometry.js';

export const tuple = (values, digits = 2) =>
  '(' + values.map(value => fixed(Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value, digits)).join(', ') + ')';

export function Key({ items }) {
  return <div className="apparatus-legend"><Legend items={items} /></div>;
}

// All rows share a signed scale, including the zero-length case.
export function Components({ label, limit, unit, rows, digits = 2 }) {
  const centre = 171;
  const length = 89;
  const gap = 128 / (rows.length - 1);
  return <Schematic width={340} height={240} label={label}>
    {[-1, 0, 1].map(sign => {
      const x = centre + sign * length;
      return <g key={sign}>
        <path d={`M${x} 46V201`} stroke={sign ? tone.grid : tone.muted} strokeDasharray={sign ? '3 4' : undefined} />
        <Label x={x} y={30} fill={tone.muted}>{sign * limit}</Label>
      </g>;
    })}
    {rows.map(([name, value, color], index) => {
      const y = 60 + gap * index;
      const end = centre + length * value / limit;
      return <g key={name}>
        <Label x={8} y={y + 5} anchor="start">{name}</Label>
        <path d={`M${centre - length} ${y}h${2 * length}`} stroke={tone.grid} />
        <rect x={Math.min(end, centre)} y={y - 7} width={Math.abs(end - centre)} height={14} fill={color} opacity=".25" />
        <path d={`M${centre} ${y}H${end}`} stroke={color} strokeWidth="2" />
        <circle cx={end} cy={y} r="4" fill={color} />
        <Label x={332} y={y + 5} anchor="end" mono>{fixed(Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value, digits)}</Label>
      </g>;
    })}
    <Label x={centre} y={225} fill={tone.muted}>{unit}</Label>
  </Schematic>;
}

export default function SpatialPlot({ label, viewDeg, extent, lines, points = [], axes = ['x', 'y', 'z'], face }) {
  const screen = point => {
    const [x, y] = project(point, viewDeg);
    return [170 + x * 108 / extent, 136 - y * 108 / extent];
  };
  const origin = [0, 0, 0];
  const tips = lines.map(line => screen(line.to));
  const endpoints = [[extent, 0, 0], [0, extent, 0], [0, 0, extent]];
  return <Schematic width={340} height={258} label={label}>
    {[1, 0.5].map(factor => <ellipse key={factor} cx="170" cy="136" rx={108 * factor}
      ry={108 * factor * Math.sin(radians(24))} stroke={tone.grid} fill={tone.blue} fillOpacity=".045" />)}
    {endpoints.map((endpoint, i) => {
      const [x, y] = screen(endpoint);
      // Keep each letter clear of the projected tip as the camera turns.
      const distance = Math.hypot(x - 170, y - 136);
      const tx = x + (x - 170) * 18 / distance;
      const ty = y + (y - 136) * 18 / distance;
      const crowded = tips.some(([px, py]) => Math.hypot(tx - px, ty - py) < 17);
      const offset = crowded && i < 2 ? (ty < 136 ? -20 : 20) : 0;
      return <g key={axes[i]}>
        <Arrow x1={170} y1={136} x2={x} y2={y} color={tone.muted} width={1.5} dashed="4 4" />
        <Label x={tx} y={ty + 5 + offset} size={16}>{axes[i]}</Label>
      </g>;
    })}
    {points.map(({ name, color, position, yawOrigin }) => {
      if (!yawOrigin) return null;
      // A yaw leaves height unchanged. Show the locus of the return when only
      // this joint turns, in the same orthographic projection as the triad.
      const radius = Math.hypot(position[0] - yawOrigin[0], position[1] - yawOrigin[1]);
      if (radius < 1e-9) return null;
      const [cx, cy] = screen([yawOrigin[0], yawOrigin[1], position[2]]);
      const rx = radius * 108 / extent;
      return <ellipse key={name} cx={cx} cy={cy} rx={rx} ry={rx * Math.sin(radians(24))}
        stroke={color} strokeWidth="1.6" strokeDasharray="3 3" fill={color} fillOpacity=".08" />;
    })}
    {face && <polygon points={face.map(v => screen(v).join(',')).join(' ')} fill={tone.teal} fillOpacity=".12" />}
    {lines.map(({ name, from = origin, to, color, dash, vector }) => {
      const [x1, y1] = screen(from);
      const [x2, y2] = screen(to);
      return vector
        ? <Arrow key={name} {...{ x1, y1, x2, y2, color }} width={3} head={Math.min(11, Math.hypot(x2 - x1, y2 - y1))} dashed={dash} />
        : <line key={name} {...{ x1, y1, x2, y2 }} stroke={color} strokeWidth="2.5" strokeDasharray={dash} />;
    })}
    <circle cx="170" cy="136" r="3.5" fill={tone.ink} />
    {points.map(({ name, position, color, square }) => {
      const [x, y] = screen(position);
      return square
        ? <rect key={name} x={x - 5} y={y - 5} width="10" height="10" fill={color} stroke={tone.plot} />
        : <circle key={name} cx={x} cy={y} r="5" fill={color} stroke={tone.plot} />;
    })}
  </Schematic>;
}
