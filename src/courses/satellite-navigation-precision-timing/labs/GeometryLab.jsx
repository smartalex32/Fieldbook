import React, { useState } from 'react';
import { skyPoint } from './observations.js';
import { positionEstimate, RESIDUAL_WARNING_M } from './models.js';
import {
  ExactValues, Lab, Legend, Metrics, PlotStage, Select, signed, Slider, StatusBanner, unit, useMeasuredWidth,
} from './views.jsx';

function integrityMessage(result, elevation) {
  const error = result.knownErrorM.toFixed(1)+' m from the known position.';
  if (!result.residualDegrees) return 'All four residuals are zero. There is no extra observation for a check. The fit is '+error;
  const warning = result.status === 'warning';
  const screen = warning ? 'Residual warning. The peak exceeds 1.50 m.' : 'The residuals pass the 1.50 m screen.';
  return screen+' The fit is '+error+(elevation<=40 ? ' H is close to the others in elevation, so a small disagreement can move height a long way.' : '');
}

const tones = {
  unresolved: 'danger',
  'no-redundancy': 'signal',
  warning: 'danger',
  'within-example-threshold': 'primary',
};

// Keep this exact mapping: zenith at the centre, the horizon 96 units out in a 260 by 260 view.
const centre = 130;
const horizon = 96;

function Sky({ observations, mismatch }) {
  const diagonal = Math.SQRT1_2;
  return <figure className="station-sky">
    <svg viewBox="0 0 260 260" role="img" aria-label="Synthetic satellite directions viewed from above, with zenith in the centre and the horizon at the rim">
      <circle className="station-horizon-fill" cx={centre} cy={centre} r={horizon} />
      <circle className="station-ring" cx={centre} cy={centre} r={horizon} />
      {[horizon * 2 / 3, horizon / 3].map(radius =>
        <circle key={radius} className="station-ring-minor" cx={centre} cy={centre} r={radius} />)}
      <path className="station-ring-minor" d="M34 130H226M130 34V226" />
      {[['0°', horizon], ['30°', horizon * 2 / 3], ['60°', horizon / 3]].map(([text, radius]) =>
        <text key={text} className="station-ring-label" x={centre - radius * diagonal + 3} y={centre + radius * diagonal - 3}>{text}</text>)}
      <text className="station-ring-label" x={centre + 8} y={centre + 18}>zenith</text>
      {[['N', 130, 24], ['E', 244, 135], ['S', 130, 248], ['W', 16, 135]].map(([label, x, y]) =>
        <text key={label} x={x} y={y} textAnchor="middle" className="station-axis-label">{label}</text>)}
      {observations.map(({ id, azimuthDeg, elevationDeg }) => {
        const [x, y] = skyPoint(centre, centre, horizon, azimuthDeg, elevationDeg);
        const flagged = id === 'N' && mismatch > 0;
        return id === 'H'
          ? <path key={id} className="station-model-point" d={`M${x} ${y - 10}l10 10-10 10-10-10Z`} />
          : <g key={id}>
            {flagged && <circle className="station-mismatch" cx={x} cy={y} r={9 + mismatch / 2} />}
            <circle className="station-observation" data-flag={flagged || undefined} cx={x} cy={y} r="4.5" />
          </g>;
      })}
      {observations.map(({ id, azimuthDeg, elevationDeg }) => {
        const [x, y] = skyPoint(centre, centre, horizon, azimuthDeg, elevationDeg);
        const isH = id === 'H';
        const flagged = id === 'N' && mismatch > 0;
        return <text key={'tag-' + id} className="station-tag" x={isH ? x - 16 : x + (flagged ? 11 + mismatch / 2 : 9)} y={isH ? y + 4 : y - 7}
          textAnchor={isH ? 'end' : 'start'}
          style={flagged ? { fill: 'var(--lab-danger)' } : isH ? { fill: 'var(--chart-primary)' } : undefined}>
          {flagged ? id + ' ' + signed(mismatch) + ' m' : id}
        </text>;
      })}
    </svg>
  </figure>;
}

