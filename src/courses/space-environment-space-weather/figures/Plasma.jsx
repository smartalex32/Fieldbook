import React from 'react';
import { Arrow, c, Dot, EarthGlyph, Line, Mark, Span } from './parts.jsx';
import { Graph } from './plots.jsx';
import { debyeLength, lossCone, mirrorLatitude } from '../labs/models.js';

function Force() {
  return (
    <>
      {[60, 125, 190, 255, 320].map(x =>
        [45, 105, 165]
          .filter(y => x !== 320 || y !== 105)
          .map(y => (
            <g key={x + '-' + y} transform={'translate(' + x + ' ' + y + ')'}>
              <circle r="10" fill="none" stroke={c.axis} />
              <Line d="M-6 -6L6 6M-6 6L6 -6" />
            </g>
          )),
      )}
      <Mark x={17} y={21} anchor="start">
        Field into page
      </Mark>
      <Arrow x1={155} y1={135} x2={155} y2={33} color={c.accent} />
      <Mark x={173} y={25} anchor="start" fill={c.accent}>
        Force
      </Mark>
      <Arrow x1={155} y1={135} x2={355} y2={135} color={c.primary} />
      <Mark x={373} y={122} anchor="end" fill={c.primary}>
        Velocity
      </Mark>
      <Line d="M155 115h20v20" />
      <Dot x={155} y={135} r={10} color={c.ink} hollow />
      <Mark x={155} y={140}>
        +
      </Mark>
    </>
  );
}

const tau = 2 * Math.PI;
export function orbitPath(fn, n = 100) {
  return 'M' + Array.from({ length: n + 1 }, (_, i) => fn(i / n).join(' ')).join('L');
}

function Split() {
  return (
    <>
      <Line d="M188 115H351" dash="5 4" />
      <Arrow x1={351} y1={115} x2={365} y2={115} color={c.axis} head={9} />
      <Arrow x1={32} y1={115} x2={188} y2={115} color={c.secondary} />
      <Arrow x1={188} y1={115} x2={188} y2={25} color={c.accent} />
      <Arrow x1={32} y1={115} x2={188} y2={25} color={c.primary} />
      <Mark x={88} y={55} fill={c.primary}>
        Speed 1
      </Mark>
      <Mark x={207} y={55} anchor="start" fill={c.accent}>
        Across 0.5
      </Mark>
      <Mark x={123} y={137} fill={c.secondary}>
        Along 0.866
      </Mark>
      <Mark x={140} y={104}>
        30°
      </Mark>
      <Mark x={320} y={104}>
        Field
      </Mark>
      <Line d="M32 183H365" dash="5 4" />
      <Line
        d={orbitPath(t => [32 + 320 * t + 8 * Math.sin(3 * tau * t), 183 - 26 * Math.cos(3 * tau * t)])}
        color={c.primary}
        width={2.8}
      />
    </>
  );
}

function Cloud() {
  return (
    <>
      {[0, 1].map(i => (
        <g key={i} transform={'translate(' + (42 + i * 183) + ' 33)'}>
          {[
            [0, 16],
            [66, 0],
            [123, 21],
            [16, 76],
            [71, 62],
            [132, 91],
          ].map(([x, y], j) => {
            const positive = i === 0 ? j !== 2 && j !== 4 : j === 1 || j === 5;
            return (
              <g key={j} transform={'translate(' + x + ' ' + y + ')'}>
                <Dot x={0} y={0} r={13} color={positive ? c.primary : c.accent} hollow />
                <Mark x={0} y={5}>
                  {positive ? '+' : '−'}
                </Mark>
              </g>
            );
          })}
          <Mark x={64} y={130}>
            {i === 0 ? 'Local sum +2' : 'Local sum −2'}
          </Mark>
        </g>
      ))}
      <Line d="M199 10V173" dash="5 4" />
      <Span x={32} end={368} y={211}>
        Whole sample 6 − 6 = 0
      </Span>
    </>
  );
}

