import React from 'react';
import { Bar, Craft, Dish, Dot, Graph, Label, Line, Ruler, Span, c } from './parts.jsx';
import {
  EARTH_RADIUS_KM,
  findPasses,
  footprint,
  orbitalPeriod,
  passLinkProfile,
  stations,
  subSatellitePoint,
} from '../labs/models.js';

function Rise() {
  return (
    <>
      <Dish x={61} y={85} tilt={82} />
      <Line d="M61 85H371" dash="5 4" />
      {[4.8, 5.2].map((angle, i) => (
        <Line
          key={angle}
          d={'M61 85L320 ' + (85 - 259 * Math.tan((angle * Math.PI) / 180))}
          color={i ? c.primary : c.secondary}
          dash={i ? undefined : '4 4'}
          width={1.6}
        />
      ))}
      <Craft x={349} y={59} rotate={-5} />
      <Label x={202} y={31}>
        Threshold · 5°
      </Label>
      <Label x={363} y={111} anchor="end">
        Local horizontal
      </Label>
      <Span x={45} end={355} y={164}>
        Enlarged angle scale
      </Span>
      <Line d="M45 186H355" />
      {[4.8, 5, 5.2].map((e, i) => (
        <g key={e}>
          <Dot x={45 + i * 155} y={186} open={i === 1} color={[c.secondary, c.accent, c.primary][i]} />
          <Label x={45 + i * 155} y={218}>
            {e}°
          </Label>
        </g>
      ))}
    </>
  );
}

// A section through the station and the point under the spacecraft.
export function Cap({ angle = footprint(600, 5).centralAngleDeg, separation = 0, width = 400, altitude = 600 }) {
  const r = 85,
    cx = width / 2,
    cy = 128;
  const point = (a, radius = r) => [
    cx + radius * Math.sin((a * Math.PI) / 180),
    cy - radius * Math.cos((a * Math.PI) / 180),
  ];
  const [x, y] = point(separation, r * (1 + altitude / EARTH_RADIUS_KM));
  return (
    <>
      <circle cx={cx} cy={cy} r={r} fill={c.secondary} fillOpacity=".06" stroke={c.axis} strokeWidth={2} />
      <Line d={`M${point(-angle)}L${cx} ${cy}L${point(angle)}`} dash="5 4" />
      {angle > 0 && <Line d={`M${point(-angle)}A85 85 0 0 1 ${point(angle)}`} color={c.accent} width={6} />}
      <Line d={`M${cx} ${cy}L${x} ${y}`} color={c.secondary} />
      <Dot x={cx} y={cy} r={3} color={c.secondary} />
      <Dot x={cx} y={cy - r} r={3} color={c.ink} />
      <Dot x={x} y={y} r={4} />
      <Label x={cx} y={251}>
        Half-angle · {angle.toFixed(2)}°
      </Label>
    </>
  );
}

function Tracks() {
  const period = orbitalPeriod(600);
  const x = d => 200 + d,
    y = d => 136 - d;
  return (
    <>
      <Label x={200} y={21}>
        Northbound crossings · 24.17° apart
      </Label>
      <Bar x={20} y={46} w={360} h={180} color={c.axis} opacity={0.05} />
      <Line d="M20 136H380M200 46V226" dash="4 5" />
      {[0, 1].map(i => {
        const color = i ? c.secondary : c.primary;
        const data = Array.from({ length: 361 }, (_, k) => subSatellitePoint(period * (i + k / 360)));
        const path = data
          .map(
            ({ lonDeg, latDeg }, j) =>
              (!j || Math.abs(data[j - 1].lonDeg - lonDeg) > 180 ? 'M' : 'L') + x(lonDeg) + ' ' + y(latDeg),
          )
          .join('');
        return (
          <g key={i}>
            <Line d={path} color={color} dash={i ? '6 4' : undefined} />
            <Dot x={x(data[0].lonDeg)} y={136} color={color} />
          </g>
        );
      })}
      {[-180, -90, 0, 90, 180].map(d => (
        <Label key={d} x={x(d)} y={250} size={13}>
          {d}°
        </Label>
      ))}
      <Label x={200} y={276}>
        Longitude · east positive
      </Label>
    </>
  );
}

function Radius() {
  return (
    <>
      <circle
        cx={122}
        cy={131}
        r={92}
        fill={c.secondary}
        fillOpacity={0.12}
        stroke={c.secondary}
        strokeWidth={2}
      />
      <circle cx={122} cy={131} r={101} fill="none" stroke={c.primary} strokeWidth={2} />
      <Line d="M122 131H223" color={c.ink} />
      <Dot x={122} y={131} r={4} color={c.ink} />
      <Dot x={223} y={131} />
      <Label x={252} y={82} anchor="start">
        Height
      </Label>
      <Label x={252} y={108} anchor="start">
        600 km
      </Label>
      <Line d="M218 122L246 101" />
      <Label x={252} y={173} anchor="start">
        One lap
      </Label>
      <Label x={252} y={199} anchor="start">
        96.69 min
      </Label>
      <Span x={122} end={223} y={283}>
        6,978.137 km
      </Span>
    </>
  );
}