// With H at 30° use the opposite cardinal pairs alone for the two horizontal estimates.
const overhead = positionEstimate(90,'redundant',0).covarianceDiagonal.map(Math.sqrt);
function SpreadPanel({ result }) {
  const [ref,width] = useMeasuredWidth(320,260);
  const x = value => 52+(width-100)*value/20;
  const sigma = result.covarianceDiagonal?.map(Math.sqrt) ?? [Math.sqrt(2/3), Math.sqrt(2/3), null, null];
  return <figure className="station-figure" ref={ref}>
    <svg viewBox={'0 0 '+width+' 260'} role="img" aria-label="Position and clock spread for one metre of independent range scatter">
      <text className="station-note" x="10" y="21">Position or clock spread (m)</text>
      <text className="station-note" x="10" y="39">for 1 m of range scatter</text>
      {[0,5,10,15,20].map(n=><g key={n}>
        <line className="station-gridline" x1={x(n)} x2={x(n)} y1={54} y2={211} />
        <text className="station-tick" x={x(n)} y={228} textAnchor="middle">{n}</text>
      </g>)}
      {['East','North','Up','Clock'].map((label,i)=>{
        const y=73+40*i;
        return <g key={label}>
          <text className="station-tag" x={45} y={y+4} textAnchor="end">{label}</text>
          {sigma[i] !== null ? <>
            <rect x={52} y={y-7} width={x(sigma[i])-52} height={14} fill="var(--chart-blue)" />
            <line x1={x(overhead[i])} x2={x(overhead[i])} y1={y-13} y2={y+13} stroke="var(--lab-ink)" strokeWidth={2} strokeOpacity=".62" />
            <text className="station-tag" x={width-5} y={y+4} textAnchor="end">{sigma[i].toFixed(2)}</text>
          </> : <text className="station-note" x={64} y={y+4}>No unique value</text>}
        </g>;
      })}
      <text className="station-note" x={10} y={252}>Vertical marks show H at 90°</text>
    </svg>
  </figure>;
}

// Per-satellite residual bars against the ±threshold screen.
function ResidualPanel({ result, screen }) {
  const [ref, width] = useMeasuredWidth(320, 260);
  const height = 260;
  const left = 46;
  const right = width - 14;
  const top = 34;
  const bottom = 206;
  const limit = 3.5;
  const y = value => top + (limit - Math.max(-limit, Math.min(limit, value))) / (2 * limit) * (bottom - top);
  const resolved = result.status !== 'unresolved';
  const bars = result.observations;
  const band = (right - left) / bars.length;
  const barW = Math.min(34, band * 0.55);
  return <figure className="station-figure" ref={ref}>
    <svg viewBox={`0 0 ${width} ${height}`} role="img"
      aria-label={resolved
        ? !screen ? 'Signed residuals after fitting five satellite readings' : 'Residual for each satellite against the plus or minus ' + RESIDUAL_WARNING_M.toFixed(2) + ' metre example threshold.'
        : 'Residuals unavailable because the geometry is rank deficient.'}>
      <text className="station-note" x={left} y="18">Residual (m)</text>
      {screen && <rect x={left} y={y(RESIDUAL_WARNING_M)} width={right - left} height={y(-RESIDUAL_WARNING_M) - y(RESIDUAL_WARNING_M)}
        fill="var(--lab-success)" opacity="0.08" />}
      {[-3, -1.5, 0, 1.5, 3].map(tick => <g key={tick}>
        <line className="station-gridline" x1={left} x2={right} y1={y(tick)} y2={y(tick)} />
        <text className="station-tick" x={left - 6} y={y(tick) + 4} textAnchor="end">{tick === 0 ? '0' : signed(tick, Math.abs(tick) === 1.5 ? 1 : 0)}</text>
      </g>)}
      {screen && [RESIDUAL_WARNING_M, -RESIDUAL_WARNING_M].map(value =>
        <line key={value} x1={left} x2={right} y1={y(value)} y2={y(value)}
          stroke="var(--chart-warning)" strokeWidth="1.8" strokeDasharray="6 3" />)}
      {screen && <text className="station-note" x={right - 2} y={18} textAnchor="end"
        style={{ fill: 'var(--lab-signal-ink)' }}>±{RESIDUAL_WARNING_M.toFixed(2)} m</text>}
      <path className="station-axis" d={`M${left} ${top}V${bottom}`} />
      <line className="station-axis" x1={left} x2={right} y1={y(0)} y2={y(0)} />
      {resolved
        ? bars.map(({ id, residualM }, index) => {
          const mid = left + band * (index + 0.5);
          const value = Math.abs(residualM) < 5e-4 ? 0 : residualM;
          const over = screen && Math.abs(value) > RESIDUAL_WARNING_M + 1e-9;
          const fill = over ? 'var(--lab-danger)' : 'var(--chart-blue)';
          const y0 = y(0);
          const y1 = y(value);
          return <g key={id}>
            {value === 0
              ? <line x1={mid - barW / 2} x2={mid + barW / 2} y1={y0} y2={y0} stroke={fill} strokeWidth="3" />
              : <rect x={mid - barW / 2} y={Math.min(y0, y1)} width={barW} height={Math.max(1, Math.abs(y1 - y0))}
                rx="2" fill={fill} fillOpacity={over ? 0.85 : 0.7} />}
            <text className="station-tag" x={mid} y={bottom + 18} textAnchor="middle"
              style={over ? { fill: 'var(--lab-danger)' } : undefined}>{id}</text>
            {!screen && value !== 0 && band > 44 && <text className="station-ring-label" x={mid} y={value > 0 ? y1 - 5 : y1 + 13}
              textAnchor="middle">{signed(value, 1)}</text>}
          </g>;
        })
        : <text className="station-flag" x={(left + right) / 2} y={y(.7)} textAnchor="middle">RANK DEFICIENT</text>}
      <text className="station-note" x={(left + right) / 2} y={bottom + 40} textAnchor="middle">
        {result.status === 'no-redundancy' ? 'No spare row · residuals are zero' : 'Satellite'}
      </text>
    </svg>
  </figure>;
}

