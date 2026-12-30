import React, { useState } from 'react';
import { Axes, Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { PlotStage } from '../../../components/lab/LabBench.jsx';
import { Bench, tone } from '../../../components/lab/Apparatus.jsx';
import { binomialMasses, proportionStandardError } from './models.js';

const percent = value => value + '%';

export default function PrecisionLab() {
  const [sampleSize, setSampleSize] = useState(10);
  const [eventRate, setEventRate] = useState(30);
  const p = eventRate / 100;
  const masses = binomialMasses(sampleSize, p);
  const spread = 100 * proportionStandardError(sampleSize, p);
  const lo = Math.max(0, eventRate - spread);
  const hi = Math.min(100, eventRate + spread);
  // Keep the same scale for the 10 vs 40 comparison and make changes explicit.
  const max = Math.max(...masses) > 0.4 ? 80 : 40;
  const skewed = Math.min(p, 1 - p) * sampleSize < 5 && p !== 0.5;
  return <Bench controls={<>
      <Slider name="Sample size (trials)" value={sampleSize} min={5} max={80} step={5} onChange={setSampleSize} />
      <Slider name="Event probability (%)" value={eventRate} min={5} max={95} step={5} format={percent} onChange={setEventRate} />
    </>}
    metrics={[
      ['Expected sample proportion', percent(eventRate)],
      ['Chance of zero events', percent((100 * masses[0]).toFixed(2))],
      ['Standard error', spread.toFixed(2) + ' percentage points'],
      ['Step between attainable proportions', (100 / sampleSize).toFixed(2) + ' percentage points'],
    ]}
    takeaway={skewed ? 'The longer tail points ' + (p < 0.5 ? 'right' : 'left') + '. A symmetric normal approximation can misrepresent these exact masses.' :
      'The band extends one standard error either side of the mean. Quadrupling the sample size halves that error at fixed probability.'}
    notes="The trials are independent with one common event probability. Each bar gives the exact probability of a reachable proportion. The band stops at 0% or 100% if needed. The vertical scale doubles when a bar exceeds 40%.">
    <PlotStage formula="SE = √(p(1 − p)/n)" status={'Mass scale 0–' + max + '%'}
      captionLeft={'Mean ' + percent(eventRate) + ' · visible band ' + lo.toFixed(1) + '–' + hi.toFixed(1) + '%'}>
      <Axes fitContainer label={'Exact distribution for ' + sampleSize + ' trials at ' + percent(eventRate) + ' event probability'}
        xLabel="Sample proportion (%)" yUnit="Probability mass (%)" xDomain={[-5, 105]} xTicks={[0, 25, 50, 75, 100]}
        yDomain={[0, max]} yTicks={[0, max / 4, max / 2, 3 * max / 4, max]}>
        {(x, y, top, bottom) => {
          const width = Math.min(34, (x(100) - x(0)) / sampleSize * 0.64);
          return <>
            <rect x={x(lo)} width={x(hi) - x(lo)} y={top} height={bottom - top}
              fill={tone.teal} fillOpacity=".14" stroke={tone.teal} />
            {masses.map((mass, k) => <rect key={k} x={x(100 * k / sampleSize) - width / 2} y={y(100 * mass)}
              width={width} height={bottom - y(100 * mass)} fill={tone.blue} />)}
            <path d={'M' + x(eventRate) + ' ' + bottom + 'V' + top} stroke={tone.ink} strokeWidth="2" strokeDasharray="5 4" />
          </>;
        }}
      </Axes>
      <div className="apparatus-legend"><Legend items={[['Probability mass', tone.blue], ['Mean', tone.ink, 'dashed'], ['±1 standard error', tone.teal, 'band']]} /></div>
    </PlotStage>
  </Bench>;
}
