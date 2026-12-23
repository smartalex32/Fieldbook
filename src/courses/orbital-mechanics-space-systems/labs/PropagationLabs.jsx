import React, { useId, useMemo, useState } from 'react';
import { Arrow, EarthGlyph, HaloLabel, svgColors } from '../../../components/lab/FigureKit.jsx';
import { ChipToggle, ControlGroup, LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Axes, Legend, Metrics, Slider, color, fixed } from '../../../components/lab/PlotKit.jsx';
import {
  conicState, dragAcceleration, EARTH_RADIUS, integrate, j2Acceleration, keplerState, MU,
  nodalRate, norm, orbitPath, period, RAD, SOLAR_PRESSURE, specificEnergy, subtract,
} from './orbit-model.js';

function formatDistance(meters) {
  const abs = Math.abs(meters);
  if (abs >= 1000) return fixed(meters / 1000, 2) + ' km';
  if (abs >= 10) return fixed(meters, 1) + ' m';
  return fixed(meters, 3) + ' m';
}

function niceTopValue(max) {
  const safe = Math.max(0.001, max);
  const mag = 10 ** Math.floor(Math.log10(safe));
  return Math.ceil(safe / mag) * mag;
}

function SeparationPlot({ samples, label }) {
  const clipId = useId();
  const end = samples.at(-1).elapsed / 60;
  const maxMeters = Math.max(...samples.map(item => item.separation));
  const maximumKm = maxMeters >= 2000;
  const divisor = maximumKm ? 1000 : 1;
  const topValue = niceTopValue(maxMeters / divisor);
  const finalItem = samples.at(-1);

  return (
    <Axes
      label={label}
      xLabel="Elapsed time (min)"
      yLabel={maximumKm ? 'Separation (km)' : 'Separation (m)'}
      yUnit={maximumKm ? 'Separation (km)' : 'Separation (m)'}
      xDomain={[0, end]}
      yDomain={[0, topValue]}
      xTicks={[0, ...[0.25, 0.5, 0.75, 1].map(fraction => Math.floor(end * fraction))]}
      yTicks={[0, ...[0.5, 1].map(fraction => Number((topValue * fraction).toPrecision(3)))]}
      fitContainer
      height={254}
    >
      {(x, y, top, bottom, left, right) => {
        const coords = samples.map(item => [x(item.elapsed / 60), y(item.separation / divisor)]);
        const linePts = coords.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(' ');
        const areaPath = coords.length > 1
          ? `M ${coords[0][0].toFixed(1)} ${bottom.toFixed(1)} `
            + coords.map(([px, py]) => `L ${px.toFixed(1)} ${py.toFixed(1)}`).join(' ')
            + ` L ${coords.at(-1)[0].toFixed(1)} ${bottom.toFixed(1)} Z`
          : '';
        const [endX, endY] = coords.at(-1);

        return (
          <>
            <defs>
              <clipPath id={clipId}>
                <rect x={left} y={top} width={right - left} height={bottom - top} />
              </clipPath>
            </defs>
            <g clipPath={`url(#${clipId})`}>
              {areaPath && <path d={areaPath} fill="var(--lab-wave)" fillOpacity="0.11" />}
              <polyline
                fill="none"
                stroke="var(--lab-wave)"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={linePts}
              />
              <circle cx={endX} cy={endY} r="4.2" fill="var(--lab-wave)" stroke="var(--lab-plot)" strokeWidth="1.6" />
              <HaloLabel
                x={Math.min(right - 4, endX - 6)}
                y={Math.max(top + 14, endY - 8)}
                anchor="end"
                size={10}
                mono
                weight={650}
                fill="var(--lab-wave)"
                halo="var(--lab-plot)"
              >
                {formatDistance(finalItem.separation)}
              </HaloLabel>
            </g>
          </>
        );
      }}
    </Axes>
  );
}

