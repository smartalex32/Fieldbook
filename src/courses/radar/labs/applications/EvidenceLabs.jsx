import React, { useState } from 'react';
import { alertCells, alertEvidence, claimReadings, mapPeak, methods, modelAgainstBench, pooled, reviewChecks } from './evidence-models.js';
import { amount, Bar, c, ChipToggle, ControlGroup, Cross, Curve, Dots, Drawing, FigurePlot, Guide, inside, inUnit, Key, Lab, Label, Legend, Line, Mark, Metrics, PlotStage, Segmented, show, signed, Slider, StagePair, Tick, tone } from './kit.jsx';

const verdicts = { shown: ['requirement shown', 'primary'], open: ['still open', 'warning'], failed: ['requirement not met', 'danger'] };
const superscript = value => '10' + String(value).replace('-', '⁻').replace(/\d/g, digit => '⁰¹²³⁴⁵⁶⁷⁸⁹'[digit]);
const perMillion = value => show(value * 1e6, value * 1e6 < 10 ? 2 : 0);

export function RareEventLab() {
  const [millions, setMillions] = useState(2);
  const [limit, setLimit] = useState('-6');
  const cells = millions * 1e6;
  const evidence = alertEvidence(cells, 10 ** Number(limit));
  const [status, look] = verdicts[evidence.verdict];
  return <Lab caption="A simulated detector looks at cells that contain only noise. Every alert is therefore false. The band shows the rates that fit what has been seen so far, with a 95% limit at each end. The scale of the chart grows tenfold at each step. Close to the limit the verdict can flip with each new alert, so fix the number of cells before the test begins.">
    <PlotStage formula="Alerts so far" status={`${evidence.seen} in ${millions} million cells`}><Drawing height={104} label={`${amount(evidence.seen, 'false alert')} in ${millions} million noise-only cells.`}>{width => { const x = m => 16 + m * (width - 32) / 100; return <>
      <rect x="16" y="30" width={width - 32} height="26" fill="none" stroke={tone.frame} strokeWidth="1.6" /><rect x="16" y="30" width={x(millions) - 16} height="26" fill={tone.clutter} fillOpacity=".35" />{alertCells.filter(at => at <= millions).map(at => <Line key={at} d={`M${x(at)} 24V62`} color={tone.fault} width={3} />)}
      {[0, 50, 100].map(m => <Mark key={m} x={inside(x(m), width, 4)} y={78}>{m}</Mark>)}<Mark x={width / 2} y={97}>Cells tested (millions)</Mark></>; }}</Drawing></PlotStage>
    <PlotStage formula="Rates that still fit" status={status} tone={look}><Drawing height={258} label={`The false-alert rate may lie between ${perMillion(evidence.lower)} and ${perMillion(evidence.upper)} per million.`}>{width => <FigurePlot x={58} y={34} w={width - 80} h={172} xDomain={[6, 8]} yDomain={[-8, -5]} xTicks={[[6, '1'], [7, '10'], [8, '100']]} yTicks={[-8, -7, -6, -5].map(v => [v, superscript(v)])} xLabel="Cells tested (millions)" yLabel="False-alert rate">{(px, py) => { const line = key => Array.from({ length: 121 }, (_, k) => 6 + k / 60).filter(v => 10 ** v <= cells * 1.0001).map(v => [v, Math.log10(Math.max(1e-8, alertEvidence(10 ** v, 1)[key]))]); const [low, high] = [line('lower'), line('upper')]; return <>
      {high.length > 1 && <path d={'M' + [...high, ...low.toReversed()].map(([a, b]) => `${px(a).toFixed(1)} ${py(b).toFixed(1)}`).join('L') + 'Z'} fill={tone.echo} fillOpacity=".25" />}{high.length > 1 && <Curve points={high} px={px} py={py} tone={tone.echo} width={2.6} />}
      <Guide d={`M${px(6)} ${py(Number(limit))}H${px(8)}`} color={tone.truth} width={2.6} /><circle cx={px(Math.log10(cells))} cy={py(Math.log10(evidence.upper))} r="6" fill={tone.echo} stroke={c.plot} strokeWidth="1.5" /></>; }}</FigurePlot>}</Drawing><Key><Legend items={[['rates that fit', tone.echo, 'band'], ['upper limit', tone.echo], ['requirement', tone.truth, 'dashed']]} /></Key></PlotStage>
    <ControlGroup title="Simulation"><Slider name="Cells tested" min={1} max={100} value={millions} onChange={setMillions} format={inUnit('million')} /></ControlGroup>
    <ControlGroup title="Requirement"><Segmented label="False alerts allowed" value={limit} options={[['-6', '1 in a million'], ['-7', '1 in 10 million']]} onChange={setLimit} /></ControlGroup>
    <Metrics items={[['False alerts seen', String(evidence.seen)], ['Upper limit per million', perMillion(evidence.upper)], ['Lower limit per million', evidence.seen ? perMillion(evidence.lower) : 'none yet']]} />
  </Lab>;
}

