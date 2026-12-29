import React, { useCallback, useMemo, useState } from 'react';
import LabCanvas from '../../../components/lab/LabCanvas.jsx';
import {
  arrowhead, drawDimension, drawEarthDisc, graticule, haloLabel,
} from '../../../components/lab/canvasKit.js';
import { LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import {
  altitudeAtYears, cycleF107, decayRate, densityScaleHeight, orbitalLifetime, thermosphereDensity,
} from './models.js';
import {
  Band, chart, Controls, Curve, ExactValues, indexed, Legend, Metrics, ModelNote, number, Plot, Select, Slider, unit,
} from './views.jsx';

const activity = {
  quiet: [65, 7],
  moderate: [140, 15],
  active: [250, 100],
  cycle: [65, 15],
};

const activityOptions = [
  ['quiet', 'Quiet · 65 sfu, ap 7'],
  ['moderate', 'Moderate · 140 sfu, ap 15'],
  ['active', 'Active · 250 sfu, ap 100'],
  ['cycle', 'Ideal 11-year cycle · ap 15'],
];

const presetLabels = {
  quiet: ['QUIET THERMOSPHERE', 'success'],
  moderate: ['MODERATE ACTIVITY', 'primary'],
  active: ['HEATED THERMOSPHERE', 'signal'],
  cycle: ['11-YEAR SOLAR CYCLE', 'primary'],
};

function ProfilePlot({ f107, ap, altitudeKm, density, factor, preset, scaleHeightKm }) {
  const values = indexed(27, i => {
    const h = 150 + i * 25;
    return [Math.log10(thermosphereDensity({ altitudeKm: h, f107, ap }).value), h];
  });
  const lower = values.map(([log, h]) => [log - Math.log10(factor), h]);
  const upper = values.map(([log, h]) => [log + Math.log10(factor), h]);
  const quiet = indexed(27, i => {
    const h = 150 + i * 25;
    return [Math.log10(thermosphereDensity({ altitudeKm: h, f107: 65, ap: 7 }).value), h];
  });

  const logRho = Math.log10(density);
  // Visual scale-height bracket: show +H (density drops by 1/e, -0.4343 decades), or -H if near 800 km
  const goUp = altitudeKm + scaleHeightKm <= 780;
  const h2 = goUp ? altitudeKm + scaleHeightKm : altitudeKm - scaleHeightKm;
  const logRho2 = goUp ? logRho - Math.LOG10E : logRho + Math.LOG10E;
  const [badgeText, badgeTone] = presetLabels[preset];

  return (
    <>
      <PlotStage
        formula="ρ(h) = ρ₀ exp(−Δh / H)"
        status={`${badgeText} · H = ${number(scaleHeightKm)} km`}
        tone={badgeTone}
        captionLeft="NRLMSIS 2.1 global-mean neutral density · quiet reference"
        captionRight={`h = ${altitudeKm} km · ×/÷ ${factor} band`}
      >
        <Plot
          label="Global mean density profile with quiet reference, sensitivity band, and local scale height"
          xLabel="log₁₀ mass density (kg/m³)"
          yUnit="Altitude (km)"
          xDomain={[-16, -8]}
          yDomain={[150, 800]}
          xTicks={[-16, -14, -12, -10, -8]}
          yTicks={[150, 300, 450, 600, 800]}
          height={284}
        >
          {(x, y, top, bottom, left, right) => {
            const px = x(logRho);
            const py = y(altitudeKm);
            const px2 = x(Math.max(-15.8, Math.min(-8.2, logRho2)));
            const py2 = y(h2);
            const bracketRight = px < (left + right) * 0.45;
            const scaleText = right - left < 230
              ? `H = ${number(scaleHeightKm)} km`
              : `H = ${number(scaleHeightKm)} km (ρ${goUp ? '/e' : '×e'})`;
            return (
              <>
                <Band lower={lower} upper={upper} x={x} y={y} fill={chart.nominal} opacity={0.18} />
                <Curve points={quiet} x={x} y={y} stroke={chart.physical} dash="5 4" width={1.8} />
                <Curve points={values} x={x} y={y} stroke={chart.nominal} width={2.4} />

                {/* Local scale height H visual L-bracket */}
                <path
                  d={`M${px.toFixed(1)} ${py.toFixed(1)} V${py2.toFixed(1)} H${px2.toFixed(1)}`}
                  fill="none"
                  stroke={chart.decision}
                  strokeWidth={1.8}
                  strokeDasharray="3 2"
                />
                <circle cx={px2} cy={py2} r="3" fill={chart.decision} />
                <circle cx={px} cy={py} r="4.8" fill={chart.decision} stroke="var(--lab-plot)" strokeWidth={1.5} />
                <text
                  x={bracketRight ? Math.min(right - 4, px + 8) : Math.max(left + 4, px - 8)}
                  y={(py + py2) / 2 + 4}
                  textAnchor={bracketRight ? 'start' : 'end'}
                  fill={chart.decision}
                >
                  {scaleText}
                </text>
              </>
            );
          }}
        </Plot>
      </PlotStage>

      <Legend items={[
        ['Selected activity', chart.nominal, 'solid'],
        [`×/÷ ${factor} density band`, chart.nominal, 'band'],
        ['Quiet reference (65 sfu)', chart.physical, 'dashed'],
        ['Selected height & scale height H', chart.decision, 'dot'],
      ]} />
    </>
  );
}

function drawShrinkingOrbit({ ctx, width, height, colors }, { altitudeKm, alt180, lifetimeYears, capped }) {
  const cx = width * 0.5;
  const cy = height * 0.54;
  const maxR = Math.min(width, height) * 0.41;
  const earthR = Math.max(24, maxR * 0.44);
  // Exaggerate LEO shell (0..750 km) linearly outside Earth for clear visual inspection
  const altToR = km => earthR + (Math.max(0, Math.min(750, km)) / 750) * (maxR - earthR);

  graticule(ctx, colors, width, height, cx, cy, Math.max(22, Math.round(maxR / 2.5)), [
    [0, cy, width, cy],
    [cx, 0, cx, height],
  ]);

  const reentryR = altToR(150);
  const startR = altToR(altitudeKm);
  const midR = altToR(alt180);

  // Shaded dense-thermosphere re-entry zone (Earth to 150 km)
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, reentryR, 0, Math.PI * 2);
  ctx.arc(cx, cy, earthR, 0, Math.PI * 2, true);
  ctx.fillStyle = colors.danger;
  ctx.globalAlpha = 0.16;
  ctx.fill();

  // 150 km stop boundary ring
  ctx.strokeStyle = colors.danger;
  ctx.lineWidth = 1.6;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.arc(cx, cy, reentryR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Initial orbit ring
  ctx.strokeStyle = colors.wave;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, startR, 0, Math.PI * 2);
  ctx.stroke();

  // Spiral decay trajectory from initial orbit down to 150 km
  ctx.strokeStyle = colors.signal;
  ctx.lineWidth = 2;
  ctx.beginPath();
  const turns = 1.35;
  const steps = 90;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const ang = -Math.PI * 0.5 + u * turns * Math.PI * 2;
    // Accelerating inward decay (quadratic in u)
    const r = startR - (startR - reentryR) * (u * u);
    const px = cx + r * Math.cos(ang);
    const py = cy + r * Math.sin(ang);
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Arrowhead at end of decay spiral on 150 km shell
  const endAng = -Math.PI * 0.5 + turns * Math.PI * 2;
  const endX = cx + reentryR * Math.cos(endAng);
  const endY = cy + reentryR * Math.sin(endAng);
  ctx.fillStyle = colors.signal;
  arrowhead(ctx, endX, endY, endAng + Math.PI * 0.62, 6);

  // 180-day altitude marker if distinct from start
  if (Math.abs(startR - midR) >= 3) {
    ctx.strokeStyle = colors.secondary;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.arc(cx, cy, midR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Spacecraft marker at initial orbit top
  ctx.fillStyle = colors.wave;
  ctx.strokeStyle = colors.surface;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy - startR, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Earth disc
  drawEarthDisc(ctx, colors, cx, cy, earthR, { showGrid: true, label: 'Earth' });

  // Vertical altitude gauge callouts
  haloLabel(ctx, colors, `Start ${altitudeKm} km`, cx, Math.max(15, cy - startR - 10), {
    color: colors.wave, size: 10.5, weight: 650,
  });
  haloLabel(ctx, colors, '150 km stop', cx, cy + reentryR + 13, {
    color: colors.danger, size: 9.5, weight: 600,
  });

  // Inward radial dimension on the right showing decay drop
  if (startR - reentryR >= 22) {
    drawDimension(ctx, colors, cx + reentryR, cy, cx + startR, cy, '', {
      color: colors.signalInk, headSize: 4,
    });
  }

  // Bottom readout
  haloLabel(ctx, colors, capped ? `Decay > ${lifetimeYears} y` : `Re-entry ~${number(lifetimeYears)} y`, width - 10, height - 10, {
    align: 'right', color: colors.muted, size: 10, weight: 600,
  });
  haloLabel(ctx, colors, 'Exaggerated shell scale', 10, height - 10, {
    align: 'left', color: colors.muted, size: 9.5,
  });
}

function niceHorizonTicks(horizon) {
  const step = horizon <= 10 ? 2 : horizon <= 25 ? 5 : horizon <= 50 ? 10 : 25;
  const ticks = [];
  for (let v = 0; v <= horizon; v += step) ticks.push(v);
  if (ticks.at(-1) !== horizon && horizon - ticks.at(-1) >= step * 0.4) ticks.push(horizon);
  return ticks;
}

function LifetimePlot({ settings, factor, altitudeKm }) {
  const [nominal, slow, fast, quiet] = useMemo(() => [
    settings,
    { ...settings, densityFactor: 1 / factor },
    { ...settings, densityFactor: factor },
    { ...settings, f107: 65, ap: 7, cycle: null },
  ].map(orbitalLifetime), [settings, factor]);

  const horizon = Math.max(8, Math.ceil(Math.max(slow.years, quiet.years) / 5) * 5);
  const ticks = niceHorizonTicks(horizon);
  const sample = run => indexed(161, i => {
    const time = horizon * i / 160;
    return [time, altitudeAtYears(run.track, time)];
  });
  const lifetime = run => (run.capped ? '>' + run.years + ' y' : run.years.toFixed(2) + ' y');
  const alt180Nominal = altitudeAtYears(nominal.track, 180 / 365.25);
  const earlyLoss = run => number(altitudeKm - altitudeAtYears(run.track, 180 / 365.25));
  const exceedsScreen = nominal.years > 8;

  const drawOrbit = useCallback(
    frame => drawShrinkingOrbit(frame, {
      altitudeKm,
      alt180: alt180Nominal,
      lifetimeYears: nominal.years,
      capped: nominal.capped,
    }),
    [altitudeKm, alt180Nominal, nominal.years, nominal.capped],
  );

  return (
    <>
      <div className="lab-dual-stage">
        <PlotStage
          formula="da/dt = −ρ √(μ a) / C_b"
          status={exceedsScreen ? 'EXCEEDS 8-YR SCREEN' : 'DECAYS WITHIN 8 YR'}
          tone={exceedsScreen ? 'signal' : 'success'}
          captionLeft="Circular altitude decay · 150 km stop boundary"
          captionRight={`Nominal ${lifetime(nominal)}`}
        >
          <Plot
            label="Orbital altitude over time with high and low density sensitivity tracks, quiet reference, and 150 km stop threshold"
            xLabel="Years from launch"
            yUnit="Altitude (km)"
            xDomain={[0, horizon]}
            yDomain={[150, 750]}
            xTicks={ticks}
            yTicks={[150, 350, 550, 750]}
            height={272}
          >
            {(x, y, top, bottom) => (
              <>
                {/* Shaded re-entry threshold band near 150 km */}
                <rect x={x(0)} y={y(185)} width={x(horizon) - x(0)} height={y(150) - y(185)} fill={chart.danger} fillOpacity={0.14} />
                <line x1={x(0)} x2={x(horizon)} y1={y(150)} y2={y(150)} stroke={chart.danger} strokeWidth={1.8} strokeDasharray="5 3" />
                <text x={x(horizon) - 4} y={y(162)} textAnchor="end" fill={chart.danger}>150 km stop</text>

                <Band lower={sample(fast)} upper={sample(slow)} x={x} y={y} fill={chart.nominal} opacity={0.18} />
                <Curve points={sample(quiet)} x={x} y={y} stroke={chart.physical} dash="5 4" width={1.8} />
                <Curve points={sample(nominal)} x={x} y={y} stroke={chart.nominal} width={2.4} />

                {/* 8-year disposal screen vertical line */}
                <line x1={x(8)} x2={x(8)} y1={top} y2={bottom} stroke={chart.decision} strokeWidth={1.6} strokeDasharray="3 3" />
                <text
                  x={x(8) + (8 > horizon * 0.72 ? -5 : 5)}
                  y={top + 13}
                  textAnchor={8 > horizon * 0.72 ? 'end' : 'start'}
                  fill={chart.decision}
                >
                  8 y screen
                </text>

                {/* Re-entry point dot when un-capped */}
                {!nominal.capped && nominal.years <= horizon && (
                  <circle cx={x(nominal.years)} cy={y(150)} r="4.5" fill={chart.danger} />
                )}
              </>
            )}
          </Plot>
        </PlotStage>

        <PlotStage
          formula="h₀ → 150 km"
          status={`Δh₁₈₀d = −${earlyLoss(nominal)} km`}
          tone={Number(earlyLoss(nominal)) > 15 ? 'signal' : 'primary'}
          captionLeft="Shrinking circular orbit · spiral decay toward 150 km"
          captionRight={`C_b = ${settings.ballisticCoefficient} kg/m²`}
        >
          <LabCanvas
            draw={drawOrbit}
            className="lab-canvas"
            label={`Orbital decay schematic showing a spacecraft starting at ${altitudeKm} km spiraling inward to the 150 km stop boundary over ${lifetime(nominal)}`}
          />
        </PlotStage>
      </div>

      <Legend items={[
        ['Selected activity', chart.nominal, 'solid'],
        [`×/÷ ${factor} density band`, chart.nominal, 'band'],
        ['Quiet reference (65 sfu)', chart.physical, 'dashed'],
        ['8-year screen', chart.decision, 'dotted'],
        ['150 km stop stop', chart.danger, 'dashed'],
      ]} />

      <Metrics items={[
        ['Model · time to 150 km', lifetime(nominal), exceedsScreen ? 'signal' : 'success'],
        ['Sensitivity · time to 150 km', lifetime(fast) + ' to ' + lifetime(slow)],
        ['Model · 180-day drop', earlyLoss(nominal) + ' km', 'primary'],
        ['Sensitivity · 180-day drop', earlyLoss(slow) + ' to ' + earlyLoss(fast) + ' km'],
        ['Eight-year launch-to-end screen', exceedsScreen ? 'Model exceeds the screen' : 'Model reaches 150 km by the screen', exceedsScreen ? 'signal' : 'success'],
      ]} />

      <ExactValues
        title="Inspect altitude and lifetime values"
        columns={['Years', 'Nominal altitude (km)', 'High density (km)', 'Low density (km)', 'Quiet (km)']}
        rows={[0, 180 / 365.25, 1, 3, 8, horizon]
          .filter((value, i, list) => list.indexOf(value) === i)
          .map(time => [number(time), ...[nominal, fast, slow, quiet].map(run => number(altitudeAtYears(run.track, time), 5))])}
      />
    </>
  );
}

export default function DragDecayLab({ mode = 'profile' }) {
  const [altitudeKm, setAltitude] = useState(450);
  const [ballisticCoefficient, setCoefficient] = useState(75.8);
  const [preset, setActivity] = useState('moderate');
  const [factor, setFactor] = useState(2);
  const [f107, ap] = activity[preset];
  const cycle = preset === 'cycle' ? {} : null;
  const profile = mode === 'profile';
  const density = thermosphereDensity({ altitudeKm, f107, ap }).value;
  const rate = decayRate({ densityKgM3: density, altitudeKm, ballisticCoefficient }) * 86400;
  const scaleHeightKm = densityScaleHeight({ altitudeKm, f107, ap });

  const lifetimeSettings = useMemo(
    () => ({ startKm: altitudeKm, f107, ap, cycle, ballisticCoefficient, maxYears: 100 }),
    [altitudeKm, f107, ap, preset, ballisticCoefficient],
  );

  return (
    <LabInstrument>
      {profile ? (
        <ProfilePlot {...{ f107, ap, altitudeKm, density, factor, preset, scaleHeightKm }} />
      ) : (
        <LifetimePlot settings={lifetimeSettings} factor={factor} altitudeKm={altitudeKm} />
      )}

      <Controls>
        <Select name="Synthetic activity case" value={preset} onChange={setActivity} options={profile ? activityOptions.slice(0, 3) : activityOptions} />
        <Slider name="Initial altitude" value={altitudeKm} onChange={setAltitude} min={350} max={700} step={25} format={unit('km')} />
        {!profile && (
          <Slider name="Ballistic coefficient" value={ballisticCoefficient} onChange={setCoefficient} min={30} max={150} step={0.1} format={unit('kg/m²')} />
        )}
        <Slider name="Density sensitivity factor" value={factor} onChange={setFactor} min={1} max={3} step={0.5} format={value => '× or ÷ ' + value} />
      </Controls>

      <Metrics items={[
        ['Empirical · initial density', density.toExponential(3) + ' kg/m³', 'primary'],
        ['Sensitivity · density', (density / factor).toExponential(2) + ' to ' + (density * factor).toExponential(2) + ' kg/m³'],
        profile
          ? ['Model · local scale height', number(scaleHeightKm) + ' km', 'signal']
          : ['Physics · initial altitude rate', number(rate) + ' m/day', 'signal'],
      ]} />

      <ModelNote>The density table uses NRLMSIS 2.1 global means for 20 March 2026. {!profile && 'The time axis adjusts to the longest run shown. The eight-year guide combines an illustrative three-year mission with five years for disposal.'} It averages over differences between day and night and across latitude, and does not represent different seasons. The band divides or multiplies density by the selected factor. Lifetime assumes a circular orbit and fixed coefficient, without atmospheric rotation or orbit maintenance. The 150 km stop and 100-year horizon are model boundaries.{cycle ? ' The ideal cycle starts at ' + cycleF107(0) + ' sfu and repeats every 11 years.' : ''}</ModelNote>

      {profile && (
        <ExactValues
          title="Inspect profile reference values"
          columns={['Altitude (km)', 'Quiet (kg/m³)', 'Selected (kg/m³)', 'High sensitivity (kg/m³)']}
          rows={[150, 300, 400, 450, 600, 700, 800].map(h => {
            const selected = thermosphereDensity({ altitudeKm: h, f107, ap }).value;
            return [h, thermosphereDensity({ altitudeKm: h, f107: 65, ap: 7 }).value.toExponential(3), selected.toExponential(3), (selected * factor).toExponential(3)];
          })}
        />
      )}
    </LabInstrument>
  );
}
