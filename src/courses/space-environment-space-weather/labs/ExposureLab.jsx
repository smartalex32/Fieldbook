import React, { useState } from 'react';
import { annualDose, aoErosion, atomicOxygen, doseMargin, REGIMES, singleEventRate } from './models.js';
import { Band, chart, Controls, Curve, ExactValues, indexed, Metrics, ModelNote, number, Plot, Select, Slider, unit } from './views.jsx';

const orbitOptions = Object.entries(REGIMES).map(([key, { label }]) => [key, label]);
const hazards = {
  'leo-low': ['Occasional during disturbed passes', 'Usually lower', 'South Atlantic Anomaly transits'],
  'leo-polar': ['Check auroral and polar crossings', 'Usually lower', 'Polar access during solar particle events'],
  meo: ['Check eclipse and plasma', 'Investigate early', 'Long outer-belt electron exposure'],
  geo: ['Investigate eclipse charging', 'Investigate early', 'Substorms and deep electron penetration'],
  interplanetary: ['Check solar wind and photoemission', 'Depends on transients and design', 'Solar particles and galactic cosmic rays'],
};

function Dose({ comparison = false }) {
  const [regime, setRegime] = useState('leo-low');
  const [shieldMm, setShield] = useState(2.5);
  const [years, setYears] = useState(3);
  const [designMargin, setMargin] = useState(2);
  const [rating, setRating] = useState('30');
  const partRatingKrad = Number(rating);
  const result = doseMargin({ regime, shieldMm, years, designMargin, partRatingKrad });
  const depths = indexed(37, i => 1 + i / 4);
  const predicted = depths.map(depth => [depth, annualDose(regime, depth).total * years]);
  const low = predicted.map(([depth, dose]) => [depth, Math.log10(dose / 2)]);
  const high = predicted.map(([depth, dose]) => [depth, Math.log10(dose * 2)]);
  const nominal = predicted.map(([depth, dose]) => [depth, Math.log10(dose)]);
  const requirement = predicted.map(([depth, dose]) => [depth, Math.log10(dose * designMargin)]);
  const gate = Math.log10(partRatingKrad);
  const yMin = Math.floor(low.at(-1)[1]);
  const yMax = Math.ceil(Math.max(high[0][1], gate, requirement[0][1]));
  const yTicks = indexed(yMax - yMin + 1, i => yMin + i);
  const [surface, deep, secondary] = hazards[regime];
  return <>
    <Controls>
      <Select name="Orbit" value={regime} onChange={setRegime} options={orbitOptions} />
      <Slider name="Aluminium-equivalent shielding" value={shieldMm} onChange={setShield} min={1} max={10} step={.5} format={unit('mm')} />
      <Slider name="Mission duration" value={years} onChange={setYears} min={1} max={10} format={unit('years')} />
      <Slider name="Radiation design factor" value={designMargin} onChange={setMargin} min={1} max={3} step={.5} format={value => value + '×'} />
      <Select name="Part tolerance" value={rating} onChange={setRating}
        options={['10', '30', '100'].map(key => [key, key + ' krad(Si)'])} />
    </Controls>
    <Plot label="Illustrative silicon dose by shielding thickness with sensitivity band, design requirement and part rating"
      xLabel="Aluminium (mm)" yLabel="log₁₀ dose (krad(Si))" xDomain={[1, 10]} yDomain={[yMin, yMax]}
      xTicks={[1, 3, 5, 7, 10]} yTicks={yTicks}>
      {(x, y) => <>
        <Band lower={low} upper={high} x={x} y={y} />
        <Curve points={nominal} x={x} y={y} />
        <Curve points={requirement} x={x} y={y} stroke={chart.decision} dash="8 3 2 3" />
        <Curve points={[[1, gate], [10, gate]]} x={x} y={y} stroke={chart.physical} dash="none" />
        <circle cx={x(shieldMm)} cy={y(Math.log10(result.dose))} r="4" fill={chart.nominal} />
      </>}
    </Plot>
    <Metrics items={[
      ['Synthetic model · mission dose', number(result.dose) + ' krad(Si)'],
      ['Sensitivity · mission dose', number(result.dose / 2) + '–' + number(result.dose * 2) + ' krad(Si)'],
      ['Decision · scaled requirement', number(result.required) + ' krad(Si)'],
      ['Part rating comparison', result.pass ? 'Selected rating meets the numerical requirement' : 'Selected rating falls below the numerical requirement'],
      ['Surface charging priority', surface],
      ['Internal charging priority', deep],
      ['Additional particle priority', secondary],
    ]} />
    <p>Dashed curve · nominal dose. Shaded band · divide or multiply by two. Dot-dash curve · design allowance. Solid line · part tolerance.</p>
    <ModelNote>Synthetic dose-depth curve through equivalent aluminium. The medium and geostationary orbit examples include secondary X-rays from electrons slowing in the shield. Their contribution can make the dose curve flatten. The spread is an illustrative sensitivity range and the design factor is a separate decision. Real spectra, transport, geometry and part testing are needed for qualification.</ModelNote>
    {comparison ? <ExactValues title="Inspect orbital regime and charging priorities" columns={['Regime', 'Nominal dose (krad(Si))', 'Surface charging', 'Internal charging', 'Other exposure']}
      rows={[...orbitOptions.map(([key, label]) => [label, number(annualDose(key, shieldMm).total * years), ...hazards[key].slice(0, 2), REGIMES[key].hazards]),
        ['Highly elliptical orbit', 'Needs time-resolved spectrum', 'Check by orbit phase', 'Check belt crossings', 'Drag near low perigee, hours in changing radiation regions']]} />
      : <ExactValues title="Inspect shielding and dose" columns={['Aluminium (mm)', 'Electron (krad(Si))', 'Proton (krad(Si))', 'Secondary X-ray (krad(Si))', 'Mission dose (krad(Si))', 'With design factor (krad(Si))']}
        rows={[...new Set([1, 2, 2.5, 4, 6, 8, 10, shieldMm])].sort((a, b) => a - b).map(depth => {
          const dose = annualDose(regime, depth);
          return [depth, number(dose.electron * years), number(dose.proton * years), number(dose.secondaryXRay * years), number(dose.total * years), number(dose.total * years * designMargin)];
        })} />}
  </>;
}

