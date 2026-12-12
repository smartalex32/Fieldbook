import React, { useCallback, useMemo, useState } from 'react';
import LabCanvas from '../../../components/lab/LabCanvas.jsx';
import {
  arrowhead, crisp, drawDimension, drawEarthDisc, drawVector, graticule, haloLabel,
} from '../../../components/lab/canvasKit.js';
import {
  LabInstrument, PlaybackBar, PlotStage, usePlayback,
} from '../../../components/lab/LabBench.jsx';
import {
  CONSTANTS, SPECIES, dipoleMagnitude, driftPeriod, gyration, lossCone, mirrorLatitude, traceParticle,
} from './models.js';
import {
  Band, chart, Controls, Curve, ExactValues, indexed, Legend, Metrics, ModelNote, number, Plot, Select, Slider, unit,
} from './views.jsx';

const speciesOptions = [['proton', SPECIES.proton.label], ['electron', SPECIES.electron.label]];
const dipoleEnergy = [0.1, 0.5, 1, 5, 10, 25, 50];
const earthKm = CONSTANTS.earthRadius / 1e3;
const radians = Math.PI / 180;

function formatAlongFieldKm(valueKm) {
  const snapped = Math.abs(valueKm) < 1e-9 ? 0 : valueKm;
  return snapped === 0 ? '0.00 km' : number(snapped) + ' km';
}