export function BenchLab() {
  const [runs, setRuns] = useState(5);
  const [delayNs, setDelay] = useState(60);
  const [included, setIncluded] = useState(false);
  const result = modelAgainstBench({ runs, delayNs, included });
  return <Lab caption="Each dot is one result for a reflector at 300 m. Both the model and the bench have random noise of 4 m. The bench instrument also has a fixed delay of its own. The bar under each row marks the average and its 95% uncertainty.">
    <PlotStage formula="Same reflector, two sources" status={`averages ${show(Math.abs(result.gap), 1, 'm')} apart`} tone={Math.abs(result.gap) > 2 * result.spread ? 'danger' : 'primary'}><Drawing height={250} label={`After ${runs} runs the model averages ${show(result.modelMean, 1)} metres and the bench ${show(result.benchMean, 1)} metres.`}>{width => { const x = m => 24 + (m - 285) * (width - 48) / 50; const row = (values, mean, y, color, name) => <g><Mark x={14} y={y - 34} anchor="start">{name}</Mark>{values.map((value, k) => <circle key={k} cx={x(value)} cy={y - 18 + (k * 7) % 27} r="3.4" fill={color} fillOpacity={runs > 60 ? 0.4 : 0.7} />)}<Line d={`M${x(mean - result.spread)} ${y + 20}H${x(mean + result.spread)}`} color={color} width={6} /><Line d={`M${x(mean)} ${y + 12}V${y + 28}`} color={c.ink} width={2.4} /></g>; return <>
      {row(result.model, result.modelMean, 56, tone.truth, 'model')}{row(result.bench, result.benchMean, 146, tone.echo, 'bench')}<Line d={`M14 192H${width - 14}`} width={1.6} />{[290, 300, 310, 320, 330].map(m => <g key={m}><Line d={`M${x(m)} 188V196`} width={1.4} /><Mark x={x(m)} y={214}>{m}</Mark></g>)}<Mark x={width / 2} y={238}>Range (m)</Mark></>; }}</Drawing></PlotStage>
    <ControlGroup title="Trials"><Slider name="Runs" min={5} max={200} step={5} value={runs} onChange={setRuns} /></ControlGroup>
    <ControlGroup title="Instrument"><Slider name="Delay inside the instrument" min={0} max={120} step={5} value={delayNs} onChange={setDelay} format={inUnit('ns')} /><ChipToggle label="Add the delay to the model" checked={included} onChange={setIncluded} /></ControlGroup>
    <Metrics items={[['Model average', show(result.modelMean, 1, 'm')], ['Bench average', show(result.benchMean, 1, 'm')], ['Uncertainty of each', '± ' + show(result.spread, 1, 'm')]]} />
  </Lab>;
}