function Events() {
  const [regime, setRegime] = useState('leo-low');
  const [threshold, setThreshold] = useState(5);
  const result = singleEventRate({ regime, device: { threshold } });
  const contributions = result.bins.map(bin => [Math.log10(bin.let), bin.contribution * 1e6]);
  const max = Math.max(0.01, ...contributions.map(([, rate]) => rate * 2));
  return <>
    <Controls>
      <Select name="Orbit" value={regime} onChange={setRegime} options={orbitOptions} />
      <Slider name="Device threshold" value={threshold} onChange={setThreshold} min={1} max={100} format={unit('MeV cm²/mg')} />
    </Controls>
    <Plot label="Synthetic single-event contribution by energy transfer bin" xLabel="log₁₀ LET (MeV cm²/mg)"
      yLabel="Events per million device-days" xDomain={[0, 2]} yDomain={[0, max]}
      xTicks={[0, .5, 1, 1.5, 2]} yTicks={[0, Number(number(max / 2, 2)), Number(number(max, 2))]}>
      {(x, y) => <>
        <Band lower={contributions.map(([l, rate]) => [l, rate / 2])} upper={contributions.map(([l, rate]) => [l, rate * 2])} x={x} y={y} />
        <Curve points={contributions} x={x} y={y} />
        <Curve points={[[Math.log10(threshold), 0], [Math.log10(threshold), max]]} x={x} y={y} stroke={chart.decision} dash="2 4" />
      </>}
    </Plot>
    <Metrics items={[
      ['Model · events per device per day', number(result.perDay)],
      ['Model · events per device per year', number(result.perYear)],
      ['Sensitivity · events per device per year', number(result.perYear / 2) + ' to ' + number(result.perYear * 2)],
    ]} />
    <ModelNote>The dashed curve plots contributions per logarithmic bin. Sum the bin contributions for the rate. The band scales the synthetic heavy-ion flux by one half to twice nominal. A device test supplies the linear energy transfer threshold and measured cross-section for a flight analysis.</ModelNote>
    <ExactValues title="Inspect representative single-event bins" columns={['LET (MeV cm²/mg)', 'Flux (cm⁻² day⁻¹)', 'Events per device per day']}
      rows={result.bins.filter((_, i) => i % 15 === 0 || i === result.bins.length - 1).map(bin => [number(bin.let), number(bin.flux), number(bin.contribution)])} />
  </>;
}

