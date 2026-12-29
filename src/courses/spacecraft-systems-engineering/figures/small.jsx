import React from 'react';
import { c, Camera, Hatch, Label, Line } from './parts.jsx';
import { Bars, Box } from './plots.jsx';
import { scaledBody } from '../labs/experiments.js';

function isoPoint(x, y, z, s) {
  return [(x - y) * 0.866 * s, (x + y) * 0.5 * s - z * s];
}

function IsoBox({ ox, oy, a, b, L, s, units = [1, 1, 1], tone = c.primary, name, nameY }) {
  const p = (x, y, z) => {
    const [px, py] = isoPoint(x, y, z, s);
    return [ox + px, oy + py];
  };
  const poly = points => points.map(point => point.map(value => value.toFixed(1)).join(',')).join(' ');
  const top = [p(0, 0, L), p(a, 0, L), p(a, b, L), p(0, b, L)];
  const right = [p(a, 0, 0), p(a, b, 0), p(a, b, L), p(a, 0, L)];
  const left = [p(0, b, 0), p(a, b, 0), p(a, b, L), p(0, b, L)];
  const [nx, ny, nz] = units;
  const divisions = [];
  for (let i = 1; i < nz; i += 1) {
    const z = (L * i) / nz;
    divisions.push([p(a, 0, z), p(a, b, z), p(0, b, z)]);
  }
  for (let i = 1; i < nx; i += 1) {
    const x = (a * i) / nx;
    divisions.push([p(x, b, 0), p(x, b, L), p(x, 0, L)]);
  }
  for (let i = 1; i < ny; i += 1) {
    const y = (b * i) / ny;
    divisions.push([p(a, y, 0), p(a, y, L), p(0, y, L)]);
  }
  const apex = p(0, 0, L);
  return (
    <g>
      <polygon points={poly(left)} fill={tone} fillOpacity="0.2" stroke={tone} strokeWidth="1.6" strokeLinejoin="round" />
      <polygon points={poly(right)} fill={tone} fillOpacity="0.32" stroke={tone} strokeWidth="1.6" strokeLinejoin="round" />
      <polygon points={poly(top)} fill={tone} fillOpacity="0.1" stroke={tone} strokeWidth="1.6" strokeLinejoin="round" />
      {divisions.map((line, index) => (
        <polyline key={index} points={poly(line)} fill="none" stroke={tone} strokeWidth="0.9" strokeOpacity="0.7" />
      ))}
      <Label x={apex[0]} y={nameY ?? apex[1] - 10} size={15} weight={750}>
        {name}
      </Label>
    </g>
  );
}

function CameraFit() {
  return (
    <>
      {[60, 30].map((side, i) => (
        <g key={i} transform={`translate(${104 + i * 192} 110)`}>
          <Box x={-side * 1.4} y={-side * 1.4} w={side * 2.8} h={side * 2.8} />
          <g transform="scale(1.45)">
            <Camera x={0} y={0} />
          </g>
          <Label x={0} y={119}>
            {side} cm
          </Label>
        </g>
      ))}
    </>
  );
}

function Pixels() {
  return (
    <>
      {[60, 120].map((size, i) => (
        <g key={size} transform={`translate(${20 + 192 * i} 24)`}>
          <rect width="168" height="168" fill={c.secondary} opacity=".15" />
          <path d="M0 0H106Q63 37 93 77T79 119Q52 138 89 168H0Z" fill={c.primary} opacity=".22" />
          <Line d="M106 0Q63 37 93 77T79 119Q52 138 89 168" color={c.primary} />
          {Array.from({ length: 240 / size + 1 }, (_, j) => (
            <Line key={j} d={`M${j * size * 0.7} 0v168M0 ${j * size * 0.7}h168`} />
          ))}
          <rect x="84" y="0" width="84" height="84" fill="none" stroke={c.accent} strokeWidth="3" />
          <Label x={84} y={202}>
            {size} m spacing
          </Label>
        </g>
      ))}
    </>
  );
}

function Envelopes() {
  return (
    <g transform="translate(0 28)">
      <IsoBox ox={45} oy={196} a={100} b={100} L={113.5} s={0.36} name="1U" />
      <IsoBox ox={177} oy={173} a={100} b={226.3} L={366} s={0.36} units={[1, 2, 3]} name="6U" nameY={-2} />
      <IsoBox ox={302} oy={150} a={226.3} b={226.3} L={366} s={0.36} units={[2, 2, 3]} name="12U" nameY={-2} />
      <Label x={200} y={256}>12U end face</Label>
      <Box x={130} y={276} w={140} h={140} />
      {[130, 253].map(x => [276, 399].map(y => (
        <Hatch key={x + '-' + y} x={x} y={y} width={17} height={17} />
      )))}
      <Line d="M270 285H303M130 427V435H270V427" />
      <Label x={310} y={290} anchor="start">Rail</Label>
      <Label x={200} y={351}>Between rails</Label>
      <Label x={200} y={457}>226 mm</Label>
    </g>
  );
}

function Fit() {
  return (
    <>
      <Box x={110} y={51} w={180.8} h={292.8} />
      <Line d="M110 41V34H290.8V41" />
      <Label x={200} y={24}>
        226 mm
      </Label>
      <Label x={345} y={201}>
        366 mm
      </Label>
      <Box x={104.4} y={116} w={192} h={92} color={c.primary}>
        Camera · 240 mm
      </Box>
      {[104.4, 290.8].map(x => (
        <rect key={x} x={x} y={116} width={5.6} height={92} fill={c.danger} />
      ))}
      <Line d="M104 211v39h43M296 211v39h-43" color={c.danger} />
      <Label x={200} y={255}>
        14 mm over
      </Label>
    </>
  );
}

export function Scaling({ scale = 0.5, lab = false }) {
  const { area, volume, inertia } = scaledBody(scale);
  return (
    <>
      <IsoBox ox={100} oy={130} a={90} b={90} L={90} s={1} units={[2, 2, 2]} name="Original" nameY={24} />
      <IsoBox ox={300} oy={220 - 90 * scale} a={90} b={90} L={90} s={scale} tone={c.secondary} name={'Scale ×' + scale} nameY={24} />
      <Bars
        y={238}
        max={1}
        rows={[
          ['Area', area / 2, +area.toFixed(4) + ' m²'],
          ['Volume', volume / 0.2, +volume.toPrecision(3) + ' m³'],
          ...(lab ? [['Inertia', inertia / 16, +inertia.toPrecision(3) + ' kg·m²']] : []),
        ]}
      />
    </>
  );
}

function Exterior() {
  return (
    <>
      <Box x={18} y={24} w={364} h={116} />
      <Box x={18} y={24} w={291.2} h={116} color={c.accent} />
      {[1, 2, 3].map(i => (
        <Line key={i} d={`M${18 + i * 72.8} 24v116`} color={c.accent} />
      ))}
      <Line d="M18 82H309" color={c.accent} />
      <Label x={163} y={176}>
        Cells · 0.4 m²
      </Label>
      <Label x={348} y={176}>
        0.1 m²
      </Label>
    </>
  );
}

export default {
  'scale-body': [250, CameraFit],
  'science-pixel': [245, Pixels],
  'cubesat-standards-and-architecture': [500, Envelopes],
  'cube-fit': [365, Fit],
  'scale-grid': [367, Scaling],
  'face-use': [196, Exterior],
};