export function ClaimLab() {
  const [baseline, setBaseline] = useState(70);
  const [thousands, setThousands] = useState(25);
  const { points, relative } = claimReadings(baseline);
  const expected = thousands * 1000 * 1e-5;
  const enough = expected >= 10;
  return <Lab caption="The claim is “15% better detection, with one false alarm in 100,000 cells”. The first chart shows both ways to read the gain. The second shows how many false alarms the test should produce if the claim is true. About ten are needed for a rough estimate of the rate.">
    <StagePair>
      <PlotStage formula="What does 15% mean?" status={`${show(points - relative, 1)} points apart`}><Drawing height={244} maxWidth={440} label={`From a baseline of ${baseline} percent, the claim means ${show(points, 0)} percent or ${show(relative, 1)} percent.`}>{width => { const base = 194; const at = k => width * (k + 0.5) / 3; return <>
        {[[baseline, tone.frame, 'baseline'], [points, tone.echo, '15 points'], [relative, tone.sent, '15% of it']].map(([value, color, name], k) => <g key={name}><Bar x={at(k)} base={base} w={Math.min(64, width / 5)} h={value * 1.55} color={color} text={show(value, k === 2 ? 1 : 0, '%')} /><Mark x={at(k)} y={214}>{name}</Mark></g>)}<Guide d={`M12 ${base - baseline * 1.55}H${width - 12}`} /><Line d={`M12 ${base}H${width - 12}`} width={1.6} /><Mark x={width / 2} y={236} color={c.muted}>echoes found</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Could the test show it?" status={enough ? 'enough to check' : 'too few cells'} tone={enough ? 'primary' : 'danger'}><Drawing height={244} maxWidth={440} label={`${thousands} thousand noise cells should give ${show(expected, 2)} false alarms.`}>{width => { const n = Math.floor(expected); const size = (width - 40) / 10; return <>
        <Mark x={20} y={30} anchor="start">false alarms to expect</Mark>{Array.from({ length: 20 }, (_, k) => <rect key={k} x={20 + (k % 10) * size + 2} y={44 + Math.floor(k / 10) * 40} width={size - 4} height="32" rx="3" fill={k < n ? tone.fault : 'none'} fillOpacity=".5" stroke={k < n ? tone.fault : tone.frame} strokeWidth="1.5" strokeDasharray={k < n ? undefined : '3 3'} />)}
        {expected < 20 && <rect x={20 + (n % 10) * size + 2} y={44 + Math.floor(n / 10) * 40} width={(size - 4) * (expected - n)} height="32" fill={tone.fault} fillOpacity=".5" />}<Label x={width / 2} y={164} size={24} mono>{show(expected, expected < 10 ? 2 : 0)}</Label><Mark x={width / 2} y={190}>{enough ? 'enough to compare with the claim' : 'about ten would be needed'}</Mark></>; }}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Claimed gain"><Slider name="Baseline detection" min={20} max={85} step={5} value={baseline} onChange={setBaseline} format={inUnit('%')} /></ControlGroup>
    <ControlGroup title="False-alarm test"><Slider name="Noise-only cells" min={25} max={2000} step={25} value={thousands} onChange={setThousands} format={value => `${(value * 1000).toLocaleString('en-US')}`} /></ControlGroup>
    <Metrics items={[['As percentage points', show(points, 0, '%')], ['As a relative gain', show(relative, 1, '%')], ['Expected false alarms', show(expected, 2)]]} />
  </Lab>;
}

