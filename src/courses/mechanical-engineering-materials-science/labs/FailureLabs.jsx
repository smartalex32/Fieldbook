import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import LabPlot, { cyclesText, niceTicks, significant } from './LabPlot.jsx';
import {
  Arrow, Dimension, DualStage, MechLab, PlaybackBar, PlotStage, Schematic, Segmented, Select, Text, clamp, tone, useSweep,
} from './LabParts.jsx';
import { criticalCrackLength, fatigueLife, fatigueMaterials, parisCycles, strengthAtLife, stressIntensity } from './models.js';

const cycleCounts = [1e3, 1e4, 1e5, 1e6, 1e7, 1e8, fatigueMaterials.aluminium.slopeCycles];
const cycleLabels = ['10³', '10⁴', '10⁵', '10⁶', '10⁷', '10⁸', '5 × 10⁸'];
const logTicks = cycleCounts.map(Math.log10);

// ---------------------------------------------------------------- Fatigue

/** Three load cycles: the nominal stress and, with a notch, the corrected local amplitude. */
function CyclePlot({ amplitude, mean, notch, material, peak }) {
  const samples = Array.from({ length: 121 }, (_, index) => index / 40);
  const wave = scale => samples.map(t => [t, mean + scale * Math.sin(2 * Math.PI * t)]);
  const local = amplitude * notch;
  const low = Math.min(mean - local, -50);
  const high = Math.max(material.tensile, mean + local) * 1.05;
  const yTicks = niceTicks(low, high, 5);
  const series = [{ data: wave(amplitude), tone: tone.blue, name: 'Nominal stress' }];
  if (notch > 1) series.push({ data: wave(local), tone: tone.amber, dash: '6 4', name: 'Notch-corrected Kf·σa' });
  const screened = peak >= material.proof;
  return <LabPlot label={`Three constant-amplitude cycles about a mean stress of ${mean} megapascals. Nominal amplitude ${amplitude} megapascals${notch > 1 ? `, notch-corrected amplitude ${local.toFixed(0)}` : ''}. The screening peak of ${peak.toFixed(0)} megapascals is ${screened ? 'at or above' : 'below'} the ${material.proof} megapascal proof stress.`}
    xLabel="Time (load cycles)" yLabel="Stress (MPa)" xTicks={[0, 1, 2, 3]} yTicks={yTicks} height={232}
    series={series}
    hlines={[{ y: material.proof, tone: tone.rose, dash: '8 3 2 3' }, { y: mean, tone: tone.muted, dash: '3 3' }]}
    extraLegend={[['Proof stress screen', tone.rose, 'dashdot'], ['Mean σm', tone.muted, 'dotted'],
      [`Vertical span · ${notch > 1 ? 'Kf·σa' : 'σa'} = ${significant(local)} MPa`, tone.amber, 'solid']]}
    overlay={(x, y) => <>
      <line x1={x(0.25)} x2={x(0.25)} y1={y(mean)} y2={y(mean + local)} stroke={tone.amber} strokeWidth="2" />
    </>} />;
}