export default function GeometryLab({ mode = 'fit', elevationDeg = 90, observationSet = 'redundant', mismatchM = 0 }) {
  const valid = positionEstimate(elevationDeg, observationSet, mismatchM);
  const [elevation, setElevation] = useState(valid ? elevationDeg : 90);
  const [set, setObservationSet] = useState(valid ? observationSet : 'redundant');
  const [mismatch, setMismatch] = useState(valid ? mismatchM : 0);
  const result = positionEstimate(elevation, set, mismatch);
  const resolved = result.status !== 'unresolved';
  const integrity = mode === 'integrity';
  const showGeometry = mode !== 'fit';
  const showFit = mode !== 'geometry';
  const over = resolved && result.peakResidualM > RESIDUAL_WARNING_M + 1e-9;

  const primary = showGeometry ? [['Rank', result.rank + ' of 4', resolved ? 'primary' : 'danger']] : [];
  const secondary = [];
  if (resolved && showGeometry) {
    primary.push(['Position DOP', result.pdop.toFixed(5), result.pdop > 6 ? 'signal' : 'primary'],
      ['Geometry DOP', result.gdop.toFixed(5)]);
  }
  if (resolved && integrity) {
    primary.push(['Peak residual magnitude', result.residualDegrees ? result.peakResidualM.toFixed(3) + ' m' : 'No check possible', over ? 'danger' : 'primary'],
      ['Known position error (invented readings only)', result.knownErrorM.toFixed(1)+' m']);
    secondary.push(['Spare observations', String(result.residualDegrees)]);
  }
  if (resolved && showFit) {
    const [east, north, up, clock] = result.stateM;
    (integrity ? secondary : primary).push(['Fit · east', signed(east, 3) + ' m'], ['Fit · north', signed(north, 3) + ' m'],
      ['Fit · up', signed(up, 3) + ' m'], ['Fit · clock range', signed(clock, 3) + ' m'],
      ['Fit · receiver offset', signed(result.clockOffsetNs, 2) + ' ns']);
  }

  const tone = integrity || !resolved ? tones[result.status] : 'primary';
  const message = !resolved ? 'Height and clock cannot be separated. East and north are still found.'
    : integrity ? integrityMessage(result,elevation)
      : showFit ? 'Up is '+signed(result.stateM[2],2)+' m. Clock range is '+signed(result.stateM[3],2)+' m. Both change by '+signed(mismatch/2,2)+' m from the clean fit.'
        : 'H is '+elevation+'° above the horizon. Position dilution is '+result.pdop.toFixed(3)+'.';
  const badge = !resolved ? 'RANK DEFICIENT' : integrity
    ? (result.status === 'no-redundancy' ? 'NO REDUNDANCY' : over ? 'WARNING' : 'WITHIN SCREEN')
    : 'PDOP ' + result.pdop.toFixed(2);
  const fitNote = mismatch > 0 ? 'N observation ' + signed(mismatch) + ' m' : 'no mismatch';

  return <Lab
    visual={<div className="lab-dual-stage">
      <PlotStage formula="Local sky" status={!showGeometry ? '5 readings, 4 unknowns' : resolved ? 'rank 4 of 4' : 'rank 3 of 4'}
        tone={resolved ? 'primary' : 'danger'} captionLeft="Zenith centre · horizon rim"
        captionRight={showFit ? fitNote : 'H elevation ' + elevation + '°'}>
        <Sky observations={result.observations} mismatch={showFit ? mismatch : 0} />
      </PlotStage>
      {showFit
        ? <PlotStage formula="Observed minus fitted" status={integrity ? badge : 'Peak '+result.peakResidualM.toFixed(2)+' m'} tone={integrity ? tone : 'primary'}
          captionLeft={integrity ? 'Screen ±' + RESIDUAL_WARNING_M.toFixed(2) + ' m' : 'Five equal weights'} captionRight={resolved ? result.residualDegrees + ' spare row' + (result.residualDegrees === 1 ? '' : 's') : ''}>
          <ResidualPanel result={result} screen={integrity} />
        </PlotStage>
        : <PlotStage formula="Typical spread" status={badge} tone={resolved ? (result.pdop > 6 ? 'signal' : 'primary') : 'danger'}
          captionLeft="At H = 90°, Up is √5 m ≈ 2.24 m">
          <SpreadPanel result={result} />
        </PlotStage>}
    </div>}
    controls={<>
      {showFit && <Slider name="North measurement mismatch" value={mismatch} onChange={setMismatch}
        min={0} max={12} format={unit('m')} />}
      {showGeometry && <Slider name="Satellite H elevation" value={elevation} onChange={setElevation}
        min={30} max={90} step={5} format={unit('°')} />}
      {integrity && <Select name="Observation count" value={set} onChange={setObservationSet}
        options={[['redundant', 'Five observations'], ['minimum', 'Four observations']]} />}
    </>}
    status={<StatusBanner tone={tone}>{message}</StatusBanner>}
    metrics={<>
      <Metrics items={primary} />
      {secondary.length > 0 && <div className="station-secondary"><Metrics items={secondary} /></div>}
    </>}>
    <Legend items={[
      ['Cardinal satellite', 'var(--chart-blue)', 'marker'],
      ['Satellite H', 'var(--chart-primary)', 'diamond'],
      ...(showFit ? [['Mismatched observation', 'var(--lab-danger)', 'dotted']] : []),
      ...(integrity ? [['Residual screen', 'var(--chart-warning)', 'dashed']] : showFit ? [['Residual', 'var(--chart-blue)', 'band']] : [['Spread', 'var(--chart-blue)', 'band']]),
    ]} />
    <ExactValues title="Inspect exact satellite values"
      columns={['Satellite', 'Bearing', 'Elevation', 'East slope', 'North slope', 'Up slope', 'Clock slope', 'Observed difference (m)',
        ...(resolved && showFit ? ['Fitted difference (m)', 'Residual (m)'] : [])]}
      rows={result.observations.map(({ id, azimuthDeg, elevationDeg, direction, observedM, fittedM, residualM }) => [
        id, elevationDeg === 90 ? 'Any' : azimuthDeg + '°', elevationDeg + '°', ...direction.map(value => signed(-value, 6)), '+1', signed(observedM, 6),
        ...(resolved && showFit ? [signed(fittedM, 6), signed(residualM, 6)] : []),
      ])} />
    {showGeometry && resolved && <ExactValues title="Inspect normalised covariance diagonal"
      columns={['State', 'Variance multiplier']} rows={['East', 'North', 'Up', 'Clock range']
        .map((name, index) => [name, result.covarianceDiagonal[index].toFixed(6)])} />}
    <p className="lab-caption">Cardinal observations are filled circles and satellite H is a hollow diamond. When H and north share an elevation, the outline surrounds the north circle. {showFit ? 'Each bar is one satellite’s observed-minus-fitted residual.' : 'The bars show square roots of the variance multipliers. With H at 90°, Up is √5 ≈ 2.24 m. When all elevations match, the horizontal bars use only the opposite cardinal pairs.'} The table gives the four signed slopes for each row and its rounded readings. All readings are invented for one place and time. The fit uses fixed line-of-sight rows, equal independent range variance and a single clock. {integrity ? 'The ' + RESIDUAL_WARNING_M.toFixed(2) + ' m threshold is an illustrative consistency screen. A small residual does not establish accuracy or integrity.' : 'Test field accuracy against a compatible independent reference.'}</p>
  </Lab>;
}
