import React, { useId, useMemo, useState } from 'react';
import { HaloLabel, svgColors } from '../../../components/lab/FigureKit.jsx';
import { ChipToggle, ControlGroup, LabInstrument, PlaybackBar, PlotStage, usePlayback } from '../../../components/lab/LabBench.jsx';
import { Axes, Legend, Metrics, Slider, color, fixed } from '../../../components/lab/PlotKit.jsx';
import {
  conicState, EARTH_RADIUS, keplerState, maximumDrawnAnomaly, MU, norm, orbitPath,
  period, perifocalToInertial, projectOrbit, RAD, specificEnergy, wrapSigned,
} from './orbit-model.js';

const degrees = value => Math.round(value) + '°';
const km = value => value.toLocaleString('en-GB') + ' km';

// Signed depth toward the orthographic viewer matching projectOrbit(vector, azimuth, elevation).
function cameraDepth([x, y, z], azimuth, elevation) {
  const c = Math.cos(-azimuth);
  const s = Math.sin(-azimuth);
  const yRot = s * x + c * y;
  return yRot * Math.cos(elevation) + z * Math.sin(elevation);
}

// Split a 3D polyline into SVG path segments where keep(depth) is true, interpolating zero-crossings.
function buildDepthPath(vectors, project, depthOf, keep) {
  const segments = [];
  let current = [];
  for (let i = 0; i < vectors.length; i++) {
    const v = vectors[i];
    const d = depthOf(v);
    const inside = keep(d);
    if (i > 0) {
      const prev = vectors[i - 1];
      const prevD = depthOf(prev);
      const prevInside = keep(prevD);
      if (inside !== prevInside) {
        const t = prevD === d ? 0.5 : prevD / (prevD - d);
        const cross = [
          prev[0] + t * (v[0] - prev[0]),
          prev[1] + t * (v[1] - prev[1]),
          prev[2] + t * (v[2] - prev[2]),
        ];
        const pt = project(cross);
        if (prevInside) {
          current.push(pt);
          if (current.length > 1) segments.push(current);
          current = [];
        } else {
          current = [pt];
        }
      }
    }
    if (inside) current.push(project(v));
  }
  if (current.length > 1) segments.push(current);
  return segments
    .map(seg => 'M ' + seg.map(([px, py]) => `${px.toFixed(1)} ${py.toFixed(1)}`).join(' L '))
    .join(' ');
}

