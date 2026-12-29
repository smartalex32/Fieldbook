import React from 'react';
import { Bar, Arrow, Craft, Dish, Dot, Graph, Label, Line, Ruler, Span, c } from './parts.jsx';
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

function Edge() {
  const angle = footprint(600, 5).centralAngleDeg;
  const a = (angle * Math.PI) / 180;
  const r = 180,
    cy = 251,
    edge = 200 + r * Math.sin(a),
    h = cy - r * Math.cos(a);
  const satellite = cy - r * (1 + 600 / EARTH_RADIUS_KM);
  return (
    <>
      <path
        d="M20 251A180 180 0 0 1 380 251"
        stroke={c.axis}
        strokeWidth={2}
        fill={c.secondary}
        fillOpacity={0.06}
      />
      <Line d={`M${400 - edge} ${h}A180 180 0 0 1 ${edge} ${h}`} color={c.accent} width={6} />
      <Line d={`M200 ${satellite}V251L${edge} ${h}`} dash="5 5" />
      <Line d={`M200 ${satellite}L${edge} ${h}`} color={c.primary} width={3} />
      <Dot x={200} y={satellite} />
      <Dot x={200} y={251} color={c.ink} r={3} />
      <Line d="M200 194A57 57 0 0 1 219 197" color={c.primary} />
      <Label x={200} y={30}>
        Larkspur · 600 km
      </Label>
      <Label x={113} y={138}>
        Footprint
      </Label>
      <Line d="M126 119L156 81" color={c.accent} />
      <Label x={267} y={194}>
        19.42°
      </Label>
      <Line d="M219 188L231 182" />
      <Label x={200} y={281}>
        Earth’s centre
      </Label>
      <Label x={200} y={312}>
        View from the edge · enlarged
      </Label>
      <Line d="M37 368H365" dash="5 4" />
      <Line d="M37 368L365 339.3" color={c.primary} width={3} />
      <Dot x={37} y={368} />
      <Label x={205} y={339}>
        Sight line
      </Label>
      <Label x={331} y={360}>
        5°
      </Label>
      <Label x={205} y={394}>
        Local horizontal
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
            <Arrow
              x1={x(data[6].lonDeg)}
              y1={y(data[6].latDeg)}
              x2={x(data[27].lonDeg)}
              y2={y(data[27].latDeg)}
              color={color}
              head={12}
            />
            <Label x={i ? 136 : 240} y={122} color={color}>
              Lap {i + 1}
            </Label>
            <Dot x={x(data[0].lonDeg)} y={136} color={color} />
          </g>
        );
      })}
      <Label x={284} y={162}>
        Equator
      </Label>
      <Label x={284} y={85}>
        60° N
      </Label>
      <Label x={284} y={205}>
        60° S
      </Label>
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
    <g transform="translate(0 52)">
      <Label x={367} y={-25} anchor="end">
        Pass ends · {fixed.geometricS.toFixed(2)} s
      </Label>
      <Line d="M330 -16V36" dash="4 4" />
      <Graph top="Rate (Mbit/s)" bottom="Seconds from rise" x={[0, 175, 350, 525, 700]} y={[0, 20, 40, 60]}>
        {(x, y) => (
          <>
            <Bar x={x(start)} y={y(50)} w={x(fixed.usableS) - x(0)} h={171 - y(50)} />
            <Line d={`M${x(fixed.geometricS)} 36V171`} color={c.muted} dash="4 4" />
            <Span x={x(start)} end={x(start + fixed.usableS)} y={49}>
              {fixed.usableS} s
            </Span>
            <Label x={x(310)} y={y(30) + 6}>
              24.5 Gbit
            </Label>
          </>
        )}
      </Graph>
    </g>
  );
}

function LinkLedger() {
  const steps = [
    ['Radiated power', 10],
    ['Path loss', -178.07],
    ['Other losses', -3],
    ['Station gain / noise', 25],
    ['Boltzmann term', 228.6],
  ];
  const x = v => 256 + v * 1.16;
  let total = 0;
  return (
    <>
      <Label x={200} y={24}>
        Link at 5° · decibel steps
      </Label>
      {steps.map(([name, v], i) => {
        const from = total;
        total += v;
        const y = 51 + 46 * i;
        return (
          <g key={name}>
            <Label x={27} y={y} anchor="start">
              {name}
            </Label>
            <Label x={373} y={y} anchor="end">
              {v > 0 ? '+' : '−'}
              {Math.abs(v)}
            </Label>
            <Arrow
              x1={x(from)}
              x2={x(total)}
              y1={y + 15}
              y2={y + 15}
              head={Math.min(8, Math.abs(v) * 0.8)}
              color={v < 0 ? c.accent : c.primary}
            />
          </g>
        );
      })}
      <Label x={200} y={291}>
        Carrier to noise · {total.toFixed(2)} dBHz
      </Label>
      <Label x={200} y={326}>
        82.53 − 76.99 for rate = 5.54 dB
      </Label>
      <Label x={200} y={354}>
        5.54 − 4.40 required = 1.14 dB
      </Label>
      <Label x={200} y={392}>
        Margin · enlarged scale (dB)
      </Label>
      <Label x={30} y={424} anchor="start">
        Available · 1.14
      </Label>
      <Label x={371} y={424} anchor="end">
        Reserve · 3
      </Label>
      <Bar x={30} y={438} w={85 * 1.14} h={18} />
      <Line d="M285 431V465" dash="5 4" color={c.accent} width={3} />
      <Ruler x={v => 30 + 85 * v} y={470} values={[0, 1, 2, 3, 4]} label="" />
    </>
  );
}

export default {
  'local-rise': [240, Rise],
  'access-cap': [405, Edge],
  'track-seam': [295, Tracks],
  'lap-time': [302, Radius],
  'mask-radius': [240, Mask],
  'pass-cross': [240, Cross],
  'day-gaps': [230, Gaps],
  'slant-link': [251, Slant],
  'link-ledger': [512, LinkLedger],
  'rate-area': [295, Area],
};
