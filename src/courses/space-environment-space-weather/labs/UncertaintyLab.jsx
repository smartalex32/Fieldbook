import React, { useMemo, useState } from 'react';
import { arrivalEnsemble, histogram, lifetimeEnsemble } from './models.js';
import { chart, Controls, ExactValues, Metrics, ModelNote, number, Plot, Slider, unit } from './views.jsx';

const sampleSize = 160;
const display = (value, maximum) => value >= maximum ? '≥' + maximum : number(value);

function EnsemblePlot({ result, threshold, timeUnit }) {
  const minimum = Math.min(result.sorted[0], threshold);
  const maximum = Math.max(result.sorted.at(-1), threshold);
  const step = timeUnit === 'years' ? 10 : 24;
  const low = Math.max(0, Math.floor((minimum - step / 4) / step) * step);
  const high = Math.ceil((maximum + step / 4) / step) * step;
  const bins = histogram(result.samples, low, high, 20);
  const counts = Math.max(...bins.map(bin => bin.count));
  const top = Math.max(2, counts + counts % 2);
  const ticks = [...new Set([low, (low + high) / 2, high])];
  return <>
    <Plot label={'Sampled ' + timeUnit + ' histogram with percentile interval and decision threshold'} xLabel={'Time (' + timeUnit + ')'}
      yLabel="Member count" xDomain={[low, high]} yDomain={[0, top]} xTicks={ticks} yTicks={[0, top / 2, top]}>
      {(x, y) => <g>
        <rect x={x(result.p10)} y={y(top)} width={x(result.p90) - x(result.p10)} height={y(0) - y(top)}
          fill={chart.nominal} fillOpacity=".16" stroke={chart.nominal} strokeDasharray="2 3" />
        {bins.filter(bin => bin.count > 0).map(bin => <rect key={bin.start} x={x(bin.start)} y={y(bin.count)}
          width={x(bin.end) - x(bin.start)} height={y(0) - y(bin.count)} fill={chart.physical} fillOpacity=".5" stroke={chart.physical} />)}
        <path d={'M' + x(result.p50) + ' ' + y(top) + 'V' + y(0)} fill="none" stroke={chart.nominal} strokeWidth="2" strokeDasharray="6 4" />
        <path d={'M' + x(threshold) + ' ' + y(top) + 'V' + y(0)} fill="none" stroke={chart.decision} strokeWidth="2" strokeDasharray="2 3" />
      </g>}
    </Plot>
    <p>Shaded region · 10th–90th percentiles. Dashed line · median. Dotted line · decision threshold.</p>
  </>;
}

function EnsembleValues({ result, horizon, timeUnit }) {
  return <ExactValues title="Inspect model percentiles and counts" columns={['Measure', 'Value']}
      rows={[
        ['10th percentile (' + timeUnit + ')', display(result.p10, horizon)],
        ['50th percentile (' + timeUnit + ')', display(result.p50, horizon)],
        ['90th percentile (' + timeUnit + ')', display(result.p90, horizon)],
        ['Members in ensemble', result.samples.length],
        ['Members meeting threshold rule', Math.round(result.samples.length * result.probability)],
        ...(horizon ? [['Members stopped at horizon', result.capped]] : []),
      ]} />
}

function Arrival() {
  const [speedMean, setSpeed] = useState(900);
  const [speedSigma, setSpread] = useState(200);
  const [windowHours, setWindow] = useState(48);
  const [seed, setSeed] = useState(2026);
  const result = arrivalEnsemble({ speedMean, speedSigma, windowHours, seed, samples: sampleSize });
  return <>
    <Controls>
      <Slider name="Mean launch speed" value={speedMean} onChange={setSpeed} min={350} max={1800} step={25} format={unit('km/s')} />
      <Slider name="Speed standard deviation" value={speedSigma} onChange={setSpread} min={0} max={500} step={25} format={unit('km/s')} />
      <Slider name="Arrival deadline" value={windowHours} onChange={setWindow} min={12} max={120} step={1} format={unit('h')} />
      <Slider name="Random seed" value={seed} onChange={setSeed} min={2020} max={2050} />
    </Controls>
    <EnsemblePlot result={result} threshold={windowHours} timeUnit="hours" />
    <Metrics items={[
      ['Model · median arrival', number(result.p50) + ' h'],
      ['Model · middle 80%', number(result.p10) + '–' + number(result.p90) + ' h'],
      ['Decision threshold · arrives before ' + windowHours + ' h', Math.round(100 * result.probability) + '% of model members'],
    ]} />
    <ModelNote>Synthetic draws from a normal speed distribution, clipped to 250–3,000 km/s. Each Earth-directed cloud travels one astronomical unit at fixed speed. Direction, surrounding wind and magnetic field can change impact or severity.</ModelNote>
    <EnsembleValues result={result} timeUnit="hours" />
  </>;
}

function Lifetime() {
  const [startKm, setAltitude] = useState(450);
  const [limitYears, setLimit] = useState(8);
  const [coefficientSpread, setSpread] = useState(15);
  const [seed, setSeed] = useState(2026);
  const ensemble = useMemo(() => lifetimeEnsemble({
    startKm, limitYears, coefficientSpread: coefficientSpread / 100, seed, samples: sampleSize,
  }), [startKm, limitYears, coefficientSpread, seed]);
  return <>
    <Controls>
      <Slider name="Initial altitude" value={startKm} onChange={setAltitude} min={350} max={700} step={25} format={unit('km')} />
      <Slider name="Ballistic coefficient standard deviation" value={coefficientSpread} onChange={setSpread} min={0} max={40} step={5} format={unit('% of mean')} />
      <Slider name="Lifetime threshold" value={limitYears} onChange={setLimit} min={2} max={25} format={unit('years')} />
      <Slider name="Random seed" value={seed} onChange={setSeed} min={2020} max={2050} />
    </Controls>
    <EnsemblePlot result={ensemble} threshold={limitYears} timeUnit="years" />
    <Metrics items={[
      ['Model · median time to 150 km', display(ensemble.p50, 100) + ' y'],
      ['Model · middle 80%', display(ensemble.p10, 100) + ' to ' + display(ensemble.p90, 100) + ' y'],
      ['Decision threshold · exceeds ' + limitYears + ' y', Math.round(100 * ensemble.probability) + '% of model members'],
      ['Model horizon · members stopped at 100 y', ensemble.capped + ' of ' + sampleSize],
    ]} />
    <ModelNote>Each member holds its sampled solar and geomagnetic activity fixed. The frozen density table averages one date. The model reports censored members at 100 years. Values near the horizon and the exceedance fraction are conditional on these teaching inputs.</ModelNote>
    <EnsembleValues result={ensemble} timeUnit="years" horizon={100} />
  </>;
}

export default function UncertaintyLab({ mode = 'arrival' }) {
  return <div className="extra-lab">{mode === 'lifetime' ? <Lifetime /> : <Arrival />}</div>;
}
