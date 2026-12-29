import React, { useId, useMemo, useState } from 'react';
import { HaloLabel, svgColors } from '../../../components/lab/FigureKit.jsx';
import { ControlGroup, LabInstrument, PlaybackBar, PlotStage, Segmented, usePlayback } from '../../../components/lab/LabBench.jsx';
import { Axes, Legend, Metrics, Slider, color, fixed } from '../../../components/lab/PlotKit.jsx';
import {
  EARTH_RADIUS, peakElevation, period, RAD, splitGroundTrack, trackSample, visibilityWindows, wrapSigned,
} from './orbit-model.js';

const degrees = value => value + '°';

// Simplified equirectangular continent outlines [lonDeg, latDeg] for spatial orientation.
const CONTINENTS = [
  // North America
  [[-166, 65], [-152, 70], [-134, 69], [-112, 68], [-94, 62], [-82, 62], [-66, 59], [-55, 52], [-66, 44], [-75, 36], [-81, 25], [-90, 29], [-97, 26], [-96, 19], [-87, 21], [-83, 10], [-78, 8], [-85, 11], [-94, 15], [-105, 20], [-112, 31], [-122, 37], [-125, 49], [-138, 59], [-154, 58], [-164, 60]],
  // Greenland
  [[-52, 60], [-42, 61], [-32, 68], [-20, 76], [-24, 82], [-44, 82], [-60, 77], [-55, 68]],
  // South America
  [[-78, 9], [-68, 11], [-58, 7], [-50, 1], [-35, -6], [-39, -15], [-42, -23], [-53, -33], [-64, -41], [-68, -54], [-74, -52], [-73, -38], [-71, -18], [-81, -5], [-79, 2]],
  // Eurasia
  [[-9, 37], [-9, 43], [-2, 48], [6, 53], [10, 58], [5, 61], [16, 69], [30, 70], [42, 67], [60, 70], [86, 73], [112, 73], [142, 71], [172, 66], [166, 58], [156, 51], [141, 53], [135, 44], [128, 36], [122, 39], [121, 31], [114, 22], [108, 16], [103, 2], [99, 14], [91, 22], [80, 10], [72, 20], [66, 25], [56, 26], [48, 29], [58, 22], [44, 13], [36, 28], [35, 36], [26, 39], [23, 37], [15, 40], [10, 44], [3, 42], [-5, 36]],
  // Africa
  [[-17, 15], [-13, 28], [-6, 36], [10, 37], [25, 32], [33, 31], [43, 12], [51, 11], [41, -2], [40, -15], [33, -26], [26, -34], [18, -34], [14, -22], [12, -6], [9, 4], [-5, 5], [-16, 11]],
  // Australia
  [[114, -22], [122, -17], [131, -12], [137, -15], [143, -11], [149, -20], [153, -28], [150, -37], [140, -38], [131, -32], [122, -34], [115, -34], [113, -26]],
  // Antarctica rim
  [[-180, -76], [-135, -74], [-90, -73], [-60, -65], [-45, -74], [0, -71], [45, -69], [90, -67], [135, -67], [175, -72], [180, -76], [180, -88], [-180, -88]],
];