export function Helix({ width = 400, y = 76, pitch = 30, phase = 0.125, sign = 1 }) {
  const angle = (pitch * Math.PI) / 180;
  const r = 39 * Math.sin(angle);
  const end = width * 0.23;
  const side = width * 0.68;
  const run = pitch === 90 ? 0 : (width * 0.5 - 15) * Math.cos(angle);
  const turn = t => tau * sign * t;
  const edge = t => [end + r * Math.cos(turn(t)), y + r * Math.sin(turn(t))];
  const lateral = t => [side + run * (t - 0.5), y + r * Math.sin(turn(t))];
  const [a, b] = edge(phase),
    [x, z] = lateral(phase);
  return (
    <>
      <Line d={'M' + width * 0.4 + ' ' + y + 'H' + (width - 12)} dash="5 4" />
      <Line d={orbitPath(edge)} color={c.primary} width={2.5} />
      <Line d={orbitPath(lateral)} color={c.primary} width={2.5} />
      <Line d={'M' + end + ' ' + y + 'L' + a + ' ' + b} color={c.secondary} />
      {r > 10 && (
        <Arrow
          x1={a}
          y1={b}
          x2={a - sign * 20 * Math.sin(turn(phase))}
          y2={b + sign * 20 * Math.cos(turn(phase))}
          color={c.accent}
          head={6}
        />
      )}
      <Dot x={a} y={b} />
      <Dot x={x} y={z} />
    </>
  );
}

function Gyro() {
  return (
    <>
      <Mark x={92} y={20}>
        End view
      </Mark>
      <Mark x={272} y={20}>
        Side view
      </Mark>
      {[90, 30].map((pitch, i) => (
        <g key={pitch}>
          <Helix y={82 + 92 * i} pitch={pitch} />
          <Mark x={25} y={87 + 92 * i}>
            {pitch}°
          </Mark>
        </g>
      ))}
    </>
  );
}

function Period() {
  return (
    <>
      <Mark x={200} y={22}>
        10 keV proton in 100 nT
      </Mark>
      {[144, 72].map((r, i) => (
        <g key={r} transform={'translate(0 ' + (i * 105 + 83) + ')'}>
          <circle cx={69} r={r / 4} fill="none" stroke={c.primary} strokeWidth="2.5" />
          <Line d={'M69 0h' + r / 4} color={c.primary} />
          <Mark x={69} y={55}>
            {r} km
          </Mark>
          <Span x={145} end={368} y={-4}>
            One turn
          </Span>
          {[0, 1, 2, 3, 4].map(j => (
            <Dot key={j} x={145 + (223 * j) / 4} y={-4} r={3} />
          ))}
          <Mark x={145} y={22}>
            0 s
          </Mark>
          <Mark x={347} y={22}>
            0.656 s
          </Mark>
        </g>
      ))}
    </>
  );
}

function Squeeze() {
  return (
    <>
      {[-1, -0.5, 0, 0.5, 1].map(k => (
        <Line key={k} d={orbitPath(t => [22 + 356 * t, 105 + (k * 78) / (1 + 3 * t)])} color={c.axis} />
      ))}
      <Line
        d={orbitPath(
          t => [
            34 + 323 * t + 6 * Math.sin(tau * 9 * t),
            105 - (44 * Math.cos(tau * 9 * t)) / Math.sqrt(1 + 3 * t),
          ],
          300,
        )}
        color={c.primary}
        width={2.5}
      />
      <Arrow x1={95} y1={33} x2={320} y2={33} color={c.secondary} />
      <Mark x={209} y={21}>
        Stronger field
      </Mark>
      <Mark x={336} y={72}>
        4 × field
      </Mark>
      <Mark x={334} y={157}>
        2 × speed
      </Mark>
      <Mark x={100} y={203}>
        Across-field speed
      </Mark>
    </>
  );
}

export function Meridian({
  width = 400,
  shell = 4,
  latitude = mirrorLatitude(30),
  current = 0,
  lost = false,
  showRadii = false,
}) {
  const u = Math.min((width - 55) / (shell + 1), 102 / (shell * 0.39), 112);
  const x = width / 2 - ((shell - 1) * u) / 2;
  const y = 124;
  const foot = lossCone(shell, showRadii ? 0 : 100).footLatitudeDeg;
  const point = lat => {
    const a = (lat * Math.PI) / 180,
      r = u * shell * Math.cos(a) ** 2;
    return [x + r * Math.cos(a), y - r * Math.sin(a)];
  };
  const [a, b] = point(current);
  const arc = angle => orbitPath(t => point((2 * t - 1) * angle));
  return (
    <>
      <Line d={'M' + (x - u - 8) + ' 124H' + (x + shell * u + 12)} dash="5 4" />
      <Line d={arc(foot)} color={c.axis} width={2.2} />
      {!showRadii && <Line d={arc(latitude)} color={lost ? c.danger : c.primary} width={3} />}
      <EarthGlyph cx={x} cy={y} r={u} label="" />
      {showRadii ? (
        <>
          <Line d={'M' + x + ' 124L' + a + ' ' + b} color={c.accent} width={2.4} />
          <Dot x={x} y={y} r={3} color={c.ink} />
        </>
      ) : (
        [-1, 1].map(s => (
          <Dot
            key={s}
            x={point(latitude * s)[0]}
            y={point(latitude * s)[1]}
            color={lost ? c.danger : c.primary}
            hollow
          />
        ))
      )}
      <Dot x={a} y={b} color={c.accent} />
    </>
  );
}