function PhaseErrorSchematic({ elements, rk4Samples, finalSep }) {
  const orbit = useMemo(() => orbitPath(elements, 144), [elements]);
  const a = elements.periapsis / (1 - elements.eccentricity);
  const rp = elements.periapsis;
  const ra = a * (1 + elements.eccentricity);
  const halfSpan = (rp + ra) / 2;
  const centerXWorld = (rp - ra) / 2; // focus is at (0,0); ellipse center is at (-a*e, 0)

  const scale = 92 / Math.max(halfSpan, 1);
  const mapPt = ([wx, wy]) => [
    180 + (wx - centerXWorld) * scale,
    120 - wy * scale,
  ];

  const [fx, fy] = mapPt([0, 0]);
  const earthR = Math.max(12, Math.min(26, EARTH_RADIUS * scale));
  const [px, py] = mapPt([rp, 0]);
  const [ax, ay] = mapPt([-ra, 0]);

  const ellipsePath = 'M ' + orbit.map(p => mapPt(p).map(n => n.toFixed(1)).join(' ')).join(' L ') + ' Z';

  // Keep step dots readable across the entire slider range.
  const stride = Math.max(1, Math.ceil(rk4Samples.length / 44));
  const stepPoints = rk4Samples.filter((_, i) => i % stride === 0 || i === rk4Samples.length - 1);

  // First step chord near periapsis vs mid-orbit step chord near apoapsis.
  const firstStepA = mapPt(rk4Samples[0].position);
  const firstStepB = mapPt(rk4Samples[Math.min(1, rk4Samples.length - 1)].position);
  const apoIndex = Math.floor(rk4Samples.length / 2);
  const apoStepA = mapPt(rk4Samples[Math.max(0, apoIndex - 1)].position);
  const apoStepB = mapPt(rk4Samples[apoIndex].position);

  return (
    <svg
      viewBox="0 0 360 254"
      role="img"
      aria-label={`Orbit phase-error schematic for eccentricity ${fixed(elements.eccentricity, 2)} showing RK4 step spacing widening near periapsis and final separation ${formatDistance(finalSep)}`}
      style={{ display: 'block', width: '100%', height: 'auto' }}
    >
      {/* Apse line */}
      <line x1={ax - 12} y1={fy} x2={px + 12} y2={fy} stroke={svgColors.grid} strokeWidth="1" strokeDasharray="3 3" />

      {/* Exact Kepler reference ellipse */}
      <path d={ellipsePath} fill="none" stroke={color.teal} strokeWidth="1.9" strokeOpacity="0.85" />

      {/* Highlighted single RK4 step near periapsis vs apoapsis */}
      <line
        x1={firstStepA[0]}
        y1={firstStepA[1]}
        x2={firstStepB[0]}
        y2={firstStepB[1]}
        stroke="var(--lab-signal)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <line
        x1={apoStepA[0]}
        y1={apoStepA[1]}
        x2={apoStepB[0]}
        y2={apoStepB[1]}
        stroke="var(--lab-wave)"
        strokeWidth="2.8"
        strokeLinecap="round"
      />

      {/* Shaded Earth at focus */}
      <EarthGlyph cx={fx} cy={fy} r={earthR} label={earthR >= 18 ? 'Earth' : ''} />

      {/* RK4 step samples along orbit */}
      {stepPoints.map((sample, idx) => {
        const [sx, sy] = mapPt(sample.position);
        const isStart = idx === 0;
        return (
          <circle
            key={sample.elapsed}
            cx={sx}
            cy={sy}
            r={isStart ? 4.2 : 2.3}
            fill={isStart ? 'var(--lab-signal)' : 'var(--lab-wave)'}
            stroke="var(--lab-plot)"
            strokeWidth={isStart ? 1.4 : 0.8}
          />
        );
      })}

      {/* Labels */}
      <HaloLabel x={px + 10} y={py + 4} anchor="start" size={11.8} mono weight={700} fill="var(--lab-signal-ink)" halo="var(--lab-plot)">
        P
      </HaloLabel>
      <HaloLabel x={ax - 10} y={ay + 4} anchor="end" size={11.8} mono weight={700} fill={svgColors.muted} halo="var(--lab-plot)">
        A
      </HaloLabel>
      <HaloLabel x={344} y={20} anchor="end" size={11.8} mono weight={600} fill="var(--lab-signal-ink)" halo="var(--lab-plot)">
        Widest step
      </HaloLabel>
      <HaloLabel x={344} y={36} anchor="end" size={11.8} mono weight={600} fill="var(--lab-signal-ink)" halo="var(--lab-plot)">
        at periapsis
      </HaloLabel>
      <HaloLabel x={16} y={238} anchor="start" size={11.8} mono weight={550} fill={svgColors.muted} halo="var(--lab-plot)">
        {`1-orbit drift: ${formatDistance(finalSep)}`}
      </HaloLabel>
      <HaloLabel x={344} y={238} anchor="end" size={11.8} mono weight={550} fill={color.teal} halo="var(--lab-plot)">
        {`e = ${fixed(elements.eccentricity, 2)}`}
      </HaloLabel>
    </svg>
  );
}