function buildVisibilityFootprint(stationLatDeg, stationLonDeg, radius, maskDeg) {
  const latRad = stationLatDeg * RAD;
  const lonRad = stationLonDeg * RAD;
  const maskRad = maskDeg * RAD;
  const cosVal = Math.min(1, Math.max(-1, (EARTH_RADIUS / radius) * Math.cos(maskRad)));
  const psi = Math.max(0, Math.acos(cosVal) - maskRad);
  if (psi < 1e-4) return { paths: [], closed: false, radiusKm: 0 };

  const sinLat = Math.sin(latRad);
  const cosLat = Math.cos(latRad);
  const sinPsi = Math.sin(psi);
  const cosPsi = Math.cos(psi);
  const count = 96;
  const points = [];
  for (let i = 0; i <= count; i++) {
    const beta = (2 * Math.PI * i) / count;
    const phi = Math.asin(Math.max(-1, Math.min(1, sinLat * cosPsi + cosLat * sinPsi * Math.cos(beta))));
    const dLon = Math.atan2(Math.sin(beta) * sinPsi * cosLat, cosPsi - sinLat * Math.sin(phi));
    const lam = wrapSigned(lonRad + dLon);
    points.push([lam / RAD, phi / RAD]);
  }

  // Split across antimeridian jumps.
  const segments = [[]];
  for (let i = 0; i < points.length; i++) {
    const pt = points[i];
    const current = segments.at(-1);
    if (current.length && Math.abs(pt[0] - current.at(-1)[0]) > 180) {
      segments.push([]);
    }
    segments.at(-1).push(pt);
  }
  const coversPole = Math.abs(stationLatDeg) + psi / RAD >= 89;
  const closed = segments.length === 1 && !coversPole;
  return {
    segments: segments.filter(seg => seg.length > 1),
    closed,
    radiusKm: Math.round((psi * EARTH_RADIUS) / 1000),
  };
}

