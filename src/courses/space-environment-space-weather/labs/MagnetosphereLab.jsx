import React, { useCallback, useMemo, useState } from 'react';
import { Noses } from '../figures/Boundary.jsx';
import { Drawing } from './Experiment.jsx';
import { noseDistances, crossingAngle } from './models.js';
import LabCanvas from '../../../components/lab/LabCanvas.jsx';
import {
  crisp, drawDimension, drawEarthDisc, drawVector, graticule, haloLabel,
} from '../../../components/lab/canvasKit.js';
import { LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import {
  burtonStorm, dynamicPressure, ecssStandoff, GEOSTATIONARY_RE, pressureBalanceStandoff,
  shueMagnetopause, stormClass, syntheticCmeDriver,
} from './models.js';
import {
  Band, chart, Controls, Curve, ExactValues, indexed, Legend, Metrics, ModelNote, number, Plot, Select, Slider, unit,
} from './views.jsx';

const presets = {
  quiet: [5, 400, 0],
  stream: [12, 550, -5],
  sheath: [25, 750, -12],
  compression: [30, 800, -20],
};

function drawMagnetopauseScene({ ctx, width, height, colors }, { shape, low, high, pressureNpa }) {
  // Choose Earth-radius scale so even high standoff (~16 RE) + bow shock fits nicely
  const earthX = width * 0.66;
  const earthY = height * 0.52;
  const maxSunwardRe = 24;
  const pxPerRe = Math.min((earthX - 24) / maxSunwardRe, (height * 0.44) / 14.5);
  const xOf = re => earthX + re * pxPerRe;
  const yOf = re => earthY - re * pxPerRe;

  graticule(ctx, colors, width, height, earthX, earthY, Math.max(22, pxPerRe * 4), [
    [0, earthY, width, earthY],
    [earthX, 0, earthX, height],
  ]);

  const curvePts = (scaleFactor, offsetRe = 0) => indexed(73, i => {
    const theta = ((i - 36) / 36) * 1.95; // ~ ±112 deg
    const r = Math.max(1.1, shape.radiusAt(theta) * scaleFactor + offsetRe);
    return [xOf(-r * Math.cos(theta)), yOf(r * Math.sin(theta))];
  });

  const bowPts = curvePts(1.28, 0);
  const mpPts = curvePts(1, 0);
  const lowPts = curvePts(1, low - shape.r0);
  const highPts = curvePts(1, high - shape.r0);

  // Shaded magnetosheath between bow shock and nominal magnetopause
  ctx.save();
  ctx.beginPath();
  bowPts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  for (let i = mpPts.length - 1; i >= 0; i--) ctx.lineTo(mpPts[i][0], mpPts[i][1]);
  ctx.closePath();
  ctx.fillStyle = colors.signal;
  ctx.globalAlpha = 0.11;
  ctx.fill();
  ctx.restore();

  // ±0.8 RE sensitivity band around Shue magnetopause
  ctx.save();
  ctx.beginPath();
  highPts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  for (let i = lowPts.length - 1; i >= 0; i--) ctx.lineTo(lowPts[i][0], lowPts[i][1]);
  ctx.closePath();
  ctx.fillStyle = colors.wave;
  ctx.globalAlpha = 0.2;
  ctx.fill();
  ctx.strokeStyle = colors.wave;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 1.1;
  ctx.setLineDash([3, 3]);
  ctx.stroke();
  ctx.restore();

  // Bow shock dashed curve
  ctx.save();
  ctx.strokeStyle = colors.signal;
  ctx.lineWidth = 1.8;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  bowPts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.stroke();
  ctx.restore();

  // Nominal Shue magnetopause (solid primary wave)
  ctx.save();
  ctx.strokeStyle = colors.wave;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  mpPts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.stroke();
  ctx.restore();

  // GEO orbit ring (6.62 RE) with noon exposure highlight
  const geoR = GEOSTATIONARY_RE * pxPerRe;
  const exposed = shape.r0 < GEOSTATIONARY_RE;
  const marginal = !exposed && low < GEOSTATIONARY_RE;

  ctx.save();
  ctx.strokeStyle = colors.secondary;
  ctx.lineWidth = 1.8;
  ctx.setLineDash([5, 3]);
  ctx.beginPath();
  ctx.arc(earthX, earthY, geoR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  if (exposed || marginal) {
    // Highlight sunward noon sector of GEO ring
    ctx.strokeStyle = exposed ? colors.danger : colors.signal;
    ctx.lineWidth = 4;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    const angle = crossingAngle(shape, exposed ? 0 : low - shape.r0);
    ctx.arc(earthX, earthY, geoR, Math.PI - angle, Math.PI + angle);
    ctx.stroke();
  }
  ctx.restore();

  // Earth disc
  const earthR = Math.max(8, pxPerRe * 1.15);
  drawEarthDisc(ctx, colors, earthX, earthY, earthR, {
    sunAngle: Math.PI,
    showGrid: earthR >= 14,
    label: '',
  });
  haloLabel(ctx, colors, 'Earth', earthX + earthR + 6, earthY + 4, {
    align: 'left', color: colors.ink, size: 10, weight: 600,
  });

  // Both pressures act at the same nose, on opposite sides.
  const noseX = xOf(-shape.r0);
  const start = Math.max(6, noseX - 62);
  drawVector(ctx, colors, start, earthY, noseX - 1, earthY, { color: colors.signal, width: 2, headSize: 6 });
  drawVector(ctx, colors, earthX - earthR - 3, earthY, noseX + 1, earthY, { color: colors.wave, width: 2, headSize: 6 });
  // Standoff dimension r0 below the Sun-Earth line
  const dimY = earthY + Math.max(24, geoR * 0.42);
  drawDimension(ctx, colors, noseX, dimY, earthX, dimY, '', {
    color: colors.wave, headSize: 5,
  });

  // GEO label in bottom-right
  const geoLabelX = earthX + 13;
  const geoLabelY = Math.min(height - 14, earthY + geoR + 18);
  haloLabel(ctx, colors, 'GEO', geoLabelX, geoLabelY, {
    align: 'right',
    color: exposed ? colors.danger : marginal ? colors.signalInk : colors.secondary,
    size: 10,
    weight: 600,
  });

  // Pressure callout in top-right
  haloLabel(ctx, colors, `Wind ${number(pressureNpa)} nPa`, width - 12, 18, {
    align: 'right', color: colors.muted, size: 10,
  });
}

function Standoff() {
  const [preset, setPreset] = useState('quiet');
  const [[density, speed, bz], setWind] = useState(presets.quiet);
  const update = (index) => (value) => {
    setPreset('custom');
    setWind(wind => wind.with(index, value));
  };
  const pressure = dynamicPressure(density, speed);
  const pressureNpa = pressure * 1e9;
  const dipoleNose = pressureBalanceStandoff(pressure).toFixed(2) + ' Earth radii';
  const ecssNose = ecssStandoff(density, speed).toFixed(2) + ' Earth radii';
  const shape = shueMagnetopause(bz, pressureNpa);
  const low = shape.r0 - 0.8;
  const high = shape.r0 + 0.8;

  const statusBadge = high < GEOSTATIONARY_RE
    ? ['NOSE INSIDE GEO', 'danger']
    : low < GEOSTATIONARY_RE
      ? ['BAND REACHES GEO', 'signal']
      : ['NOSE OUTSIDE GEO', 'success'];

  const exposure = high < GEOSTATIONARY_RE
    ? 'Nose inside geostationary orbit across band'
    : low < GEOSTATIONARY_RE
      ? 'Sensitivity band overlaps geostationary orbit'
      : 'Nose outside geostationary orbit across band';

  const drawScene = useCallback(
    frame => drawMagnetopauseScene(frame, { shape, low, high, pressureNpa }),
    [shape.r0, shape.alpha, low, high, pressureNpa],
  );

  return (
    <LabInstrument>
      <PlotStage
        formula="Sunward nose"
        status={statusBadge[0]}
        tone={statusBadge[1]}
        captionLeft="Shue boundary with bow shock and sheath"
        captionRight={`Nose at ${shape.r0.toFixed(2)} Earth radii`}
      >
        <LabCanvas
          draw={drawScene}
          className="lab-canvas"
          label={`Sunward magnetopause at ${shape.r0.toFixed(2)} Earth radii with bow shock, magnetosheath, plus or minus 0.8 Earth radii sensitivity band, Earth, and geostationary orbit at 6.62 Earth radii`}
        />
      </PlotStage>

      <Legend items={[
        ['Shue magnetopause', chart.nominal, 'solid'],
        ['Wind pressure →', chart.decision], ['← Field pressure', chart.nominal],
        ...(shape.r0 < GEOSTATIONARY_RE ? [['GEO outside the boundary', chart.danger]]
          : low < GEOSTATIONARY_RE ? [['GEO possibly outside', chart.decision]] : []),
        ['±0.8 Earth radii', chart.nominal, 'band'],
        ['Bow shock', chart.decision, 'dashed'],
        ['GEO (6.62 Earth radii)', chart.physical, 'dashed'],
      ]} />

      <Drawing height={237} maxWidth={520} label="Three models on one scale from zero to 17 Earth radii">
        {width=><Noses width={width} values={noseDistances(density,speed,bz)} max={17}/>}
      </Drawing>
      <Controls>
        <Select
          name="Synthetic wind preset"
          value={preset}
          onChange={key => { setPreset(key); if (key !== 'custom') setWind(presets[key]); }}
          options={[
            ['quiet', 'Quiet solar wind'],
            ['stream', 'Fast stream'],
            ['sheath', 'Compressed sheath'],
            ['compression', 'Strong compression'],
            ['custom', 'Custom inputs'],
          ]}
        />
        <Slider name="Proton density" value={density} onChange={update(0)} min={1} max={40} format={unit('cm⁻³')} />
        <Slider name="Wind speed" value={speed} onChange={update(1)} min={300} max={1000} step={25} format={unit('km/s')} />
        <Slider name="North–south field Bz" value={bz} onChange={update(2)} min={-30} max={20} format={unit('nT')} />
      </Controls>

      <Metrics items={[
        ['Physics · dynamic pressure', number(pressureNpa) + ' nPa', 'primary'],
        ['Physics · dipole pressure balance', dipoleNose],
        ['ECSS · pressure-only fit', ecssNose],
        ['Empirical · Shue nose', shape.r0.toFixed(2) + ' ± 0.8 Earth radii', statusBadge[1]],
        ['Decision screen', exposure, statusBadge[1]],
      ]} />

      <ModelNote>All three bars run from zero to 17 Earth radii. The shaded band is an illustrative sensitivity allowance around the Shue fit. Local time and boundary shape matter for a crossing.</ModelNote>

      <ExactValues
        title="Inspect standoff estimates"
        columns={['Quantity', 'Input or result', 'Basis']}
        rows={[
          ['Dipole balance', dipoleNose, 'Physics approximation'],
          ['ECSS balance', ecssNose, 'Pressure-only fit'],
          ['Shue band', number(low) + '–' + number(high) + ' Earth radii', 'Empirical fit and teaching allowance'],
          ['GEO orbit radius', number(GEOSTATIONARY_RE) + ' Earth radii', 'Reference geometry'],
        ]}
      />
    </LabInstrument>
  );
}

function niceStormAxis(minDst) {
  const candidates = [50, 100, 150, 200, 250];
  let step = 50;
  for (const s of candidates) {
    const low = Math.min(-s, Math.floor(minDst / s) * s);
    const high = s;
    const count = Math.round((high - low) / s) + 1;
    if (count <= 6) {
      step = s;
      const ticks = [];
      for (let v = low; v <= high; v += step) ticks.push(v);
      return { yMin: low, yMax: high, yTicks: ticks };
    }
  }
  const low = Math.floor(minDst / 250) * 250;
  const ticks = [];
  for (let v = low; v <= 250; v += 250) ticks.push(v);
  return { yMin: low, yMax: 250, yTicks: ticks };
}

function Storm() {
  const [speed, setSpeed] = useState(800);
  const [bz, setBz] = useState(-20);
  const [duration, setDuration] = useState(12);

  const { model, stronger, weaker, bzSeries } = useMemo(() => {
    const simulate = cloudBz => burtonStorm({
      driver: syntheticCmeDriver({ cmeSpeedKmS: speed, cloudBz, cloudHours: duration }),
      hours: 48,
      stepHours: 0.25,
    });
    const driver = syntheticCmeDriver({ cmeSpeedKmS: speed, cloudBz: bz, cloudHours: duration });
    const bzPts = indexed(193, i => {
      const hour = i * 0.25;
      return [hour, driver(hour).bz];
    });
    return {
      model: simulate(bz),
      stronger: simulate(bz - 2),
      weaker: simulate(bz + 2),
      bzSeries: bzPts,
    };
  }, [speed, bz, duration]);

  const dst = model.series.map(point => [point.hour, point.dst]);
  const lower = stronger.series.map((point, i) => [point.hour, Math.min(point.dst, weaker.series[i].dst)]);
  const upper = stronger.series.map((point, i) => [point.hour, Math.max(point.dst, weaker.series[i].dst)]);

  const minVal = Math.min(-60, stronger.minimum.dst, weaker.minimum.dst, model.minimum.dst);
  const { yMin, yMax, yTicks } = niceStormAxis(minVal);
  const cloudEnd = 12 + duration;

  const minDst = model.minimum.dst;
  const stormTone = minDst <= -250 ? 'danger' : minDst <= -100 ? 'signal' : minDst <= -50 ? 'primary' : 'success';
  const thresholds = [
    [-50, '−50 nT', chart.nominal],
    [-100, '−100 nT', chart.decision],
    [-250, '−250 nT', chart.danger],
  ].filter(([level]) => level >= yMin + 10 && level <= yMax - 10);

  return (
    <LabInstrument>
      <PlotStage
        formula="Storm response"
        status={`Minimum Dst ${number(minDst)} nT`}
        tone={stormTone}
        captionLeft="Linked solar-wind Bz driver (top) and Burton Dst response (bottom)"
        captionRight={`Illustrative Dst band · ${stormClass(minDst)}`}
      >
        <Plot
          label="Synthetic solar-wind north-south magnetic field Bz driver over 48 hours"
          xLabel=""
          yUnit="Driver Bz (nT)"
          xDomain={[0, 48]}
          yDomain={[-35, 25]}
          xTicks={[0, 12, 24, 36, 48]}
          yTicks={[-30, 0, 20]}
          height={128}
          topBand={28}
        >
          {(x, y, top, bottom) => (
            <>
              <rect x={x(6)} y={top} width={x(12) - x(6)} height={bottom - top} fill={chart.decision} fillOpacity={0.14} />
              <rect x={x(12)} y={top} width={x(cloudEnd) - x(12)} height={bottom - top} fill={chart.violet} fillOpacity={0.16} />
              <line x1={x(0)} x2={x(48)} y1={y(0)} y2={y(0)} stroke="var(--lab-axis)" strokeWidth={1.2} strokeDasharray="3 3" />
              {bz < 0 && (
                <rect x={x(12)} y={y(0)} width={x(cloudEnd) - x(12)} height={y(bz) - y(0)} fill={chart.danger} fillOpacity={0.2} />
              )}
              <Curve points={bzSeries} x={x} y={y} stroke={bz < 0 ? chart.danger : chart.physical} width={2} />
            </>
          )}
        </Plot>

        <Plot
          label="Modelled Dst in nanoteslas over time with shaded sheath and magnetic cloud intervals, example Dst thresholds and a band for cloud field uncertainty"
          xLabel="Hours from start"
          yUnit="Dst (nT)"
          xDomain={[0, 48]}
          yDomain={[yMin, yMax]}
          xTicks={[0, 12, 24, 36, 48]}
          yTicks={yTicks}
          height={258}
          topBand={28}
        >
          {(x, y, top, bottom) => (
            <>
              <rect x={x(6)} y={top} width={x(12) - x(6)} height={bottom - top} fill={chart.decision} fillOpacity={0.13} />
              <rect x={x(12)} y={top} width={x(cloudEnd) - x(12)} height={bottom - top} fill={chart.violet} fillOpacity={0.14} />
              <line x1={x(0)} x2={x(48)} y1={y(0)} y2={y(0)} stroke="var(--lab-axis)" strokeWidth={1} />
              {thresholds.map(([level, label, col]) => {
                // The −50 and −100 nT lines are too close for both labels to sit above a line.
                const onLine = level !== -100;
                const labelY = y(level) + (onLine ? 3 : 12);
                const lineStart = x(0) + (onLine ? label.length * 7 + 8 : 0);
                return (
                  <g key={level}>
                    <line x1={lineStart} x2={x(48)} y1={y(level)} y2={y(level)} stroke={col} strokeWidth={1.2} strokeDasharray="4 4" opacity={0.85} />
                    <text x={x(0) + 4} y={labelY} fill={col}>{label}</text>
                  </g>
                );
              })}
              <Band lower={lower} upper={upper} x={x} y={y} fill={chart.nominal} opacity={0.2} />
              <Curve points={dst} x={x} y={y} stroke={chart.nominal} width={2.4} />
              <circle cx={x(model.minimum.hour)} cy={y(model.minimum.dst)} r="4.5" fill={stormTone === 'danger' ? chart.danger : chart.decision} />
              <text
                x={Math.min(x(44), x(model.minimum.hour) + 8)}
                y={Math.min(bottom - 6, y(model.minimum.dst) + 14)}
                textAnchor={model.minimum.hour > 36 ? 'end' : 'start'}
                fill={stormTone === 'danger' ? chart.danger : chart.decision}
              >
                Min {number(model.minimum.dst)} nT
              </text>
            </>
          )}
        </Plot>
      </PlotStage>

      <Legend items={[
        ['Model Dst', chart.nominal, 'solid'],
        ['±2 nT Bz sensitivity', chart.nominal, 'band'],
        ['Sheath (6–12 h)', chart.decision, 'band'],
        ['Magnetic cloud', chart.violet, 'band'],
      ]} />

      <Controls>
        <Slider name="Ejection speed" value={speed} onChange={setSpeed} min={400} max={1000} step={25} format={unit('km/s')} />
        <Slider name="Cloud field Bz" value={bz} onChange={setBz} min={-30} max={20} format={unit('nT')} />
        <Slider name="Cloud duration" value={duration} onChange={setDuration} min={2} max={24} format={unit('h')} />
      </Controls>

      <Metrics items={[
        ['Synthetic cloud interval', 'Hour 12–' + cloudEnd],
        ['Empirical · minimum Dst', number(model.minimum.dst) + ' nT at hour ' + number(model.minimum.hour), stormTone],
        ['Sensitivity · minimum Dst', number(stronger.minimum.dst) + ' to ' + number(weaker.minimum.dst) + ' nT'],
        ['Empirical · closest nose', number(model.closest.standoff) + ' Earth radii at hour ' + number(model.closest.hour), model.closest.standoff < GEOSTATIONARY_RE ? 'danger' : 'primary'],
      ]} />

      <ModelNote>The Burton model starts from quiet wind. The Dst axis adjusts to fit the storm. A compressed sheath arrives from hour 6 to 12, then the magnetic cloud passes from hour 12 to hour {cloudEnd}. The shaded band shows how the result changes when cloud Bz shifts by ±2 nT. NOAA uses Kp for its G scale. This model estimates Dst and cannot give a G level.</ModelNote>

      <ExactValues
        title="Inspect synthetic drivers and storm response"
        columns={['Hour', 'Wind phase', 'Pressure (nPa)', 'Dst (nT)', 'Nose (Earth radii)']}
        rows={model.series.filter((_, i) => i % 24 === 0).map(p => [p.hour, p.phase, number(p.pressureNpa), number(p.dst), number(p.standoff)])}
      />
    </LabInstrument>
  );
}

export default function MagnetosphereLab({ mode = 'standoff' }) {
  return mode === 'storm' ? <Storm /> : <Standoff />;
}
