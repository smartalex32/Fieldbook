import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { finiteDifference, rmsError } from './heat-model.js';
import { midpointGp, midpointTraining, surrogateComparison } from './surrogate-model.js';
import { curve, decimal, ExactTable, kelvin, LabSelect, PhysicalPlot } from './LabParts.jsx';

export default function SurrogateLab({ includeUncertainty = false }) {
  const [alpha, setAlpha] = useState(includeUncertainty ? 0.05 : 0.11);
  const [time, setTime] = useState(0.5);
  const [rank, setRank] = useState(1);
  const [shifted, setShifted] = useState(false);
  const result = surrogateComparison({ alpha, time, rank, shifted });
  const { exact, reduced, gp, withinRange } = result;
  const { values: numerical } = finiteDifference(time, alpha, 20, result.modes);
  const centre = result.x.length >> 1;
  const gpInputs = includeUncertainty
    ? [...new Set([...midpointTraining.map(({ z }) => z), ...Array.from({ length: 26 }, (_, i) => i / 100), result.z])].sort((a, b) => a - b)
    : [];
  const gpResults = includeUncertainty ? gpInputs.map(midpointGp) : [];
  return <div className="extra-lab sciml-lab">
    <div className="lab-controls">
      <Slider name="Thermal diffusivity" value={alpha} min={0.02} max={0.25} step={0.01} onChange={setAlpha} format={value => decimal(value, 2) + ' m²/s'} />
      <Slider name="Elapsed time" value={time} min={0.1} max={1} step={0.1} onChange={setTime} format={value => decimal(value, 1) + ' s'} />
      <LabSelect name="Retained modes" value={rank} choices={[[1, 'One'], [2, 'Two']]} onChange={value => setRank(Number(value))} />
      <LabSelect name="Starting profile" value={shifted ? 'shifted' : 'nominal'} choices={[['nominal', 'Two modes'], ['shifted', 'Add third mode']]}
        onChange={value => setShifted(value === 'shifted')} />
    </div>
    <p className="sciml-state" role="status">{shifted ? 'Unseen starting shape. ' : 'Training shape family. '}
      {withinRange ? 'Within the training range for diffusivity × time.' : 'Extrapolation beyond the training range for diffusivity × time.'}</p>
    <Metrics items={[
      ['Exact midpoint', kelvin(exact[centre])],
      ['Numerical profile root mean square error', kelvin(rmsError(numerical, exact))],
      ['Reduced profile root mean square error', kelvin(rmsError(reduced, exact))],
      ['Rank-one squared magnitude retained', decimal(100 * result.explainedFraction, 2) + '% of training snapshots'],
      ...(includeUncertainty ? [
        ['Gaussian process midpoint mean', kelvin(gp.mean)],
        ['Gaussian process midpoint error', kelvin(Math.abs(gp.mean - exact[centre]))],
        ['Latent standard deviation', kelvin(gp.latentSd)],
        ['Observation standard deviation', kelvin(gp.observationSd)],
        ['Nominal 95% latent interval', kelvin(gp.mean - 1.96 * gp.latentSd) + ' to ' + kelvin(gp.mean + 1.96 * gp.latentSd)],
      ] : []),
    ]} />
    <div className="sciml-charts">
      <PhysicalPlot title="Exact, numerical and reduced profiles" series={[
        curve('Exact heat equation', 'exact', result.x, exact),
        curve('Finite difference', 'numerical', result.x, numerical),
        curve('Fitted reduced order', 'learned', result.x, reduced),
      ]} caption="The reduced model reproduces only shapes in its fitted span. Its estimated coefficients can also deviate from the exact coefficients." />
      {includeUncertainty && <PhysicalPlot title="Gaussian process midpoint estimate" xLabel="Diffusivity × time (m²)"
        xDomain={[0, 0.25]} xTicks={[0, 0.05, 0.1, 0.15, 0.2, 0.25]} series={[
          curve('Posterior mean', 'learned', gpInputs, gpResults.map(value => value.mean)),
          curve('Mean plus one latent standard deviation', 'input', gpInputs, gpResults.map(value => value.mean + value.latentSd)),
          curve('Mean minus one latent standard deviation', 'input', gpInputs, gpResults.map(value => value.mean - value.latentSd)),
          { label: 'Synthetic training readings', tone: 'observed', points: midpointTraining.map(({ z, value }) => [z, value]) },
        ]} caption="The two outer lines show the modeled latent spread. The midpoint readout above reflects the current query. The fitted spread depends on the scalar input, so adding an unseen mode does not change the curves." />}
    </div>
    <ExactTable caption="Surrogate comparison at every grid position, rounded to six decimal places"
      columns={['Position (m)', 'Exact (K)', 'Numerical (K)', 'Reduced (K)', 'Reduced abs. error (K)']}
      rows={result.x.map((x, i) => [decimal(x, 3), kelvin(exact[i]), kelvin(numerical[i]), kelvin(reduced[i]), kelvin(Math.abs(reduced[i] - exact[i]))])} />
    {includeUncertainty && <ExactTable caption="Gaussian process midpoint chart data, rounded to six decimal places"
      columns={['Diffusivity × time (m²)', 'Mean (K)', 'Mean minus one latent standard deviation (K)', 'Mean plus one latent standard deviation (K)', 'Latent standard deviation (K)', 'Observation standard deviation (K)', 'Training reading (K)']}
      rows={gpInputs.map((z, i) => {
        const { mean, latentSd, observationSd } = gpResults[i];
        return [decimal(z), kelvin(mean), kelvin(mean - latentSd), kelvin(mean + latentSd), kelvin(latentSd), kelvin(observationSd),
          midpointTraining.find(point => point.z === z)?.value.toFixed(6) ?? 'No reading'];
      })} />}
    <p className="lab-caption">Both surrogates use seven synthetic training cases with fixed ends. The reduced order model uses exact snapshots. The Gaussian process uses midpoint readings perturbed with seed 42 and models independent noise with 0.01 K standard deviation. Neither includes the third mode as an input.</p>
  </div>;
}
