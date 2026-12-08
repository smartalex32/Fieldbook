import React, { useId, useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { SelectControl, Trace } from './LabControls.jsx';
import { analyticBer, constellationTrial } from './decision-models.js';

const options = [['BPSK', 'Binary phase-shift keying (BPSK)'], ['QPSK', 'Quadrature phase-shift keying (QPSK)'], ['16-QAM', '16-point quadrature amplitude modulation']];
const ratio = (value) => value === 0 ? '0 observed' : value.toExponential(3);
const theoryCurves = Object.fromEntries(options.map(([mode]) => [mode, Array.from({ length: 57 }, (_, index) => {
  const ebN0Db = -4 + index / 4;
  return [ebN0Db, Math.log10(analyticBer(mode, ebN0Db))];
})]));
const insidePlot = sample => Math.abs(sample.i) <= 3 && Math.abs(sample.q) <= 3;

export default function ConstellationLab({ initialMode = 'QPSK', initialEbN0Db = 4 }) {
  const [mode, setMode] = useState(initialMode);
  const [ebN0Db, setEbN0Db] = useState(initialEbN0Db);
  const clipId = useId();
  const { ideal, samples, symbolCount, symbolErrors, bitCount, bitErrors, ber, ser, theory } = constellationTrial({ mode, ebN0Db });
  const preview = samples.slice(0, 128).filter(insidePlot);
  const extraErrors = samples.slice(128).filter(sample => sample.error && insidePlot(sample)).slice(0, 16);
  const plotted = [...preview, ...extraErrors];
  const plottedErrors = plotted.filter(sample => sample.error).length;

  return <div className="extra-lab">
    <div className="lab-controls">
      <SelectControl label="Constellation" value={mode} options={options} onChange={setMode} />
      <Slider name="Energy per bit to noise density (Eb/N0)" min={-4} max={10} step={0.5} value={ebN0Db}
        format={value => value.toFixed(1) + ' dB'} onChange={setEbN0Db} />
    </div>
    <div aria-live="polite">
      <Metrics items={[
        ['Bit errors', bitErrors + ' / ' + bitCount], ['Observed bit error ratio (BER)', ratio(ber)],
        ['Symbol errors', symbolErrors + ' / ' + symbolCount], ['Observed symbol error ratio (SER)', ratio(ser)],
        ['Analytic ' + mode + ' bit error probability', ratio(theory)],
        ['Wrong decisions visible in scatter', plottedErrors + ' / ' + plotted.length],
      ]} />
    </div>
    <Legend items={[[ 'Reference square', color.teal ], [ 'Correct sample', color.muted ], [ 'Wrong decision', color.amber ]]} />
    <Axes square label="Reference symbols and received samples on the I and Q axes"
      xLabel="I (normalised)" yLabel="Q (normalised)"
      xDomain={[-3, 3]} yDomain={[-3, 3]} xTicks={[-3, -2, -1, 0, 1, 2, 3]} yTicks={[-3, -2, -1, 0, 1, 2, 3]}>
      {(x, y, top, bottom) => <>
        <defs><clipPath id={clipId}><rect x={x(-3)} y={top} width={x(3) - x(-3)} height={bottom - top} /></clipPath></defs>
        <g clipPath={'url(#' + clipId + ')'}>
          {plotted.map((sample, index) => sample.error
            ? <path key={index} d={'M' + (x(sample.i) - 2) + ',' + (y(sample.q) - 2) + 'l4,4m0,-4l-4,4'}
              fill="none" stroke={color.amber} strokeWidth="1.3" />
            : <circle key={index} cx={x(sample.i)} cy={y(sample.q)} r="2" fill={color.muted} opacity="0.55" />)}
          {ideal.map(point => <rect key={point.bits} x={x(point.i) - 3} y={y(point.q) - 3}
            width="6" height="6" fill="var(--plot)" stroke={color.teal} strokeWidth="2" />)}
        </g>
      </>}
    </Axes>
    <p className="lab-caption">The scatter shows in-range samples from the first 128 trials plus up to 16 later wrong decisions. The scatter highlights errors. The overall error ratios use all {symbolCount.toLocaleString('en')} trials. Average symbol energy is one. Gaussian noise variance per axis is N₀/2, with perfect phase, perfect timing and uncoded decisions.</p>
    <Legend items={[[ 'Coherent ' + mode + ' theory', color.teal ], [ 'Selected ratio (dashed)', color.muted ], ...(bitErrors > 0 ? [['Observed square', color.amber]] : [])]} />
    <Axes responsive label="Log base 10 bit error probability versus energy per bit to noise density, with current selection"
      xLabel="Eb/N0 (dB)" yLabel="log₁₀(BER)"
      xDomain={[-4, 10]} yDomain={[-6, 0]} xTicks={[-4, -2, 0, 2, 4, 6, 8, 10]}
      compactXTicks={[-4, 0, 4, 7, 10]} yTicks={[-6, -5, -4, -3, -2, -1, 0]}>
      {(x, y, top, bottom) => <>
        <Trace points={theoryCurves[mode]} x={x} y={y} tone={color.teal} />
        <line x1={x(ebN0Db)} x2={x(ebN0Db)} y1={top} y2={bottom} stroke={color.muted} strokeDasharray="3 5" />
        <circle cx={x(ebN0Db)} cy={y(Math.log10(theory))} r="4" fill={color.teal} />
        {bitErrors > 0 && <rect x={x(ebN0Db) - 4} y={y(Math.log10(ber)) - 4}
          width="8" height="8" fill="var(--plot)" stroke={color.amber} strokeWidth="2" />}
      </>}
    </Axes>
    <p className="lab-caption">{bitErrors === 0
        ? 'No errors were observed in this finite run. Zero has no position on the logarithmic axis, so only the prediction is marked.'
        : 'The sample square and theory dot compare finite and analytic results at the selected ratio. An axis value of −3 means one error in a thousand bits on average.'}</p>
  </div>;
}