export function SceneMixLab() {
  const [hard, setHard] = useState(20);
  const [before, after] = [pooled('old', hard), pooled('new', hard)];
  const wins = after > before;
  return <Lab caption="Two invented methods are tested on the same scenes. The bars show how each does on easy and on hard scenes, and they never change. The lines show the average over a test set with the chosen share of hard scenes.">
    <StagePair>
      <PlotStage formula="Each kind of scene" status="fixed"><Drawing height={256} maxWidth={440} label="On easy scenes the old method finds 92 percent and the new one 98. On hard scenes the old method finds 65 percent and the new one 45.">{width => { const base = 200; const w = Math.min(46, width / 6.5); return <>
        {['easy', 'hard'].map((kind, k) => { const x = width * (k ? 0.74 : 0.27); return <g key={kind}><Bar x={x - w * 0.6} base={base} w={w} h={methods.old[kind] * 1.55} color={tone.truth} text={`${methods.old[kind]}%`} /><Bar x={x + w * 0.6} base={base} w={w} h={methods.new[kind] * 1.55} color={tone.echo} text={`${methods.new[kind]}%`} /><Mark x={x} y={222}>{`${kind} scenes`}</Mark></g>; })}<Line d={`M12 ${base}H${width - 12}`} width={1.6} /></>; }}</Drawing><Key><Legend items={[['old method', tone.truth, 'band'], ['new method', tone.echo, 'band']]} /></Key></PlotStage>
      <PlotStage formula="Average over the test set" status={Math.abs(after - before) < 0.05 ? 'level' : wins ? 'new method ahead' : 'old method ahead'}><Drawing height={256} maxWidth={440} label={`With ${hard} percent hard scenes the old method averages ${show(before, 1)} percent and the new one ${show(after, 1)} percent.`}>{width => <FigurePlot x={48} y={34} w={width - 66} h={168} xDomain={[0, 100]} yDomain={[0, 100]} xTicks={[0, 50, 100]} yTicks={[0, 50, 100]} xLabel="Hard scenes (%)" yLabel="Average found (%)">{(px, py) => <>
        <Guide d={`M${px(hard)} ${py(0)}V${py(100)}`} color={c.ink} /><Curve points={[[0, 92], [100, 65]]} px={px} py={py} tone={tone.truth} dash="7 4" width={2.6} /><Curve points={[[0, 98], [100, 45]]} px={px} py={py} tone={tone.echo} width={2.8} /><Dots points={[[px(hard), py(before)]]} color={tone.truth} r={5.5} /><Dots points={[[px(hard), py(after)]]} r={5.5} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['old method', tone.truth, 'dashed'], ['new method', tone.echo]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Test set"><Slider name="Share of hard scenes" min={0} max={100} step={5} value={hard} onChange={setHard} format={inUnit('%')} /></ControlGroup>
    <Metrics items={[['Old method, average', show(before, 1, '%')], ['New method, average', show(after, 1, '%')], ['New minus old', signed(after - before, 1, 'points')], ['On hard scenes', '−20 points']]} />
  </Lab>;
}

export function EchoChainLab() {
  const [speed, setSpeed] = useState(20);
  const [pulses, setPulses] = useState(64);
  const [lateSamples, setLate] = useState(0);
  const peak = mapPeak({ rangeKm: 12, speed, pulses, lateSamples });
  const { wraps } = peak;
  return <Lab caption="The map comes from one launch at 12 km with no noise. The open diamond is where it really is. The filled cell is where the processing puts it. Closing speeds are positive. The radar sends 2,000 pulses a second at a wavelength of 3 cm, and each range cell is 7.5 m deep.">
    <PlotStage formula="Range–Doppler map" status={wraps ? 'speed wraps' : lateSamples ? 'range is late' : 'both correct'} tone={wraps || lateSamples ? 'danger' : 'primary'}><Drawing height={300} label={`The launch closes at ${amount(speed, 'metre')} per second and is reported at ${show(peak.apparent, 1)}. Its range is reported as ${show(peak.rangeKm * 1000, 1)} metres.`}>{width => <FigurePlot x={66} y={36} w={width - 88} h={206} xDomain={[-35, 35]} yDomain={[11970, 12060]} xTicks={[[-30, '−30'], [-15, '−15'], [0, '0'], [15, '15'], [30, '30']]} yTicks={[[11970, '11.97'], [12000, '12.00'], [12030, '12.03'], [12060, '12.06']]} xLabel="Closing speed (m/s)" yLabel="Range (km)">{(px, py) => <>
      <rect x={px(-15)} y={py(12060)} width={px(15) - px(-15)} height={py(11970) - py(12060)} fill={tone.echo} fillOpacity=".07" />{Array.from({ length: pulses }, (_, k) => -15 + (k + 0.5) * peak.cell).map(v => <Line key={v} d={`M${px(v)} ${py(12060)}V${py(11970)}`} color={c.grid} width={0.7} />)}<Guide d={`M${px(-15)} ${py(12060)}V${py(11970)}M${px(15)} ${py(12060)}V${py(11970)}`} color={tone.truth} width={2.2} />
      <rect x={px(peak.apparent - peak.cell / 2)} y={py(peak.rangeKm * 1000 + 3.75)} width={Math.max(3, px(peak.cell) - px(0))} height={py(0) - py(7.5)} fill={tone.echo} stroke={tone.echo} strokeWidth="2" /><path d={`M${px(speed)} ${py(12000) - 11}l9 11l-9 11l-9 -11Z`} fill="none" stroke={tone.truth} strokeWidth="2.4" /></>}</FigurePlot>}</Drawing><Key><Legend items={[['real launch', tone.truth, 'diamond'], ['reported', tone.echo, 'band'], ['speed limits', tone.truth, 'dashed']]} /></Key></PlotStage>
    <ControlGroup title="Launch"><Slider name="Closing speed" min={-30} max={30} value={speed} onChange={setSpeed} format={inUnit('m/s')} /></ControlGroup>
    <ControlGroup title="Processing"><Slider name="Pulses in one group" min={32} max={128} step={32} value={pulses} onChange={setPulses} /><Slider name="Samples late" min={0} max={6} value={lateSamples} onChange={setLate} /></ControlGroup>
    <Metrics items={[['Reported speed', signed(peak.apparent, 1, 'm/s')], ['Width of a speed cell', show(peak.cell, 2, 'm/s')], ['Reported range', `${(peak.rangeKm * 1000).toLocaleString('en-US')} m`], ['Range cell', peak.bin.toLocaleString('en-US')]]} />
  </Lab>;
}

export function ReviewLab() {
  const [coverage, setCoverage] = useState(92);
  const [ageMs, setAge] = useState(92);
  const [trials, setTrials] = useState(800);
  const checks = reviewChecks({ coverage, ageMs, trials });
  const accept = checks.every(check => check.verdict === 'pass');
  const count = verdict => checks.filter(check => check.verdict === verdict).length;
  return <Lab caption="All six checks are essential. Coverage must reach 95%, and the display may be at most 100 ms old. The detection check needs its lower 95% limit, and not only the measured rate, to reach 90%. At most 10 false alarms in 100,000 cells are allowed, a position error of 15 m and a speed error of 2 m/s. An open check means that the evidence is too thin to decide. A failed check means that the evidence is there and the mark was missed.">
    <PlotStage formula="Review table" status={accept ? 'accept' : 'hold'} tone={accept ? 'primary' : 'danger'}><Drawing height={246} label={checks.map(check => `${check.name} ${check.value}: ${check.verdict}`).join('. ')}>{width => { const wide = width > 540; return checks.map((check, k) => { const y = 30 + k * 38; const color = check.verdict === 'pass' ? tone.echo : check.verdict === 'open' ? tone.sent : tone.fault; return <g key={check.name}><rect x="8" y={y - 20} width={width - 16} height="34" rx="4" fill={color} fillOpacity={check.verdict === 'pass' ? 0.08 : 0.2} /><Mark x={16} y={y + 2} anchor="start">{check.name}</Mark>{wide && <Mark x={width * 0.4} y={y + 2} anchor="start" color={c.muted}>{check.limit}</Mark>}<Mark x={width - 70} y={y + 2} anchor="end">{check.value}</Mark>{check.verdict === 'pass' ? <Tick x={width - 38} y={y - 3} size={7} tone={tone.echo} /> : check.verdict === 'fail' ? <Cross x={width - 38} y={y - 3} size={6} /> : <Mark x={width - 38} y={y + 2} color={tone.sent}>open</Mark>}</g>; }); }}</Drawing></PlotStage>
    <ControlGroup title="Results"><Slider name="Coverage" min={85} max={100} value={coverage} onChange={setCoverage} format={inUnit('%')} /><Slider name="Display age, 99th percentile" min={60} max={140} step={4} value={ageMs} onChange={setAge} format={inUnit('ms')} /></ControlGroup>
    <ControlGroup title="Evidence"><Slider name="Detection trials" min={100} max={2000} step={100} value={trials} onChange={setTrials} /></ControlGroup>
    <Metrics items={[['Lower limit of detection', show(100 * checks[0].lower, 1, '%')], ['Failed checks', String(count('fail'))], ['Open checks', String(count('open'))], ['Decision', accept ? 'Accept' : 'Hold']]} />
  </Lab>;
}