/** Goodman diagram: the operating point, its equivalent fully reversed amplitude and the long-life line. */
function GoodmanPlot({ amplitude, mean, notch, material, result }) {
  const tensile = material.tensile;
  const local = amplitude * notch;
  const longLife = material.hasLimit ? material.limit : material.slopeStress;
  const xTicks = niceTicks(0, tensile, 4);
  const yTicks = niceTicks(0, Math.max(material.baseStress, local) * 1.05, 4);
  const top = yTicks.at(-1);
  const series = [
    { data: [[0, longLife], [tensile, 0]], tone: tone.teal, name: material.hasLimit ? 'Goodman line at the endurance limit' : 'Goodman line at 5 × 10⁸ cycles' },
    { data: [[0, material.proof], [material.proof, 0]], tone: tone.rose, dash: '8 3 2 3', name: 'σm + Kf·σa = proof' },
  ];
  const equivalent = result.equivalent;
  if (Number.isFinite(equivalent)) {
    // The line from (σu, 0) through the operating point meets the amplitude axis at σar; clip it at the top.
    const entry = equivalent > top ? [tensile * (1 - top / equivalent), top] : [0, equivalent];
    series.push({ data: [entry, [tensile, 0]], tone: tone.amber, dash: '6 4', name: 'Through the diamond towards σar on the vertical axis' });
  }
  const points = [{ x: mean, y: Math.min(local, top), tone: tone.amber, shape: 'diamond' }];
  if (Number.isFinite(equivalent) && equivalent <= top) points.push({ x: 0, y: equivalent, tone: tone.amber, shape: 'circle', hollow: true, description: 'Equivalent reversed amplitude σar' });
  return <LabPlot label={`Goodman diagram for ${material.name}. The operating point has mean ${mean} and corrected amplitude ${local.toFixed(0)} megapascals.${Number.isFinite(equivalent) ? ` A straight line from the tensile strength through it meets the amplitude axis at the equivalent fully reversed amplitude of ${equivalent.toFixed(0)} megapascals.` : ''}`}
    xLabel="Mean stress σm (MPa)" yLabel="Amplitude Kf·σa (MPa)" xTicks={xTicks} yTicks={yTicks} height={232}
    series={series} points={points} />;
}