function Cone() {
  const angle = lossCone(4).pitchDeg;
  const rise = 325 * Math.tan((angle * Math.PI) / 180);
  return (
    <>
      <path
        d={'M36 158L361 ' + (158 - rise) + 'v' + 2 * rise + 'Z'}
        fill={c.warning}
        fillOpacity=".34"
        stroke={c.warning}
      />
      <Line d="M36 158H383" dash="5 3" />
      <Arrow x1={36} y1={158} x2={270} y2={23} color={c.primary} />
      <Arrow x1={36} y1={158} x2={327} y2={158 - 291 * Math.tan(Math.PI / 36)} color={c.danger} head={6} />
      <Mark x={295} y={26} anchor="start">
        30°
      </Mark>
      <Mark x={282} y={109} fill={c.danger}>
        5° inside
      </Mark>
      <Mark x={194} y={207}>
        5.47° either side of the field
      </Mark>
    </>
  );
}

function Drift() {
  // The equatorial crossing of the half-size L = 4 meridian.
  const centre = 100 + 1.25 * Math.min(345 / 5, 102 / (4 * 0.39));
  return (
    <>
      <Mark x={101} y={23}>
        Bounce
      </Mark>
      <Mark x={296} y={23}>
        Westward drift
      </Mark>
      <g transform="translate(0 45) scale(.5)">
        <Meridian />
      </g>
      <ellipse cx={centre} cy={107} rx={25} ry={6} stroke={c.accent} strokeWidth={2.5} fill="none" />
      <Dot x={centre + 25} y={107} color={c.accent} />
      <Dot x={centre} y={107} color={c.primary} r={4} />
      {[-1, 1].map(s => (
        <Arrow
          key={s}
          x1={centre - 2}
          y1={107 + s * 11}
          x2={centre - 10}
          y2={107 + s * 32}
          color={c.primary}
          head={9}
        />
      ))}
      <Line d={`M${centre - 5} 113L128 172V181`} />
      <Mark x={116} y={203}>
        Guiding centre
      </Mark>
      <circle cx={296} cy={110} r={74} fill="none" stroke={c.primary} strokeWidth={3} />
      <EarthGlyph cx={296} cy={110} r={18.5} label="" />
      <Arrow head={14} x1={280} y1={36} x2={312} y2={36} color={c.primary} />
      <Span x={296} end={370} y={226}>
        25,484 km
      </Span>
    </>
  );
}

function Clocks() {
  return (
    <>
      {[0, 1].map(i => (
        <g key={i} transform={'translate(' + (103 + 194 * i) + ' 90)'}>
          <circle r="64" fill="none" stroke={c.axis} strokeWidth="2" />
          {Array.from({ length: i ? 60 : 12 }, (_, n) => (
            <g key={n} transform={'rotate(' + n * (i ? 6 : 30) + ')'}>
              <Line d="M0 -63v8" />
            </g>
          ))}
          <Arrow x1={0} y1={0} x2={0} y2={-50} color={c.primary} />
          <Mark x={0} y={29}>
            {i ? '63.53 s' : '0.143 s'}
          </Mark>
          <Mark x={0} y={90}>
            {i ? 'One drift' : 'One loop'}
          </Mark>
        </g>
      ))}
    </>
  );
}

export default {
  'sideways-force': [190, Force],
  'helix-split': [223, Split],
  'charge-cloud': [222, Cloud],
  'screen-length': [
    222,
    () => (
      <Graph
        x={[1, 2, 4, 6, 8, 9]}
        y={[0, 2, 4, 6, 8]}
        bottom="Millions of electrons per m³"
        top="Screening length (m)"
        line={v => debyeLength(v * 1e6, 1)}
        at={[1, 4, 9]}
      />
    ),
  ],
  'gyro-split': [218, Gyro],
  'gyro-time': [260, Period],
  'squeeze-field': [217, Squeeze],
  'mirror-latitude': [
    252,
    () => (
      <>
        <Meridian />
        <Mark x={200} y={20}>
          +33.2°
        </Mark>
        <Mark x={200} y={244}>
          −33.2°
        </Mark>
      </>
    ),
  ],
  'loss-angle': [218, Cone],
  'drift-ring': [238, Drift],
  'drift-ruler': [197, Clocks],
};
