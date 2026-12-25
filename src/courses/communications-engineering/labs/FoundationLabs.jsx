import React, { useState } from 'react';
import { evenLevels, linkBudget, rateBounds, reportTiming } from './budget-models.js';
import { binaryChannel } from './information-model.js';
import { c, ControlGroup, Curve, Dot, Drawing, FigurePlot, Guide, Key, Lab, Legend, Mark, Metrics, PlotStage, samples, Segmented, show, showIn, Slider, Span, StagePair, tone } from './LabParts.jsx';

const seconds = value => value < 1 ? show(1000 * value, 0, 'ms') : show(value, 2, 's');

export function AirtimeLab() {
  const [payload, setPayload] = useState(192);
  const [overhead, setOverhead] = useState(64);
  const [rate, setRate] = useState('1000');
  const [interval, setInterval] = useState(60);
  const { frameBits, airtimeS, duty, offeredRate } = reportTiming({ payloadBits: payload, overheadBits: overhead, lineRate: Number(rate), intervalS: interval });
  const reports = Math.floor(120 / interval + 1e-9) + 1;

  return <Lab caption="The width of the frame is the time on the air. More bits make it longer and a faster line rate makes it shorter. The time between reports changes how often the radio wakes, but not how long each frame takes.">
    <StagePair>
      <PlotStage formula="One frame" status={`${show(airtimeS, 3, 's')} on the air`}><Drawing height={230} maxWidth={440} label={`One frame of ${frameBits} bits: ${payload} bits of payload and ${overhead} extra bits. It takes ${show(airtimeS, 3)} seconds.`}>{width => <FigurePlot x={16} y={66} w={width - 32} h={56} xDomain={[0, 2]} yDomain={[0, 1]} xTicks={[[0.03, '0'], 0.5, 1, 1.5, [1.95, '2']]} xLabel="Time (seconds)">{px => { const split = airtimeS * overhead / frameBits; return <>
        {overhead > 0 && <rect x={px(0)} y={72} width={px(split) - px(0)} height="44" fill={tone.limit} fillOpacity=".35" stroke={tone.limit} strokeWidth="1.8" />}<rect x={px(split)} y={72} width={px(airtimeS) - px(split)} height="44" fill={tone.sent} fillOpacity=".3" stroke={tone.sent} strokeWidth="1.8" /><Mark x={16} y={24} anchor="start">{`${overhead} extra + ${payload} payload`}</Mark><Mark x={16} y={48} anchor="start">{`= ${frameBits} bits`}</Mark></>; }}</FigurePlot>}</Drawing><Key><Legend items={[['extra bits', tone.limit, 'band'], ['payload', tone.sent, 'band']]} /></Key></PlotStage>
      <PlotStage formula="Two minutes of reporting" status={`active ${show(100 * duty, 2, '%')}`}><Drawing height={230} maxWidth={440} label={`${reports} reports in two minutes, one every ${interval} seconds. The radio is active for ${show(100 * duty, 2)} percent of the time.`}>{width => <FigurePlot x={20} y={34} w={width - 40} h={88} xDomain={[0, 120]} yDomain={[0, 1]} xTicks={[0, 30, 60, 90, 120]} xLabel="Time (seconds)">{(px, py) => <><path d={Array.from({ length: reports }, (_, k) => `M${px(Math.min(119.4, Math.max(0.6, k * interval)))} ${py(0)}V${py(0.85)}`).join('')} stroke={tone.sent} strokeWidth="2.6" fill="none" /><Mark x={20} y={192} anchor="start">{`one report every ${interval} s`}</Mark></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Frame"><Slider name="Payload" min={16} max={512} step={16} value={payload} onChange={setPayload} format={showIn('bits')} /><Slider name="Extra bits" min={0} max={128} step={16} value={overhead} onChange={setOverhead} format={showIn('bits')} /></ControlGroup>
    <ControlGroup title="Radio"><Segmented label="Line rate" value={rate} options={[['500', '500 bit/s'], ['1000', '1,000 bit/s'], ['4000', '4,000 bit/s']]} onChange={setRate} /><Slider name="Time between reports" min={10} max={120} step={10} value={interval} onChange={setInterval} format={showIn('s')} /></ControlGroup>
    <Metrics items={[['Airtime', seconds(airtimeS)], ['Radio active', show(100 * duty, 3, '%')], ['Payload per second overall', show(offeredRate, 2, 'bit/s')], ['Payload share of the frame', show(100 * payload / frameBits, 0, '%')]]} />
  </Lab>;
}

export function LinkBudgetLab() {
  const [distance, setDistance] = useState(1);
  const [excess, setExcess] = useState(20);
  const [bandwidth, setBandwidth] = useState(12.5);
  const { pathLossDb, receivedDbm, noiseDbm, sensitivityDbm, marginDb } = linkBudget({ distanceKm: distance, excessLossDb: excess, bandwidthKHz: bandwidth });
  const good = marginDb >= 0;
  const farthest = distance * 10 ** (marginDb / 20);

  return <Lab caption="The margin is the gap between what arrives and what the receiver needs. Distance and extra loss lower the first level. A wider band lets in more noise and raises the second. The link works on paper only while the received level is the higher of the two.">
    <StagePair>
      <PlotStage formula="Where the power goes" status={good ? `${show(marginDb, 1, 'dB')} to spare` : `${show(-marginDb, 1, 'dB')} short`} statusLive><Drawing height={330} maxWidth={440} label={`From 0 dBm sent, distance takes ${show(pathLossDb, 1)} decibels and other loss ${excess}. ${show(receivedDbm, 1)} dBm arrives and ${show(sensitivityDbm, 1)} dBm is needed. The receiver noise is ${show(noiseDbm, 1)} dBm.`}>{width => <FigurePlot x={54} y={34} w={width - 70} h={246} xDomain={[0, 4]} yDomain={[-180, 0]} xTicks={[[0.6, 'path'], [1.6, 'other'], [2.95, 'receiver']]} yTicks={[-180, -150, -120, -90, -60, -30, 0]} yLabel="Level (dBm)">{(px, py) => <>
        <rect x={px(0.25)} y={py(0)} width={px(0.95) - px(0.25)} height={py(-pathLossDb) - py(0)} fill={tone.limit} fillOpacity=".3" stroke={tone.limit} strokeWidth="1.8" />{excess > 0 && <rect x={px(1.25)} y={py(-pathLossDb)} width={px(1.95) - px(1.25)} height={py(receivedDbm) - py(-pathLossDb)} fill={tone.fault} fillOpacity=".3" stroke={tone.fault} strokeWidth="1.8" />}
        <Guide d={`M${px(0.95)} ${py(-pathLossDb)}H${px(1.25)}`} color={c.muted} /><path d={`M${px(1.95)} ${py(receivedDbm)}H${px(4)}`} stroke={tone.back} strokeWidth="3.2" /><Guide d={`M${px(2.2)} ${py(sensitivityDbm)}H${px(4)}`} color={tone.limit} width={3} dash="7 4" /><Guide d={`M${px(2.2)} ${py(noiseDbm)}H${px(4)}`} color={tone.fault} width={2.4} dash="2 4" />{Math.abs(marginDb) > 6 && <Span x1={px(3.1)} x2={px(3.1)} y1={py(receivedDbm)} y2={py(sensitivityDbm)} color={tone.total} width={2.4} head={6} />}</>}</FigurePlot>}</Drawing><Key><Legend items={[['arrives', tone.back], ['needed', tone.limit, 'dashed'], ['receiver noise', tone.fault, 'dotted']]} /></Key></PlotStage>
      <PlotStage formula="How far it reaches" status={good ? 'above the need' : 'below the need'}><Drawing height={330} maxWidth={440} label={`Received level against distance. At ${show(distance, 1)} kilometres it is ${show(receivedDbm, 1)} dBm, ${good ? 'above' : 'below'} the ${show(sensitivityDbm, 1)} dBm needed.`}>{width => <FigurePlot x={54} y={34} w={width - 74} h={228} xDomain={[0, 10]} yDomain={[-160, -60]} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[-160, -140, -120, -100, -80, -60]} xLabel="Distance (km)" yLabel="Level (dBm)">{(px, py) => <><rect x={px(0)} y={py(sensitivityDbm)} width={px(10) - px(0)} height={py(-160) - py(sensitivityDbm)} fill={tone.fault} fillOpacity=".1" /><Curve points={samples(km => linkBudget({ distanceKm: km, excessLossDb: excess, bandwidthKHz: bandwidth }).receivedDbm, 0.1, 10, 200)} px={px} py={py} tone={tone.back} width={3} /><Guide d={`M${px(0)} ${py(sensitivityDbm)}H${px(10)}`} color={tone.limit} width={3} dash="7 4" /><Dot x={px(distance)} y={py(receivedDbm)} r={6} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['received level', tone.back], ['needed', tone.limit, 'dashed'], ['your distance', tone.total, 'dot']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Path"><Slider name="Distance" min={0.1} max={10} step={0.1} value={distance} onChange={setDistance} format={showIn('km', 1)} /><Slider name="Excess loss" min={0} max={40} value={excess} onChange={setExcess} format={showIn('dB')} /></ControlGroup>
    <ControlGroup title="Receiver"><Slider name="Receiver bandwidth" min={2.5} max={50} step={2.5} value={bandwidth} onChange={setBandwidth} format={showIn('kHz', 1)} /></ControlGroup>
    <Metrics items={[['Free-space loss', show(pathLossDb, 2, 'dB')], ['Received power', show(receivedDbm, 2, 'dBm')], ['Sensitivity', show(sensitivityDbm, 2, 'dBm')], ['Link margin', show(marginDb, 2, 'dB')], ['Margin runs out at', farthest > 100 ? 'over 100 km' : show(farthest, 2, 'km')]]} />
  </Lab>;
}

export function EntropyLab() {
  const [percent, setPercent] = useState(50);
  const [flip, setFlip] = useState(12.5);
  const { joint, before, after, removed } = binaryChannel({ pRise: percent / 100, flip: flip / 100 });
  const names = ['steady', 'rise'];

  return <Lab caption="Each band is as thick as the share of reports that take that route. The crossing bands are the flips. A flip leaves you less sure of what was sent, so the received label removes less of the uncertainty.">
    <StagePair>
      <PlotStage formula="From sent to received" status={`${show(flip, 1, '%')} of labels flip`}><Drawing height={280} maxWidth={440} label={`Of all reports, ${show(100 * joint[0][0], 1)} percent are steady and arrive as steady, ${show(100 * joint[0][1], 1)} percent are steady and arrive as a rise, ${show(100 * joint[1][0], 1)} percent are a rise and arrive as steady, and ${show(100 * joint[1][1], 1)} percent are a rise and arrive as a rise.`}>{width => { const [a, b] = [74, width - 74]; const y = [84, 204]; const unit = 64; return <>
        {[[0, 1], [1, 0], [0, 0], [1, 1]].map(([sent, got]) => { const h = unit * joint[sent][got]; return h > 0.05 && <path key={`${sent}${got}`} d={`M${a} ${y[sent]}L${b} ${y[got]}`} stroke={sent === got ? tone.back : tone.fault} strokeOpacity={sent === got ? 0.65 : 0.8} strokeWidth={h.toFixed(2)} fill="none" strokeDasharray={sent === got ? undefined : '10 3'} />; })}
        {[a, b].flatMap(x => names.map((name, k) => <g key={x + name}><path d={`M${x} ${y[k] - 34}V${y[k] + 34}`} stroke={c.ink} strokeWidth="3" /><Mark x={x + (x === a ? -8 : 8)} y={y[k] + 5} anchor={x === a ? 'end' : 'start'}>{name}</Mark></g>))}<Mark x={a} y={28}>sent</Mark><Mark x={b} y={28}>received</Mark></>; }}</Drawing><Key><Legend items={[['arrives unchanged', tone.back], ['flipped', tone.fault, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="Uncertainty in bits" status={removed < 0.0005 ? 'nothing is learned' : `${show(removed, 3)} bits learned`} statusLive><Drawing height={280} maxWidth={440} label={`Before a label arrives there are ${show(before, 3)} bits of uncertainty. The label removes ${show(removed, 3)} and leaves ${show(after, 3)}.`}>{width => { const w = width - 40; const bar = v => w * v; return <>
        {[0, 0.5, 1].map(v => <g key={v}><Guide d={`M${20 + bar(v)} 40V210`} color={c.grid} width={1.4} /><Mark x={20 + bar(v)} y={234} anchor={v === 1 ? 'end' : v ? 'middle' : 'start'} mono>{v}</Mark></g>)}
        <Mark x={20} y={56} anchor="start">before</Mark><rect x={20} y={64} width={bar(before)} height="36" fill={c.axis} fillOpacity=".25" stroke={c.axis} strokeWidth="1.8" /><Mark x={20} y={140} anchor="start">after the label arrives</Mark><rect x={20} y={148} width={Math.max(0, bar(removed))} height="36" fill={tone.back} fillOpacity=".4" stroke={tone.back} strokeWidth="1.8" /><rect x={20 + bar(removed)} y={148} width={Math.max(0, bar(after))} height="36" fill={tone.fault} fillOpacity=".25" stroke={tone.fault} strokeWidth="1.8" strokeDasharray="5 4" /></>; }}</Drawing><Key><Legend items={[['learned', tone.back, 'band'], ['still unknown', tone.fault, 'band']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Reports"><Slider name="Reports that are a rise" min={5} max={95} step={5} value={percent} onChange={setPercent} format={showIn('%')} /></ControlGroup>
    <ControlGroup title="Channel"><Slider name="Labels flipped" min={0} max={50} step={2.5} value={flip} onChange={setFlip} format={showIn('%', 1)} /></ControlGroup>
    <Metrics items={[['Uncertainty at first, H(X)', show(before, 3, 'bits')], ['Uncertainty left, H(X|Y)', show(after, 3, 'bits')], ['Information, I(X;Y)', show(removed, 3, 'bits')]]} />
  </Lab>;
}

const levelChoices = ['2', '4', '8', '16'];

export function BandwidthLab() {
  const [bandwidth, setBandwidth] = useState(12.5);
  const [snr, setSnr] = useState(6);
  const [levels, setLevels] = useState('2');
  const count = Number(levels);
  const { nyquistKbps, capacityKbps } = rateBounds({ bandwidthKHz: bandwidth, snrDb: snr, levels: count });
  const deviation = 10 ** (-snr / 20);
  const gap = 2 / Math.sqrt((count * count - 1) / 3);
  const overlap = 2 * deviation > gap;
  const top = 200;

  return <Lab caption="With no noise, more levels carry more bits in the same band. Noise blurs every level, and the total power is fixed, so extra levels must sit closer together. Capacity is the most that any scheme can carry reliably. It depends on the band and the noise, and not on how many levels you draw.">
    <StagePair>
      <PlotStage formula="Levels and noise" status={overlap ? 'levels blur together' : 'levels stand apart'}><Drawing height={310} maxWidth={440} label={`${count} evenly spaced levels with noise of ${show(snr, 0)} decibels signal-to-noise ratio. The noise bands ${overlap ? 'overlap' : 'do not overlap'}.`}>{width => <FigurePlot x={46} y={34} w={width - 66} h={234} xDomain={[0, 1]} yDomain={[-3.6, 3.6]} yTicks={[-3, -2, -1, 0, 1, 2, 3]} yLabel="Level (average power = 1)">{(px, py) => <>{evenLevels(count).map(v => { const [hi, lo] = [Math.min(3.6, v + deviation), Math.max(-3.6, v - deviation)]; return <g key={v}><rect x={px(0.12)} y={py(hi)} width={px(0.88) - px(0.12)} height={py(lo) - py(hi)} fill={tone.fault} fillOpacity=".2" /><path d={`M${px(0.12)} ${py(v)}H${px(0.88)}`} stroke={tone.sent} strokeWidth="2.6" /></g>; })}</>}</FigurePlot>}</Drawing><Key><Legend items={[['level sent', tone.sent], ['usual spread of noise', tone.fault, 'band']]} /></Key></PlotStage>
      <PlotStage formula="Rate against bandwidth" status={nyquistKbps > capacityKbps ? 'noise sets the limit' : 'the levels set the limit'}><Drawing height={310} maxWidth={440} label={`At ${show(bandwidth, 1)} kilohertz the noiseless rate is ${show(nyquistKbps, 1)} and the capacity ${show(capacityKbps, 1)} kilobits per second.`}>{width => <FigurePlot x={48} y={34} w={width - 68} h={208} xDomain={[0, 25]} yDomain={[0, top]} xTicks={[0, 5, 10, 15, 20, 25]} yTicks={[0, 50, 100, 150, 200]} xLabel="Bandwidth (kHz)" yLabel="Rate (kbit/s)">{(px, py) => { const both = b => rateBounds({ bandwidthKHz: b, snrDb: snr, levels: count }); return <><Curve points={[[0, 0], [25, both(25).nyquistKbps]]} px={px} py={py} tone={tone.sent} width={3} dash="7 4" /><Curve points={[[0, 0], [25, both(25).capacityKbps]]} px={px} py={py} tone={tone.limit} width={3} /><Guide d={`M${px(bandwidth)} ${py(0)}V${py(top)}`} color={c.ink} /><Dot x={px(bandwidth)} y={py(nyquistKbps)} color={tone.sent} open /><Dot x={px(bandwidth)} y={py(capacityKbps)} color={tone.limit} /></>; }}</FigurePlot>}</Drawing><Key><Legend items={[['these levels, no noise', tone.sent, 'dashed'], ['capacity with noise', tone.limit]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Channel"><Slider name="Bandwidth" min={2.5} max={25} step={2.5} value={bandwidth} onChange={setBandwidth} format={showIn('kHz', 1)} /><Slider name="Signal-to-noise ratio" min={-5} max={20} value={snr} onChange={setSnr} format={showIn('dB')} /></ControlGroup>
    <ControlGroup title="Signal"><Segmented label="Number of levels" value={levels} options={levelChoices.map(n => [n, n])} onChange={setLevels} /></ControlGroup>
    <Metrics items={[['Noiseless rate', show(nyquistKbps, 2, 'kbit/s')], ['Capacity', show(capacityKbps, 2, 'kbit/s')], ['Bits in each symbol', String(Math.log2(count))], ['Signal ÷ noise power', show(10 ** (snr / 10), 2)]]} />
  </Lab>;
}