function fatigueReading(result, material) {
  const peak = significant(result.peak);
  if (result.peak >= material.tensile) {
    return `The screening peak of ${peak} MPa reaches or exceeds both proof stress and the ${material.tensile} MPa tensile strength. The elastic fit cannot give a life.`;
  }
  const swing = `The equivalent reversed amplitude is ${significant(result.equivalent)} MPa. `;
  if (result.peak >= material.proof) {
    return swing + `The screening peak of ${peak} MPa reaches or exceeds the ${material.proof} MPa proof stress. The elastic fit cannot give a life.` +
      (result.equivalent > material.baseStress ? ' The amplitude also exceeds the value at 1000 cycles.' : '');
  }
  if (result.cycles === Infinity) {
    return swing + `At or below ${material.limit} MPa the steel curve shows runout at ${cyclesText(material.knee)} cycles. The specimen survives the test. Its failure life is unknown.`;
  }
  if (result.status === 'Above the modelled cycle range') {
    return swing + `This falls below ${material.slopeStress} MPa at the end of the aluminium fit. The model gives only a lower bound of ${cyclesText(material.slopeCycles)} cycles.`;
  }
  return swing + `${material.name} has an estimated life of ${cyclesText(result.cycles)} cycles. A larger notch factor or tensile mean stress would raise the equivalent amplitude.`;
}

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
  const curve = key => logTicks.slice(1).flatMap((right, index) => {
    const left = logTicks[index];
    return Array.from({ length: 10 }, (_, step) => left + (right - left) * step / 10);
  }).concat(logTicks.at(-1)).map(exponent => [exponent, Math.log10(strengthAtLife(fatigueMaterials[key], 10 ** exponent))]);
  const boundaries = {
    'Below the modelled cycle range': { x: logTicks[0], shape: 'triangle', life: 'Below the 10³-cycle fit boundary' },
    'Above the modelled cycle range': { x: logTicks.at(-1), shape: 'circle', life: 'Beyond the 5 × 10⁸-cycle fit boundary' },
    'Below the endurance limit': { x: Math.log10(fatigueMaterials.steel.knee), shape: 'square', life: 'Runout at the synthetic steel knee' },
  };
  const boundary = boundaries[result.status];
  const marker = boundary ?? (result.status === 'Finite life' ? { x: Math.log10(result.cycles), shape: 'diamond' } : null);
  const below = marker && result.equivalent < 50;
  const operating = marker ? [{ ...marker, shape: below ? 'down' : marker.shape,
    y: Math.log10(Math.max(50, result.equivalent)), tone: tone.amber, hollow: Boolean(boundary), description: result.status }] : [];
  const rows = cycleCounts.map((cycles, index) => [cycleLabels[index],
    strengthAtLife(fatigueMaterials.steel, cycles).toFixed(0), strengthAtLife(fatigueMaterials.aluminium, cycles).toFixed(0)]);
  const life = boundary?.life ?? (result.cycles === null ? 'No life estimate' : cyclesText(result.cycles));
  const statusTone = result.cycles === null ? 'danger' : result.cycles === Infinity || result.status === 'Above the modelled cycle range' ? 'success' : 'signal';
  return <MechLab
    controls={<>
      <Select name="Material" value={materialId} onChange={setMaterialId} choices={Object.entries(fatigueMaterials).map(([id, item]) => [id, item.name])} />
      <Slider name="Nominal stress amplitude σa" value={amplitude} min={10} max={300} step={5} onChange={setAmplitude} format={value => value + ' MPa'} />
      <Slider name="Mean stress σm" value={appliedMean} min={0} max={meanMaximum} step={10} onChange={setMean} format={value => value + ' MPa'} />
      <Slider name="Fatigue notch factor Kf" value={notch} min={1} max={4} step={0.1} onChange={setNotch} format={value => value.toFixed(1)} />
    </>}
    metrics={[
      ['Fatigue amplitude Kf·σa', `${(amplitude * notch).toFixed(0)} MPa`],
      ['Screening peak / proof stress', `${result.peak.toFixed(0)} / ${material.proof} MPa`, result.peak >= material.proof ? 'danger' : undefined],
      ['Equivalent reversed σar', Number.isFinite(result.equivalent) ? `${result.equivalent.toFixed(1)} MPa` : '—'],
      ['Modelled life', life, statusTone],
      ['Status', result.status],
    ]}
    takeaway={fatigueReading(result, material)}
    notes={[
      'Synthetic reference curves for plain specimens at room temperature under constant amplitude. Steel flattens at 10⁶ cycles. The aluminium fit ends at 5 × 10⁸ cycles. The filled diamond marks a finite life. The hollow square shows steel runout at the knee, the triangle marks the short-life boundary, and the hollow circle marks the long-life boundary.',
      'A downward marker gives the actual amplitude when it falls below the 50 MPa axis limit. Goodman corrects for tensile mean stress. The lab withholds life estimates when the mean plus the fatigue amplitude reaches the preset proof stress. The curve segments above this screen are reference fits. A fatigue notch factor adjusts amplitude for the life calculation. Checking actual notch yielding requires a separate local stress or strain analysis. Surface finish, size and environment are outside the model.',
    ]}
    table={{ summary: 'Inspect S–N values', caption: 'Fully reversed strength at selected lives', columns: ['Cycles N', 'Steel (MPa)', 'Aluminium (MPa)'], rows }}>
    <DualStage>
      <PlotStage formula="σ(t) = σm + Kf·σa·sin 2πt" status={`Peak ${result.peak.toFixed(0)} MPa`} tone={result.peak >= material.proof ? 'danger' : 'primary'}
        captionLeft="Applied load cycles" captionRight={material.name}>
        <CyclePlot amplitude={amplitude} mean={appliedMean} notch={notch} material={material} peak={result.peak} />
      </PlotStage>
      <PlotStage formula="σar = Kf·σa / (1 − σm/σu)" status={Number.isFinite(result.equivalent) ? `σar ${result.equivalent.toFixed(0)} MPa` : 'No equivalent'}
        tone={Number.isFinite(result.equivalent) ? 'primary' : 'danger'} captionLeft="Goodman mean-stress correction" captionRight={`σu ${material.tensile} MPa`}>
        <GoodmanPlot amplitude={amplitude} mean={appliedMean} notch={notch} material={material} result={result} />
      </PlotStage>
    </DualStage>
    <PlotStage formula={<>σ<sub>ar</sub> = σ<sub>f</sub> N<sup>b</sup></>} status={life} tone={statusTone} captionLeft="Stress–life curves, logarithmic axes" captionRight="Amber marker: equivalent amplitude">
      <LabPlot label={`S–N curves from 10³ to 5 × 10⁸ cycles. ${result.status}. ${result.equivalent === null ? '' : `Equivalent amplitude ${result.equivalent.toFixed(0)} MPa. `}${life}.`}
        xLabel="Cycles to failure N (log scale)" yLabel="Amplitude (MPa), log scale" xTicks={logTicks} xTickLabels={cycleLabels} compactXTicks={[3, 6, 8]} yTicks={[50,100,180,300,500].map(Math.log10)} yTickLabels={[50,100,180,300,500]}
        overlay={below ? (x,y,top,bottom) => <text className="plot-label" x={x(marker.x)-6} y={bottom-16} textAnchor="end">{Number(result.equivalent.toFixed(1))} MPa</text> : undefined}
        series={['steel', 'aluminium'].map((key, index) => ({ data: curve(key), tone: index === 0 ? tone.lime : tone.teal, dash: index === 0 ? undefined : '6 4', name: fatigueMaterials[key].name }))}
        points={operating} />
    </PlotStage>
  </MechLab>;
}

