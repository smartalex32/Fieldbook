import React, { useState } from 'react';
import { color, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import LabPlot, { cyclesText, DataTable, niceTicks, significant } from './LabPlot.jsx';
import { criticalCrackLength, fatigueLife, fatigueMaterials, parisCycles, strengthAtLife, stressIntensity } from './models.js';

const logTicks = [3, 4, 5, 6, 7, 8];

// Stress-life curves for two metals, with the Goodman and notch corrections applied to the operating point.
export function FatigueLab({ material: initialMaterial = 'steel' }) {
  const [materialId, setMaterialId] = useState(initialMaterial);
  const [amplitude, setAmplitude] = useState(150);
  const [mean, setMean] = useState(0);
  const [notch, setNotch] = useState(1);
  const material = fatigueMaterials[materialId];
  const meanMaximum = Math.floor(material.tensile * 0.6 / 10) * 10;
  const appliedMean = Math.min(mean, meanMaximum);
  const result = fatigueLife(material, { amplitude, mean: appliedMean, notchFactor: notch });
  const curve = key => Array.from({ length: 51 }, (_, index) => {
    const exponent = 3 + 5 * index / 50;
    return [exponent, strengthAtLife(fatigueMaterials[key], 10 ** exponent)];
  });
  const logLife = result.cycles === Infinity ? 8 : result.cycles <= 0 ? 3 : Math.max(3, Math.min(8, Math.log10(result.cycles)));
  const operating = result.equivalent === null ? [] : [{ x: logLife, y: Math.log10(result.equivalent), tone: color.amber, shape: result.status === 'Finite life' ? 'diamond' : 'triangle' }];
  const rows = [3, 4, 5, 6, 7, 8].map(exponent => [`10^${exponent}`,
    strengthAtLife(fatigueMaterials.steel, 10 ** exponent).toFixed(0), strengthAtLife(fatigueMaterials.aluminium, 10 ** exponent).toFixed(0)]);
  const life = result.status === 'Below the model range' ? 'Fewer than 10³ cycles'
    : result.status === 'Above the modelled cycle range' ? 'More than 5 × 10⁸ cycles in the model'
      : cyclesText(result.cycles);
  return <div className="extra-lab mech-lab">
    <label className="lab-control"><span>Material</span>
      <select value={materialId} onChange={event => setMaterialId(event.target.value)}>
        {Object.entries(fatigueMaterials).map(([id, item]) => <option key={id} value={id}>{item.name}</option>)}
      </select>
    </label>
    <Slider name="Nominal stress amplitude σa" value={amplitude} min={10} max={300} step={5} onChange={setAmplitude} format={value => value + ' MPa'} />
    <Slider name="Mean stress σm" value={appliedMean} min={0} max={meanMaximum} step={10} onChange={setMean} format={value => value + ' MPa'} />
    <Slider name="Fatigue notch factor Kf" value={notch} min={1} max={4} step={0.1} onChange={setNotch} format={value => value.toFixed(1)} />
    <LabPlot label={`S–N curves, with a logarithmic stress amplitude axis and a logarithmic cycle axis from 10³ to 10⁸. ${result.equivalent === null ? result.status : `Equivalent amplitude ${result.equivalent.toFixed(0)} MPa. Modelled life: ${life}.`}`}
      xLabel="log₁₀ cycles (3 = 1,000)" yLabel="log₁₀ amplitude (MPa)" xTicks={logTicks} compactXTicks={[3, 5, 8]} yTicks={[1, 1.5, 2, 2.5, 3]}
      series={['steel', 'aluminium'].map((key, index) => ({ data: curve(key).map(([x, y]) => [x, Math.log10(y)]), tone: index === 0 ? color.lime : color.teal, dash: index === 0 ? undefined : '6 4', name: fatigueMaterials[key].name }))}
      points={operating} />
    <Metrics items={[
      ['Local amplitude Kf·σa', `${(amplitude * notch).toFixed(0)} MPa`],
      ['Equivalent reversed σar', Number.isFinite(result.equivalent) ? `${result.equivalent.toFixed(1)} MPa` : '—'],
      ['Modelled life', life],
      ['Status', result.status],
    ]} />
    <p className="lab-caption">Synthetic stress–life curves for plain specimens at room temperature and constant amplitude. Basquin passes through 0.9σu at 10³ cycles. Steel flattens at 0.4σu from 10⁶ cycles. Aluminium reaches 0.3σu at 5 × 10⁸ cycles. Boundary points are shown at the plot edges when their life lies outside the plotted range. The notch correction applies to amplitude and Goodman accounts for tensile mean stress. Surface, size and environment are outside the model.</p>
    <DataTable summary="Inspect S–N values" caption="Fully reversed strength at selected lives" columns={['Cycles N', 'Steel (MPa)', 'Aluminium (MPa)']} rows={rows} />
  </div>;
}

const toughMaterials = {
  al6061: { name: '6061-T6 aluminium', toughness: 30 },
  steel: { name: 'High-strength steel', toughness: 50 },
  alumina: { name: 'Alumina ceramic', toughness: 4 },
  glass: { name: 'Soda-lime glass', toughness: 0.75 },
};

// Through-crack stress intensity, critical crack size, and Paris-law growth in a steel.
export function FractureLab({ material: initialMaterial = 'al6061', mode: initialMode = 'fracture' }) {
  const [materialId, setMaterialId] = useState(initialMaterial);
  const [mode, setMode] = useState(initialMode);
  const [stress, setStress] = useState(150);
  const [crack, setCrack] = useState(5);
  const [geometry, setGeometry] = useState(1.12);
  const [range, setRange] = useState(100);
  const [initial, setInitial] = useState(1);
  const material = toughMaterials[materialId];
  const a = crack / 1000;
  const k = stressIntensity(stress, a, geometry);
  const critical = criticalCrackLength(material.toughness, stress, geometry);
  const growthOk = materialId === 'steel';
  const growthCritical = criticalCrackLength(material.toughness, range, geometry);
  const final = Math.min(growthCritical, 0.05);
  const start = initial / 1000;
  const cycles = growthOk ? parisCycles({ range, initial: start, final, geometry }) : NaN;
  const maxCrack = 30;
  const kCurve = Array.from({ length: 61 }, (_, index) => {
    const length = 0.1 + (maxCrack - 0.1) * index / 60;
    return [length, stressIntensity(stress, length / 1000, geometry)];
  });
  const topK = Math.max(material.toughness * 1.4, kCurve.at(-1)[1] * 1.02);
  const kTicks = niceTicks(0, topK, 4);
  const growth = growthOk && cycles > 0 && Number.isFinite(cycles) ? Array.from({ length: 41 }, (_, index) => {
    const used = cycles * index / 40;
    const power = 1 - 3 / 2;
    const factor = 6.9e-12 * power * (geometry * range * Math.sqrt(Math.PI)) ** 3;
    return [used / 1e5, (start ** power + factor * used) ** (1 / power) * 1000];
  }) : [];
  const finalMm = final * 1000;
  const rows = Object.values(toughMaterials).map(item => [item.name, item.toughness, significant(criticalCrackLength(item.toughness, stress, geometry) * 1000)]);
  return <div className="extra-lab mech-lab">
    <div className="lab-selects">
      <label className="lab-control"><span>Material</span>
        <select value={materialId} onChange={event => setMaterialId(event.target.value)}>
          {Object.entries(toughMaterials).map(([id, item]) => <option key={id} value={id}>{item.name}</option>)}
        </select>
      </label>
      <label className="lab-control"><span>View</span>
        <select value={mode} onChange={event => setMode(event.target.value)}>
          <option value="fracture">Stress intensity</option>
          <option value="growth">Crack growth</option>
        </select>
      </label>
      <label className="lab-control"><span>Crack geometry factor Y</span>
        <select value={geometry} onChange={event => setGeometry(Number(event.target.value))}>
          <option value={1}>Central crack · 1.00</option>
          <option value={1.12}>Edge crack · 1.12</option>
        </select>
      </label>
    </div>
    {mode === 'fracture' ? <>
      <Slider name="Remote tensile stress σ" value={stress} min={10} max={400} step={5} onChange={setStress} format={value => value + ' MPa'} />
      <Slider name="Crack length a" value={crack} min={0.1} max={30} step={0.1} onChange={setCrack} format={value => value.toFixed(1) + ' mm'} />
      <LabPlot label={`Stress intensity factor against crack length at ${stress} megapascals. The dashed line is the fracture toughness of ${material.toughness} megapascal root metres. At ${crack.toFixed(1)} millimetres K is ${k.toFixed(1)}.`}
        xLabel="Crack length a (mm)" yLabel="K_I (MPa√m)" xTicks={[0, 5, 10, 15, 20, 25, 30]} compactXTicks={[0, 10, 20, 30]} yTicks={kTicks}
        series={[{ data: kCurve, tone: color.lime, name: 'Stress intensity K_I' }]}
        hlines={[{ y: material.toughness, tone: color.amber }]}
        points={[{ x: crack, y: k, tone: color.amber, shape: 'diamond' }]} />
      <Metrics items={[
        ['Stress intensity K_I', `${k.toFixed(1)} MPa√m`],
        ['Toughness K_Ic', `${material.toughness} MPa√m`],
        ['K_I ÷ K_Ic', `${(k / material.toughness * 100).toFixed(0)}%`],
        ['Critical crack length a_c', `${significant(critical * 1000)} mm`],
        ['Status', k >= material.toughness ? 'Fracture predicted' : 'Below toughness'],
      ]} />
    </> : <>
      <Slider name="Stress range Δσ (R = 0)" value={range} min={20} max={300} step={5} onChange={setRange} format={value => value + ' MPa'} />
      <Slider name="Starting crack length a0" value={initial} min={0.2} max={10} step={0.1} onChange={setInitial} format={value => value.toFixed(1) + ' mm'} />
      {growthOk ? <LabPlot label={`Crack length against cycles for steel at a stress range of ${range} megapascals. The starting length is ${initial.toFixed(1)} millimetres and the stopping length is ${finalMm.toFixed(1)} millimetres.`}
        xLabel="Cycles (hundreds of thousands)" yLabel="Crack length (mm)" xTicks={niceTicks(0, Math.max(cycles / 1e5, 0.5), 5)} compactXTicks={undefined}
        yTicks={niceTicks(0, Math.max(finalMm, initial) * 1.1, 4)}
        series={growth.length ? [{ data: growth, tone: color.lime }] : []}
        hlines={[{ y: finalMm, tone: color.amber }]} /> : <p className="lab-caption">Paris constants are set only for the steel. Select the high-strength steel to see crack growth.</p>}
      <Metrics items={[
        ['Cycles to stopping length', growthOk ? (start >= final ? 'Already critical' : cyclesText(cycles)) : 'Steel growth data only'],
        ['Stopping length', growthOk ? `${significant(finalMm)} mm (${growthCritical > final ? 'model limit' : 'critical length'})` : 'Steel growth data only'],
        ['Critical length a_c at peak stress', `${significant(growthCritical * 1000)} mm`],
        ['Initial ΔK', `${stressIntensity(range, start, geometry).toFixed(1)} MPa√m`],
        ['Stress range Δσ', `${range} MPa`],
      ]} />
    </>}
    <p className="lab-caption">Linear elastic fracture mechanics for a through-crack in a wide plate under tension, valid when the plastic zone at the crack tip is small. Toughness values are rounded and vary with thickness, temperature and orientation. Paris growth uses C = 6.9 × 10⁻¹² m/cycle with ΔK in MPa√m and m = 3, for illustration only, with no threshold, load-order or near-fracture acceleration.</p>
    <DataTable summary={mode === 'fracture' ? 'Inspect critical crack lengths' : 'Inspect crack growth samples'}
      caption={mode === 'fracture' ? 'Critical crack length at the current stress and geometry' : 'Sampled modelled crack length versus cycles'}
      columns={mode === 'fracture' ? ['Material', 'K_Ic (MPa√m)', 'a_c (mm)'] : ['Cycles', 'Crack length (mm)']}
      rows={mode === 'fracture' ? rows : growth.filter((_, index) => index % 4 === 0).map(([x, y]) => [significant(x * 1e5), y.toFixed(2)])} />
  </div>;
}
