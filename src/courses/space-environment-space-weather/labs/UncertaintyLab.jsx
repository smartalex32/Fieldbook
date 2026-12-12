import React, { useMemo, useState } from 'react';
import { Shuffle } from 'lucide-react';
import { LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { arrivalEnsemble, histogram, lifetimeEnsemble } from './models.js';
import {
  chart, Controls, ExactValues, Legend, Metrics, ModelNote, number, Plot, Slider, unit,
} from './views.jsx';

const sampleSize = 160;
const SEED_MIN = 2020;
const SEED_MAX = 2050;
const display = (value, maximum) => (maximum && value >= maximum ? '≥' + maximum : number(value));

function nextSeed(current) {
  return current >= SEED_MAX ? SEED_MIN : current + 1;
}

function EnsemblePlot({ result, threshold, timeUnit, exceedAbove, formula, status, tone, horizon }) {
  const minimum = Math.min(result.sorted[0], threshold);
  const maximum = Math.max(result.sorted.at(-1), threshold);
  const step = timeUnit === 'years' ? 10 : 24;
  const low = Math.max(0, Math.floor((minimum - step / 4) / step) * step);
  const high = Math.max(low + step, Math.ceil((maximum + step / 4) / step) * step);
  const bins = histogram(result.samples, low, high, 20);
  const counts = Math.max(1, ...bins.map(bin => bin.count));
  const top = Math.max(4, counts + (counts % 2) + 2);
  const mid = (low + high) / 2;
  const ticks = [...new Set([low, Math.round(mid), high])];

  const matchLabel = exceedAbove ? `Exceeds ${threshold} y (miss)` : `Before ${threshold} h (in window)`;
  const otherLabel = exceedAbove ? `Within ${threshold} y (pass)` : `At/after ${threshold} h`;
  const matchColor = exceedAbove ? chart.danger : chart.decision;
  const otherColor = exceedAbove ? chart.physical : chart.nominal;
  const unitShort = timeUnit === 'years' ? 'y' : 'h';

  return (
    <>
      <PlotStage
        formula={formula}
        status={status}
        tone={tone}
        captionLeft={`p10–p90: ${display(result.p10, horizon)}–${display(result.p90, horizon)} ${unitShort} · n = ${result.samples.length}`}
        captionRight={`Median p50 = ${display(result.p50, horizon)} ${unitShort}`}
      >
        <Plot
          label={`Sampled ${timeUnit} histogram with 10th to 90th percentile interval, median, and decision threshold`}
          xLabel={`Time (${timeUnit})`}
          yUnit="Member count"
          xDomain={[low, high]}
          yDomain={[0, top]}
          xTicks={ticks}
          yTicks={[0, Math.round(top / 2), top]}
          height={284}
          topBand={34}
        >
          {(x, y, plotTop, bottom, left, right) => {
            const p10X = x(result.p10);
            const p90X = x(result.p90);
            const p50X = x(result.p50);
            const thX = x(threshold);
            const bandW = Math.max(2, p90X - p10X);
            const near = Math.abs(p50X - thX) < 62;
            const p50OnRight = p50X > (left + right) * 0.72;
            const thOnRight = thX > (left + right) * 0.72;

            return (
              <g>
                {/* p10–p90 shaded interval */}
                <rect
                  x={p10X}
                  y={plotTop}
                  width={bandW}
                  height={bottom - plotTop}
                  fill={chart.nominal}
                  fillOpacity={0.14}
                  stroke={chart.nominal}
                  strokeWidth={1}
                  strokeDasharray="3 3"
                />

                {/* Histogram bars colored semantically relative to threshold */}
                {bins.filter(bin => bin.count > 0).map(bin => {
                  const midVal = (bin.start + bin.end) / 2;
                  const isMatch = exceedAbove ? midVal > threshold : midVal < threshold;
                  const barCol = isMatch ? matchColor : otherColor;
                  const bx = x(bin.start);
                  const bw = Math.max(2, x(bin.end) - bx - 1);
                  return (
                    <rect
                      key={bin.start}
                      x={bx + 0.5}
                      y={y(bin.count)}
                      width={bw}
                      height={Math.max(0, bottom - y(bin.count))}
                      rx="1.5"
                      fill={barCol}
                      fillOpacity={0.55}
                      stroke={barCol}
                      strokeWidth={1.1}
                    />
                  );
                })}

                {/* Median p50 vertical line */}
                <line x1={p50X} x2={p50X} y1={plotTop} y2={bottom} stroke={chart.nominal} strokeWidth={2.2} strokeDasharray="6 3" />

                {/* Decision threshold vertical line */}
                <line x1={thX} x2={thX} y1={plotTop} y2={bottom} stroke={matchColor} strokeWidth={2.2} />

                {/* On-plot haloed callouts arranged to prevent collisions */}
                {bandW >= 34 && (
                  <text
                    x={(p10X + p90X) / 2}
                    y={plotTop + 12}
                    textAnchor="middle"
                    fill={chart.nominal}
                  >
                    p10–p90
                  </text>
                )}

                <text
                  x={p50X + (p50OnRight ? -5 : 5)}
                  y={plotTop + (bandW >= 34 ? 26 : 13)}
                  textAnchor={p50OnRight ? 'end' : 'start'}
                  fill={chart.nominal}
                >
                  p50 {display(result.p50, horizon)}{unitShort}
                </text>

                <text
                  x={thX + (thOnRight ? -5 : 5)}
                  y={plotTop + (near ? 41 : bandW >= 34 ? 26 : 13)}
                  textAnchor={thOnRight ? 'end' : 'start'}
                  fill={matchColor}
                >
                  {exceedAbove ? 'Limit' : 'Deadline'} {threshold}{unitShort}
                </text>
              </g>
            );
          }}
        </Plot>
      </PlotStage>

      <Legend items={[
        [otherLabel, otherColor, 'band'],
        [matchLabel, matchColor, 'band'],
        ['p10–p90 interval', chart.nominal, 'band'],
        ['Median (p50)', chart.nominal, 'dashed'],
        [exceedAbove ? 'Lifetime limit' : 'Arrival deadline', matchColor, 'solid'],
      ]} />
    </>
  );
}

function ResampleRow({ seed, onResample }) {
  return (
    <div className="lab-playback">
      <span className="lab-playback-readout">Deterministic seed #{seed} · {sampleSize} draws</span>
      <div className="lab-playback-buttons">
        <button type="button" onClick={onResample} aria-label="Resample ensemble with next seed">
          <Shuffle size={14} aria-hidden="true" /> Resample
        </button>
      </div>
    </div>
  );
}

function EnsembleValues({ result, horizon, timeUnit }) {
  return (
    <ExactValues
      title="Inspect model percentiles and counts"
      columns={['Measure', 'Value']}
      rows={[
        ['10th percentile (' + timeUnit + ')', display(result.p10, horizon)],
        ['50th percentile (' + timeUnit + ')', display(result.p50, horizon)],
        ['90th percentile (' + timeUnit + ')', display(result.p90, horizon)],
        ['Members in ensemble', result.samples.length],
        ['Members meeting threshold rule', Math.round(result.samples.length * result.probability)],
        ...(horizon ? [['Members stopped at horizon', result.capped]] : []),
      ]}
    />
  );
}

function Arrival() {
  const [speedMean, setSpeed] = useState(900);
  const [speedSigma, setSpread] = useState(200);
  const [windowHours, setWindow] = useState(48);
  const [seed, setSeed] = useState(2026);
  const result = useMemo(
    () => arrivalEnsemble({ speedMean, speedSigma, windowHours, seed, samples: sampleSize }),
    [speedMean, speedSigma, windowHours, seed],
  );
  const pct = Math.round(100 * result.probability);
  const tone = pct >= 70 ? 'danger' : pct >= 25 ? 'signal' : 'success';

  return (
    <LabInstrument>
      <EnsemblePlot
        result={result}
        threshold={windowHours}
        timeUnit="hours"
        exceedAbove={false}
        formula="t = 1 au / v_CME"
        status={`${pct}% ARRIVE < ${windowHours} h`}
        tone={tone}
      />

      <ResampleRow seed={seed} onResample={() => setSeed(nextSeed)} />

      <Controls>
        <Slider name="Mean launch speed" value={speedMean} onChange={setSpeed} min={350} max={1800} step={25} format={unit('km/s')} />
        <Slider name="Speed standard deviation" value={speedSigma} onChange={setSpread} min={0} max={500} step={25} format={unit('km/s')} />
        <Slider name="Arrival deadline" value={windowHours} onChange={setWindow} min={12} max={120} step={1} format={unit('h')} />
        <Slider name="Random seed" value={seed} onChange={setSeed} min={SEED_MIN} max={SEED_MAX} />
      </Controls>

      <Metrics items={[
        ['Model · median arrival', number(result.p50) + ' h', 'primary'],
        ['Model · middle 80%', number(result.p10) + '–' + number(result.p90) + ' h'],
        ['Decision threshold · arrives before ' + windowHours + ' h', pct + '% of model members', tone],
      ]} />

      <ModelNote>Synthetic draws from a normal speed distribution, clipped to 250–3,000 km/s. Each Earth-directed cloud travels one astronomical unit at fixed speed. Direction, surrounding wind and magnetic field can change impact or severity.</ModelNote>

      <EnsembleValues result={result} timeUnit="hours" />
    </LabInstrument>
  );
}

function Lifetime() {
  const [startKm, setAltitude] = useState(450);
  const [limitYears, setLimit] = useState(8);
  const [coefficientSpread, setSpread] = useState(15);
  const [seed, setSeed] = useState(2026);
  const ensemble = useMemo(() => lifetimeEnsemble({
    startKm, limitYears, coefficientSpread: coefficientSpread / 100, seed, samples: sampleSize,
  }), [startKm, limitYears, coefficientSpread, seed]);

  const pct = Math.round(100 * ensemble.probability);
  const tone = pct >= 50 ? 'danger' : pct >= 15 ? 'signal' : 'success';

  return (
    <LabInstrument>
      <EnsemblePlot
        result={ensemble}
        threshold={limitYears}
        timeUnit="years"
        exceedAbove
        formula="P(T_decay > T_limit)"
        status={pct === 0 ? `0% EXCEED ${limitYears} y` : `${pct}% EXCEED ${limitYears} y`}
        tone={tone}
        horizon={100}
      />

      <ResampleRow seed={seed} onResample={() => setSeed(nextSeed)} />

      <Controls>
        <Slider name="Initial altitude" value={startKm} onChange={setAltitude} min={350} max={700} step={25} format={unit('km')} />
        <Slider name="Ballistic coefficient standard deviation" value={coefficientSpread} onChange={setSpread} min={0} max={40} step={5} format={unit('% of mean')} />
        <Slider name="Lifetime threshold" value={limitYears} onChange={setLimit} min={2} max={25} format={unit('years')} />
        <Slider name="Random seed" value={seed} onChange={setSeed} min={SEED_MIN} max={SEED_MAX} />
      </Controls>

      <Metrics items={[
        ['Model · median time to 150 km', display(ensemble.p50, 100) + ' y', 'primary'],
        ['Model · middle 80%', display(ensemble.p10, 100) + ' to ' + display(ensemble.p90, 100) + ' y'],
        ['Decision threshold · exceeds ' + limitYears + ' y', pct + '% of model members', tone],
        ['Model horizon · members stopped at 100 y', ensemble.capped + ' of ' + sampleSize],
      ]} />

      <ModelNote>Each member holds its sampled solar and geomagnetic activity fixed. The frozen density table averages one date. The model reports censored members at 100 years. Values near the horizon and the exceedance fraction are conditional on these teaching inputs.</ModelNote>

      <EnsembleValues result={ensemble} timeUnit="years" horizon={100} />
    </LabInstrument>
  );
}

export default function UncertaintyLab({ mode = 'arrival' }) {
  return mode === 'lifetime' ? <Lifetime /> : <Arrival />;
}