// ---------------------------------------------------------------- Fracture and crack growth

const toughMaterials = {
  al6061: { name: '6061-T6 aluminium', toughness: 30, yield: 276 },
  steel: { name: 'High-strength steel', toughness: 50, yield: 700 },
  alumina: { name: 'Alumina ceramic', toughness: 4 },
  glass: { name: 'Soda-lime glass', toughness: 0.75 },
};

/**
 * Plate under remote tension with a through-crack, shown as part of an effectively infinite width.
 * The crack opening and the plastic-zone ring are exaggerated and grow with K_I/K_Ic.
 */
function CrackedPlate({ stress, crackMm, geometry, toughness, criticalMm, stopMm, yielded = false }) {
  const left = 80;
  const right = 320;
  const top = 46;
  const bottom = 214;
  const cy = (top + bottom) / 2;
  const mm = 2;
  const edge = geometry > 1;
  const k = stressIntensity(stress, crackMm / 1000, geometry);
  const ratio = k / toughness;
  const fractured = !yielded && ratio >= 1 - 1e-12;
  const start = edge ? left : 200 - crackMm * mm;
  const end = edge ? left + crackMm * mm : 200 + crackMm * mm;
  const open = 1.5 + Math.min(1, ratio) * 5;
  const arrow = 12 + clamp(stress / 400, 0, 1) * 24;
  const zone = 3 + Math.min(1, ratio) ** 2 * 12;
  const tips = edge ? [end] : [start, end];
  const criticalX = edge ? left + criticalMm * mm : 200 + criticalMm * mm;
  const stopX = stopMm === undefined ? null : edge ? left + stopMm * mm : 200 + stopMm * mm;
  const label = `${edge ? 'Edge' : 'Centre'} crack in a plate under ${stress} megapascals remote tension. Crack ${edge ? 'length a' : 'half-length a'} is ${crackMm.toFixed(1)} millimetres. Stress intensity ${k.toFixed(1)} megapascal root metres against a fracture toughness of ${toughness}.${fractured ? ' The elastic model predicts unstable fracture.' : yielded ? ' Yield stress reached. The elastic model no longer applies.' : ''}`;
  return <Schematic width={400} height={298} label={label}>
    <g transform="translate(0 20)">
    <path d={`M${left} ${top}H${right}v58l-7 12 14 28 -7 12V${bottom}H${left}${edge?'Z':'v-58l7 -12 -14 -28 7 -12Z'}`} fill={tone.cyan} fillOpacity="0.1" stroke={tone.ink} strokeWidth="1.8" />
    {[0.1, 0.3, 0.5, 0.7, 0.9].map(share => {
      const x = left + (right - left) * share;
      return <g key={share}>
        <Arrow x1={x} y1={top - 4} x2={x} y2={top - 4 - arrow} color={tone.teal} width={2.4} head={8} />
        <Arrow x1={x} y1={bottom + 4} x2={x} y2={bottom + 4 + arrow} color={tone.teal} width={2.4} head={8} />
      </g>;
    })}
    <Text x={right + 10} y={top - 10} size={14} mono fill={tone.teal}>{`σ ${stress}`}</Text>
    <Text x={right + 10} y={bottom + 24} size={14} mono fill={tone.teal}>MPa</Text>
    {fractured
      ? <path d={`M${left} ${cy}L${right} ${cy}`} stroke={tone.danger} strokeWidth="3" strokeDasharray="10 3 3 3" />
      : stopX !== null && <line x1={edge ? left : 400 - stopX} x2={stopX} y1={cy} y2={cy} stroke={tone.muted} strokeWidth="1.4" strokeDasharray="3 3" />}
    <path d={`M${start} ${cy}Q${(start + end) / 2} ${cy - open * (edge ? 1.4 : 1)} ${end} ${cy}Q${(start + end) / 2} ${cy + open * (edge ? 1.4 : 1)} ${start} ${cy}Z`}
      fill={tone.plot} stroke={fractured ? tone.danger : tone.ink} strokeWidth="2" />
    {!yielded && !fractured && tips.map(x => <circle key={x} cx={x} cy={cy} r={zone} fill={tone.amber} fillOpacity="0.15" stroke={tone.amber} strokeWidth="1.6" strokeDasharray="4 3" />)}
    {!yielded && !fractured && criticalX <= right && criticalX > end + 2 && <g>
      <line x1={criticalX} x2={criticalX} y1={cy - 30} y2={cy + 30} stroke={tone.rose} strokeWidth="2" strokeDasharray="5 3" />
      <Text x={criticalX} y={cy - 43} anchor="middle" size={14} mono fill={tone.rose}>a<tspan baselineShift="sub" fontSize="11">c</tspan></Text>
    </g>}
    <Dimension x1={edge ? left : 200} y1={cy + 40} x2={end} y2={cy + 40} offset={0} color={tone.ink} label="" />
    <Text x={edge ? left + 4 : 200} y={cy + 60} anchor={edge ? 'start' : 'middle'} size={14} mono>{`a = ${crackMm.toFixed(1)} mm`}</Text>
    {yielded && <Text x={200} y={cy-30} anchor="middle" fill={tone.danger}>Yield stress reached</Text>}
    {fractured && <Text x={200} y={cy - 18} anchor="middle" fill={tone.danger}>Unstable fracture</Text>}
    </g>
    <Text x={left} y={20} size={13.5} weight={500} fill={tone.muted}>{edge ? 'edge crack, Y = 1.12' : 'centre crack, Y = 1.00'}</Text>
    <Text x={left} y={291} size={13.5} weight={500} fill={tone.muted}>Part of a very wide plate</Text>
  </Schematic>;
}

