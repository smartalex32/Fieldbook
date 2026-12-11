import React, { useState } from 'react';
import { fibreLink, LINK_SCENARIO } from './models.js';
import { Curve, ExactValues, format, Lab, Metrics, Plot, Point, Slider, tone } from './views.jsx';

const { sensitivityDbm, allowanceDb, timingAllowancePs } = LINK_SCENARIO;
const powerThreshold = sensitivityDbm + allowanceDb;
const spanMax = 60;

export default function LinkBudgetLab() {
  const [span, setSpan] = useState(20);
  const [width, setWidth] = useState(.40);
  const result = fibreLink(span, width);
  const low = fibreLink(0, width);
  const high = fibreLink(spanMax, width);
  return <Lab caption="The synthetic 1550 nm link launches at −4 dBm, with 3 dB fixed loss, 0.25 dB/km attenuation and dispersion of 17 ps/(nm·km). Here dB means decibels and dBm means decibels relative to one milliwatt. Use the source’s full wavelength width at half peak power for both timing comparisons. Actual receiver and cable response require measurements."
    controls={<>
      <Slider name="Fibre span" value={span} onChange={setSpan} min={0} max={spanMax} step={1} format={format('km', 0)} />
      <Slider name="Source spectral width" value={width} onChange={setWidth} min={.05} max={1} step={.05} format={format('nm', 2)} />
    </>}>
    <Plot label="Estimated received power and minimum power with allowance versus fibre length"
      xLabel="Span (km)" yLabel="Power (dBm)"
      xDomain={[0, spanMax]} yDomain={[-24, 0]} xTicks={[0, 10, 20, 30, 40, 50, 60]} compactXTicks={[0, 20, 40, 60]}
      yTicks={[-24, -18, -12, -6, 0]}>
      {(x, y) => <>
        <Curve points={[[0, low.receivedDbm], [spanMax, high.receivedDbm]]} x={x} y={y} />
        <Curve points={[[0, powerThreshold], [spanMax, powerThreshold]]} x={x} y={y} stroke={tone.threshold} dash="8 3 2 3" />
        <Point x={x(span)} y={y(result.receivedDbm)} />
      </>}
    </Plot>
    <Metrics items={[
      ['Model · received power', format('dBm', 2)(result.receivedDbm)],
      ['Decision · power after allowance', format('dB', 2)(result.reserveDb) + (result.powerPass ? ' · meets limit' : ' · below limit')],
      ['Model · chromatic spread', format('ps', 1)(result.spreadPs)],
      ['Decision · timing', result.timingPass ? 'Meets 100 ps allowance' : 'Exceeds 100 ps allowance'],
    ]} />
    <p>The dashed curve predicts received power. The dash-dot line is the −18 dBm sensitivity plus its 3 dB allowance. The selected span is marked with a circle. The separate timing check uses a {timingAllowancePs} ps allowance.</p>
    <ExactValues columns={['Span (km)', 'Fibre loss (dB)', 'Power (dBm)', 'Reserve (dB)', 'Spread (ps)']}
      rows={[...new Set([0, 20, 32, span, spanMax])].sort((a, b) => a - b).map(km => {
        const link = fibreLink(km, width);
        return [km, link.fibreLossDb.toFixed(2), link.receivedDbm.toFixed(2), link.reserveDb.toFixed(2), link.spreadPs.toFixed(1)];
      })} />
  </Lab>;
}
