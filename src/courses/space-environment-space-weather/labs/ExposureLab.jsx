import React, { useCallback, useState } from 'react';
import LabCanvas from '../../../components/lab/LabCanvas.jsx';
import {
  crisp, drawDimension, drawVector, graticule, haloLabel,
} from '../../../components/lab/canvasKit.js';
import { LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import {
  annualDose, aoErosion, atomicOxygen, doseMargin, REGIMES, singleEventRate,
} from './models.js';
import {
  Band, chart, Controls, Curve, ExactValues, indexed, Legend, Metrics, ModelNote, number, Plot, Select, Slider, unit,
} from './views.jsx';

const orbitOptions = Object.entries(REGIMES).map(([key, { label }]) => [key, label]);

const hazards = {
  'leo-low': ['Occasional during disturbed passes', 'Usually lower', 'South Atlantic Anomaly transits'],
  'leo-polar': ['Check auroral and polar crossings', 'Usually lower', 'Polar access during solar particle events'],
  meo: ['Check eclipse and plasma', 'Investigate early', 'Long outer-belt electron exposure'],
  geo: ['Investigate eclipse charging', 'Investigate early', 'Substorms and deep electron penetration'],
  interplanetary: ['Check solar wind and photoemission', 'Depends on transients and design', 'Solar particles and galactic cosmic rays'],
};

function clipLogCurve(points, yMin, yMax) {
  return points
    .filter(([, val]) => val > 0 && Number.isFinite(val))
    .map(([d, val]) => [d, Math.log10(val)])
    .filter(([, logV]) => logV >= yMin - 0.05 && logV <= yMax + 0.05)
    .map(([d, logV]) => [d, Math.max(yMin, Math.min(yMax, logV))]);
}

function Dose({ comparison = false }) {
  const [regime, setRegime] = useState('leo-low');
  const [shieldMm, setShield] = useState(2.5);
  const [years, setYears] = useState(3);
  const [designMargin, setMargin] = useState(2);
  const [rating, setRating] = useState('30');
  const partRatingKrad = Number(rating);

  const result = doseMargin({ regime, shieldMm, years, designMargin, partRatingKrad });
  const depths = indexed(37, i => 1 + i / 4);
  const breakdown = depths.map(depth => ({ depth, ...annualDose(regime, depth) }));

  const predicted = breakdown.map(({ depth, total }) => [depth, total * years]);
  const low = predicted.map(([depth, dose]) => [depth, Math.log10(dose / 2)]);
  const high = predicted.map(([depth, dose]) => [depth, Math.log10(dose * 2)]);
  const nominal = predicted.map(([depth, dose]) => [depth, Math.log10(dose)]);
  const requirement = predicted.map(([depth, dose]) => [depth, Math.log10(dose * designMargin)]);
  const gate = Math.log10(partRatingKrad);

  const yMin = Math.floor(Math.min(low.at(-1)[1], gate - 0.5));
  const yMax = Math.ceil(Math.max(high[0][1], gate + 0.3, requirement[0][1]));
  const yTicks = indexed(yMax - yMin + 1, i => yMin + i);

  const electronCurve = clipLogCurve(breakdown.map(({ depth, electron }) => [depth, electron * years]), yMin, yMax);
  const protonCurve = clipLogCurve(breakdown.map(({ depth, proton }) => [depth, proton * years]), yMin, yMax);
  const xrayCurve = clipLogCurve(breakdown.map(({ depth, secondaryXRay }) => [depth, secondaryXRay * years]), yMin, yMax);
  const hasXray = xrayCurve.length >= 2;
  const hasElectrons = electronCurve.length >= 2;

  const [surface, deep, secondary] = hazards[regime];
  const passTone = result.pass ? 'success' : 'danger';
  const passBadge = result.pass ? 'WITHIN MARGIN' : 'EXCEEDS MARGIN';

  return (
    <LabInstrument>
      <PlotStage
        formula="Dose requirement"
        status={`${passBadge} (${number(partRatingKrad/result.required, 2)}×)`}
        tone={passTone}
        captionLeft="Synthetic Al-sphere dose-depth with particle components & ×/÷ 2 band"
        captionRight={`${shieldMm} mm Al (${number(result.arealDensityGcm2)} g/cm²) · ${years} y`}
      >
        <Plot
          label="Illustrative silicon dose by shielding thickness with electron, proton, and bremsstrahlung components, sensitivity band, design requirement, and part rating"
          xLabel="Aluminium shielding (mm)"
          yUnit="log₁₀ dose (krad(Si))"
          xDomain={[1, 10]}
          yDomain={[yMin, yMax]}
          xTicks={[1, 3, 5, 7, 10]}
          yTicks={yTicks}
          height={284}
        >
          {(x, y) => (
            <>
              <Band lower={low} upper={high} x={x} y={y} fill={chart.nominal} opacity={0.18} />
              {hasElectrons && <Curve points={electronCurve} x={x} y={y} stroke={chart.cyan} dash="4 3" width={1.6} />}
              <Curve points={protonCurve} x={x} y={y} stroke={chart.violet} dash="2 3" width={1.7} />
              {hasXray && <Curve points={xrayCurve} x={x} y={y} stroke={chart.accent} dash="6 3" width={1.7} />}
              <Curve points={nominal} x={x} y={y} stroke={chart.nominal} width={2.5} />
              <Curve points={requirement} x={x} y={y} stroke={chart.decision} dash="8 3 2 3" width={1.9} />
              <line x1={x(1)} x2={x(10)} y1={y(gate)} y2={y(gate)} stroke={result.pass ? chart.physical : chart.danger} strokeWidth={1.8} />
              <text x={x(9.8)} y={y(gate) - 5} textAnchor="end" fill={result.pass ? chart.physical : chart.danger}>
                Part rating {partRatingKrad} krad
              </text>
              <circle cx={x(shieldMm)} cy={y(Math.log10(result.dose))} r="4.8" fill={chart.nominal} stroke="var(--lab-plot)" strokeWidth={1.5} />
              <circle cx={x(shieldMm)} cy={y(Math.log10(result.required))} r="4" fill={result.pass ? chart.decision : chart.danger} />
            </>
          )}
        </Plot>
      </PlotStage>

      <Legend items={[
        ['Total dose', chart.nominal, 'solid'],
        ['×/÷ 2 sensitivity', chart.nominal, 'band'],
        ...(hasElectrons ? [['Electrons', chart.cyan, 'dashed']] : []),
        ['Protons', chart.violet, 'dotted'],
        ...(hasXray ? [['Bremsstrahlung X-ray', chart.accent, 'dashed']] : []),
        ['Design requirement', chart.decision, 'dashdot'],
        ['Part rating', result.pass ? chart.physical : chart.danger, 'solid'],
      ]} />

      <Controls>
        <Select name="Orbit" value={regime} onChange={setRegime} options={orbitOptions} />
        <Slider name="Aluminium-equivalent shielding" value={shieldMm} onChange={setShield} min={1} max={10} step={0.5} format={unit('mm')} />
        <Slider name="Mission duration" value={years} onChange={setYears} min={1} max={10} format={unit('years')} />
        <Slider name="Radiation design factor" value={designMargin} onChange={setMargin} min={1} max={3} step={0.5} format={value => value + '×'} />
        <Select name="Part tolerance" value={rating} onChange={setRating} options={['10', '30', '100'].map(key => [key, key + ' krad(Si)'])} />
      </Controls>

      <Metrics items={[
        ['Synthetic model · mission dose', number(result.dose) + ' krad(Si)', 'primary'],
        ['Sensitivity · mission dose', number(result.dose / 2) + '–' + number(result.dose * 2) + ' krad(Si)'],
        ['Decision · scaled requirement', number(result.required) + ' krad(Si)', passTone],
        ['Part rating comparison', result.pass ? 'Selected rating meets the numerical requirement' : 'Selected rating falls below the numerical requirement', passTone],
        ['Surface charging priority', surface],
        ['Internal charging priority', deep],
        ['Additional particle priority', secondary],
      ]} />

      <ModelNote>The badge compares the rating with the requirement. The vertical scale adjusts to the dose range. Each step multiplies dose by ten. The curves are illustrative. Direct electrons attenuate rapidly while protons fall more gradually. In medium and geostationary orbit, secondary bremsstrahlung X-rays generated by electrons slowing in the shield flatten the curve at thicker shielding. The spread is an illustrative sensitivity range and the design factor is a separate decision. Real spectra, transport, geometry and part testing are needed for qualification.</ModelNote>

      {comparison ? (
        <ExactValues
          title="Inspect orbital regime and charging priorities"
          columns={['Regime', 'Nominal dose (krad(Si))', 'Surface charging', 'Internal charging', 'Other exposure']}
          rows={[
            ...orbitOptions.map(([key, label]) => [label, number(annualDose(key, shieldMm).total * years), ...hazards[key].slice(0, 2), REGIMES[key].hazards]),
            ['Highly elliptical orbit', 'Needs time-resolved spectrum', 'Check by orbit phase', 'Check belt crossings', 'Drag near low perigee, hours in changing radiation regions'],
          ]}
        />
      ) : (
        <ExactValues
          title="Inspect shielding and dose"
          columns={['Aluminium (mm)', 'Electron (krad(Si))', 'Proton (krad(Si))', 'Secondary X-ray (krad(Si))', 'Mission dose (krad(Si))', 'With design factor (krad(Si))']}
          rows={[...new Set([1, 2, 2.5, 4, 6, 8, 10, shieldMm])].sort((a, b) => a - b).map(depth => {
            const dose = annualDose(regime, depth);
            return [depth, number(dose.electron * years), number(dose.proton * years), number(dose.secondaryXRay * years), number(dose.total * years), number(dose.total * years * designMargin)];
          })}
        />
      )}
    </LabInstrument>
  );
}

function drawSeeSchematic({ ctx, width, height, colors }, { threshold, perYear }) {
  const pad = 16;
  graticule(ctx, colors, width, height, pad, height * 0.5, 28);

  // Silicon device cross-section block
  const devX = width * 0.16;
  const devY = height * 0.24;
  const devW = width * 0.68;
  const devH = height * 0.52;

  ctx.save();
  ctx.fillStyle = colors.card;
  ctx.strokeStyle = colors.axis;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(devX, devY, devW, devH, 6);
  ctx.fill();
  ctx.stroke();

  // Sensitive junction volume inside silicon (size visually reflects vulnerability: lower threshold = larger effective cross-section)
  const vuln = Math.max(0.22, Math.min(1, 1 - Math.log10(threshold) / 2.15));
  const svW = devW * (0.3 + 0.28 * vuln);
  const svH = devH * 0.48;
  const svX = devX + (devW - svW) * 0.52;
  const svY = devY + (devH - svH) * 0.44;

  const upsetActive = perYear > 0;
  ctx.fillStyle = upsetActive ? colors.signal : colors.secondary;
  ctx.globalAlpha = 0.2;
  ctx.fillRect(svX, svY, svW, svH);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = upsetActive ? colors.signal : colors.secondary;
  ctx.lineWidth = 1.8;
  ctx.strokeRect(svX, svY, svW, svH);

  // Heavy ion strike track entering top-left and crossing sensitive volume
  const x1 = devX - 18;
  const y1 = devY - 12;
  const x2 = svX + svW * 0.68;
  const y2 = devY + devH + 10;

  // Ionization charge plume along track inside silicon
  ctx.strokeStyle = upsetActive ? colors.danger : colors.wave;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(devX + 6, devY + 4);
  ctx.lineTo(x2 - 4, devY + devH - 4);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Core particle strike vector
  drawVector(ctx, colors, x1, y1, x2, y2, {
    color: upsetActive ? colors.danger : colors.wave,
    width: 2.2,
    headSize: 7,
  });

  // Charge collection nodes inside sensitive volume
  if (upsetActive) {
    const cx = svX + svW * 0.42;
    const cy = svY + svH * 0.5;
    for (const [dx, dy] of [[-12, -8], [10, 6], [-4, 10], [14, -6]]) {
      ctx.fillStyle = colors.danger;
      ctx.beginPath();
      ctx.arc(cx + dx, cy + dy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  haloLabel(ctx, colors, 'Heavy-ion track (LET)', Math.max(66, devX + 36), Math.max(16, devY - 14), {
    color: upsetActive ? colors.danger : colors.wave, size: 10, weight: 600,
  });
  haloLabel(ctx, colors, 'Sensitive volume', svX + svW * 0.5, svY + svH + 14, {
    color: upsetActive ? colors.signalInk : colors.secondary, size: 10, weight: 600,
  });
  haloLabel(ctx, colors, 'Silicon substrate', devX + devW - 6, devY + 14, {
    align: 'right', color: colors.muted, size: 9.5,
  });
  haloLabel(ctx, colors, `Gate: LET > ${threshold} MeV·cm²/mg`, width * 0.5, height - 10, {
    color: colors.ink, size: 10.5, weight: 600,
  });
}

function Events() {
  const [regime, setRegime] = useState('leo-low');
  const [threshold, setThreshold] = useState(5);
  const result = singleEventRate({ regime, device: { threshold } });
  const contributions = result.bins.map(bin => [Math.log10(bin.let), bin.contribution * 1e6]);
  const max = Number(Math.max(0.01, ...contributions.map(([, rate]) => rate * 2.05)).toPrecision(2));
  const logTh = Math.log10(threshold);
  const upsetAreaPts = contributions.filter(([l]) => l >= logTh);
  const areaPolygon = upsetAreaPts.length >= 2
    ? [[upsetAreaPts[0][0], 0], ...upsetAreaPts, [upsetAreaPts.at(-1)[0], 0]]
    : null;

  const rateTone = result.perYear === 0 ? 'success' : result.perYear >= 0.5 ? 'danger' : result.perYear >= 0.05 ? 'signal' : 'primary';
  const rateBadge = result.perYear === 0 ? 'ABOVE CUTOFF (0/YR)' : `${number(result.perYear)} EVENTS / YR`;

  const drawSchematic = useCallback(
    frame => drawSeeSchematic(frame, { threshold, perYear: result.perYear }),
    [threshold, result.perYear],
  );

  return (
    <LabInstrument>
      <div className="lab-dual-stage">
        <PlotStage
          formula="R = Σ σ(LET) · ΔΦ(LET)"
          status={rateBadge}
          tone={rateTone}
          captionLeft="Bin upset contribution above device LET threshold"
          captionRight={`LET_th = ${threshold} MeV·cm²/mg`}
        >
          <Plot
            label="Synthetic single-event contribution by energy transfer bin with device LET threshold gate and integrated upset area"
            xLabel="log₁₀ LET (MeV cm²/mg)"
            yUnit="Events / 10⁶ dev-days"
            xDomain={[0, 2]}
            yDomain={[0, max]}
            xTicks={[0, 0.5, 1, 1.5, 2]}
            yTicks={[0, Number(number(max / 2, 2)), Number(number(max, 2))]}
            height={272}
          >
            {(x, y, top, bottom) => (
              <>
                {/* Shaded integrated upset region above threshold */}
                {areaPolygon && (
                  <polygon
                    points={areaPolygon.map(([lx, ly]) => `${x(lx).toFixed(1)},${y(ly).toFixed(1)}`).join(' ')}
                    fill={chart.decision}
                    fillOpacity={0.22}
                  />
                )}
                <Band
                  lower={contributions.map(([l, rate]) => [l, rate / 2])}
                  upper={contributions.map(([l, rate]) => [l, rate * 2])}
                  x={x}
                  y={y}
                  fill={chart.nominal}
                  opacity={0.18}
                />
                <Curve points={contributions} x={x} y={y} stroke={chart.nominal} width={2.3} />

                {/* Vertical device LET threshold gate */}
                <line x1={x(logTh)} x2={x(logTh)} y1={top} y2={bottom} stroke={chart.decision} strokeWidth={2} strokeDasharray="5 3" />
                <text
                  x={x(logTh) + (logTh > 1.45 ? -6 : 6)}
                  y={top + 14}
                  textAnchor={logTh > 1.45 ? 'end' : 'start'}
                  fill={chart.decision}
                >
                  Threshold {threshold}
                </text>
              </>
            )}
          </Plot>
        </PlotStage>

        <PlotStage
          formula="Charge along a track"
          status={result.perYear === 0 ? 'BELOW THRESHOLD' : 'UPSET REGION ACTIVE'}
          tone={rateTone}
          captionLeft="Heavy-ion charge deposition in sensitive volume"
          captionRight={REGIMES[regime].label.split(' (')[0]}
        >
          <LabCanvas
            draw={drawSchematic}
            className="lab-canvas"
            label={`Schematic of a heavy-ion track depositing charge across a silicon sensitive volume with LET threshold ${threshold} MeV cm squared per mg`}
          />
        </PlotStage>
      </div>

      <Legend items={[
        ['Nominal bin rate', chart.nominal, 'solid'],
        ['×/÷ 2 flux band', chart.nominal, 'band'],
        ['Integrated upset area', chart.decision, 'band'],
        ['LET threshold gate', chart.decision, 'dashed'],
      ]} />

      <Controls>
        <Select name="Orbit" value={regime} onChange={setRegime} options={orbitOptions} />
        <Slider name="Device threshold" value={threshold} onChange={setThreshold} min={1} max={100} format={unit('MeV cm²/mg')} />
      </Controls>

      <Metrics items={[
        ['Model · events per device per day', number(result.perDay), 'primary'],
        ['Model · events per device per year', number(result.perYear), rateTone],
        ['Sensitivity · events per device per year', number(result.perYear / 2) + ' to ' + number(result.perYear * 2)],
      ]} />

      <ModelNote>The solid curve gives the contribution from each bin. Add the bin values for the device rate. The vertical scale adjusts to the largest contribution. Horizontal steps of one multiply energy transfer by ten. The band scales the synthetic heavy-ion flux by one half to twice nominal. A device test supplies the linear energy transfer threshold and measured cross-section for a flight analysis.</ModelNote>

      <ExactValues
        title="Inspect representative single-event bins"
        columns={['LET (MeV cm²/mg)', 'Flux (cm⁻² day⁻¹)', 'Events per device per day']}
        rows={result.bins.filter((_, i) => i % 15 === 0 || i === result.bins.length - 1).map(bin => [number(bin.let), number(bin.flux), number(bin.contribution)])}
      />
    </LabInstrument>
  );
}

const REFERENCE_KAPTON_UM = 125; // Standard 5 mil (125 µm) Kapton H thermal-blanket outer layer

function drawKaptonGauge({ ctx, width, height, colors }, { recessionUm, exposure, altitudeKm, flux }) {
  graticule(ctx, colors, width, height, 20, height * 0.5, 28);

  const filmTop = height * 0.42;
  const filmBot = height * 0.80;
  const filmLeft = width * 0.14;
  const filmRight = width * 0.86;
  const fullThicknessPx = filmBot - filmTop;
  const scaleMaxUm = Math.max(REFERENCE_KAPTON_UM, Math.ceil(recessionUm / 25) * 25);
  const erodedFrac = Math.min(1, recessionUm / REFERENCE_KAPTON_UM);
  const erodedPx = Math.min(fullThicknessPx, (recessionUm / scaleMaxUm) * fullThicknessPx);
  const breached = recessionUm >= REFERENCE_KAPTON_UM;
  const intactTop = filmTop + erodedPx;

  ctx.save();
  // Original Kapton outline (ghosted eroded zone)
  ctx.fillStyle = colors.danger;
  ctx.globalAlpha = 0.1;
  ctx.fillRect(filmLeft, filmTop, filmRight - filmLeft, erodedPx);
  ctx.globalAlpha = 1;

  // Remaining intact Kapton H polymer cross-section (amber-gold tint)
  if (intactTop < filmBot) {
    ctx.fillStyle = colors.signal;
    ctx.globalAlpha = 0.34;
    ctx.fillRect(filmLeft, intactTop, filmRight - filmLeft, filmBot - intactTop);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = colors.signal;
    ctx.lineWidth = 2;
    ctx.strokeRect(filmLeft, intactTop, filmRight - filmLeft, filmBot - intactTop);
  }

  // Original surface dashed reference line
  ctx.strokeStyle = colors.muted;
  ctx.lineWidth = 1.4;
  ctx.setLineDash([5, 3]);
  ctx.beginPath();
  ctx.moveTo(filmLeft, crisp(filmTop));
  ctx.lineTo(filmRight, crisp(filmTop));
  ctx.stroke();
  ctx.setLineDash([]);

  // Backing substrate line
  ctx.strokeStyle = colors.axis;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(filmLeft - 8, crisp(filmBot + 2));
  ctx.lineTo(filmRight + 8, crisp(filmBot + 2));
  ctx.stroke();

  // Ram atomic-oxygen flux vectors arriving from top (angle & density reflect ram-facing exposure)
  const arrowCount = exposure <= 0 ? 0 : Math.max(3, Math.round(3 + exposure * 4));
  const arrowStartY = 24;
  const arrowEndY = Math.max(arrowStartY + 18, intactTop - 6);
  const tiltDx = (1 - exposure) * 28;
  for (let i = 0; i < arrowCount; i++) {
    const ax = filmLeft + ((i + 0.5) / arrowCount) * (filmRight - filmLeft);
    drawVector(ctx, colors, ax - tiltDx, arrowStartY, ax, arrowEndY, {
      color: colors.cyan,
      width: 1.7,
      headSize: 5.5,
    });
  }
  ctx.restore();

  // Labels
  haloLabel(ctx, colors, exposure === 0 ? 'Wake / 0% ram (no O impact)' : `Ram O flux · ${Math.round(exposure * 100)}% facing`, width * 0.5, 16, {
    color: colors.cyan, size: 10.5, weight: 600,
  });

  if (erodedPx >= 14) {
    drawDimension(ctx, colors, filmRight + 10, filmTop, filmRight + 10, intactTop, '', {
      color: colors.danger, headSize: 4,
    });
  }

  haloLabel(
    ctx,
    colors,
    breached
      ? `Eroded ${number(recessionUm)} µm (exceeds 125 µm foil)`
      : `Intact: ${number(Math.max(0, REFERENCE_KAPTON_UM - recessionUm))} / ${REFERENCE_KAPTON_UM} µm`,
    width * 0.5,
    breached ? (filmTop + filmBot) * 0.5 + 4 : Math.min(filmBot - 10, Math.max(intactTop + 15, (intactTop + filmBot) * 0.5 + 4)),
    {
      color: breached ? colors.danger : colors.ink,
      size: 10.5,
      weight: 650,
    },
  );

  haloLabel(ctx, colors, `h = ${altitudeKm} km · ${(flux * 1e-4).toExponential(1)} cm⁻² s⁻¹`, width * 0.5, height - 10, {
    color: colors.muted, size: 9.5,
  });
  if (erodedFrac > 0.02 && erodedFrac < 1) {
    haloLabel(ctx, colors, `−${number(recessionUm)} µm`, filmLeft + 6, filmTop + Math.min(erodedPx - 3, 13), {
      align: 'left', color: colors.danger, size: 9.5, weight: 600,
    });
  }
}

function Oxygen() {
  const [altitudeKm, setAltitude] = useState(450);
  const [f107, setSolar] = useState(140);
  const [years, setYears] = useState(3);
  const [exposure, setExposure] = useState(1);

  const { density, flux } = atomicOxygen({ altitudeKm, f107, exposure });
  const recession = aoErosion({ fluxM2s: flux, years });
  const end = Number(Math.max(1, recession.recessionUm * 2.05).toPrecision(3));
  const rows = [0, 0.25, 0.5, 0.75, 1].map(fraction => [years * fraction, recession.recessionUm * fraction]);

  const breached = recession.recessionUm >= REFERENCE_KAPTON_UM;
  const thin = !breached && recession.recessionUm >= REFERENCE_KAPTON_UM * 0.4;
  const filmTone = breached ? 'danger' : thin ? 'signal' : 'success';
  const filmBadge = breached ? 'EXCEEDS 125 µm FOIL' : thin ? 'SIGNIFICANT EROSION' : 'WITHIN 125 µm FOIL';

  const drawGauge = useCallback(
    frame => drawKaptonGauge(frame, { recessionUm: recession.recessionUm, exposure, altitudeKm, flux }),
    [recession.recessionUm, exposure, altitudeKm, flux],
  );

  return (
    <LabInstrument>
      <div className="lab-dual-stage">
        <PlotStage
          formula="Δx = Φ_AO · E_y"
          status={`Δx = ${number(recession.recessionUm, recession.recessionUm >= 100 ? 5 : 4)} µm`}
          tone={filmTone}
          captionLeft="Kapton H recession over time · ×/÷ 2 density band"
          captionRight={`E_y = 3.0×10⁻²⁴ cm³/atom`}
        >
          <Plot
            label="Estimated Kapton recession with density sensitivity band"
            xLabel="Exposure (years)"
            yUnit="Recession (µm)"
            xDomain={[0, years]}
            yDomain={[0, end]}
            xTicks={[0, years / 2, years]}
            yTicks={[0, Number(number(end / 2)), Number(number(end))]}
            height={272}
          >
            {(x, y) => (
              <>
                <Band
                  lower={rows.map(([t, depth]) => [t, depth / 2])}
                  upper={rows.map(([t, depth]) => [t, depth * 2])}
                  x={x}
                  y={y}
                  fill={chart.nominal}
                  opacity={0.18}
                />
                {REFERENCE_KAPTON_UM <= end && (
                  <>
                    <line x1={x(0)} x2={x(years)} y1={y(REFERENCE_KAPTON_UM)} y2={y(REFERENCE_KAPTON_UM)} stroke={chart.danger} strokeWidth={1.5} strokeDasharray="5 3" />
                    <text x={x(years) - 4} y={y(REFERENCE_KAPTON_UM) - 5} textAnchor="end" fill={chart.danger}>125 µm foil</text>
                  </>
                )}
                <Curve points={rows} x={x} y={y} stroke={chart.nominal} width={2.4} />
                <circle cx={x(years)} cy={y(recession.recessionUm)} r="4.5" fill={chart.nominal} />
              </>
            )}
          </Plot>
        </PlotStage>

        <PlotStage
          formula="Φ_AO = n_O · v_ram · f_ram · t"
          status={filmBadge}
          tone={filmTone}
          captionLeft="Kapton H 125 µm cross-section erosion gauge"
          captionRight={`Ram ${Math.round(exposure * 100)}%`}
        >
          <LabCanvas
            draw={drawGauge}
            className="lab-canvas"
            label={`Kapton film cross-section showing ${number(recession.recessionUm, recession.recessionUm >= 100 ? 5 : 4)} micrometers eroded out of a 125 micrometer reference foil under ${Math.round(exposure * 100)} percent ram exposure at ${altitudeKm} km`}
          />
        </PlotStage>
      </div>

      <Legend items={[
        ['Nominal recession', chart.nominal, 'solid'],
        ['×/÷ 2 density band', chart.nominal, 'band'],
        ['125 µm reference foil', chart.danger, 'dashed'],
      ]} />

      <Controls>
        <Slider name="Orbit altitude" value={altitudeKm} onChange={setAltitude} min={350} max={700} step={25} format={unit('km')} />
        <Slider name="Solar activity proxy F10.7" value={f107} onChange={setSolar} min={65} max={250} step={5} format={unit('sfu')} />
        <Slider name="Exposure duration" value={years} onChange={setYears} min={1} max={6} format={unit('years')} />
        <Slider name="Ram-facing fraction" value={exposure} onChange={setExposure} min={0} max={1} step={0.05} format={value => Math.round(value * 100) + '%'} />
      </Controls>

      <Metrics items={[
        ['Empirical · oxygen density', density.toExponential(2) + ' atoms/m³'],
        ['Model · ram fluence', recession.fluence.toExponential(2) + ' atoms/cm²', 'primary'],
        ['Model · Kapton H recession', number(recession.recessionUm, recession.recessionUm >= 100 ? 5 : 4) + ' µm', filmTone],
        ['Sensitivity · recession', number(recession.recessionUm / 2) + ' to ' + number(recession.recessionUm * 2) + ' µm'],
      ]} />

      <ModelNote>The graph rescales to fit the chosen duration and erosion range. Beyond 125 µm it shows the depth in a thicker sample. The density is a frozen global average for the March equinox. It averages over differences between day and night and across latitude. The model uses a fixed 7.6 km/s ram speed at ap 15. The band divides and multiplies density by two as a sensitivity exercise. Real fluence needs density along the trajectory, surface orientation and a measured material erosion yield.</ModelNote>

      <ExactValues
        title="Inspect oxygen exposure over time"
        columns={['Years', 'Fluence (atoms/cm²)', 'Recession (µm)']}
        rows={rows.map(([t, depth]) => [t, (recession.fluence * t / years).toExponential(2), number(depth)])}
      />
    </LabInstrument>
  );
}

export default function ExposureLab({ mode = 'dose' }) {
  return mode === 'events' ? <Events /> : mode === 'oxygen' ? <Oxygen /> : <Dose comparison={mode === 'regimes'} />;
}