export function PropagationLab() {
  const [maxStep, setMaxStep] = useState(120);
  const [eccentricity, setEccentricity] = useState(0.20);

  const { elements, separation, rk4Samples, step, energyDrift, momentumDrift, orbitPeriodMin } = useMemo(() => {
    const elements = { periapsis: 7e6, eccentricity };
    const initial = conicState(elements);
    const orbitPeriod = period(elements.periapsis / (1 - eccentricity));
    const { step, samples } = integrate(initial, orbitPeriod, maxStep);
    const energy = specificEnergy(initial);
    const end = samples.at(-1);
    return {
      elements,
      step,
      rk4Samples: samples,
      orbitPeriodMin: orbitPeriod / 60,
      energyDrift: (specificEnergy(end) - energy) / Math.abs(energy),
      // This motion stays in the equator, so h is entirely along z.
      momentumDrift: (end.position[0] * end.velocity[1] - end.position[1] * end.velocity[0]) / (initial.position[0] * initial.velocity[1]) - 1,
      separation: samples.map(sample => ({
        elapsed: sample.elapsed,
        separation: norm(subtract(sample.position, keplerState(elements, sample.elapsed).position)),
      })),
    };
  }, [eccentricity, maxStep]);

  const finalSep = separation.at(-1).separation;
  const accuracyBadge = finalSep < 1
    ? ['SUB-METRE', 'success']
    : finalSep < 100
      ? ['METRE-SCALE', 'primary']
      : finalSep < 5000
        ? ['PHASE DRIFT', 'signal']
        : ['LARGE DRIFT', 'danger'];

  return (
    <LabInstrument>
      <div className="lab-dual-stage">
        <PlotStage
          formula="Δr(t) = ‖r_RK4 − r_Kepler‖"
          status={accuracyBadge[0]}
          tone={accuracyBadge[1]}
          captionLeft={`1 orbit · ${fixed(orbitPeriodMin, 1)} min`}
          captionRight={`h = ${fixed(step, 2)} s`}
        >
          <SeparationPlot samples={separation} label="RK4 minus Kepler position magnitude" />
        </PlotStage>

        <PlotStage
          formula={`RK4 steps · N = ${rk4Samples.length - 1}`}
          status={eccentricity < 0.05 ? 'UNIFORM ARC' : 'PERIAPSIS-LIMITED'}
          tone={eccentricity >= 0.3 ? 'signal' : 'primary'}
          captionLeft="Fixed time step spans wider arc near periapsis"
          captionRight={`rₚ = 7,000 km`}
        >
          <PhaseErrorSchematic elements={elements} rk4Samples={rk4Samples} finalSep={finalSep} />
        </PlotStage>
      </div>

      <Legend items={[
        ['RK4 minus Kepler separation & step points', 'var(--lab-wave)', 'solid'],
        ['Exact Kepler reference ellipse', color.teal, 'solid'],
        ['First step near periapsis', 'var(--lab-signal)', 'solid'],
      ]} />

      <div className="lab-controls">
        <ControlGroup title="Integrator & orbit">
          <Slider name="Maximum RK4 step" value={maxStep} min={10} max={180} step={5} format={value => value + ' s'} onChange={setMaxStep} />
          <Slider name="Eccentricity" value={eccentricity} min={0} max={0.55} step={0.01} format={value => fixed(value, 2)} onChange={setEccentricity} />
        </ControlGroup>
      </div>

      <Metrics items={[
        ['Actual RK4 step', fixed(step, 2) + ' s'],
        ['Final position separation', formatDistance(finalSep), accuracyBadge[1]],
        ['Relative energy drift', energyDrift.toExponential(2), Math.abs(energyDrift) > 1e-6 ? 'signal' : 'success'],
        ['Relative angular momentum drift', momentumDrift.toExponential(2), Math.abs(momentumDrift) > 1e-6 ? 'signal' : 'success'],
      ]} />
    </LabInstrument>
  );
}