function arrowHead(x, y, angle, size = 7) {
  const back = size * 0.85;
  const spread = 0.45;
  const x1 = x - back * Math.cos(angle - spread);
  const y1 = y - back * Math.sin(angle - spread);
  const x2 = x - back * Math.cos(angle + spread);
  const y2 = y - back * Math.sin(angle + spread);
  return `${x.toFixed(1)},${y.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
}

function diamondPath(cx, cy, r = 4.2) {
  return `M ${cx.toFixed(1)} ${(cy - r).toFixed(1)} L ${(cx + r).toFixed(1)} ${cy.toFixed(1)} L ${cx.toFixed(1)} ${(cy + r).toFixed(1)} L ${(cx - r).toFixed(1)} ${cy.toFixed(1)} Z`;
}

export default function OrbitElementsLab({ spatial = true }) {
  const clipId = useId();
  const [periapsis, setPeriapsis] = useState(7000);
  const [eccentricity, setEccentricity] = useState(0.2);
  const [inclination, setInclination] = useState(55);
  const [raan, setRaan] = useState(35);
  const [argument, setArgument] = useState(25);
  const [phase, setPhase] = useState(45);
  const [azimuth, setAzimuth] = useState(220);
  const [elevation, setElevation] = useState(30);
  const [playing, setPlaying] = useState(false);
  const [showSweep, setShowSweep] = useState(false);

  const elements = useMemo(() => ({
    periapsis: periapsis * 1000,
    eccentricity,
    inclination: spatial ? inclination * RAD : 0,
    raan: spatial ? raan * RAD : 0,
    argument: spatial ? argument * RAD : 0,
  }), [periapsis, eccentricity, inclination, raan, argument, spatial]);

  const maxPhase = Math.floor(maximumDrawnAnomaly(eccentricity) / RAD + 1e-10);
  const displayedPhase = Math.max(-maxPhase, Math.min(maxPhase, phase));

  usePlayback({
    playing,
    onTick(dt) {
      setPhase(prev => {
        const clamped = Math.max(-maxPhase, Math.min(maxPhase, prev));
        const nu = clamped * RAD;
        if (eccentricity < 1) {
          const factor = (1 + eccentricity * Math.cos(nu)) ** 2 / Math.max(0.08, (1 - eccentricity ** 2) ** 1.5);
          const rateDegPerSec = Math.min(240, 36 * factor);
          let next = clamped + rateDegPerSec * dt;
          if (next > maxPhase) next -= 360;
          return next;
        }
        const openFactor = (1 + eccentricity * Math.cos(nu)) ** 2 / (1 + eccentricity) ** 2;
        const rateDegPerSec = Math.max(10, 42 * openFactor);
        let next = clamped + rateDegPerSec * dt;
        if (next > maxPhase) next = -maxPhase;
        return next;
      });
    },
  });

  const track = useMemo(() => orbitPath(elements), [elements]);
  const { position, velocity } = conicState(elements, displayedPhase * RAD);
  const limit = 1.12 * Math.max(...track.map(norm)) / 1000;
  const earthRadiusKm = EARTH_RADIUS / 1000;
  const domain = [-limit, limit];
  const tickStep = Math.max(2000, Math.floor((limit * 0.85) / 1000) * 1000);
  const ticks = [-tickStep, 0, tickStep];

  const azRad = azimuth * RAD;
  const elRad = elevation * RAD;
  const projection = vector => spatial ? projectOrbit(vector, azRad, elRad) : vector;
  const depthOf = vector => spatial ? cameraDepth(vector, azRad, elRad) : 1;

  const category = eccentricity === 0 ? 'Circular'
    : eccentricity < 1 ? 'Elliptic' : eccentricity === 1 ? 'Parabolic' : 'Hyperbolic';
  const conicTone = eccentricity === 0 ? 'success'
    : eccentricity < 1 ? 'primary' : eccentricity === 1 ? 'signal' : 'danger';
  const semimajor = elements.periapsis / (1 - eccentricity);
  const energyMj = specificEnergy({ position, velocity }) / 1e6;
  const speedKmS = norm(velocity) / 1000;
  const escapeKmS = Math.sqrt(2 * MU / norm(position)) / 1000;

  // Equal-time sweep wedge (Kepler's 2nd law: deltaT = T / 20 behind current state).
  const sweepVectors = useMemo(() => {
    if (!showSweep || eccentricity >= 1) return null;
    const nu = displayedPhase * RAD;
    const sinE = Math.sqrt(1 - eccentricity ** 2) * Math.sin(nu) / (1 + eccentricity * Math.cos(nu));
    const cosE = (eccentricity + Math.cos(nu)) / (1 + eccentricity * Math.cos(nu));
    const E0 = Math.atan2(sinE, cosE);
    const M0 = wrapSigned(E0 - eccentricity * Math.sin(E0));
    const orbitPeriod = period(semimajor);
    const dt = orbitPeriod / 20;
    const steps = 18;
    return Array.from({ length: steps + 1 }, (_, i) =>
      keplerState(elements, -dt * (1 - i / steps), M0).position,
    );
  }, [showSweep, eccentricity, displayedPhase, semimajor, elements]);

  // Hyperbolic asymptotes in inertial frame (clipped to plot bounds in SVG).
  const asymptotes = useMemo(() => {
    if (eccentricity <= 1) return [];
    const absA = elements.periapsis / (eccentricity - 1);
    const center = perifocalToInertial([absA * eccentricity, 0, 0], elements);
    const cosInf = -1 / eccentricity;
    const sinInf = Math.sqrt(1 - cosInf ** 2);
    const span = limit * 1000 * 3.5;
    return [1, -1].map(sign => {
      const dir = perifocalToInertial([cosInf, sign * sinInf, 0], elements);
      return [
        center.map((c, i) => c - dir[i] * span * 0.4),
        center.map((c, i) => c + dir[i] * span),
      ];
    });
  }, [eccentricity, elements, limit]);

  // Ascending node on the orbit (when defined).
  const hasNode = spatial && inclination > 0 && inclination < 180;
  const ascendingNodeInfo = useMemo(() => {
    if (!hasNode) return null;
    const p = elements.periapsis * (1 + eccentricity);
    const denom = 1 + eccentricity * Math.cos(-elements.argument);
    const dir = [Math.cos(elements.raan), Math.sin(elements.raan), 0];
    if (denom > 0.05) {
      const rNode = p / denom;
      if (rNode <= limit * 960) {
        return {
          onOrbit: true,
          point: dir.map(c => c * rNode),
          rayEnd: dir.map(c => c * Math.min(limit * 880, Math.max(rNode, limit * 720))),
          oppEnd: dir.map(c => -c * limit * 720),
        };
      }
    }
    return {
      onOrbit: false,
      point: dir.map(c => c * limit * 760),
      rayEnd: dir.map(c => c * limit * 760),
      oppEnd: dir.map(c => -c * limit * 720),
    };
  }, [hasNode, elements, eccentricity, limit]);

  function handleStep() {
    setPlaying(false);
    setPhase(prev => {
      const clamped = Math.max(-maxPhase, Math.min(maxPhase, prev));
      let next = Math.round(clamped + 15);
      if (next > maxPhase) next = eccentricity < 1 ? next - 360 : -maxPhase;
      return next;
    });
  }

  function handleResetPlayback() {
    setPlaying(false);
    setPhase(Math.max(-maxPhase, Math.min(maxPhase, 45)));
  }

  const periapsisVec = conicState(elements, 0).position;
  const apoapsisVec = eccentricity > 0.005 && eccentricity < 1 ? conicState(elements, Math.PI).position : null;

  return (
    <LabInstrument>
      <PlotStage
        formula="ε = v²/2 − μ/r"
        status={category.toUpperCase()}
        tone={conicTone}
        captionLeft={spatial ? 'Orthographic ECI view · camera preserves inertial state' : 'Perifocal plane · focus at Earth centre'}
        captionRight={`rₚ = ${km(periapsis)} · e = ${fixed(eccentricity, 2)} · ν = ${degrees(displayedPhase)}`}
      >
        <Axes
          label={spatial ? 'Three-dimensional Earth orbit in an orthographic view' : 'Two-dimensional orbit path with Earth at the attracting focus'}
          xLabel={spatial ? 'Projected X (km)' : 'Perifocal x (km)'}
          yLabel={spatial ? 'Projected Y (km)' : 'Perifocal y (km)'}
          xTicks={ticks}
          yTicks={ticks}
          xDomain={domain}
          yDomain={domain}
          square
          fitContainer
        >
          {(x, y, top, bottom, left, right) => {
            const point = vector => {
              const [horizontal, vertical] = projection(vector);
              return [x(horizontal / 1000), y(vertical / 1000)];
            };
            const cx = x(0);
            const cy = y(0);
            const earthR = Math.max(4, x(earthRadiusKm) - x(0));
            const [px, py] = point(position);
            const trackPoints = track.map(vector => point(vector).map(n => n.toFixed(1)).join(',')).join(' ');

            // Equatorial reference ring (radius = 0.78 * limit) split into back and front arcs.
            const eqRadius = limit * 780;
            const eqVectors = Array.from({ length: 97 }, (_, index) => {
              const angle = index * Math.PI / 48;
              return [eqRadius * Math.cos(angle), eqRadius * Math.sin(angle), 0];
            });
            const eqBackPath = spatial ? buildDepthPath(eqVectors, point, depthOf, d => d < 0) : '';
            const eqFrontPath = spatial ? buildDepthPath(eqVectors, point, depthOf, d => d >= 0) : '';
            const eqFullPath = spatial
              ? 'M ' + eqVectors.map(v => point(v).map(n => n.toFixed(1)).join(' ')).join(' L ') + ' Z'
              : '';

            // Front orbit arc (drawn over Earth disc so Earth genuinely occludes the back arc).
            const frontOrbitPath = spatial ? buildDepthPath(track, point, depthOf, d => d >= 0) : '';

            // Velocity vector arrow scaled visibly relative to local circular speed.
            const vCirc = Math.sqrt(MU / norm(position));
            const [vTipRawX, vTipRawY] = point(position.map((c, i) => c + velocity[i] * 400));
            const vDx = vTipRawX - px;
            const vDy = vTipRawY - py;
            const vProjLen = Math.hypot(vDx, vDy);
            const plotSide = right - left;
            const desiredVLen = Math.min(plotSide * 0.2, Math.max(14, (norm(velocity) / vCirc) * plotSide * 0.12));
            const vScale = vProjLen > 0.5 ? desiredVLen / vProjLen : 0;
            const vx = px + vDx * vScale;
            const vy = py + vDy * vScale;
            const vAngle = Math.atan2(vy - py, vx - px);

            const [pX, pY] = point(periapsisVec);
            const apoPt = apoapsisVec ? point(apoapsisVec) : null;
            const nodePt = ascendingNodeInfo ? point(ascendingNodeInfo.point) : null;
            const nodeRayEnd = ascendingNodeInfo ? point(ascendingNodeInfo.rayEnd) : null;
            const nodeOppEnd = ascendingNodeInfo ? point(ascendingNodeInfo.oppEnd) : null;

            // Place ECI triad in top-left corner unless markers crowd it, then pick clearest corner.
            const cornerPadX = 44;
            const cornerPadY = 40;
            const gizmoCandidates = [
              [left + cornerPadX, top + cornerPadY],
              [left + cornerPadX, bottom - cornerPadY],
              [right - cornerPadX, top + cornerPadY],
              [right - cornerPadX, bottom - cornerPadY],
            ];
            const gizmoAvoidPts = [
              [px, py],
              [vx, vy],
              [pX, pY],
              ...(apoPt ? [apoPt] : []),
              ...(nodePt ? [nodePt] : []),
            ];
            const clearance = ([gx, gy]) => Math.min(...gizmoAvoidPts.map(([ox, oy]) => Math.hypot(ox - gx, oy - gy)));
            let [gizmoCx, gizmoCy] = gizmoCandidates[0];
            let bestClearance = clearance(gizmoCandidates[0]);
            if (bestClearance < 72) {
              for (let i = 1; i < gizmoCandidates.length; i += 1) {
                const candidateClear = clearance(gizmoCandidates[i]);
                if (candidateClear > bestClearance) {
                  bestClearance = candidateClear;
                  [gizmoCx, gizmoCy] = gizmoCandidates[i];
                }
              }
            }
            const gizmoLen = 22;
            const eciAxes = spatial ? [
              { vec: [1, 0, 0], label: '+X̂ ♈' },
              { vec: [0, 1, 0], label: '+Ŷ' },
              { vec: [0, 0, 1], label: '+Ẑ' },
            ].map(axis => {
              const [pxRaw, pyRaw] = projection(axis.vec);
              const ax = gizmoCx + pxRaw * gizmoLen;
              const ay = gizmoCy - pyRaw * gizmoLen;
              const len = Math.hypot(ax - gizmoCx, ay - gizmoCy);
              const angle = Math.atan2(ay - gizmoCy, ax - gizmoCx);
              return { ...axis, ax, ay, len, angle };
            }) : [];

            const sweepPath = sweepVectors
              ? `M ${cx.toFixed(1)} ${cy.toFixed(1)} ` + sweepVectors.map(v => {
                const [sx, sy] = point(v);
                return `L ${sx.toFixed(1)} ${sy.toFixed(1)}`;
              }).join(' ') + ' Z'
              : null;

            const plotClip = `${clipId}-plot`;
            const earthClip = `${clipId}-earth`;

            return (
              <>
                <defs>
                  <clipPath id={plotClip}>
                    <rect x={left} y={top} width={right - left} height={bottom - top} />
                  </clipPath>
                  <clipPath id={earthClip}>
                    <circle cx={cx} cy={cy} r={earthR} />
                  </clipPath>
                </defs>

                <g clipPath={`url(#${plotClip})`}>
                  {/* Equatorial reference plane disc + back rim */}
                  {spatial && (
                    <>
                      <path d={eqFullPath} fill={svgColors.secondary} fillOpacity="0.05" stroke="none" />
                      {eqBackPath && (
                        <path d={eqBackPath} fill="none" stroke={svgColors.muted} strokeWidth="1" strokeDasharray="3 4" strokeOpacity="0.55" />
                      )}
                    </>
                  )}

                  {/* Hyperbolic asymptotes */}
                  {asymptotes.map(([start, end], idx) => {
                    const [x1, y1] = point(start);
                    const [x2, y2] = point(end);
                    return (
                      <line
                        key={idx}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={svgColors.danger}
                        strokeWidth="1.2"
                        strokeDasharray="5 4"
                        strokeOpacity="0.6"
                      />
                    );
                  })}

                  {/* Equal-time Kepler 2nd-law sweep wedge */}
                  {sweepPath && (
                    <path
                      d={sweepPath}
                      fill="var(--lab-wave)"
                      fillOpacity="0.16"
                      stroke="var(--lab-wave)"
                      strokeWidth="1"
                      strokeOpacity="0.45"
                    />
                  )}

                  {/*
                    Primary orbit <polyline> — MUST stay the LAST <polyline> inside this SVG.
                    In 3D view it sits behind Earth at reduced opacity so Earth genuinely occludes
                    the back arc while the crisp front <path> renders over Earth below.
                  */}
                  <polyline
                    points={trackPoints}
                    fill="none"
                    stroke="var(--lab-wave)"
                    strokeWidth={spatial ? 2.1 : 2.5}
                    strokeOpacity={spatial ? 0.45 : 1}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Shaded Earth disc */}
                  <g>
                    <circle cx={cx} cy={cy} r={earthR} fill={svgColors.surfaceMuted} stroke={color.teal} strokeWidth="1.6" />
                    <g clipPath={`url(#${earthClip})`}>
                      <rect x={cx} y={cy - earthR} width={earthR} height={earthR * 2} fill={svgColors.ink} opacity="0.1" />
                      <ellipse cx={cx} cy={cy} rx={earthR} ry={earthR * 0.34} fill="none" stroke={color.teal} strokeWidth="0.9" opacity="0.45" />
                      {spatial && (
                        <path
                          d={buildDepthPath(track, point, depthOf, d => d < 0)}
                          fill="none"
                          stroke="var(--lab-wave)"
                          strokeWidth="1.4"
                          strokeDasharray="3 3"
                          strokeOpacity="0.32"
                        />
                      )}
                    </g>
                    {earthR >= 18 && (
                      <HaloLabel x={cx} y={cy + 3.5} size={earthR < 24 ? 10 : 11} weight={650} fill={svgColors.ink} halo={svgColors.surfaceMuted}>
                        Earth
                      </HaloLabel>
                    )}
                  </g>

                  {/* Front equatorial rim */}
                  {spatial && eqFrontPath && (
                    <path d={eqFrontPath} fill="none" stroke={svgColors.muted} strokeWidth="1.15" strokeDasharray="4 3" strokeOpacity="0.78" />
                  )}

                  {/* ECI triad corner gizmo */}
                  {spatial && (
                    <g>
                      <circle cx={gizmoCx} cy={gizmoCy} r="2" fill={svgColors.axis} />
                      {eciAxes.map(({ label, ax, ay, len, angle }, idx) => {
                        if (len <= 6) return null;
                        // Avoid label overlap if two projected triad axes align closely, and clamp inside plot box.
                        const nearPrev = eciAxes.slice(0, idx).some(prev => prev.len > 6 && Math.hypot(prev.ax - ax, prev.ay - ay) < 12);
                        const lx = Math.max(left + 22, Math.min(right - 22, ax + Math.cos(angle) * 12));
                        const ly = Math.max(top + 12, Math.min(bottom - 10, ay + Math.sin(angle) * 12 + 3 + (nearPrev ? 11 : 0)));
                        return (
                          <g key={label}>
                            <line x1={gizmoCx} y1={gizmoCy} x2={ax} y2={ay} stroke={svgColors.axis} strokeWidth="1.25" />
                            <polygon points={arrowHead(ax, ay, angle, 5)} fill={svgColors.muted} />
                            <HaloLabel
                              x={lx}
                              y={ly}
                              size={10}
                              mono
                              weight={600}
                              fill={svgColors.muted}
                              halo="var(--lab-plot)"
                              strokeWidth={3}
                            >
                              {label}
                            </HaloLabel>
                          </g>
                        );
                      })}
                    </g>
                  )}

                  {/* Line of nodes and ascending node marker */}
                  {ascendingNodeInfo && nodeRayEnd && nodeOppEnd && nodePt && (
                    <g>
                      <line
                        x1={nodeOppEnd[0]}
                        y1={nodeOppEnd[1]}
                        x2={nodeRayEnd[0]}
                        y2={nodeRayEnd[1]}
                        stroke={color.teal}
                        strokeDasharray="5 3"
                        strokeWidth="1.4"
                        strokeOpacity="0.85"
                      />
                      <path d={diamondPath(nodePt[0], nodePt[1], 4)} fill={color.teal} stroke="var(--lab-plot)" strokeWidth="1.2" />
                      <HaloLabel
                        x={nodePt[0] + (nodePt[0] >= cx ? 9 : -9)}
                        y={nodePt[1] - 6}
                        anchor={nodePt[0] >= cx ? 'start' : 'end'}
                        size={11}
                        mono
                        weight={700}
                        fill={color.teal}
                        halo="var(--lab-plot)"
                      >
                        ☊
                      </HaloLabel>
                    </g>
                  )}

                  {/* Front-hemisphere orbit arc drawn cleanly over Earth */}
                  {spatial && frontOrbitPath && (
                    <path
                      d={frontOrbitPath}
                      fill="none"
                      stroke="var(--lab-wave)"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Periapsis and apoapsis markers */}
                  {eccentricity > 0.005 && (
                    <g>
                      <path d={diamondPath(pX, pY, 3.6)} fill="var(--lab-wave)" stroke="var(--lab-plot)" strokeWidth="1.2" />
                      <HaloLabel
                        x={pX + (pX >= cx ? 9 : -9)}
                        y={pY + (pY >= cy ? 11 : -6)}
                        anchor={pX >= cx ? 'start' : 'end'}
                        size={10}
                        mono
                        weight={700}
                        fill="var(--lab-wave)"
                        halo="var(--lab-plot)"
                      >
                        P
                      </HaloLabel>
                    </g>
                  )}
                  {apoPt && (
                    <g>
                      <path d={diamondPath(apoPt[0], apoPt[1], 3.6)} fill={svgColors.muted} stroke="var(--lab-plot)" strokeWidth="1.2" />
                      <HaloLabel
                        x={apoPt[0] + (apoPt[0] >= cx ? 9 : -9)}
                        y={apoPt[1] + (apoPt[1] >= cy ? 11 : -6)}
                        anchor={apoPt[0] >= cx ? 'start' : 'end'}
                        size={10}
                        mono
                        weight={700}
                        fill={svgColors.muted}
                        halo="var(--lab-plot)"
                      >
                        A
                      </HaloLabel>
                    </g>
                  )}

                  {/* Live position vector r */}
                  <line
                    x1={cx}
                    y1={cy}
                    x2={px}
                    y2={py}
                    stroke={svgColors.muted}
                    strokeWidth="1.35"
                    strokeDasharray="3 3"
                  />

                  {/* Live tangent velocity vector v */}
                  {vProjLen > 0.5 && (
                    <g>
                      <line
                        x1={px}
                        y1={py}
                        x2={vx - Math.cos(vAngle) * 4.5}
                        y2={vy - Math.sin(vAngle) * 4.5}
                        stroke="var(--lab-signal)"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                      />
                      <polygon points={arrowHead(vx, vy, vAngle, 7)} fill="var(--lab-signal)" />
                      <HaloLabel
                        x={Math.max(left + 8, Math.min(right - 8, vx + Math.cos(vAngle) * 10))}
                        y={Math.max(top + 12, Math.min(bottom - 6, vy + Math.sin(vAngle) * 10 + 3))}
                        size={10.5}
                        mono
                        weight={700}
                        fill="var(--lab-signal-ink)"
                        halo="var(--lab-plot)"
                      >
                        v
                      </HaloLabel>
                    </g>
                  )}

                  {/* Spacecraft marker */}
                  <circle cx={px} cy={py} r="4.8" fill="var(--lab-wave)" stroke="var(--lab-plot)" strokeWidth="1.8" />
                </g>
              </>
            );
          }}
        </Axes>
      </PlotStage>

      <PlaybackBar
        playing={playing}
        onTogglePlay={() => setPlaying(value => !value)}
        onStep={handleStep}
        onReset={handleResetPlayback}
        stepLabel="+15°"
        readout={`ν = ${degrees(displayedPhase)} · v = ${fixed(speedKmS, 2)} km/s`}
      />

      <Legend items={[
        ['Orbit path', 'var(--lab-wave)', 'solid'],
        ['Velocity v', 'var(--lab-signal)', 'solid'],
        ['Earth', color.teal, 'dot'],
        ...(spatial ? [
          ['Equatorial plane', color.muted, 'dashed'],
          ['Line of nodes (☊)', color.teal, 'dashed'],
        ] : []),
        ...(eccentricity > 1 ? [['Hyperbolic asymptotes', 'var(--lab-danger)', 'dashed']] : []),
      ]} />

      <div className="lab-controls">
        <ControlGroup title="Orbit shape">
          <Slider name="Periapsis radius" value={periapsis} min={6500} max={14000} step={100} format={km} onChange={setPeriapsis} />
          <Slider name="Eccentricity" value={eccentricity} min={0} max={1.6} step={0.01} format={value => fixed(value, 2)} onChange={setEccentricity} />
          <Slider name="True anomaly" value={displayedPhase} min={-maxPhase} max={maxPhase} format={degrees} onChange={value => { setPlaying(false); setPhase(value); }} />
          {eccentricity < 1 && (
            <ChipToggle label="Equal-area sweep (T/20)" checked={showSweep} onChange={setShowSweep} />
          )}
        </ControlGroup>

        {spatial && (
          <ControlGroup title="Orientation (3D)">
            <Slider name="Inclination" value={inclination} min={0} max={180} format={degrees} onChange={setInclination} />
            <Slider name="RAAN" value={raan} min={0} max={360} format={degrees} onChange={setRaan} />
            <Slider name="Argument of periapsis" value={argument} min={0} max={360} format={degrees} onChange={setArgument} />
          </ControlGroup>
        )}

        {spatial && (
          <ControlGroup title="Camera">
            <Slider name="Camera azimuth" value={azimuth} min={0} max={360} format={degrees} onChange={setAzimuth} />
            <Slider name="Camera elevation" value={elevation} min={-90} max={90} format={degrees} onChange={setElevation} />
          </ControlGroup>
        )}
      </div>

      <Metrics items={[
        ['Conic', category, conicTone],
        ['Radius', km(Math.round(norm(position) / 1000))],
        ['Speed', fixed(speedKmS, 3) + ' km/s', speedKmS >= escapeKmS ? 'danger' : 'primary'],
        ['Specific energy', fixed(energyMj, 2) + ' MJ/kg', energyMj < -1e-4 ? 'primary' : energyMj > 1e-4 ? 'danger' : 'signal'],
        eccentricity < 1
          ? ['Apoapsis radius', km(Math.round(semimajor * (1 + eccentricity) / 1000))]
          : ['Drawing limit', km(4 * periapsis), 'signal'],
        ['Period', eccentricity < 1 ? fixed(period(semimajor) / 60) + ' min' : 'Open path', eccentricity < 1 ? undefined : 'signal'],
        ['Escape speed here', fixed(escapeKmS, 3) + ' km/s'],
        ['Inertial position x, y, z', position.map(value => fixed(value / 1000, 1)).join(', ') + ' km'],
        ['Inertial velocity x, y, z', velocity.map(value => fixed(value / 1000, 3)).join(', ') + ' km/s'],
      ]} />

      {eccentricity >= 1 && (
        <p className="lab-caption">
          Open paths extend beyond the plot along the dashed asymptotes and have no apoapsis. A rounded energy of 0.00 MJ/kg at the parabolic threshold represents zero.
        </p>
      )}
    </LabInstrument>
  );
}