// Through-crack stress intensity, critical crack size, and Paris-law growth in a steel.
export function FractureLab({ material: initialMaterial = 'al6061', mode: initialMode = 'fracture' }) {
  const [materialId, setMaterialId] = useState(initialMaterial);
  const [mode, setMode] = useState(initialMode);
  const [stress, setStress] = useState(150);
  const [crack, setCrack] = useState(5);
  const [geometry, setGeometry] = useState(1.12);
  const [range, setRange] = useState(100);
  const [initial, setInitial] = useState(1);
  const [progress, setProgress] = useState(0);
  const material = toughMaterials[materialId];
  const yielded = material.yield != null && stress >= material.yield;
  const a = crack / 1000;
  const k = stressIntensity(stress, a, geometry);
  const critical = criticalCrackLength(material.toughness, stress, geometry);
  const growthOk = materialId === 'steel';
  const growthCritical = criticalCrackLength(material.toughness, range, geometry);
  const final = Math.min(growthCritical, 0.05);
  const start = initial / 1000;
  const cycles = growthOk ? parisCycles({ range, initial: start, final, geometry }) : NaN;
  const crackSweep = useSweep({ value: crack, setValue: value => setCrack(Math.round(value * 10) / 10), from: 0.1, to: 30, seconds: 8, steps: 20 });
  const lifeSweep = useSweep({ value: progress, setValue: setProgress, from: 0, to: 1, seconds: 7, steps: 10 });
  const maxCrack = 30;
  const kCurve = Array.from({ length: 61 }, (_, index) => {
    const length = 0.1 + (maxCrack - 0.1) * index / 60;
    return [length, stressIntensity(stress, length / 1000, geometry)];
  });
  const topK = Math.max(material.toughness * 1.4, kCurve.at(-1)[1] * 1.02);
  const kTicks = niceTicks(0, topK, 4);
  const power = 1 - 3 / 2;
  const factor = 6.9e-12 * power * (geometry * range * Math.sqrt(Math.PI)) ** 3;
  const lengthAt = used => (start ** power + factor * used) ** (1 / power) * 1000;
  const belowThreshold = stressIntensity(range, start, geometry) < 3;
  const canGrow = growthOk && !belowThreshold && cycles > 0 && Number.isFinite(cycles);
  const growth = canGrow ? Array.from({ length: 41 }, (_, index) => {
    const used = cycles * index / 40;
    return [used / 1e5, lengthAt(used)];
  }) : [];
  const finalMm = final * 1000;
  const playCycles = canGrow ? cycles * progress : 0;
  const playMm = canGrow ? progress === 1 ? finalMm : lengthAt(playCycles) : initial;
  const rows = Object.values(toughMaterials).map(item => [item.name, item.toughness, stress >= item.yield ? 'Yield stress reached' : significant(criticalCrackLength(item.toughness, stress, geometry) * 1000)]);
  const fracture = mode === 'fracture';
  const kTone = yielded || k >= material.toughness ? 'danger' : k >= 0.7 * material.toughness ? 'signal' : 'success';
  const life = belowThreshold ? 'Below the range where this growth law applies' : start >= final ? 'Already critical' : cyclesText(cycles);
  const status = yielded ? 'Yield stress reached. The elastic crack model no longer applies.' :
    k >= material.toughness ? 'Fracture predicted' : 'Below fracture toughness';
  const ratio = k / material.toughness;
  const comparison = ratio >= 1 ? 'at or above' : ratio > .95 ? 'just below' : 'below';
  return <MechLab
    controls={<>
      <Segmented label="View" value={mode} onChange={value => {
        crackSweep.reset();
        lifeSweep.reset();
        if (value === 'growth') setMaterialId('steel');
        setMode(value);
      }} options={[['fracture', 'Stress intensity'], ['growth', 'Crack growth']]} />
      {fracture ? <Select name="Material" value={materialId} onChange={setMaterialId} choices={Object.entries(toughMaterials).map(([id, item]) => [id, item.name])} /> : <p className="lab-caption">Only the steel has a fitted growth curve.</p>}
      <Select name="Crack geometry factor Y" value={geometry} onChange={value => { lifeSweep.reset(); setGeometry(value); }} parse={Number}
        choices={[[1, 'Central crack · 1.00'], [1.12, 'Edge crack · 1.12']]} />
      {fracture ? <>
        <Slider name="Remote tensile stress σ" value={stress} min={10} max={400} step={5} onChange={setStress} format={value => value + ' MPa'} />
        <Slider name="Crack length a" value={crack} min={0.1} max={30} step={0.1} onChange={setCrack} format={value => value.toFixed(1) + ' mm'} />
      </> : <>
        <Slider name="Stress range Δσ (R = 0)" value={range} min={20} max={300} step={5} onChange={value => { lifeSweep.reset(); setRange(value); }} format={value => value + ' MPa'} />
        <Slider name="Starting crack length" value={initial} min={0.2} max={10} step={0.1} onChange={value => { lifeSweep.reset(); setInitial(value); }} format={value => value.toFixed(1) + ' mm'} />
        {canGrow && <Slider name="Share of growth cycles" value={Math.round(progress * 100)} min={0} max={100} step={1} onChange={value => setProgress(value / 100)} format={value => value + '%'} />}
        <p className="lab-caption mech-wide">The stress ratio is R = σmin/σmax. Here R = 0, so the peak stress equals the stress range.</p>
      </>}
    </>}
    metrics={fracture ? [
      ['Elastic stress intensity', `${k.toFixed(1)} MPa√m`, kTone],
      ['Fracture toughness', `${material.toughness} MPa√m`],
      ['Share of fracture toughness', `${(k / material.toughness * 100).toFixed(0)}%`, kTone],
      ...(material.yield ? [['Assumed yield stress', material.yield + ' MPa']] : []),
      ['Critical crack length', yielded ? 'Outside elastic model' : `${significant(critical * 1000)} mm`],
      ['Status', status, kTone],
    ] : [
      ['Cycles to stopping length', life],
      ['Stopping length', growthOk ? `${significant(finalMm)} mm (${growthCritical > final ? 'model limit' : 'critical length'})` : 'Steel growth data only'],
      ['Critical length at peak stress', `${significant(growthCritical * 1000)} mm`],
      ['Initial ΔK', `${stressIntensity(range, start, geometry).toFixed(1)} MPa√m`],
      ['Stress range Δσ', `${range} MPa`],
    ]}
    takeaway={fracture
      ? yielded ? status : `At ${crack.toFixed(1)} mm the intensity is ${k.toFixed(1)} MPa√m, ${comparison} the fracture toughness of ${material.toughness} MPa√m. ` +
        (crack === 10 ? `Doubling the crack from 5 mm raised the intensity from ${stressIntensity(stress,.005,geometry).toFixed(1)} to ${k.toFixed(1)} MPa√m, about 1.4 times as high.` :
        'At fixed stress, intensity grows with the square root of crack length.')
      : belowThreshold ? 'The model covers steady growth. A low intensity range needs separate near-threshold data.' : !canGrow ? 'The starting crack already reaches the critical size. No further cycles are needed.' : 'A small crack grows slowly at first and then faster and faster, because each increase in length raises ΔK. Compare the cycles required for equal increases in length near the start and near the end.'}
    notes={['Linear elastic fracture mechanics for a through-crack in a wide plate under tension, valid when the plastic zone at the crack tip is small. Fracture toughness and metal yield stresses are teaching values. Actual properties vary with thickness, temperature and orientation. The synthetic Paris growth model uses C = 6.9 × 10⁻¹² (m/cycle)/(MPa√m)³ and dimensionless m = 3. An initial ΔK below 3 MPa√m is outside this teaching fit. The cutoff follows a reported IH04/20 axle result at zero stress ratio. The fit omits load-order effects and near-fracture acceleration. The plot scales adapt to the selected stress and life. In a narrow plate the factor Y rises as the crack grows, so failure comes sooner. The crack opening and the dashed plastic-zone rings are exaggerated.']}
    table={{ summary: fracture ? 'Inspect critical crack lengths' : 'Inspect crack growth samples',
      caption: fracture ? 'Critical crack length at the current stress and geometry' : 'Sampled modelled crack length versus cycles',
      columns: fracture ? ['Material', 'Fracture toughness (MPa√m)', 'Critical length (mm)'] : ['Cycles', 'Crack length (mm)'],
      rows: fracture ? rows : !canGrow ? [[0, initial.toFixed(2)]] : growth.filter((_, index) => index % 4 === 0).map(([x, y]) => [significant(x * 1e5), y.toFixed(2)]) }}>
    {fracture ? <DualStage>
      <PlotStage formula={<>K<sub>I</sub> = Yσ√(πa)</>} status={yielded ? 'Yield stress reached' : k >= material.toughness ? 'Fracture predicted' : `${(k / material.toughness * 100).toFixed(0)}% of fracture toughness`} tone={kTone}
        captionLeft="Plate under remote tension" captionRight={material.name}>
        <CrackedPlate yielded={yielded} stress={stress} crackMm={crack} geometry={geometry} toughness={material.toughness} criticalMm={critical * 1000} />
        <div className="mech-stage-foot">
          <PlaybackBar playing={crackSweep.playing} onTogglePlay={crackSweep.toggle} onStep={crackSweep.step} onReset={crackSweep.reset}
            stepLabel="Lengthen" readout={`Grow the crack · a ${crack.toFixed(1)} mm`} />
        </div>
      </PlotStage>
      <PlotStage formula={<>a<sub>c</sub> = (K<sub>Ic</sub> / Yσ)² / π</>} status={yielded ? 'Outside elastic model' : `Critical ${significant(critical * 1000)} mm`} tone={kTone}
        captionLeft="Stress intensity against crack length" captionRight={`σ = ${stress} MPa`}>
        <LabPlot label={`Stress intensity factor against crack length at ${stress} megapascals. The dashed line is the fracture toughness of ${material.toughness} megapascal root metres. At ${crack.toFixed(1)} millimetres K is ${k.toFixed(1)}.`}
          xLabel="Crack length a (mm)" yLabel="Intensity (MPa√m)" xTicks={[0, 5, 10, 15, 20, 25, 30]} compactXTicks={[0, 10, 20, 30]} yTicks={kTicks}
          series={[{ data: kCurve, tone: tone.lime, name: 'Elastic stress intensity' }]}
          hlines={[{ y: material.toughness, tone: tone.amber }]} extraLegend={[['Fracture toughness', tone.amber, 'dashed']]}
          bands={[{ from: material.toughness, to: kTicks.at(-1), tone: tone.rose }]}
          points={[{ x: crack, y: k, tone: tone.amber, shape: 'diamond' }]} />
      </PlotStage>
    </DualStage> : <DualStage>
      <PlotStage formula="da/dN = C(ΔK)ᵐ" status={growthOk ? `a ${playMm.toFixed(2)} mm` : 'Steel only'} tone={growthOk ? 'primary' : 'signal'}
        captionLeft="Crack at the playhead" captionRight="Dotted: stopping length">
        <CrackedPlate stress={range} crackMm={playMm} geometry={geometry} toughness={material.toughness} criticalMm={growthCritical * 1000} stopMm={growthOk ? finalMm : undefined} />
        <div className="mech-stage-foot">
          <PlaybackBar playing={lifeSweep.playing} onTogglePlay={lifeSweep.toggle} onStep={lifeSweep.step} onReset={lifeSweep.reset}
            disabled={!canGrow} stepLabel="Advance" readout={canGrow ? `Apply cycles · ${cyclesText(playCycles)} of ${cyclesText(cycles)}` : 'No growth to play'} />
        </div>
      </PlotStage>
      <PlotStage formula="N = ∫ da / C(YΔσ√(πa))³" status={life}
        tone={growthOk ? 'primary' : 'signal'} captionLeft="Crack length against applied cycles" captionRight={`Δσ = ${range} MPa`}>
        {belowThreshold ? <p className="lab-caption mech-stage-message">The starting intensity range is below 3 MPa√m. No life estimate is available.</p> : growthOk ? <LabPlot label={`Crack length against cycles for steel at a stress range of ${range} megapascals. The starting length is ${initial.toFixed(1)} millimetres and the stopping length is ${finalMm.toFixed(1)} millimetres.`}
          xLabel="Cycles (hundreds of thousands)" yLabel="Crack length (mm)" xTicks={niceTicks(0, Math.max(cycles / 1e5, 0.5), 5)} compactXTicks={undefined}
          yTicks={niceTicks(0, Math.max(finalMm, initial) * 1.1, 4)}
          series={growth.length ? [{ data: growth, tone: tone.lime, name: 'Paris-law growth' }] : []}
          hlines={[{ y: finalMm, tone: tone.amber }]} extraLegend={[['Stopping length', tone.amber, 'dashed']]}
          points={[{ x: playCycles / 1e5, y: playMm, tone: tone.amber, shape: 'diamond' }]} />
          : <p className="lab-caption mech-stage-message">Paris constants are set only for the steel. Select the high-strength steel to see crack growth.</p>}
      </PlotStage>
    </DualStage>}
  </MechLab>;
}
