import React, { useState } from 'react';
import { cfarScene, designOutcome, echoCell, percentile, predictionRadius, reportedRange, scanReport, sharedScan, turnError, updateTimes } from './system-models.js';
import { amount, Block, c, ChipToggle, ControlGroup, Cross, Curve, Dots, Drawing, FigurePlot, Guide, inside, inUnit, Key, Lab, Legend, Line, Mark, Metrics, PlotStage, radians, Segmented, show, Slider, StagePair, Tick, tone } from './kit.jsx';

const steps = values => values.flatMap((value, k) => [[k - 0.5, value], [k + 0.5, value]]);

export function InterferenceLab() {
  const [interference, setInterference] = useState(4);
  const [placement, setPlacement] = useState('across');
  const scene = cfarScene({ interference, placement });
  const under = 1 + (placement === 'across' ? interference : 0);
  const top = 90;
  const clip = value => Math.min(top, value);
  return <Lab caption="Powers are in units of the thermal noise, which is 1. The echo is always 15. The detector compares each cell with 8.6 times the average of the 16 cells around it. It leaves out the two cells on either side of the one it tests. Near the ends of the chart there are fewer neighbours, so the factor is larger.">
    <StagePair>
      <PlotStage formula="In the echo’s own cell" status={show(scene.sinrDb, 1, 'dB')}><Drawing height={262} maxWidth={440} label={`Echo of 15 over a background of ${under}. The ratio is ${show(scene.sinrDb, 1)} decibels.`}>{width => { const base = 214; const unit = 180 / 62; const w = 62; const [a, b] = [width / 2 - 56, width / 2 + 56]; return <>
        <rect x={a - w / 2} y={base - 15 * unit} width={w} height={15 * unit} fill={tone.echo} fillOpacity=".45" stroke={tone.echo} strokeWidth="2" /><Mark x={a} y={base - 15 * unit - 8}>15</Mark><Mark x={a} y={236}>echo</Mark>
        <rect x={b - w / 2} y={base - unit} width={w} height={unit} fill={tone.clutter} /><rect x={b - w / 2} y={base - under * unit} width={w} height={(under - 1) * unit} fill={tone.fault} fillOpacity=".4" stroke={tone.fault} strokeWidth="2" /><Mark x={b} y={base - under * unit - 8}>{under}</Mark><Mark x={b} y={236}>background</Mark><Line d={`M20 ${base}H${width - 20}`} width={1.6} /></>; }}</Drawing></PlotStage>
      <PlotStage formula="What the detector sees" status={scene.found ? 'echo found' : 'echo missed'} tone={scene.found ? 'primary' : 'danger'}><Drawing height={262} maxWidth={440} label={`Power in 40 range cells with a moving threshold. The echo is ${scene.found ? 'found' : 'missed'} with ${amount(scene.falsePlots, 'false plot')}.`}>{width => <FigurePlot x={46} y={34} w={width - 62} h={178} xDomain={[-0.5, 39.5]} yDomain={[0, top]} xTicks={[0, 10, 20, 30]} yTicks={[0, 30, 60, 90]} xLabel="Range cell" yLabel="Power">{(px, py) => <>
        {scene.power.map((value, k) => <rect key={k} x={px(k - 0.4)} y={py(clip(value))} width={px(0.8) - px(0)} height={py(0) - py(clip(value))} fill={k === echoCell ? tone.echo : value > 1 ? tone.fault : tone.clutter} fillOpacity={k === echoCell ? 0.85 : 0.5} />)}
        <Curve points={steps(scene.threshold.map(clip))} px={px} py={py} tone={tone.sent} width={2.4} />{Math.max(...scene.threshold) > top && <Mark x={px(39.5)} y={py(top) - 10} anchor="end">threshold above the chart</Mark>}{scene.hits.map(k => <circle key={k} cx={px(k)} cy={py(clip(scene.power[k])) - 8} r="4.5" fill={k === echoCell ? tone.echo : 'none'} stroke={k === echoCell ? tone.echo : tone.fault} strokeWidth="2" />)}</>}</FigurePlot>}</Drawing><Key><Legend items={[['echo cell', tone.echo, 'band'], ...interference ? [['interference', tone.fault, 'band']] : [], ['threshold', tone.sent], ...scene.found ? [['detection', tone.echo, 'dot']] : [], ...scene.falsePlots ? [['false plot', tone.fault, 'open']] : []]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Neighbour’s signal"><Slider name="Interference power" min={0} max={60} value={interference} onChange={setInterference} /><Segmented label="Where it falls" value={placement} options={[['across', 'Across the echo'], ['beside', 'Beside the echo']]} onChange={setPlacement} /></ControlGroup>
    <Metrics items={[['Clean ratio', show(scene.snrDb, 1, 'dB')], ['Ratio now', show(scene.sinrDb, 1, 'dB')], ['Echo', scene.found ? 'found' : 'missed'], ['False plots', String(scene.falsePlots)]]} />
  </Lab>;
}

const lostFirst = [2, 3, 6, 0, 5, 7, 1, 4];
export function SharedScanLab() {
  const [lost, setLost] = useState(3);
  const [spare, setSpare] = useState(0);
  const scan = sharedScan({ lost, spare });
  const enough = scan.valid >= 6;
  const inTime = scan.time <= 5;
  const gone = lostFirst.slice(0, lost);
  return <Lab caption="A look is one spell of observing in one direction and takes half a second. A cross marks a look spoiled by the other service. Spare looks at the end of the scan repeat as many spoiled ones as they can, on the assumption that the band is then free. Spare time is reserved in advance, so it counts even when it is not needed.">
    <PlotStage formula="One scan" status={enough && inTime ? 'both limits met' : scan.valid === 0 ? 'no valid data' : !enough && !inTime ? 'both limits missed' : !enough ? 'too few valid looks' : 'scan too long'} tone={enough && inTime ? 'primary' : 'danger'}><Drawing height={244} label={`${amount(scan.valid, 'valid look')} of 6 needed, in ${show(scan.time, 1)} seconds of 5 allowed.`}>{width => { const x = s => 16 + s * (width - 32) / 6.2; const w = x(0.5) - x(0) - 3; const valid = k => 62 + k * (width - 92) / 11; return <>
      <Mark x={16} y={22} anchor="start">looks in time order</Mark>
      {Array.from({ length: 8 + spare }, (_, k) => { const bad = gone.includes(k); const idle = k >= 8 && k - 8 >= scan.repeated; const color = bad ? tone.fault : idle ? tone.frame : tone.echo; return <g key={k}><rect x={x(k / 2)} y="34" width={w} height="44" rx="3" fill={color} fillOpacity={bad || idle ? 0.06 : 0.35} stroke={color} strokeWidth="1.8" strokeDasharray={bad || idle ? '4 3' : undefined} />{bad ? <Cross x={x(k / 2) + w / 2} y={56} size={4.5} /> : !idle && <Tick x={x(k / 2) + w / 2} y={56} size={4.5} />}</g>; })}
      <Line d={`M16 96H${x(6.2)}${[0, 1, 2, 3, 4, 5, 6].map(s => `M${x(s)} 92V100`).join('')}`} width={1.4} />{[0, 1, 2, 3, 4, 5, 6].map(s => <Mark key={s} x={inside(x(s), width, 1)} y={118}>{s}</Mark>)}<Guide d={`M${x(5) - 1.5} 28V104`} color={tone.truth} width={2.4} /><Mark x={x(5)} y={138} color={tone.truth}>limit 5 s</Mark>
      <Mark x={16} y={172} anchor="start">valid</Mark><rect x={62} y="158" width={valid(scan.valid) - 62} height="20" fill={tone.echo} fillOpacity=".5" stroke={tone.echo} strokeWidth="1.8" /><Mark x={valid(scan.valid) + 8} y={173} anchor="start">{scan.valid}</Mark>
      <Mark x={16} y={212} anchor="start">need</Mark><rect x={62} y="198" width={valid(6) - 62} height="20" fill="none" stroke={tone.truth} strokeWidth="2" strokeDasharray="6 4" /><Mark x={valid(6) + 8} y={213} anchor="start">6</Mark></>; }}</Drawing><Key><Legend items={[...scan.valid ? [['valid look', tone.echo, 'band']] : [], ...lost ? [['spoiled look', tone.fault, 'cross']] : [], ...spare > scan.repeated ? [['reserved but unused', tone.frame, 'dashed']] : []]} /></Key></PlotStage>
    <ControlGroup title="Shared band"><Slider name="Looks lost" min={0} max={8} value={lost} onChange={setLost} /></ControlGroup>
    <ControlGroup title="Schedule"><Slider name="Spare looks" min={0} max={4} value={spare} onChange={setSpare} /></ControlGroup>
    <Metrics items={[['Valid looks', `${scan.valid}, needs 6`], ['Scan time', `${show(scan.time, 1, 's')}, limit 5 s`], ['Result to report', scanReport(scan)]]} />
  </Lab>;
}

export function TradeLab() {
  const [gainDb, setGain] = useState(6.5);
  const [dwellMs, setDwell] = useState(8);
  const [horizonKm, setHorizon] = useState(40);
  const result = designOutcome({ gainDb, dwellMs, horizonKm });
  const reaches = result.rangeKm >= 45;
  const quick = result.scanS <= 4;
  return <Lab caption="The baseline design reaches 30 km with a dwell of 8 ms. A longer dwell adds signal: twice the time gives 3 dB. The scan visits 350 directions, with 2 ms to move between them. The horizon depends on how high the antenna stands and is set by hand here.">
    <PlotStage formula="Against the limits" status={reaches && quick ? 'both met' : !reaches && !quick ? 'both missed' : reaches ? 'scan too slow' : 'range too short'} tone={reaches && quick ? 'primary' : 'danger'}><Drawing height={272} label={`Range ${show(result.rangeKm, 1)} kilometres against 45 needed. Scan ${show(result.scanS, 2)} seconds against 4 allowed.`}>{width => { const km = v => 16 + Math.min(110, v) * (width - 32) / 110; const s = v => 16 + v * (width - 32) / 8; return <>
      <Mark x={16} y={24} anchor="start">echo strong enough to</Mark><rect x="16" y="34" width={km(result.thermalKm) - 16} height="22" fill={tone.echo} fillOpacity=".2" stroke={tone.echo} strokeWidth="1.8" strokeDasharray="5 4" /><Mark x={width - 16} y={24} anchor="end">{show(result.thermalKm, 1, 'km')}</Mark>
      <Mark x={16} y={78} anchor="start">range you get</Mark><Mark x={width - 16} y={78} anchor="end">{show(result.rangeKm, 1, 'km')}</Mark><rect x="16" y="88" width={km(result.rangeKm) - 16} height="22" fill={tone.echo} fillOpacity=".55" stroke={tone.echo} strokeWidth="1.8" /><path d={`M${km(horizonKm)} 30V60M${km(horizonKm)} 84V116`} stroke={c.ink} strokeWidth="2.4" /><Mark x={inside(km(horizonKm), width, 7)} y={132}>horizon</Mark><Guide d={`M${km(45)} 30V60M${km(45)} 84V116`} color={tone.truth} width={2.4} /><Mark x={km(45)} y={152} color={tone.truth}>needs 45 km</Mark>
      <Mark x={16} y={190} anchor="start">time for one scan</Mark><rect x="16" y="200" width={s(result.scanS) - 16} height="22" fill={quick ? tone.echo : tone.fault} fillOpacity=".5" stroke={quick ? tone.echo : tone.fault} strokeWidth="1.8" /><Mark x={width - 16} y={190} anchor="end">{show(result.scanS, 1, 's')}</Mark><Guide d={`M${s(4)} 194V234`} color={tone.truth} width={2.4} /><Mark x={s(4)} y={252} color={tone.truth}>limit 4 s</Mark></>; }}</Drawing></PlotStage>
    <ControlGroup title="Design"><Slider name="Improvement in equipment" min={0} max={12} step={0.5} value={gainDb} onChange={setGain} format={inUnit('dB', 1)} /><Slider name="Dwell in each direction" min={4} max={20} value={dwellMs} onChange={setDwell} format={inUnit('ms')} /></ControlGroup>
    <ControlGroup title="Site"><Slider name="Horizon" min={30} max={70} step={5} value={horizonKm} onChange={setHorizon} format={inUnit('km')} /></ControlGroup>
    <Metrics items={[['Total change', show(result.totalDb, 1, 'dB')], ['Range you get', show(result.rangeKm, 1, 'km')], ['Stopped by', result.thermalKm > horizonKm ? 'the horizon' : 'noise'], ['Scan time', show(result.scanS, 2, 's')]]} />
  </Lab>;
}

export function DelayLab() {
  const [insideNs, setInside] = useState(60);
  const [removedNs, setRemoved] = useState(0);
  const reported = reportedRange(300, insideNs, removedNs);
  const error = reported - 300;
  return <Lab caption="The clock starts at the trigger and stops at the digitiser, so it also counts the time the signal spends in cables, filters and amplifiers. Calibration takes that part away. Every nanosecond left over moves the reported range by 15 cm.">
    <PlotStage formula="Where the time goes" status={Math.abs(error) < 0.05 ? 'range correct' : `off by ${show(Math.abs(error), 1, 'm')}`} tone={Math.abs(error) < 0.05 ? 'primary' : 'danger'}><Drawing height={282} label={`${amount(insideNs, 'nanosecond')} inside the radar and ${removedNs} removed. A reflector at 300 metres is reported at ${show(reported, 1)} metres.`}>{width => { const x = ns => 16 + ns * (width - 32) / 260; const m = v => width / 2 + (v - 300) * (width - 48) / 40; return <>
      <Mark x={16} y={22} anchor="start">time measured</Mark><Block x={16} y={32} w={Math.max(1, x(insideNs) - 16)} h={30} color={tone.fault} text={insideNs >= 40 ? `${insideNs} ns` : undefined} /><Block x={x(insideNs)} y={32} w={x(insideNs + 130) - x(insideNs)} h={30} color={tone.echo} text="in the air" /><Line d={`M${x(insideNs) + (x(130) - x(0)) * 0.8} 26l-6 42M${x(insideNs) + (x(130) - x(0)) * 0.8 + 7} 26l-6 42`} color={c.ink} width={1.8} />
      <Mark x={16} y={90} anchor="start">time taken away by calibration</Mark><Block x={16} y={100} w={Math.max(1, x(removedNs) - 16)} h={24} color={tone.truth} text={removedNs >= 40 ? `${removedNs} ns` : undefined} />
      <Line d={`M16 206H${width - 16}`} width={1.8} />{[280, 290, 300, 310, 320].map(v => <g key={v}><Line d={`M${m(v)} 202V210`} width={1.4} /><Mark x={inside(m(v), width, 3)} y={228}>{v}</Mark></g>)}<Mark x={width / 2} y={250}>Range (m)</Mark><rect x={m(300) - 6} y="188" width="12" height="18" fill={tone.frame} /><circle cx={m(reported)} cy="178" r="7" fill={tone.echo} stroke={c.plot} strokeWidth="1.5" />
      <Mark x={inside(m(reported), width, 17)} y={158}>{`reported ${show(reported, 1, 'm')}`}</Mark><Mark x={width / 2} y={272} color={c.muted}>block: the reflector at 300 m</Mark></>; }}</Drawing></PlotStage>
    <ControlGroup title="Instrument"><Slider name="Delay inside" min={0} max={120} step={5} value={insideNs} onChange={setInside} format={inUnit('ns')} /></ControlGroup>
    <ControlGroup title="Calibration"><Slider name="Delay removed" min={0} max={120} step={5} value={removedNs} onChange={setRemoved} format={inUnit('ns')} /></ControlGroup>
    <Metrics items={[['Delay left over', show(insideNs - removedNs, 0, 'ns')], ['Reported range', show(reported, 1, 'm')], ['Error', show(error, 1, 'm')]]} />
  </Lab>;
}

export function DeadlineLab() {
  const [pulses, setPulses] = useState(64);
  const [computeMs, setCompute] = useState(10);
  const [slowPercent, setSlow] = useState(0);
  const deadline = 80;
  const times = updateTimes({ pulses, computeMs, slowPercent });
  const [median, tail] = [percentile(times, 50), percentile(times, 99)];
  const late = times.filter(time => time > deadline).length;
  const parts = [['collect', pulses / 2, tone.sent], ['compute', computeMs, tone.echo], ['wait', 7, tone.clutter], ['draw', 11, tone.truth]];
  return <Lab caption="Pulses are sent 2,000 times a second. The bar follows one usual update from its first pulse to the screen. In “200 updates” each dot is one update. A slow update, for example one held up by a busy computer, takes 40 ms longer.">
    <StagePair>
      <PlotStage formula="One usual update" status={show(median, 0, 'ms')}><Drawing height={252} maxWidth={440} label={`Collecting ${pulses} pulses takes ${pulses / 2} milliseconds. The usual update takes ${show(median, 0)} milliseconds.`}>{width => { const x = ms => 116 + ms * (width - 134) / 180; let from = 0; return <>
        <Guide d={`M${x(deadline)} 22V194`} color={tone.fault} width={2} />{parts.map(([name, length, color], k) => { const start = from; from += length; return <g key={name}><rect x={x(start)} y={34 + k * 38} width={x(length) - x(0)} height="26" fill={color} fillOpacity=".45" stroke={color} strokeWidth="1.8" /><Mark x={8} y={52 + k * 38} anchor="start">{`${name} ${length} ms`}</Mark></g>; })}
        <Line d={`M${x(0)} 194H${x(180)}`} width={1.6} />{[0, 60, 120, 180].map(ms => <Mark key={ms} x={inside(x(ms), width, 3)} y={214}>{ms}</Mark>)}<Mark x={x(90)} y={238}>Time (ms)</Mark></>; }}</Drawing><Key><Legend items={[['deadline 80 ms', tone.fault, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="200 updates" status={late ? `${late} late` : 'none late'} tone={late ? 'danger' : 'primary'}><Drawing height={252} maxWidth={440} label={`Of 200 updates, ${late} take longer than 80 milliseconds. The 99th percentile is ${show(tail, 0)} milliseconds.`}>{width => <FigurePlot x={46} y={34} w={width - 62} h={168} xDomain={[0, 200]} yDomain={[0, 180]} xTicks={[0, 100, 200]} yTicks={[0, 60, 120, 180]} xLabel="Update" yLabel="Delay (ms)">{(px, py) => <>
        <Guide d={`M${px(0)} ${py(deadline)}H${px(200)}`} color={tone.fault} width={2.2} />{times.map((time, k) => <circle key={k} cx={px(k + 0.5)} cy={py(time)} r={time > median ? 3.4 : 2} fill={time > deadline ? tone.fault : tone.echo} />)}</>}</FigurePlot>}</Drawing><Key><Legend items={[['deadline 80 ms', tone.fault, 'dashed'], ...late < times.length ? [['in time', tone.echo, 'dot']] : [], ...late ? [['late', tone.fault, 'dot']] : []]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Work"><Slider name="Pulses in one group" min={16} max={160} step={16} value={pulses} onChange={setPulses} /><Slider name="Compute time" min={2} max={40} step={2} value={computeMs} onChange={setCompute} format={inUnit('ms')} /></ControlGroup>
    <ControlGroup title="Bad days"><Slider name="Slow updates" min={0} max={10} step={1} value={slowPercent} onChange={setSlow} format={inUnit('%')} /></ControlGroup>
    <Metrics items={[['Median', show(median, 0, 'ms')], ['99th percentile', show(tail, 0, 'ms')], ['Late updates', `${late} of 200`]]} />
  </Lab>;
}

export function PredictionLab() {
  const [missed, setMissed] = useState(3);
  const [turn, setTurn] = useState(20);
  const [marked, setMarked] = useState(true);
  const age = 2 * missed;
  const [speed, radius] = [8, predictionRadius(age)];
  const error = turnError(speed, age, turn);
  const covered = error <= radius;
  return <Lab caption="Scans come every 2 s and the ferry moves at 8 m/s. After the last measurement the display carries the track on in a straight line. The ring holds 95% of positions if the ferry keeps its course, with a first error of 10 m and a speed error of 2 m/s in each direction. A turn is not part of that estimate. The blue triangle is the real ferry. The operator cannot see it.">
    <PlotStage formula="Harbour display" status={missed === 0 ? 'measured now' : marked ? `last seen ${age} s ago` : 'no warning shown'} tone={missed && !marked ? 'danger' : 'primary'}><Drawing height={270} label={`Track with ${amount(missed, 'missed scan')}. The prediction is ${amount(age, 'second')} old and the ferry is ${amount(show(error, 0), 'metre')} from it.`}>{width => {
      const unit = Math.min(1.05, (width - 40) / 300); const start = [20 + 74 * unit, 176]; const place = (seconds, angle) => [start[0] + seconds * speed * unit * Math.cos(radians(angle)), start[1] - seconds * speed * unit * Math.sin(radians(angle))]; const seen = [-8, -6, -4, -2, 0].map(s => place(s, 0)); const future = Array.from({ length: missed }, (_, k) => place(2 * k + 2, 0)); const at = place(age, 0); const real = place(age, turn);
      return <><Line d={`M${seen[0]}L${start}`} color={tone.echo} /><Dots points={seen} />
        {missed > 0 && (marked ? <><Guide d={`M${start}L${at}`} color={tone.echo} width={2} /><circle cx={at[0]} cy={at[1]} r={radius * unit} fill={tone.echo} fillOpacity=".08" stroke={tone.echo} strokeWidth="1.8" strokeDasharray="5 4" /><Dots points={future} open /></> : <><Line d={`M${start}L${at}`} color={tone.echo} /><Dots points={future} /></>)}
        {missed > 0 && <Guide d={`M${start}L${real}`} color={tone.truth} />}<path d={`M${real[0]} ${real[1] - 8}l7 14h-14Z`} fill={tone.truth} stroke={c.plot} strokeWidth="1.2" />
        <Line d={`M${width - 20 - 50 * unit} 252H${width - 20}`} color={c.ink} /><Mark x={width - 20 - 25 * unit} y={244}>50 m</Mark></>; }}</Drawing><Key><Legend items={[['measured', tone.echo, 'dot'], ...missed && marked ? [['predicted', tone.echo, 'open']] : [], ['real ferry (not on the display)', tone.truth, 'triangle']]} /></Key></PlotStage>
    <ControlGroup title="Ferry"><Slider name="Missed scans" min={0} max={8} value={missed} onChange={setMissed} /><Slider name="Turn after the last scan" min={0} max={90} step={5} value={turn} onChange={setTurn} format={inUnit('°')} /></ControlGroup>
    <ControlGroup title="Display"><ChipToggle label="Mark predictions" checked={marked} onChange={setMarked} /></ControlGroup>
    <Metrics items={[['Age of the last measurement', `${age} s`], ['Ring radius', missed && marked ? show(radius, 0, 'm') : 'no ring'], ['Prediction is off by', missed ? show(error, 0, 'm') : 'no prediction'], ['Ferry inside the ring', missed && marked ? covered ? 'yes' : 'no' : 'no ring']]} />
  </Lab>;
}