function PhysicalEffectsInset({ j2, drag, radiation, inclination, rate, axisDelta, densityScale, areaPerMass }) {
  // Left sub-panel: J2 equatorial bulge & nodal precession (center at 90, 126)
  const j2Opacity = j2 ? 1 : 0.32;
  const tiltDeg = 90 - inclination; // tilt of orbit ellipse in side view
  const precessionDir = Math.abs(rate) < 0.02 ? 0 : rate > 0 ? 1 : -1; // +1 eastward (right), -1 westward (left)

  // Right sub-panel: Drag semi-major axis contraction & SRP push (center at 272, 126)
  const dragActive = drag && densityScale > 0;
  const decayFraction = dragActive ? Math.min(0.32, Math.max(0.06, Math.abs(axisDelta) / 4000)) : 0;
  const innerR = 54 * (1 - decayFraction);

  return (
    <svg
      viewBox="0 0 360 256"
      role="img"
      aria-label={`Physical effects schematic showing J2 equatorial bulge precession at ${inclination} degrees inclination and drag semi-major axis change of ${formatDistance(axisDelta)}`}
      style={{ display: 'block', width: '100%', height: 'auto' }}
    >
      {/* Panel divider */}
      <line x1="180" y1="16" x2="180" y2="238" stroke={svgColors.grid} strokeWidth="1" strokeDasharray="3 3" />

      {/* LEFT PANEL: J2 Equatorial Bulge & Nodal Precession */}
      <g opacity={j2Opacity}>
        <HaloLabel x={90} y={24} size={11.8} mono weight={650} fill={svgColors.ink} halo="var(--lab-plot)">
          J2 Equatorial Bulge
        </HaloLabel>

        {/* Spin axis */}
        <line x1="90" y1="54" x2="90" y2="196" stroke={svgColors.axis} strokeWidth="1.2" strokeDasharray="3 3" />
        <HaloLabel x={98} y={62} anchor="start" size={11.8} mono weight={600} fill={svgColors.muted} halo="var(--lab-plot)">
          N
        </HaloLabel>

        {/* Oblate Earth (exaggerated equatorial bulge) */}
        <ellipse cx="90" cy="126" rx="34" ry="25" fill={svgColors.surfaceMuted} stroke={color.teal} strokeWidth="1.8" />
        <ellipse cx="90" cy="126" rx="34" ry="9" fill={color.teal} fillOpacity="0.16" stroke={color.teal} strokeWidth="1.2" />

        {/* Tilted orbit plane */}
        <g transform={`rotate(${tiltDeg.toFixed(1)} 90 126)`}>
          <ellipse cx="90" cy="126" rx="64" ry="20" fill="none" stroke="var(--lab-wave)" strokeWidth="2.2" />
        </g>

        {/* Precession direction arrow */}
        {precessionDir !== 0 ? (
          <g>
            <path
              d={precessionDir > 0 ? 'M 52 162 A 42 14 0 0 0 128 162' : 'M 128 162 A 42 14 0 0 1 52 162'}
              fill="none"
              stroke="var(--lab-signal)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {precessionDir > 0 ? (
              <polygon points="131,161 121,157 123,167" fill="var(--lab-signal)" />
            ) : (
              <polygon points="49,161 59,157 57,167" fill="var(--lab-signal)" />
            )}
          </g>
        ) : (
          <HaloLabel x={90} y={170} size={11.8} mono weight={650} fill={svgColors.muted} halo="var(--lab-plot)">
            Zero node torque
          </HaloLabel>
        )}

        <HaloLabel x={90} y={208} size={11.8} mono weight={650} fill={j2 ? 'var(--lab-wave)' : svgColors.muted} halo="var(--lab-plot)">
          {`i = ${inclination}° · ${j2 ? (rate > 0.01 ? '+' : '') + fixed(Math.abs(rate) < 1e-8 ? 0 : rate, 2) + '°/d' : 'Off'}`}
        </HaloLabel>
        {(!j2 ? ['Toggle J2 to enable'] : precessionDir > 0 ? ['Retrograde:', 'node drifts east'] : precessionDir < 0 ? ['Prograde:', 'node drifts west'] : ['Polar · cos 90° = 0']).map((line, index) => (
          <HaloLabel key={line} x={90} y={226 + index * 17} size={11.8} mono weight={500} fill={svgColors.muted} halo="var(--lab-plot)">{line}</HaloLabel>
        ))}
      </g>

      {/* RIGHT PANEL: Drag Semi-Major Axis Contraction & SRP */}
      <g opacity={drag || radiation ? 1 : 0.35}>
        <HaloLabel x={272} y={24} size={11.8} mono weight={650} fill={svgColors.ink} halo="var(--lab-plot)">
          Drag & SRP Decay
        </HaloLabel>

        {/* Reference circular orbit */}
        <circle cx="272" cy="126" r="54" fill="none" stroke={svgColors.muted} strokeWidth="1.5" strokeDasharray="4 3" />

        {/* Contracted orbit under drag */}
        {dragActive && (
          <>
            <circle
              cx="272"
              cy="126"
              r={innerR}
              fill="none"
              stroke="var(--lab-danger)"
              strokeWidth="2.3"
            />
            <Arrow
              x1={272 + 54 * 0.707}
              y1={126 - 54 * 0.707}
              x2={272 + innerR * 0.707}
              y2={126 - innerR * 0.707}
              color="var(--lab-danger)"
              width={2}
              head={6}
            />
          </>
        )}

        {/* Solar radiation pressure push (+x) */}
        {radiation && (
          <g>
            <Arrow x1={192} y1={104} x2={212} y2={104} color="var(--lab-signal)" width={1.8} head={5.5} />
            <Arrow x1={192} y1={126} x2={212} y2={126} color="var(--lab-signal)" width={1.8} head={5.5} />
            <Arrow x1={192} y1={148} x2={212} y2={148} color="var(--lab-signal)" width={1.8} head={5.5} />
            <HaloLabel x={202} y={94} size={11.8} mono weight={650} fill="var(--lab-signal-ink)" halo="var(--lab-plot)">
              SRP
            </HaloLabel>
          </g>
        )}

        {/* Earth with subtle thermosphere halo */}
        <circle cx="272" cy="126" r="26" fill={color.teal} fillOpacity={dragActive ? 0.14 : 0.06} />
        <EarthGlyph cx={272} cy={126} r={19} label="" />

        <HaloLabel x={272} y={208} size={11.8} mono weight={650} fill={dragActive ? 'var(--lab-danger)' : svgColors.muted} halo="var(--lab-plot)">
          {`Δa = ${formatDistance(axisDelta)}`}
        </HaloLabel>
        <HaloLabel x={272} y={226} size={11.8} mono weight={500} fill={svgColors.muted} halo="var(--lab-plot)">
          {dragActive
            ? `A/m = ${fixed(areaPerMass, 3)} · ρ ×${fixed(densityScale, 1)}`
            : radiation
              ? `SRP only · A/m = ${fixed(areaPerMass, 3)}`
              : 'Drag & SRP off'}
        </HaloLabel>
      </g>
    </svg>
  );
}