function chevronPath(x, y, angle, size = 5.5) {
  const spread = 0.55;
  const x1 = x - size * Math.cos(angle - spread);
  const y1 = y - size * Math.sin(angle - spread);
  const x2 = x - size * Math.cos(angle + spread);
  const y2 = y - size * Math.sin(angle + spread);
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x.toFixed(1)} ${y.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

// Diamond station marker using <path> (never <circle>, preserving polar-circle test invariant).
function stationDiamondPath(cx, cy, r = 5.5) {
  return `M ${cx.toFixed(1)} ${(cy - r).toFixed(1)} L ${(cx + r).toFixed(1)} ${cy.toFixed(1)} L ${cx.toFixed(1)} ${(cy + r).toFixed(1)} L ${(cx - r).toFixed(1)} ${cy.toFixed(1)} Z`;
}

export default function GroundTrackLab() {
  const clipId = useId();
  const [altitude, setAltitude] = useState(600);
  const [inclination, setInclination] = useState(55);
  const [latitude, setLatitude] = useState(0);
  const [longitude, setLongitude] = useState(0);
  const [windowView, setWindowView] = useState('first');
  const [mask, setMask] = useState(10);
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);

  const radius = EARTH_RADIUS + altitude * 1000;
  const duration = 2 * period(radius);

  const { peak, firstPass, samples, chunks, windows, elements, station, visibleArcs, footprint } = useMemo(() => {
    const elements = { periapsis: radius, eccentricity: 0, inclination: inclination * RAD };
    const station = { latitude: latitude * RAD, longitude: longitude * RAD };
    const sampleAt = elapsed => trackSample(elements, station, elapsed);
    const samples = Array.from({ length: 481 }, (_, index) => sampleAt(duration * index / 480));
    const chunks = splitGroundTrack(samples);
    const maskRad = mask * RAD;
    const windows = visibilityWindows(samples, elapsed => sampleAt(elapsed).elevation, maskRad);

    // Extract contiguous above-mask sub-segments for highlighting on the map.
    const visibleArcs = [];
    for (const chunk of chunks) {
      let run = [];
      for (const sample of chunk) {
        if (sample.elevation >= maskRad) {
          run.push(sample);
        } else {
          if (run.length > 1) visibleArcs.push(run);
          run = [];
        }
      }
      if (run.length > 1) visibleArcs.push(run);
    }

    const footprint = buildVisibilityFootprint(latitude, longitude, radius, mask);
    // Keep the time scale fixed as the mask moves across the same pass.
    let firstPass;
    if (windows.length) {
      const horizon = visibilityWindows(samples, elapsed => sampleAt(elapsed).elevation, 0);
      const [rise, set] = horizon.find(([a,b]) => a <= windows[0][0] && b >= windows[0][1]);
      const start = Math.max(0, Math.floor((rise - 30) / 60) * 60);
      const end = Math.min(duration, Math.ceil((set + 30) / 60) * 60);
      const trace = Array.from({ length: 151 }, (_, i) => sampleAt(start + (end - start) * i / 150));
      firstPass = { start, end, trace };
    }
    const peak = peakElevation(samples, sampleAt, windows[0]);
    return { peak, firstPass, elements, station, samples, chunks, windows, visibleArcs, footprint };
  }, [radius, duration, inclination, latitude, longitude, mask]);

  usePlayback({
    playing,
    onTick(dt) {
      setProgress(prev => {
        const next = prev + dt * 7.5;
        return next > 100 ? next - 100 : Number(next.toFixed(2));
      });
    },
  });

  const current = trackSample(elements, station, progress * duration / 100);
  const minutes = elapsed => fixed(elapsed / 60) + ' min';
  const endMinutes = duration / 60;
  const first = windows[0];
  const zoom = windowView === 'first' && firstPass;
  const time = elapsed => zoom ? elapsed : elapsed / 60;
  const from = zoom ? zoom.start : 0;
  const to = zoom ? zoom.end : endMinutes;
  const maskRad = mask * RAD;
  const aboveMask = current.elevation >= maskRad;
  const atPole = current.longitude === null;

  const mapBadgeText = atPole
    ? (aboveMask ? 'AT POLE · ABOVE MASK' : 'AT POLE · BELOW MASK')
    : (aboveMask ? 'ABOVE MASK' : 'BELOW MASK');

  function handleStep() {
    setPlaying(false);
    setProgress(prev => {
      const next = prev + 2.5;
      return next > 100 ? 0 : Number(next.toFixed(1));
    });
  }

  function handleResetPlayback() {
    setPlaying(false);
    setProgress(0);
  }

  return (
    <LabInstrument>
      <div className="lab-dual-stage">
        <PlotStage
          formula="Earth-fixed ground track"
          status={mapBadgeText}
          tone={aboveMask ? 'success' : 'signal'}
          captionLeft={`2 orbits · ${fixed(endMinutes, 1)} min · footprint r ≈ ${footprint.radiusKm.toLocaleString('en-GB')} km`}
          captionRight={`i = ${inclination}° · h = ${altitude} km`}
        >
          <Axes
            label="Two-orbit Earth-fixed ground track with current sub-satellite point and station"
            xLabel="East longitude (°)"
            yLabel="Latitude (°)"
            yUnit="Latitude (°)"
            xDomain={[-180, 180]}
            yDomain={[-90, 90]}
            xTicks={[-180, -90, 0, 90, 180]}
            yTicks={[-90, -45, 0, 45, 90]}
            fitContainer
            height={254}
          >
            {(x, y, top, bottom, left, right) => {
              const mapClip = `${clipId}-map`;
              const sx = x(longitude);
              const sy = y(latitude);

              return (
                <>
                  <defs>
                    <clipPath id={mapClip}>
                      <rect x={left} y={top} width={right - left} height={bottom - top} />
                    </clipPath>
                  </defs>

                  <g clipPath={`url(#${mapClip})`}>
                    {/* Subtle simplified world continents (all <path>, zero <circle>) */}
                    {CONTINENTS.map((ring, idx) => (
                      <path
                        key={idx}
                        d={'M ' + ring.map(([lon, lat]) => `${x(lon).toFixed(1)} ${y(lat).toFixed(1)}`).join(' L ') + ' Z'}
                        fill="var(--surface-muted)"
                        fillOpacity="0.62"
                        stroke="var(--lab-axis)"
                        strokeWidth="0.8"
                        strokeLinejoin="round"
                      />
                    ))}

                    {/* Emphasised equator & prime meridian */}
                    <line x1={left} x2={right} y1={y(0)} y2={y(0)} stroke="var(--lab-axis)" strokeWidth="1" strokeDasharray="3 3" opacity="0.7" />
                    <line x1={x(0)} x2={x(0)} y1={top} y2={bottom} stroke="var(--lab-axis)" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />

                    {/* Projected station visibility footprint (<path>, never <circle>) */}
                    {footprint.segments.map((seg, idx) => (
                      <path
                        key={idx}
                        d={'M ' + seg.map(([lon, lat]) => `${x(lon).toFixed(1)} ${y(lat).toFixed(1)}`).join(' L ') + (footprint.closed ? ' Z' : '')}
                        fill={footprint.closed ? color.teal : 'none'}
                        fillOpacity={footprint.closed ? 0.14 : 0}
                        stroke={color.teal}
                        strokeWidth="1.4"
                        strokeDasharray="4 3"
                      />
                    ))}

                    {/* Ground track chunks */}
                    {chunks.map(chunk => (
                      <polyline
                        key={chunk[0].elapsed}
                        fill="none"
                        stroke="var(--lab-wave)"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={chunk.map(sample => `${x(sample.longitude / RAD).toFixed(1)},${y(sample.latitude / RAD).toFixed(1)}`).join(' ')}
                      />
                    ))}

                    {/* Highlighted in-visibility pass arcs */}
                    {visibleArcs.map((arc, idx) => (
                      <path
                        key={idx}
                        d={'M ' + arc.map(sample => `${x(sample.longitude / RAD).toFixed(1)} ${y(sample.latitude / RAD).toFixed(1)}`).join(' L ')}
                        fill="none"
                        stroke="var(--lab-success)"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    ))}

                    {/* Direction chevrons along track chunks (<path>) */}
                    {chunks.map((chunk, chunkIdx) => {
                      if (chunk.length < 18) return null;
                      const positions = chunk.length >= 45
                        ? [Math.floor(chunk.length * 0.32), Math.floor(chunk.length * 0.72)]
                        : [Math.floor(chunk.length * 0.5)];
                      return positions.map(idx => {
                        const prev = chunk[Math.max(0, idx - 1)];
                        const curr = chunk[idx];
                        const next = chunk[Math.min(chunk.length - 1, idx + 1)];
                        const px = x(curr.longitude / RAD);
                        const py = y(curr.latitude / RAD);
                        const dx = x(next.longitude / RAD) - x(prev.longitude / RAD);
                        const dy = y(next.latitude / RAD) - y(prev.latitude / RAD);
                        if (Math.hypot(dx, dy) < 1) return null;
                        const angle = Math.atan2(dy, dx);
                        return (
                          <path
                            key={`${chunkIdx}-${idx}`}
                            d={chevronPath(px, py, angle, 5.5)}
                            fill="none"
                            stroke="var(--lab-wave)"
                            strokeWidth="1.9"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        );
                      });
                    })}

                    {/* Ground station marker (<path> diamond + reticle — NEVER <circle>) */}
                    <path
                      d={stationDiamondPath(sx, sy, 12)}
                      fill="var(--lab-signal)"
                      stroke="var(--lab-plot)"
                      strokeWidth="1.5"
                    />
                    <path
                      d={`M ${(sx - 9).toFixed(1)} ${sy.toFixed(1)} H ${(sx - 6.5).toFixed(1)} M ${(sx + 6.5).toFixed(1)} ${sy.toFixed(1)} H ${(sx + 9).toFixed(1)} M ${sx.toFixed(1)} ${(sy - 9).toFixed(1)} V ${(sy - 6.5).toFixed(1)} M ${sx.toFixed(1)} ${(sy + 6.5).toFixed(1)} V ${(sy + 9).toFixed(1)}`}
                      stroke="var(--lab-signal)"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />

                    {/*
                      Sub-satellite point: MUST be the ONLY <circle> inside this SVG,
                      and omitted when current.longitude === null at the pole!
                    */}
                    {!atPole && (
                      <circle
                        cx={x(current.longitude / RAD)}
                        cy={y(current.latitude / RAD)}
                        r="5.2"
                        fill={aboveMask ? 'var(--lab-success)' : 'var(--lab-wave)'}
                        stroke="var(--lab-plot)"
                        strokeWidth="1.8"
                      />
                    )}

                    {/* Polar singularity band marker using <path> (zero <circle> elements) */}
                    {atPole && (
                      <g>
                        <path
                          d={`M ${left} ${y(current.latitude / RAD).toFixed(1)} H ${right}`}
                          stroke="var(--lab-signal)"
                          strokeWidth="2"
                          strokeDasharray="6 4"
                        />
                        <HaloLabel
                          x={(left + right) / 2}
                          y={current.latitude > 0 ? top + 14 : bottom - 6}
                          size={10}
                          mono
                          weight={650}
                          fill="var(--lab-signal-ink)"
                          halo="var(--lab-plot)"
                        >
                          {current.latitude > 0 ? 'North pole crossing (λ undefined)' : 'South pole crossing (λ undefined)'}
                        </HaloLabel>
                      </g>
                    )}
                  </g>
                </>
              );
            }}
          </Axes>
        </PlotStage>

        <PlotStage
          formula="Elevation above the horizon"
          status={`${windows.length} ${windows.length === 1 ? 'PASS' : 'PASSES'} IN 2 ORBITS`}
          tone={windows.length > 0 ? 'success' : 'signal'}
          captionLeft={first ? 'Elevation mask ' + mask + '°' : 'No pass detected in two orbits.'}
          captionRight={`Current el = ${fixed(current.elevation / RAD)}°`}
        >
          <Segmented label="Elevation view" value={zoom ? 'first' : 'all'}
            options={first ? [['first', 'First pass'], ['all', 'Two orbits']] : [['all', 'Two orbits']]} onChange={setWindowView} />
          <Axes
            label="Station elevation over time with elevation mask and geometric access windows"
            xLabel={zoom ? "Elapsed time (s)" : "Elapsed time (min)"}
            yLabel="Elevation (°)"
            yUnit="Elevation (°)"
            xDomain={[from, to]}
            yDomain={zoom ? [-10, 90] : [-90, 90]}
            xTicks={[0, 1, 2, 3, 4].map(i => Math.round(from + (to - from) * i / 4))}
            yTicks={zoom ? [0, 30, 60, 90] : [-90, -45, 0, 45, 90]}
            fitContainer
            height={254}
          >
            {(x, y, top, bottom, left, right) => {
              const elevClip = `${clipId}-elev`;
              const curX = x(time(current.elapsed));
              const curY = y(current.elevation / RAD);
              const maskY = y(mask);

              return (
                <>
                  <defs>
                    <clipPath id={elevClip}>
                      <rect x={left} y={top} width={right - left} height={bottom - top} />
                    </clipPath>
                  </defs>

                  <g clipPath={`url(#${elevClip})`}>
                    {/* Geometric access window bands */}
                    {windows.map(([start, end]) => (
                      <rect
                        key={start}
                        x={x(time(start))}
                        y={top}
                        width={Math.max(1.5, x(time(end)) - x(time(start)))}
                        height={bottom - top}
                        fill={color.teal}
                        opacity="0.2"
                      />
                    ))}

                    {/* Horizon (0 deg) reference */}
                    <line x1={left} x2={right} y1={y(0)} y2={y(0)} stroke="var(--lab-axis)" strokeWidth="1" opacity="0.7" />

                    {/* Elevation mask threshold */}
                    <line x1={left} x2={right} y1={maskY} y2={maskY} stroke="var(--lab-signal)" strokeWidth="1.5" strokeDasharray="5 4" />


                    {/* Current elapsed time cursor */}
                    <line x1={curX} x2={curX} y1={top} y2={bottom} stroke={svgColors.muted} strokeWidth="1" strokeDasharray="3 3" opacity="0.75" />

                    {/* Elevation trace */}
                    <polyline
                      fill="none"
                      stroke="var(--lab-wave)"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={(zoom ? zoom.trace : samples).map(sample => `${x(time(sample.elapsed)).toFixed(1)},${y(sample.elevation / RAD).toFixed(1)}`).join(' ')}
                    />

                    {zoom && first.map(t => t > 0 && t < duration && (
                      <circle key={t} cx={x(t)} cy={maskY} r="5" fill="var(--lab-signal)" stroke="var(--lab-plot)" strokeWidth="1.8" />
                    ))}
                    {/* Current time marker */}
                    <circle
                      cx={curX}
                      cy={curY}
                      r="5"
                      fill={aboveMask ? 'var(--lab-success)' : 'var(--lab-wave)'}
                      stroke="var(--lab-plot)"
                      strokeWidth="1.8"
                    />
                  </g>
                </>
              );
            }}
          </Axes>
        </PlotStage>
      </div>

      <div className="lab-controls">
        <ControlGroup title="Ground station">
          <Slider name="Elevation mask" value={mask} min={0} max={60} format={degrees} onChange={setMask} />
          <p className="lab-caption" role="status">
            {first ? <>
              {first[0] === 0 ? 'Already in view at the start. Contact ends at '+first[1].toFixed(2)+' s.'
                : 'Contact from '+first[0].toFixed(2)+' to '+first[1].toFixed(2)+' s lasts '+(first[1]-first[0]).toFixed(2)+' s.'}
              {' Peak elevation is '+(peak.elevation/RAD).toFixed(1)+'° at '+Math.round(peak.elapsed)+' s.'}
            </> : 'The highest elevation in two orbits is '+(peak.elevation/RAD).toFixed(1)+'°, below the mask.'}
          </p>
          <Slider name="Station latitude" value={latitude} min={-85} max={85} format={degrees} onChange={setLatitude} />
          <Slider name="Station longitude" value={longitude} min={-180} max={180} format={degrees} onChange={setLongitude} />
        </ControlGroup>
        <ControlGroup title="Orbit & playback">
          <Slider name="Circular orbit altitude" value={altitude} min={400} max={2000} step={20} format={value => value + ' km'} onChange={setAltitude} />
          <Slider name="Inclination" value={inclination} min={0} max={180} format={degrees} onChange={setInclination} />
          <Slider name="Elapsed time" value={progress} min={0} max={100} step={0.1} format={value => minutes(duration * value / 100)} onChange={value => { setPlaying(false); setProgress(value); }} />
        </ControlGroup>

      </div>

      <PlaybackBar
        playing={playing}
        onTogglePlay={() => setPlaying(value => !value)}
        onStep={handleStep}
        onReset={handleResetPlayback}
        stepLabel="+2.5%"
        readout={`t = ${minutes(current.elapsed)} · ${fixed(progress, 1)}% of 2 orbits`}
      />

      <Legend items={[
        ['Ground track & elevation', 'var(--lab-wave)', 'solid'],
        ['Above the mask', 'var(--lab-success)', 'solid'],
        ['Station', 'var(--lab-signal)', 'diamond'],
        ['Elevation mask', 'var(--lab-signal)', 'dashed'],
        ['Satellite now · green above, blue below', aboveMask ? 'var(--lab-success)' : 'var(--lab-wave)', 'dot'],
        ['Area in view', color.teal, 'band'],
      ]} />

      <Metrics items={[
        ['Current elevation', fixed(current.elevation / RAD) + '°', aboveMask ? 'success' : undefined],
        ...(atPole ? [['Current longitude', 'Undefined at the pole', 'signal']] : []),
        ['Current access', aboveMask ? 'Above mask' : 'Below mask', aboveMask ? 'success' : 'signal'],
        ['Windows in view', String(windows.length), windows.length > 0 ? 'primary' : 'signal'],
        ['First window', first ? first.map(elapsed => fixed(elapsed, 2) + ' s').join(' to ') : 'None detected'],
      ]} />
    </LabInstrument>
  );
}
