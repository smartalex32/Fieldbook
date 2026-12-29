import React, { useCallback, useState } from 'react';
import LabCanvas from '../../../components/lab/LabCanvas.jsx';
import { drawEarthDisc, drawVector, graticule, haloLabel } from '../../../components/lab/canvasKit.js';
import {
  DualStage, Lab, PlaybackBar, PlotStage, Slider, Trace, fixed, format, niceScale, percent, tone, usePlayhead,
} from './LabParts.jsx';
import { EARTH_RADIUS_KM, batteryCapacity, eclipseCurve, eclipseGeometry, solarArraySizing } from './models.js';

/** True when a point at orbit angle theta (0 = anti-Sun) lies inside the ideal cylindrical umbra. */
function inUmbra(theta, ratio, betaRad) {
  const u = ratio * Math.cos(theta);
  const v = ratio * Math.sin(theta);
  return u > 0 && v * v + u * u * Math.sin(betaRad) ** 2 < 1;
}

function drawOrbitScene({ ctx, width, height, colors }, { ratio, betaDeg, criticalDeg, theta, shadowed }) {
  const beta = betaDeg * Math.PI / 180;
  const mainH = Math.round(height * 0.64);
  const cx = width * 0.4;
  const cy = mainH * 0.52;
  const R = Math.min(width * 0.16, mainH * 0.3);
  const r = R * ratio;

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, mainH);
  ctx.clip();
  graticule(ctx, colors, width, mainH, cx, cy, 24);

  // Umbra cross-section in the orbit plane: v² + u² sin²β < R² on the anti-Sun side.
  const reach = width - cx - 4;
  const uMax = Math.sin(beta) > 1e-4 ? Math.min(reach, R / Math.sin(beta)) : reach;
  ctx.beginPath();
  for (let i = 0; i <= 48; i += 1) {
    const u = uMax * i / 48;
    ctx.lineTo(cx + u, cy - Math.sqrt(Math.max(0, R * R - (u * Math.sin(beta)) ** 2)));
  }
  for (let i = 48; i >= 0; i -= 1) {
    const u = uMax * i / 48;
    ctx.lineTo(cx + u, cy + Math.sqrt(Math.max(0, R * R - (u * Math.sin(beta)) ** 2)));
  }
  ctx.closePath();
  ctx.fillStyle = colors.wave;
  ctx.globalAlpha = 0.18;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.setLineDash([4, 3]);
  ctx.strokeStyle = colors.wave;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.setLineDash([]);

  // Parallel sunlight from the left.
  [-0.62, 0, 0.62].forEach(offset => {
    drawVector(ctx, colors, 6, cy + offset * R, cx - r - 10, cy + offset * R, { color: colors.signal, width: 1.6, headSize: 6 });
  });
  haloLabel(ctx, colors, 'Sunlight', 8, cy - 0.62 * R - 8, { align: 'left', color: colors.signalInk, size: 10.5, weight: 600 });

  ctx.strokeStyle = colors.secondary;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  // Eclipse arc along the orbit.
  ctx.strokeStyle = colors.signal;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  let open = false;
  ctx.beginPath();
  for (let i = 0; i <= 360; i += 1) {
    const a = -Math.PI + i * Math.PI / 180;
    if (inUmbra(a, ratio, beta)) {
      const x = cx + r * Math.cos(a);
      const y = cy - r * Math.sin(a);
      if (open) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
      open = true;
    } else open = false;
  }
  ctx.stroke();
  ctx.lineCap = 'butt';

  drawEarthDisc(ctx, colors, cx, cy, R, { sunAngle: Math.PI, label: 'Earth' });

  if (uMax > R * 1.6) {
    haloLabel(ctx, colors, 'Umbra', Math.min(width - 8, cx + r + 10), cy + 4, { align: 'left', color: colors.wave, size: 10.5, weight: 600 });
  }

  // Spacecraft with solar wings, drawn along the orbit tangent.
  const sx = cx + r * Math.cos(theta);
  const sy = cy - r * Math.sin(theta);
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(-theta);
  ctx.fillStyle = shadowed ? colors.muted : colors.wave;
  ctx.strokeStyle = colors.surface;
  ctx.lineWidth = 1.5;
  ctx.fillRect(-2, -11, 4, 22);
  ctx.beginPath();
  ctx.rect(-5, -5, 10, 10);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  haloLabel(ctx, colors, 'β ' + fixed(betaDeg, 0) + '°', width - 8, 16, { align: 'right', color: colors.ink, size: 11, weight: 600 });
  haloLabel(ctx, colors, 'Orbit plane · radii to scale', 8, mainH - 8, { align: 'left', size: 10 });
  ctx.restore();

  // Side view: orbit plane edge-on, tilted by β from the Sun line.
  const y0 = mainH;
  ctx.strokeStyle = colors.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, y0 + 0.5);
  ctx.lineTo(width, y0 + 0.5);
  ctx.stroke();
  const sideH = height - y0;
  const sy0 = y0 + sideH * 0.56;
  const ex = width * 0.4;
  const rho = Math.min(sideH * 0.28, 30);
  const chord = rho * ratio;
  ctx.fillStyle = colors.wave;
  ctx.globalAlpha = 0.16;
  ctx.fillRect(ex, sy0 - rho, width - 6 - ex, 2 * rho);
  ctx.globalAlpha = 1;
  drawVector(ctx, colors, 6, sy0, ex - chord - 12, sy0, { color: colors.signal, width: 1.6, headSize: 6 });
  haloLabel(ctx, colors, 'Side view', 8, y0 + 15, { align: 'left', color: colors.ink, size: 10.5, weight: 600 });

  ctx.fillStyle = colors.card;
  ctx.strokeStyle = colors.secondary;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(ex, sy0, rho, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const critical = criticalDeg * Math.PI / 180;
  const longArm = Math.min(chord * 1.9, width - ex - 70);
  ctx.setLineDash([4, 3]);
  ctx.strokeStyle = colors.muted;
  ctx.beginPath();
  ctx.moveTo(ex, sy0);
  ctx.lineTo(ex + longArm * Math.cos(critical), sy0 - longArm * Math.sin(critical));
  ctx.stroke();
  ctx.setLineDash([]);
  haloLabel(ctx, colors, 'β* ' + fixed(criticalDeg, 1) + '°', ex + longArm * Math.cos(critical) + 4, sy0 - longArm * Math.sin(critical) + 4,
    { align: 'left', size: 10.5, color: colors.muted });

  ctx.strokeStyle = colors.secondary;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(ex - chord * Math.cos(beta), sy0 + chord * Math.sin(beta));
  ctx.lineTo(ex + chord * Math.cos(beta), sy0 - chord * Math.sin(beta));
  ctx.stroke();
  const far = [ex + chord * Math.cos(beta), sy0 - chord * Math.sin(beta)];
  const farShadowed = ratio * Math.sin(beta) < 1;
  ctx.fillStyle = farShadowed ? colors.signal : colors.success;
  ctx.beginPath();
  ctx.arc(far[0], far[1], 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = colors.ink;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(ex, sy0, chord + 12, -beta, 0);
  ctx.stroke();
  haloLabel(ctx, colors, 'β', ex + (chord + 20) * Math.cos(beta / 2), sy0 - (chord + 20) * Math.sin(beta / 2) + 4,
    { size: 11, color: colors.ink, weight: 600 });
  haloLabel(ctx, colors, farShadowed ? 'anti-Sun point in shadow' : 'orbit clears the shadow', width - 8, height - 8,
    { align: 'right', size: 10, color: farShadowed ? colors.signalInk : colors.success, weight: 600 });
}

function OrbitBench({ ratio, betaDeg, orbit }) {
  const period = orbit.periodMin;
  const playhead = usePlayhead({ duration: period, rate: period / 9, step: period / 24, loop: true });
  const theta = Math.PI + 2 * Math.PI * playhead.time / period;
  const shadowed = inUmbra(theta, ratio, betaDeg * Math.PI / 180);
  const draw = useCallback(frame => drawOrbitScene(frame, {
    ratio, betaDeg, criticalDeg: orbit.criticalBetaDeg, theta, shadowed,
  }), [ratio, betaDeg, orbit.criticalBetaDeg, theta, shadowed]);
  return <PlotStage formula="Shadow at the current position" status={shadowed ? 'IN UMBRA' : 'SUNLIT'} tone={shadowed ? 'signal' : 'success'}>
    <LabCanvas draw={draw} className="spacecraft-canvas"
      label={`Orbit plane view at beta ${betaDeg} degrees with the Earth's cylindrical shadow, the eclipse arc and a side view comparing beta with the critical angle ${fixed(orbit.criticalBetaDeg, 1)} degrees`} />
    <div className="spacecraft-stage-foot">
      <PlaybackBar playing={playhead.playing} onTogglePlay={playhead.toggle} onStep={playhead.step} onReset={playhead.reset}
        readout={'t ' + fixed(playhead.time, 1) + ' / ' + fixed(period, 1) + ' min · ' + (shadowed ? 'eclipse' : 'sunlight')} />
    </div>
  </PlotStage>;
}

export default function Eclipse() {
  const [altitudeKm, setAltitude] = useState(550);
  const [betaDeg, setBeta] = useState(0);
  const [eclipseLoadW, setLoad] = useState(48);
  const [allowedPercent, setAllowed] = useState(30);
  const orbit = eclipseGeometry({ altitudeKm, betaDeg });
  const battery = batteryCapacity({ eclipseLoadW, eclipseMin: orbit.eclipseMin, depthOfDischarge: allowedPercent / 100 });
  const { requiredW } = solarArraySizing({ ...orbit, eclipseLoadW, sunLoadW: 53.26 });
  const minutes = format('min', 2);
  const ratio = (EARTH_RADIUS_KM + altitudeKm) / EARTH_RADIUS_KM;
  const y = niceScale(0, 40, 4);
  return <Lab scope="Find how much battery capacity a circular orbit needs in darkness. The sunlight travels in parallel rays."
    controls={<>
      <Slider name="Orbit altitude" min={350} max={1200} step={50} value={altitudeKm} onChange={setAltitude} format={format('km')} />
      <Slider name="Solar beta magnitude" min={0} max={90} value={betaDeg} onChange={setBeta} format={format('°')} />
      <Slider name="Eclipse load" min={0} max={60} value={eclipseLoadW} onChange={setLoad} format={format('W')} />
      <Slider name="Allowed depth of discharge" min={15} max={50} value={allowedPercent} onChange={setAllowed} format={value => value + '%'} />
    </>}
    metrics={[
      ['Modelled eclipse', orbit.eclipseMin ? minutes(orbit.eclipseMin) + ' · ' + percent(orbit.eclipseFraction) : 'Full sun (0 min eclipse)', orbit.eclipseMin ? 'signal' : 'success'],
      ['Sunlit recharge window', minutes(orbit.sunMin)],
      ['Critical beta angle', fixed(orbit.criticalBetaDeg, 2) + '°', 'primary'],
      ['Minimum eclipse battery capacity', battery.capacityWh ? fixed(battery.capacityWh, 1) + ' Wh' : 'Standby sizing only'],
      ['Required sunlit array power', fixed(requiredW, 1) + ' W'],
    ]}
    assumptions="The top view shows where the shadow cuts the orbit plane. Earth is a sphere of radius 6,378.137 km. We ignore partial shadow and the atmosphere. The symbol β means beta, and β* marks the angle where the orbit clears the shadow. Capacity uses 90% discharge efficiency. Array power uses a constant 53.26 W sunlit load and path efficiencies of 85% direct and 65% stored."
    headers={['Model estimate', 'Value']}
    rows={[
      ['Orbital period', minutes(orbit.periodMin)], ['Eclipse', minutes(orbit.eclipseMin)], ['Sunlit', minutes(orbit.sunMin)],
      ['Eclipse energy at load', fixed(battery.eclipseEnergyWh, 2) + ' Wh'], ['Battery energy drawn', fixed(battery.drawnWh, 2) + ' Wh'],
      ['Required sunlit output', fixed(requiredW, 2) + ' W'],
    ]}>
    <DualStage>
      <OrbitBench ratio={ratio} betaDeg={betaDeg} orbit={orbit} />
      <PlotStage formula="Time in shadow"
        status={orbit.eclipseMin ? fixed(orbit.eclipseMin, 1) + ' MIN ECLIPSE' : 'FULL SUN'} tone={orbit.eclipseMin ? 'signal' : 'success'}
        captionLeft={'Period ' + minutes(orbit.periodMin)} captionRight={'β* ' + fixed(orbit.criticalBetaDeg, 1) + '°'}>
        <Trace label="Modelled eclipse duration versus solar beta angle" xLabel="Solar beta magnitude (degrees)" yLabel="Eclipse (min)"
          xRange={[0, 90]} yRange={y.domain} xTicks={[0, 15, 30, 45, 60, 75, 90]} compactXTicks={[0, 30, 60, 90]} yTicks={y.ticks}
          lines={[{ name: 'Cylindrical shadow estimate', data: eclipseCurve({ altitudeKm }), marker: [betaDeg, orbit.eclipseMin] }]}
          spans={[{ from: orbit.criticalBetaDeg, to: 90, tone: tone.success, name: 'Full-sun betas' }]}
          cursor={betaDeg}
          limits={[{ name: 'Critical beta β*', value: orbit.criticalBetaDeg, vertical: true }]} />
      </PlotStage>
    </DualStage>
  </Lab>;
}