function Oxygen() {
  const [altitudeKm, setAltitude] = useState(450);
  const [f107, setSolar] = useState(140);
  const [years, setYears] = useState(3);
  const [exposure, setExposure] = useState(1);
  const { density, flux } = atomicOxygen({ altitudeKm, f107, exposure });
  const recession = aoErosion({ fluxM2s: flux, years });
  const end = Math.max(1, recession.recessionUm * 2);
  const rows = [0, .25, .5, .75, 1].map(fraction => [years * fraction, recession.recessionUm * fraction]);
  return <>
    <Controls>
      <Slider name="Orbit altitude" value={altitudeKm} onChange={setAltitude} min={350} max={700} step={25} format={unit('km')} />
      <Slider name="Solar activity proxy F10.7" value={f107} onChange={setSolar} min={65} max={250} step={5} format={unit('sfu')} />
      <Slider name="Exposure duration" value={years} onChange={setYears} min={1} max={6} format={unit('years')} />
      <Slider name="Ram-facing fraction" value={exposure} onChange={setExposure} min={0} max={1} step={.05} format={value => Math.round(value * 100) + '%'} />
    </Controls>
    <Plot label="Estimated Kapton recession with density sensitivity band" xLabel="Exposure (years)" yLabel="Recession (µm)"
      xDomain={[0, years]} yDomain={[0, end]} xTicks={[0, years / 2, years]} yTicks={[0, Number(number(end / 2)), Number(number(end))]}>
      {(x, y) => <>
        <Band lower={rows.map(([t, depth]) => [t, depth / 2])} upper={rows.map(([t, depth]) => [t, depth * 2])} x={x} y={y} />
        <Curve points={rows} x={x} y={y} />
      </>}
    </Plot>
    <Metrics items={[
      ['Empirical · oxygen density', density.toExponential(2) + ' atoms/m³'],
      ['Model · ram fluence', recession.fluence.toExponential(2) + ' atoms/cm²'],
      ['Model · Kapton H recession', number(recession.recessionUm) + ' µm'],
      ['Sensitivity · recession', number(recession.recessionUm / 2) + ' to ' + number(recession.recessionUm * 2) + ' µm'],
    ]} />
    <ModelNote>The density is a frozen global average for the March equinox. It averages over differences between day and night and across latitude. The model uses a fixed 7.6 km/s ram speed at ap 15. The band divides and multiplies density by two as a sensitivity exercise. Real fluence needs density along the trajectory, surface orientation and a measured material erosion yield.</ModelNote>
    <ExactValues title="Inspect oxygen exposure over time" columns={['Years', 'Fluence (atoms/cm²)', 'Recession (µm)']}
      rows={rows.map(([t, depth]) => [t, (recession.fluence * t / years).toExponential(2), number(depth)])} />
  </>;
}

export default function ExposureLab({ mode = 'dose' }) {
  return <div className="extra-lab">
    {mode === 'events' ? <Events /> : mode === 'oxygen' ? <Oxygen /> : <Dose comparison={mode === 'regimes'} />}
  </div>;
}