function Mask() {
  return (
    <Graph
      x={[0, 5, 10, 15, 20]}
      y={[0, 5, 10, 15, 20, 25]}
      top="Footprint half-angle (°)"
      bottom="Minimum elevation (°)"
    >
      {(x, y) => {
        const py = a => y(footprint(600, a).centralAngleDeg);
        return (
          <>
            <Line
              d={Array.from({ length: 81 }, (_, i) => (i ? 'L' : 'M') + x(i / 4) + ' ' + py(i / 4)).join('')}
              color={c.primary}
              width={3}
            />
            {[0, 5, 10].map(a => (
              <Dot key={a} x={x(a)} y={py(a)} />
            ))}
          </>
        );
      }}
    </Graph>
  );
}

function Cross() {
  return (
    <Graph x={[0, 5, 10]} y={[4.6, 4.8, 5, 5.2, 5.4]} top="Elevation (°)" bottom="Seconds after first reading">
      {(x, y) => (
        <>
          <Line d={`M51 ${y(5)}H366`} color={c.accent} dash="5 4" />
          <Line d={`M51 ${y(4.8)}L366 ${y(5.2)}`} color={c.primary} width={3} />
          <Line d={`M${x(5)} ${y(5)}V171`} dash="4 4" />
          {[0, 5, 10].map(a => (
            <Dot key={a} x={x(a)} y={y(4.8 + a * 0.04)} open={a === 5} />
          ))}
        </>
      )}
    </Graph>
  );
}

function Gaps() {
  const x = h => 28 + h * 14.3;
  return (
    <>
      {[5, 10].map((maskDeg, i) => {
        const windows = findPasses(stations.highmoor, { maskDeg });
        const y = 46 + 72 * i;
        return (
          <g key={i}>
            <Label x={28} y={y - 15} anchor="start">
              {maskDeg}° · {windows.length} passes ·{' '}
              {(windows.reduce((s, p) => s + p.durationS, 0) / 60).toFixed(2)} min
            </Label>
            <Line d={`M28 ${y + 11}H372`} color={c.grid} />
            {windows.map(p => (
              <Bar
                key={p.start}
                x={x(p.start / 3600)}
                y={y}
                w={(14.3 * p.durationS) / 3600}
                h={22}
                color={i ? c.secondary : c.primary}
                opacity={0.75}
              />
            ))}
          </g>
        );
      })}
      <Ruler x={x} y={161} values={[0, 6, 12, 18, 24]} label="Hours from start" />
    </>
  );
}

function Slant() {
  return (
    <>
      <Line d="M23 174Q210 174 379 238" color={c.secondary} width={3} />
      <Line d="M42 174H378" dash="4 4" />
      <Line d="M42 94V174L351 147" color={c.primary} width={3} />
      <Dot x={42} y={174} color={c.secondary} />
      <Craft x={42} y={71} />
      <Craft x={351} y={125} />
      <Label x={99} y={88} anchor="start">
        Overhead · 600 km
      </Label>
      <Label x={211} y={132}>
        5° · 2,329 km
      </Label>
      <Label x={42} y={211} anchor="start">
        Station
      </Label>
    </>
  );
}

function Area() {
  const pass = findPasses(stations.highmoor).sort((a, b) => b.maxElevationDeg - a.maxElevationDeg)[0];
  const fixed = passLinkProfile(pass, stations.highmoor, { policy: 'fixed' });
  const start = fixed.samples.find(s => s.rateBps > 0).t;
  return (
    <Graph top="Rate (Mbit/s)" bottom="Seconds from rise" x={[0, 175, 350, 525, 700]} y={[0, 20, 40, 60]}>
      {(x, y) => (
        <>
          <Bar x={x(start)} y={y(50)} w={x(fixed.usableS) - x(0)} h={171 - y(50)} />
          <Line d={`M${x(fixed.geometricS)} 46V171`} color={c.accent} dash="4 4" />
          <Label x={x(310)} y={y(30)}>
            24.5 Gbit
          </Label>
        </>
      )}
    </Graph>
  );
}

export default {
  'local-rise': [240, Rise],
  'access-cap': [272, Cap],
  'track-seam': [295, Tracks],
  'lap-time': [302, Radius],
  'mask-radius': [240, Mask],
  'pass-cross': [240, Cross],
  'day-gaps': [230, Gaps],
  'slant-link': [251, Slant],
  'rate-area': [240, Area],
};