function drawPerpGyration({ ctx, width, height, colors }, { species, pitch, radiusKm, phase }) {
  const pad = 16;
  const cx = width * 0.5;
  const cy = height * 0.53;
  const maxR = Math.min(width, height) * 0.31;
  const spacing = Math.max(24, Math.round(maxR / 2));

  graticule(ctx, colors, width, height, cx, cy, spacing, [
    [0, cy, width, cy],
    [cx, 0, cx, height],
  ]);

  // Magnetic field out-of-page indicator (B ⊙) in top-left
  const bx = pad + 14;
  const by = pad + 14;
  ctx.save();
  ctx.strokeStyle = colors.secondary;
  ctx.fillStyle = colors.secondary;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(bx, by, 8.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(bx, by, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  haloLabel(ctx, colors, 'B (+z out)', bx + 15, by + 3.5, {
    align: 'left', color: colors.secondary, size: 10.5, weight: 600,
  });

  // Axis labels
  haloLabel(ctx, colors, '+x', width - 10, cy - 6, { align: 'right', size: 10, color: colors.muted });
  haloLabel(ctx, colors, '+y', cx + 7, 15, { align: 'left', size: 10, color: colors.muted });

  if (pitch === 0) {
    // Straight field-aligned motion: v_perp = 0, gyroradius = 0
    ctx.save();
    ctx.strokeStyle = colors.wave;
    ctx.fillStyle = colors.wave;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 11, 0, Math.PI * 2);
    ctx.globalAlpha = 0.2;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    haloLabel(ctx, colors, 'v⊥ = 0 · follows B', cx, cy + 28, { color: colors.wave, size: 11, weight: 600 });
    haloLabel(ctx, colors, 'r_g = 0 km', cx, cy - 20, { color: colors.muted, size: 10.5 });
    return;
  }

  // Scale visual orbit radius modestly with sin(pitch) so pitch changes are visible
  const visualR = maxR * (0.38 + 0.62 * Math.sin(pitch * radians));
  const proton = species === 'proton';
  // Viewed from +B (+z out of page):
  // Proton (q > 0) turns clockwise; electron (q < 0) turns counterclockwise.
  // In canvas coords (+y downward), math angle theta maps to (cx + r cos(th), cy - r sin(th)).
  // At phase = 0, start at left (proton) or right (electron) so velocity points +y initially.
  const startTheta = proton ? Math.PI : 0;
  const dir = proton ? -1 : 1; // -1 = CW in math (+y up), +1 = CCW in math (+y up)
  const theta = startTheta + dir * phase * Math.PI * 2;

  // Gyration circle (solid wave stroke)
  ctx.save();
  ctx.strokeStyle = colors.wave;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(cx, cy, visualR, 0, Math.PI * 2);
  ctx.stroke();

  // Subtle guiding-centre crosshair
  ctx.strokeStyle = colors.muted;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx - 5, cy);
  ctx.lineTo(cx + 5, cy);
  ctx.moveTo(cx, cy - 5);
  ctx.lineTo(cx, cy + 5);
  ctx.stroke();
  ctx.restore();

  // Turning-sense arc arrow outside the circle
  const senseR = visualR + 14;
  const senseStart = -Math.PI * 0.38;
  const senseSweep = dir * 0.65;
  const senseEnd = senseStart + senseSweep;
  // Convert math angles to canvas angles (canvas angle = -mathAngle)
  ctx.save();
  ctx.strokeStyle = colors.muted;
  ctx.fillStyle = colors.muted;
  ctx.lineWidth = 1.3;
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.arc(cx, cy, senseR, -senseStart, -senseEnd, dir > 0);
  ctx.stroke();
  ctx.setLineDash([]);
  const tipX = cx + senseR * Math.cos(senseEnd);
  const tipY = cy - senseR * Math.sin(senseEnd);
  const tangentCanvasAngle = Math.atan2(-dir * Math.cos(senseEnd), -dir * Math.sin(senseEnd));
  arrowhead(ctx, tipX, tipY, tangentCanvasAngle, 5.5);
  ctx.restore();

  // Radius dimension line from guiding centre to lower-left of circle (away from vectors)
  const dimAngle = theta + Math.PI * 0.72;
  const dx = cx + visualR * Math.cos(dimAngle);
  const dy = cy - visualR * Math.sin(dimAngle);
  drawDimension(ctx, colors, cx, cy, dx, dy, `r_g ${number(radiusKm)} km`, {
    color: colors.muted, headSize: 4.5,
  });

  // Live particle position
  const px = cx + visualR * Math.cos(theta);
  const py = cy - visualR * Math.sin(theta);

  // Velocity vector v_perp (tangent in turning direction)
  const vLen = Math.max(28, Math.min(46, visualR * 0.72));
  const vx = -dir * Math.sin(theta);
  const vy = -dir * Math.cos(theta); // canvas y = -math_y
  drawVector(ctx, colors, px, py, px + vx * vLen, py + vy * vLen, {
    color: colors.wave,
    width: 2.2,
    headSize: 6.5,
    label: 'v⊥',
    labelDx: vx * 8,
    labelDy: vy * 8 + 3,
  });

  // Inward Lorentz force vector q(v × B) pointing toward guiding centre
  const fLen = Math.max(24, Math.min(42, visualR * 0.62));
  const fx = -Math.cos(theta);
  const fy = Math.sin(theta); // inward toward (cx, cy) in canvas coords
  drawVector(ctx, colors, px, py, px + fx * fLen, py + fy * fLen, {
    color: colors.signal,
    width: 2,
    headSize: 6.5,
    label: 'q(v×B)',
    labelDx: fx * 10,
    labelDy: fy * 10 + 3,
  });

  // Particle dot
  ctx.save();
  ctx.fillStyle = proton ? colors.accent : colors.cyan;
  ctx.strokeStyle = colors.surface;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(px, py, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Charge symbol on bottom-right
  haloLabel(ctx, colors, proton ? 'p⁺ · CW' : 'e⁻ · CCW', width - 12, height - 11, {
    align: 'right', color: proton ? colors.accent : colors.cyan, size: 10.5, weight: 600,
  });
}

function drawHelixProjection({ ctx, width, height, colors }, { species, pitch, alongKm, phase }) {
  const left = 22;
  const right = width - 22;
  const cy = height * 0.54;
  const spanX = right - left;
  const maxAmp = Math.min(height * 0.29, 64);

  graticule(ctx, colors, width, height, left, cy, Math.max(26, Math.round(spanX / 8)), [
    [0, cy, width, cy],
  ]);

  // Background parallel magnetic field arrows along +z (left to right)
  const fieldRows = [cy - maxAmp * 0.95, cy + maxAmp * 0.95];
  ctx.save();
  ctx.strokeStyle = colors.secondary;
  ctx.fillStyle = colors.secondary;
  ctx.globalAlpha = 0.38;
  ctx.lineWidth = 1.2;
  ctx.setLineDash([5, 5]);
  for (const fy of fieldRows) {
    ctx.beginPath();
    ctx.moveTo(left, crisp(fy));
    ctx.lineTo(right - 8, crisp(fy));
    ctx.stroke();
    arrowhead(ctx, right - 2, crisp(fy), 0, 5.5);
  }
  ctx.restore();
  haloLabel(ctx, colors, 'B (+z)', right - 6, fieldRows[0] - 8, {
    align: 'right', color: colors.secondary, size: 10.5, weight: 600,
  });

  const sinA = Math.sin(pitch * radians);
  const cosA = Math.cos(pitch * radians);
  const proton = species === 'proton';
  const dir = proton ? -1 : 1;
  const turns = 3;
  // Horizontal axial advance proportional to cos(pitch)
  const totalAxial = spanX * 0.86 * cosA;
  const startX = pitch === 90 ? width * 0.5 : left + (spanX - totalAxial) * 0.5;
  const amp = maxAmp * sinA;
  const foreshorten = 0.24 * amp;

  if (pitch === 0) {
    // Pure field-aligned straight beam
    drawVector(ctx, colors, left + 12, cy, right - 16, cy, {
      color: colors.wave, width: 2.6, headSize: 7.5, label: 'v∥ = v', labelDx: -14, labelDy: -10,
    });
    const px = left + 12 + (right - left - 28) * phase;
    ctx.save();
    ctx.fillStyle = proton ? colors.accent : colors.cyan;
    ctx.strokeStyle = colors.surface;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, cy, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    haloLabel(ctx, colors, 'α = 0° · zero gyration', width * 0.5, height - 11, {
      color: colors.muted, size: 10.5,
    });
    return;
  }

  // Draw 3D helix with depth-sorted back/front segments
  const samples = 210;
  const pts = indexed(samples + 1, i => {
    const u = i / samples;
    const ang = dir * u * turns * Math.PI * 2;
    const x3 = Math.cos(ang); // depth (+1 front, -1 back)
    const y3 = Math.sin(ang); // vertical
    const z3 = u * totalAxial;
    const sx = startX + z3 + x3 * foreshorten;
    const sy = cy - y3 * amp;
    return { sx, sy, depth: x3 };
  });

  for (const frontPass of [false, true]) {
    ctx.save();
    ctx.strokeStyle = colors.wave;
    ctx.lineCap = 'round';
    ctx.lineWidth = frontPass ? 2.4 : 1.5;
    ctx.globalAlpha = frontPass ? 0.96 : 0.34;
    ctx.beginPath();
    let penDown = false;
    for (let i = 0; i < pts.length; i++) {
      const isFront = pts[i].depth >= 0;
      if (isFront === frontPass) {
        if (!penDown) {
          ctx.moveTo(pts[i].sx, pts[i].sy);
          penDown = true;
        } else {
          ctx.lineTo(pts[i].sx, pts[i].sy);
        }
      } else {
        penDown = false;
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  // Pitch length dimension over one full gyroperiod if axial travel is visible
  const onePeriodPx = totalAxial / turns;
  if (onePeriodPx > 32) {
    const dimY = cy + amp + 18;
    const d1 = startX;
    const d2 = startX + onePeriodPx;
    drawDimension(ctx, colors, d1, dimY, d2, dimY, `Δz/T ${formatAlongFieldKm(alongKm)}`, {
      color: colors.muted, headSize: 4.5,
    });
  } else {
    haloLabel(ctx, colors, 'Δz/T = 0.00 km (closed ring)', width * 0.5, height - 11, {
      color: colors.muted, size: 10.5,
    });
  }

  // Live animated particle position along the 3-turn helix
  const angNow = dir * phase * turns * Math.PI * 2;
  const px = startX + phase * totalAxial + Math.cos(angNow) * foreshorten;
  const py = cy - Math.sin(angNow) * amp;
  ctx.save();
  ctx.fillStyle = proton ? colors.accent : colors.cyan;
  ctx.strokeStyle = colors.surface;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(px, py, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function Uniform() {
  const [species, setSpecies] = useState('proton');
  const [energy, setEnergy] = useState(10);
  const [pitch, setPitch] = useState(90);
  const [field, setField] = useState(100);
  const [playing, setPlaying] = useState(false);
  const [phase, setPhase] = useState(0.18);

  usePlayback({
    playing,
    onTick: dt => setPhase(p => (p + dt * 0.24) % 1),
  });

  const settings = { energyEv: energy * 1e3, pitchDeg: pitch, fieldT: field * 1e-9, species };
  const exact = gyration(settings);
  const trace = useMemo(
    () => traceParticle({ ...settings, mode: 'uniform', stepsPerGyration: 64 }),
    [energy, pitch, field, species],
  );
  const lowField = gyration({ ...settings, fieldT: settings.fieldT * 0.9 }).gyroradius;
  const highField = gyration({ ...settings, fieldT: settings.fieldT * 1.1 }).gyroradius;
  const alongKm = Math.abs(exact.parallelSpeed * exact.period / 1e3) < 1e-9
    ? 0 : exact.parallelSpeed * exact.period / 1e3;

  const regimeBadge = pitch === 90
    ? ['PURE GYRATION', 'primary']
    : pitch === 0
      ? ['FIELD-ALIGNED', 'signal']
      : ['HELICAL MOTION', 'success'];

  const drawPerp = useCallback(
    frame => drawPerpGyration(frame, { species, pitch, radiusKm: exact.gyroradius / 1e3, phase }),
    [species, pitch, exact.gyroradius, phase],
  );

  const drawHelix = useCallback(
    frame => drawHelixProjection(frame, { species, pitch, alongKm, phase }),
    [species, pitch, alongKm, phase],
  );

  return (
    <LabInstrument>
      <div className="lab-dual-stage">
        <PlotStage
          formula="r_g = m v⊥ / (|q| B)"
          status={species === 'proton' ? 'p⁺ · CLOCKWISE' : 'e⁻ · COUNTERCLOCKWISE'}
          tone={species === 'proton' ? 'primary' : 'success'}
          captionLeft="Perpendicular plane · B out of page"
          captionRight={`r_g = ${number(exact.gyroradius / 1e3)} km`}
        >
          <LabCanvas
            draw={drawPerp}
            className="lab-canvas"
            label={`Perpendicular gyration view for a ${energy} keV ${species} in a ${field} nT field at ${pitch} degrees pitch, gyroradius ${number(exact.gyroradius / 1e3)} km`}
          />
        </PlotStage>
        <PlotStage
          formula="v∥ = v cos α"
          status={regimeBadge[0]}
          tone={regimeBadge[1]}
          captionLeft="Side-view 3D helical projection"
          captionRight={`α = ${pitch}° · Δz/T = ${formatAlongFieldKm(alongKm)}`}
        >
          <LabCanvas
            draw={drawHelix}
            className="lab-canvas"
            label={`Side-view helical trajectory along the magnetic field at ${pitch} degrees pitch angle, advancing ${formatAlongFieldKm(alongKm)} per gyroperiod`}
          />
        </PlotStage>
      </div>

      <PlaybackBar
        playing={playing}
        onTogglePlay={() => setPlaying(v => !v)}
        onStep={() => { setPlaying(false); setPhase(p => (p + 0.08) % 1); }}
        onReset={() => { setPlaying(false); setPhase(0.18); }}
        stepLabel="Step phase"
        readout={`Gyrophase ${Math.round(phase * 360)}° · f_g ${number(exact.frequency)} Hz`}
      />

      <Controls>
        <Select name="Particle species" value={species} onChange={setSpecies} options={speciesOptions} />
        <Slider name="Kinetic energy" value={energy} onChange={setEnergy} min={1} max={1000} format={unit('keV')} />
        <Slider name="Pitch angle" value={pitch} onChange={setPitch} min={0} max={90} step={5} format={unit('°')} />
        <Slider name="Field strength" value={field} onChange={setField} min={20} max={300} step={10} format={unit('nT')} />
      </Controls>

      <Metrics items={[
        ['Physics · gyroradius', number(exact.gyroradius / 1e3) + ' km', 'primary'],
        ['Sensitivity · radius for ±10% field', number(highField / 1e3) + '–' + number(lowField / 1e3) + ' km'],
        ['Physics · gyrofrequency', number(exact.frequency) + ' Hz'],
        ['Along-field travel per gyroperiod', formatAlongFieldKm(alongKm), pitch === 0 ? 'signal' : undefined],
        ['Turning sense viewed from +field', pitch === 0 ? 'Straight motion' : species === 'proton' ? 'Clockwise' : 'Counterclockwise'],
      ]} />

      <ModelNote>The magnetic field is uniform and static, so speed stays constant. The perpendicular view plots the guiding-centre circle with instantaneous velocity v⊥ and inward Lorentz force q(v × B), while the side view projects the 3D helix along B. The radius range checks sensitivity to a ±10% field shift.</ModelNote>

      <ExactValues
        title="Inspect particle trace coordinates"
        columns={['Time (s)', 'X (km)', 'Y (km)', 'Along field (km)']}
        rows={trace.points
          .filter((_, i) => i % 24 === 0 || i === trace.points.length - 1)
          .map(([t, ...coords]) => [number(t, 5), ...coords.map(value => number(value / 1e3, 5))])}
      />
    </LabInstrument>
  );
}

function drawMeridionalShell({ ctx, width, height, colors }, { shell, mirror, foot, lossPitch, pitch, lost, phase }) {
  const cx = Math.max(46, width * 0.22);
  const cy = height * 0.56;
  const maxSpanX = width - cx - 22;
  const maxSpanY = Math.min(cy - 18, height - cy - 22) / 0.39;
  const lobeSpan = Math.min(maxSpanX, maxSpanY);
  const rePx = lobeSpan / Math.max(shell, 1.5);
  const xOf = re => cx + re * rePx;
  const yOf = re => cy - re * rePx;

  const gridStep = Math.max(22, Math.round(rePx));
  graticule(ctx, colors, width, height, cx, cy, gridStep, [
    [0, cy, width, cy],
  ]);

  // Magnetic equator label
  haloLabel(ctx, colors, 'Magnetic equator', cx + Math.min(lobeSpan * 0.55, width - cx - 64), cy + 14, {
    color: colors.muted, size: 9.5,
  });

  // Reference dipole shells (faint background L = 2, 4, 6)
  for (const refL of [2, 4, 6]) {
    if (Math.abs(refL - shell) < 0.25 || refL > shell * 1.15) continue;
    const refFoot = lossCone(refL).footLatitudeDeg;
    ctx.save();
    ctx.strokeStyle = colors.contour;
    ctx.globalAlpha = 0.38;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const lat = ((i - 30) / 30) * refFoot * radians;
      const r = refL * Math.cos(lat) ** 2;
      const px = xOf(r * Math.cos(lat));
      const py = yOf(r * Math.sin(lat));
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Full active L-shell field line (dashed secondary)
  const buildShell = maxLatDeg => indexed(81, i => {
    const lat = ((i - 40) / 40) * maxLatDeg * radians;
    const r = shell * Math.cos(lat) ** 2;
    return [xOf(r * Math.cos(lat)), yOf(r * Math.sin(lat))];
  });
  const fullPts = buildShell(foot);
  const activeMax = Math.min(mirror, foot);
  const bouncePts = buildShell(activeMax);

  ctx.save();
  ctx.strokeStyle = colors.secondary;
  ctx.lineWidth = 1.6;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  fullPts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.stroke();
  ctx.restore();

  // Active bounce segment (solid primary or danger if precipitates)
  const activeColor = lost ? colors.danger : colors.wave;
  ctx.save();
  ctx.strokeStyle = activeColor;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  bouncePts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.stroke();
  ctx.restore();

  // Earth disc + 100 km loss atmosphere ring
  const atmR = Math.max(rePx * (1 + 100 / earthKm), rePx + 2.5);
  ctx.save();
  ctx.strokeStyle = lost ? colors.danger : colors.signal;
  ctx.lineWidth = 1.6;
  ctx.setLineDash([3, 2]);
  ctx.beginPath();
  ctx.arc(cx, cy, atmR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  drawEarthDisc(ctx, colors, cx, cy, Math.max(11, rePx), { showGrid: rePx >= 18, label: rePx >= 18 ? 'Earth' : '' });
  haloLabel(ctx, colors, '100 km loss', cx, cy + atmR + 13, {
    color: lost ? colors.danger : colors.signalInk, size: 9.5, weight: 600,
  });

  // Mirror / loss diamond markers
  for (const [mx, my] of [bouncePts[0], bouncePts.at(-1)]) {
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = lost ? colors.danger : colors.signal;
    ctx.strokeStyle = colors.surface;
    ctx.lineWidth = 1.5;
    ctx.fillRect(-4.2, -4.2, 8.4, 8.4);
    ctx.strokeRect(-4.2, -4.2, 8.4, 8.4);
    ctx.restore();
  }

  // L-shell crossing label at equator
  haloLabel(ctx, colors, `L = ${shell}`, xOf(shell), cy - 9, {
    align: 'center', color: colors.wave, size: 10.5, weight: 600,
  });

  // Animated bouncing particle along active field line
  const bounceLat = activeMax * Math.sin(phase * Math.PI * 2) * radians;
  const br = shell * Math.cos(bounceLat) ** 2;
  const pbx = xOf(br * Math.cos(bounceLat));
  const pby = yOf(br * Math.sin(bounceLat));
  ctx.save();
  ctx.fillStyle = activeColor;
  ctx.strokeStyle = colors.surface;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(pbx, pby, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Velocity-space loss-cone inset in upper-right corner
  const insetW = width < 340 ? 96 : 112;
  const insetH = width < 340 ? 80 : 90;
  const ix = width - insetW - 10;
  const iy = 10;
  ctx.save();
  ctx.fillStyle = colors.surface;
  ctx.strokeStyle = colors.line;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(ix, iy, insetW, insetH, 6);
  ctx.fill();
  ctx.stroke();

  const ox = ix + 16;
  const oy = iy + insetH - 16;
  const rayR = Math.min(insetW - 28, insetH - 30);

  // Loss cone wedge (angle from +v_parallel axis, which is horizontal right)
  const lcRad = Math.min(89, lossPitch) * radians;
  ctx.fillStyle = colors.danger;
  ctx.globalAlpha = 0.22;
  ctx.beginPath();
  ctx.moveTo(ox, oy);
  ctx.arc(ox, oy, rayR, -lcRad, 0);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  // Axes (v_parallel right, v_perp up)
  ctx.strokeStyle = colors.axis;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(ox, oy);
  ctx.lineTo(ox + rayR + 4, oy);
  ctx.moveTo(ox, oy);
  ctx.lineTo(ox, oy - rayR - 4);
  ctx.stroke();

  // Loss-cone boundary ray
  ctx.strokeStyle = colors.danger;
  ctx.lineWidth = 1.4;
  ctx.setLineDash([3, 2]);
  ctx.beginPath();
  ctx.moveTo(ox, oy);
  ctx.lineTo(ox + rayR * Math.cos(lcRad), oy - rayR * Math.sin(lcRad));
  ctx.stroke();
  ctx.setLineDash([]);

  // Current pitch-angle vector
  const pRad = pitch * radians;
  drawVector(ctx, colors, ox, oy, ox + rayR * Math.cos(pRad), oy - rayR * Math.sin(pRad), {
    color: lost ? colors.danger : colors.wave,
    width: 2,
    headSize: 5,
  });
  ctx.restore();

  haloLabel(ctx, colors, 'Loss cone', ix + insetW * 0.5, iy + 12, {
    color: colors.ink, size: 9.5, weight: 600,
  });
  haloLabel(ctx, colors, 'v∥', ox + rayR + 2, oy + 11, { align: 'right', color: colors.muted, size: 9 });
  haloLabel(ctx, colors, 'v⊥', ox - 3, oy - rayR + 2, { align: 'right', color: colors.muted, size: 9 });
  haloLabel(ctx, colors, `α_LC ${number(lossPitch, 2)}°`, ix + insetW - 6, iy + 24, {
    align: 'right', color: colors.danger, size: 9, weight: 600,
  });
}

function drawEquatorialDrift({ ctx, width, height, colors }, { species, shell, sampled, lost, phase }) {
  const cx = width * 0.5;
  const cy = height * 0.53;
  const maxRe = Math.max(shell * 1.28, ...(sampled ? sampled.flatMap(p => p.map(Math.abs)) : [shell * 1.28]));
  const pxPerRe = Math.min(width - 42, height - 42) / (2 * maxRe);
  const xOf = rx => cx + rx * pxPerRe;
  const yOf = ry => cy - ry * pxPerRe;

  graticule(ctx, colors, width, height, cx, cy, Math.max(22, pxPerRe * 2), [
    [0, cy, width, cy],
    [cx, 0, cx, height],
  ]);

  // North-pole view B-field symbol (B ⊙ out of page at equator)
  const bx = 24;
  const by = 24;
  ctx.save();
  ctx.strokeStyle = colors.secondary;
  ctx.fillStyle = colors.secondary;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(bx, by, 7.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(bx, by, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  haloLabel(ctx, colors, 'B north (out)', bx + 13, by + 3.5, {
    align: 'left', color: colors.secondary, size: 10, weight: 600,
  });

  // Guiding-centre L-shell reference ring
  const shellR = shell * pxPerRe;
  ctx.save();
  ctx.strokeStyle = colors.contour;
  ctx.lineWidth = 1.4;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.arc(cx, cy, shellR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Boris numerical trace if available (trapped proton)
  if (sampled && sampled.length > 1) {
    ctx.save();
    ctx.strokeStyle = colors.wave;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    sampled.forEach(([rx, ry], i) => {
      const px = xOf(rx);
      const py = yOf(ry);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.restore();
  } else if (!lost) {
    // Electron guiding-centre drift ring
    ctx.save();
    ctx.strokeStyle = colors.cyan;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy, shellR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Earth disc at centre
  drawEarthDisc(ctx, colors, cx, cy, Math.max(10, pxPerRe), {
    showGrid: pxPerRe >= 16,
    label: pxPerRe >= 18 ? 'Earth' : '',
  });

  // Drift direction arc & animated particle
  const proton = species === 'proton';
  // Viewed from above North Pole: westward is clockwise (decreasing longitude), eastward is CCW.
  const driftDir = proton ? -1 : 1;
  if (!lost) {
    const arcR = shellR + 14;
    const aStart = Math.PI * 0.28;
    const aEnd = aStart + driftDir * 0.72;
    ctx.save();
    ctx.strokeStyle = proton ? colors.accent : colors.cyan;
    ctx.fillStyle = proton ? colors.accent : colors.cyan;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, arcR, -aStart, -aEnd, driftDir > 0);
    ctx.stroke();
    const tipX = cx + arcR * Math.cos(aEnd);
    const tipY = cy - arcR * Math.sin(aEnd);
    const tang = Math.atan2(-driftDir * Math.cos(aEnd), -driftDir * Math.sin(aEnd));
    arrowhead(ctx, tipX, tipY, tang, 6);
    ctx.restore();

    let px;
    let py;
    if (sampled && sampled.length > 1) {
      const idx = Math.min(sampled.length - 1, Math.floor(phase * (sampled.length - 1)));
      px = xOf(sampled[idx][0]);
      py = yOf(sampled[idx][1]);
    } else {
      const ang = driftDir * phase * Math.PI * 2;
      px = cx + shellR * Math.cos(ang);
      py = cy - shellR * Math.sin(ang);
    }
    ctx.save();
    ctx.fillStyle = proton ? colors.accent : colors.cyan;
    ctx.strokeStyle = colors.surface;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, py, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else {
    haloLabel(ctx, colors, 'Precipitates before drift', cx, cy + shellR * 0.55 + 16, {
      color: colors.danger, size: 10.5, weight: 600,
    });
  }

  haloLabel(ctx, colors, proton ? 'p⁺ westward (CW)' : 'e⁻ eastward (CCW)', width - 12, height - 11, {
    align: 'right', color: proton ? colors.accent : colors.cyan, size: 10.5, weight: 600,
  });
  haloLabel(ctx, colors, `L = ${shell} R_E`, 12, height - 11, {
    align: 'left', color: colors.muted, size: 10,
  });
}

function MirrorRatio({ shell, pitch, mirrors, foot, lost }) {
  const field = indexed(65, i => {
    const lat = i * 65 / 64;
    return [lat, Math.log10(dipoleMagnitude(shell, lat) / dipoleMagnitude(shell, 0))];
  });
  const lower = field.map(([lat, ratio]) => [lat, ratio + Math.log10(0.9)]);
  const upper = field.map(([lat, ratio]) => [lat, ratio + Math.log10(1.1)]);
  const mirrorField = Math.log10(1 / Math.sin(pitch * radians) ** 2);
  const footRatio = Math.log10(dipoleMagnitude(shell, foot) / dipoleMagnitude(shell, 0));

  return (
    <PlotStage
      formula="B_m / B_eq = 1 / sin²α_eq"
      status={lost ? 'IN LOSS CONE' : `λ_m = ±${number(mirrors)}°`}
      tone={lost ? 'danger' : 'success'}
      captionLeft="Dipole field ratio vs latitude · ±10% band"
      captionRight={`Foot λ = ${number(foot)}°`}
    >
      <Plot
        label="Dipole field ratio versus latitude with a ten percent sensitivity band and mirror condition"
        xLabel="Magnetic latitude (°)"
        yUnit="log₁₀ (B / B_eq)"
        xDomain={[0, 65]}
        yDomain={[-0.1, 3]}
        xTicks={[0, 15, 30, 45, 60]}
        yTicks={[0, 1, 2, 3]}
        height={264}
      >
        {(x, y, top, bottom) => (
          <>
            <Band lower={lower} upper={upper} x={x} y={y} fill={chart.nominal} />
            <Curve points={field} x={x} y={y} stroke={chart.nominal} />
            {foot <= 65 && (
              <>
                <line x1={x(foot)} x2={x(foot)} y1={top} y2={bottom} stroke={chart.danger} strokeWidth={1.6} strokeDasharray="3 3" />
                <text x={Math.min(x(62), x(foot) - 4)} y={top + 13} textAnchor="end" fill={chart.danger}>
                  100 km ({number(foot, 2)}°)
                </text>
              </>
            )}
            <Curve points={[[0, Math.min(3, mirrorField)], [65, Math.min(3, mirrorField)]]} x={x} y={y} stroke={chart.decision} dash="6 4" width={1.8} />
            {mirrors <= 65 && mirrorField <= 3 && (
              <>
                <circle cx={x(mirrors)} cy={y(mirrorField)} r="4.5" fill={lost ? chart.danger : chart.decision} />
                <text x={x(Math.min(54, mirrors + 3))} y={y(mirrorField) - 7} textAnchor="start" fill={lost ? chart.danger : chart.decision}>
                  {lost ? 'Below 100 km' : `Mirror ${number(mirrors, 2)}°`}
                </text>
              </>
            )}
            {foot <= 65 && footRatio <= 3 && (
              <circle cx={x(foot)} cy={y(footRatio)} r="3.5" fill={chart.danger} />
            )}
          </>
        )}
      </Plot>
    </PlotStage>
  );
}

function Dipole({ mode }) {
  const drift = mode === 'drift';
  const [species, setSpecies] = useState('proton');
  const [energy, setEnergy] = useState(4);
  const [pitch, setPitch] = useState(drift ? 90 : 30);
  const [shell, setShell] = useState(4);
  const [playing, setPlaying] = useState(false);
  const [phase, setPhase] = useState(0.15);

  usePlayback({
    playing,
    onTick: dt => setPhase(p => (p + dt * 0.22) % 1),
  });

  const energyEv = dipoleEnergy[energy] * 1e6;
  const mirror = mirrorLatitude(pitch);
  const loss = lossCone(shell);
  const lost = pitch <= loss.pitchDeg;
  const fieldT = dipoleMagnitude(shell, 0);
  const gyro = gyration({ energyEv, species, fieldT, pitchDeg: pitch });
  const trace = useMemo(() => (drift && !lost && species === 'proton'
    ? traceParticle({ mode: 'dipole', L: shell, energyEv, pitchDeg: pitch, species, maxSteps: 60000 }) : null),
  [drift, lost, species, shell, energyEv, pitch]);
  const sampled = useMemo(
    () => trace?.points.map(([, px, py]) => [px / CONSTANTS.earthRadius, py / CONSTANTS.earthRadius]),
    [trace],
  );

  const drawShell = useCallback(
    frame => drawMeridionalShell(frame, { shell, mirror, foot: loss.footLatitudeDeg, lossPitch: loss.pitchDeg, pitch, lost, phase }),
    [shell, mirror, loss.footLatitudeDeg, loss.pitchDeg, pitch, lost, phase],
  );

  const drawEq = useCallback(
    frame => drawEquatorialDrift(frame, { species, shell, sampled, lost, phase }),
    [species, shell, sampled, lost, phase],
  );

  return (
    <LabInstrument>
      <div className="lab-dual-stage">
        <PlotStage
          formula="r = L R_E cos²λ"
          status={lost ? 'PRECIPITATES' : 'TRAPPED'}
          tone={lost ? 'danger' : 'success'}
          captionLeft="Meridional shell + velocity-space loss cone"
          captionRight={`α = ${pitch}° · α_LC = ${number(loss.pitchDeg)}°`}
        >
          <LabCanvas
            draw={drawShell}
            className="lab-canvas"
            label={lost
              ? `Dipole shell L = ${shell} with equatorial pitch ${pitch} degrees inside the ${number(loss.pitchDeg)} degree loss cone, precipitating at 100 km`
              : `Dipole shell L = ${shell} with trapped particle mirroring at plus or minus ${number(mirror)} degrees latitude outside the ${number(loss.pitchDeg)} degree loss cone`}
          />
        </PlotStage>

        {drift ? (
          <PlotStage
            formula="T_d ∝ |q| B₀ R_E² / (L p v)"
            status={lost ? 'LOST' : species === 'proton' ? 'WESTWARD (p⁺)' : 'EASTWARD (e⁻)'}
            tone={lost ? 'danger' : 'primary'}
            captionLeft={sampled ? 'Boris equatorial trace · viewed from north' : 'Guiding-centre equatorial drift · north view'}
            captionRight={lost ? 'No closed drift' : `T_d ≈ ${number(driftPeriod({ energyEv, L: shell, pitchDeg: pitch, species }))} s`}
          >
            <LabCanvas
              draw={drawEq}
              className="lab-canvas"
              label={`Equatorial view of ${species} drift on shell L = ${shell} viewed from above the north magnetic pole, drifting ${species === 'proton' ? 'westward' : 'eastward'}`}
            />
          </PlotStage>
        ) : (
          <MirrorRatio shell={shell} pitch={pitch} mirrors={mirror} foot={loss.footLatitudeDeg} lost={lost} />
        )}
      </div>

      <PlaybackBar
        playing={playing}
        onTogglePlay={() => setPlaying(v => !v)}
        onStep={() => { setPlaying(false); setPhase(p => (p + 0.08) % 1); }}
        onReset={() => { setPlaying(false); setPhase(0.15); }}
        stepLabel="Step motion"
        readout={drift
          ? `Bounce + ${species === 'proton' ? 'westward' : 'eastward'} drift · phase ${Math.round(phase * 100)}%`
          : `Mirror bounce phase ${Math.round(phase * 100)}%`}
      />

      {!drift && (
        <Legend items={[
          ['Dipole B(λ)/B_eq', chart.nominal, 'solid'],
          ['±10% sensitivity', chart.nominal, 'band'],
          ['Mirror level 1/sin²α', chart.decision, 'dashed'],
          ['100 km loss footpoint', chart.danger, 'dotted'],
        ]} />
      )}

      <Controls>
        <Select name="Particle species" value={species} onChange={setSpecies} options={speciesOptions} />
        <Slider name="Kinetic energy" value={energy} onChange={setEnergy} min={0} max={dipoleEnergy.length - 1} format={i => dipoleEnergy[i] + ' MeV'} />
        <Slider name="Equatorial pitch" value={pitch} onChange={setPitch} min={5} max={90} step={5} format={unit('°')} />
        <Slider name="Dipole shell L" value={shell} onChange={setShell} min={1.5} max={6.5} step={0.5} format={unit('Earth radii')} />
      </Controls>

      <Metrics items={[
        ['Model · equatorial field', number(fieldT * 1e6) + ' µT'],
        ['Physics · local gyroradius', number(gyro.gyroradius / 1e3) + ' km'],
        ['Gyroradius as a fraction of shell radius', number(100 * gyro.gyroradius / (shell * CONSTANTS.earthRadius)) + '%'],
        ['Model · mirror latitude', lost ? 'Below 100 km boundary' : '±' + number(mirror) + '°', lost ? 'danger' : 'success'],
        ['Model · loss-cone limit', number(loss.pitchDeg) + '°', 'signal'],
        ['Model outcome', lost ? 'Precipitates in the loss cone' : 'Trapped in this idealisation', lost ? 'danger' : 'success'],
        ...(drift && !lost ? [['Analytic drift estimate', number(driftPeriod({ energyEv, L: shell, pitchDeg: pitch, species })) + ' s ' + (species === 'proton' ? 'westward' : 'eastward'), 'primary']] : []),
        ...(trace ? [['Numerical trace', trace.capped ? 'Step cap reached' : Math.abs(trace.longitudeTravelledDeg) >= 360 ? 'Full turn in ' + number(trace.time) + ' s' : 'Trace stopped before one turn']] : []),
      ]} />

      <ModelNote>The centred, untilted dipole has a 100 km loss boundary and no electric field. The guiding-centre mirror assumes small gyroradius. Finite gyroradius and launch phase can shift the numerical trajectory, particularly at high energy or larger shells. The field-ratio band shifts the ideal field ratio by ±10% for illustration. A proton drift trace uses at most 60,000 steps. The electron case uses the guiding-centre estimate in drift mode.</ModelNote>

      <ExactValues
        title="Inspect magnetic field and trapping values"
        columns={['Latitude', 'Field (µT)', 'Field ratio']}
        rows={[0, 15, 30, 45, 60].map(lat => [lat + '°', number(dipoleMagnitude(shell, lat) * 1e6), number(dipoleMagnitude(shell, lat) / fieldT)])}
      />
    </LabInstrument>
  );
}

export default function ParticleMotionLab({ mode = 'uniform' }) {
  return mode === 'uniform' ? <Uniform /> : <Dipole mode={mode} />;
}