export function PerturbationLab() {
  const [j2, setJ2] = useState(true);
  const [drag, setDrag] = useState(false);
  const [radiation, setRadiation] = useState(false);
  const [inclination, setInclination] = useState(98);
  const [areaPerMass, setAreaPerMass] = useState(0.02);
  const [densityScale, setDensityScale] = useState(1);
  const [hours, setHours] = useState(4);
  const radius = EARTH_RADIUS + 500000;

  const { difference, axisDelta, dominant } = useMemo(() => {
    const initial = conicState({ periapsis: radius, eccentricity: 0, inclination: inclination * RAD });
    const { samples: baseline } = integrate(initial, hours * 3600, 20);
    const { samples } = integrate(initial, hours * 3600, 20, { j2, drag, radiation, areaPerMass, densityScale });

    const j2Mag = j2 ? norm(j2Acceleration(initial.position)) : 0;
    const dragMag = drag ? norm(dragAcceleration(initial.position, initial.velocity, areaPerMass, densityScale)) : 0;
    const srpMag = radiation ? SOLAR_PRESSURE * 1.3 * areaPerMass : 0;
    const maxMag = Math.max(j2Mag, dragMag, srpMag);
    let dominant = { badge: 'CENTRAL ONLY', metric: 'None (central only)', tone: 'primary' };
    if (maxMag > 0) {
      if (j2Mag >= dragMag && j2Mag >= srpMag) {
        dominant = { badge: 'J2 DOMINANT', metric: 'Earth oblateness (J2)', tone: 'primary' };
      } else if (dragMag >= srpMag) {
        dominant = { badge: 'DRAG DOMINANT', metric: 'Atmospheric drag', tone: 'danger' };
      } else {
        dominant = { badge: 'SRP DOMINANT', metric: 'Solar radiation pressure', tone: 'signal' };
      }
    }

    return {
      difference: samples.map((sample, index) => ({
        elapsed: sample.elapsed,
        separation: norm(subtract(sample.position, baseline[index].position)),
      })),
      axisDelta: -MU / (2 * specificEnergy(samples.at(-1))) + MU / (2 * specificEnergy(baseline.at(-1))),
      dominant,
    };
  }, [radius, hours, inclination, j2, drag, radiation, areaPerMass, densityScale]);

  const rate = j2 ? nodalRate(radius, 0, inclination * RAD) * 86400 / RAD : 0;
  const finalSep = difference.at(-1).separation;
  const isSunSync = j2 && rate >= 0.90 && rate <= 1.10;
  const nodeBadge = !j2
    ? ['J2 OFF', 'signal']
    : Math.abs(rate) < 0.02
      ? ['POLAR · 0°/d', 'primary']
      : isSunSync
        ? [`SUN-SYNC · +${fixed(rate, 2)}°/d`, 'success']
        : rate > 0
          ? [`EASTWARD · +${fixed(rate, 2)}°/d`, 'primary']
          : [`WESTWARD · ${fixed(rate, 2)}°/d`, 'primary'];

  return (
    <LabInstrument>
      <div className="lab-dual-stage">
        <PlotStage
          formula="a = −μr/r³ + a_J2 + a_drag + a_SRP"
          status={dominant.badge}
          tone={dominant.tone}
          captionLeft={`500 km circular · RK4 20 s · ${hours} h span`}
          captionRight={`Final Δr = ${formatDistance(finalSep)}`}
        >
          <SeparationPlot samples={difference} label="Selected forces minus central-only position magnitude" />
        </PlotStage>

        <PlotStage
          formula="Ω̇ = −(3/2) J₂ n (R⊕/p)² cos i"
          status={nodeBadge[0]}
          tone={nodeBadge[1]}
          captionLeft="Nodal precession (J2) & energy loss (drag)"
          captionRight={`Δa = ${formatDistance(axisDelta)}`}
        >
          <PhysicalEffectsInset
            j2={j2}
            drag={drag}
            radiation={radiation}
            inclination={inclination}
            rate={rate}
            axisDelta={axisDelta}
            densityScale={densityScale}
            areaPerMass={areaPerMass}
          />
        </PlotStage>
      </div>

      <Legend items={[
        ['Perturbed minus central-only separation', 'var(--lab-wave)', 'solid'],
        ['J2 equatorial bulge & Earth', color.teal, 'solid'],
        ['Drag semi-major axis decay', 'var(--lab-danger)', 'solid'],
        ['Precession / solar radiation pressure', 'var(--lab-signal)', 'solid'],
      ]} />

      <div className="lab-controls">
        <ControlGroup title="Perturbing forces">
          <ChipToggle label="Earth oblateness (J2)" checked={j2} onChange={setJ2} />
          <ChipToggle label="Atmospheric drag" checked={drag} onChange={setDrag} />
          <ChipToggle label="Solar radiation pressure" checked={radiation} onChange={setRadiation} />
        </ControlGroup>

        <ControlGroup title="Orbit & environment">
          <Slider name="Inclination" value={inclination} min={10} max={170} format={value => value + '°'} onChange={setInclination} />
          <Slider name="Area per mass" value={areaPerMass} min={0.005} max={0.1} step={0.005} format={value => fixed(value, 3) + ' m²/kg'} onChange={setAreaPerMass} />
          <Slider name="Density multiplier" value={densityScale} min={0} max={5} step={0.5} format={value => fixed(value) + '×'} onChange={setDensityScale} />
          <Slider name="Propagation span" value={hours} min={1} max={6} step={0.5} format={value => value + ' h'} onChange={setHours} />
        </ControlGroup>
      </div>

      <Metrics items={[
        ['Final position separation', formatDistance(finalSep), dominant.tone],
        ['Final semimajor axis difference', formatDistance(axisDelta), axisDelta < -100 ? 'danger' : axisDelta < -1 ? 'signal' : undefined],
        ['First-order J2 nodal rate', fixed(Math.abs(rate) < 1e-8 ? 0 : rate, 3) + ' °/day', isSunSync ? 'success' : undefined],
        ['Dominant perturbation', dominant.metric, dominant.tone],
      ]} />

      <p className="lab-caption">
        Both trajectories start at the same 500 km circular state and use RK4 with 20 s steps. The node rate is an averaged J2 estimate.
      </p>
    </LabInstrument>
  );
}
