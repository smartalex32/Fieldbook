import React, { useState } from 'react';
import { signedAlias, toneSamples, toneVoltage, TONE_HZ } from './models.js';
import { c, ChipToggle, ControlGroup, Curve, Dots, Drawing, FigurePlot, inUnit, Lab, Ledger, Legend, Mark, Metrics, PlotStage, samples, show, Slider, StagePair, tone, within } from './LabParts.jsx';

/** The smallest decade that shows at least three bins, in volts. */
const zoomFor = bin => [0.001, 0.01, 0.1, 1].find(height => height >= 3 * bin) ?? 1;

function Bins({ point, bits }) {
  const height = zoomFor(point.binWidth);
  return <Drawing height={250} maxWidth={420} label={`The second sample is ${show(point.voltage, 4)} volts. Its code stands for ${show(point.midpoint, 4)} volts. Each bin is ${show(1000 * point.binWidth, 3)} millivolts high.`}>{width => {
    const top = 30; const tall = 170; const left = 16; const right = width - 118;
    const low = Math.floor(point.midpoint / point.binWidth) * point.binWidth + point.binWidth / 2 - height / 2;
    const y = volts => top + tall - within(0, (volts - low) / height, 1) * tall;
    const first = Math.ceil(low / point.binWidth); const count = Math.floor((low + height) / point.binWidth) - first + 1;
    const inside = point.voltage >= low && point.voltage <= low + height;
    const lines = Array.from({ length: count }, (_, k) => (first + k) * point.binWidth).filter(volts => volts <= point.span + 1e-9);
    const beyond = y(point.span) - top; // Height of the part above the input span, where the converter has no bins.
    const beyondText = point.clipped && y(point.voltage) < top + 26 ? top + beyond - 8 : top + 18;
    const missing = right - left < 172 ? ['input is above', 'this view'] : ['input is above this view'];
    return <>
      <rect x={left} y={top} width={right - left} height={tall} fill={c.plot} stroke={c.axis} strokeWidth="1.6" />{beyond > 0.5 && <rect x={left} y={top} width={right - left} height={beyond} fill={tone.limit} fillOpacity=".25" />}{inside && beyond > 24 && <Mark x={(left + right) / 2} y={beyondText} color={tone.limit}>above the span</Mark>}<rect x={left} y={y(point.midpoint + point.binWidth / 2)} width={right - left} height={y(point.midpoint - point.binWidth / 2) - y(point.midpoint + point.binWidth / 2)} fill={tone.reading} fillOpacity=".3" />
      {lines.map(volts => <path key={volts} d={`M${left} ${y(volts)}H${right}`} stroke={c.axis} strokeWidth="1.2" />)}
      {inside ? <path d={`M${left + 14} ${y(point.voltage)}H${right - 14}`} stroke={tone.truth} strokeWidth="3" /> : missing.map((text, k) => <Mark key={text} x={(left + right) / 2} y={top + 20 + 17 * k} color={tone.fault}>{text}</Mark>)}
      <circle cx={(left + right) / 2} cy={y(point.midpoint)} r="5.5" fill={point.clipped ? tone.fault : tone.reading} />
      <Mark x={right + 10} y={y(point.midpoint) - 4} anchor="start" color={tone.reading}>{`code ${point.code}`}</Mark><Mark x={right + 10} y={y(point.midpoint) + 14} anchor="start">{show(point.midpoint, 4, 'V')}</Mark>
      <Mark x={left} y={20} anchor="start">{`magnified: ${height >= 1 ? show(height, 0, 'V') : show(1000 * height, 0, 'mV')} from top to bottom`}</Mark><Mark x={width / 2} y={224}>{`${bits} bits make ${(2 ** bits).toLocaleString('en-GB')} bins`}</Mark></>;
  }}</Drawing>;
}

export default function SamplingLab() {
  const [rate, setRate] = useState(10);
  const [bits, setBits] = useState(8);
  const [span, setSpan] = useState(4);
  const [filter, setFilter] = useState(false);
  const points = toneSamples(rate, bits, filter, span);
  const binMillivolts = 1000 * points[0].binWidth;
  const alias = signedAlias(TONE_HZ, rate);
  const above = TONE_HZ > rate / 2;
  const boundary = TONE_HZ === rate / 2;
  const rejected = filter && TONE_HZ >= rate / 2;
  const clipped = points.filter(point => point.clipped).length;
  const outcome = rejected ? 'Tone removed before sampling' : boundary ? 'Two samples a cycle: all at zero crossings' : above ? `Looks like ${Math.abs(alias)} Hz${clipped ? ', with its tops cut off' : ''}` : clipped ? '7 Hz, with its tops cut off' : '7 Hz is recorded as 7 Hz';
  return <Lab caption="A 7 Hz tone swings 1.4 V either side of 2 V. Its first sample falls on a zero crossing. The converter and its clock are ideal. The filter is ideal too, so it removes everything at or above half the sample rate. Real filters need a gap between the two.">
    <StagePair>
      <PlotStage formula={`${rate} samples in one second`} status={rejected ? 'removed' : boundary ? 'lost' : above ? 'alias' : clipped ? 'clipped' : 'true'} tone={above || boundary || clipped ? 'warning' : 'primary'}>
        <Drawing height={250} maxWidth={520} label={`A 7 hertz tone with ${points.length} recorded samples. ${outcome}.`}>{width => <FigurePlot x={34} y={36} w={width - 50} h={160} xDomain={[0, 1]} yDomain={[0, 4.2]} xTicks={[0, [0.5, '0.5'], 1]} yTicks={[0, 1, 2, 3, 4]} xLabel="Time (s)" yLabel="Voltage (V)">{(px, py) => <>
          <Curve points={samples(time => toneVoltage(time, TONE_HZ), 0, 1, 280)} px={px} py={py} tone={tone.truth} width={1.8} />{span < 4 && <rect x={px(0)} y={py(4.2)} width={px(1) - px(0)} height={py(span) - py(4.2)} fill={tone.limit} fillOpacity=".25" />}<path d={`M${px(0)} ${py(span)}H${px(1)}`} stroke={tone.limit} strokeWidth="2.2" strokeDasharray="8 4" />
          {above && !rejected && <Curve points={samples(time => toneVoltage(time, alias), 0, 1, 200)} px={px} py={py} tone={tone.model} width={2.8} dash="7 5" />}{rejected && <Curve points={[[0, 2], [1, 2]]} px={px} py={py} tone={tone.model} width={2.8} dash="7 5" />}
          <Dots points={points.filter(p => !p.clipped).map(p => [px(p.time), py(p.midpoint)])} r={4} /><Dots points={points.filter(p => p.clipped).map(p => [px(p.time), py(p.midpoint)])} r={4} color={tone.fault} /></>}</FigurePlot>}</Drawing>
      </PlotStage>
      <PlotStage formula="the second sample, close up"><Bins point={points[1]} bits={bits} /></PlotStage>
    </StagePair>
    <Legend items={[['Input tone', tone.truth], ['Recorded codes', tone.reading, 'dot'], ...(rejected ? [['After the filter', tone.model, 'dashed']] : above ? [['Slower tone through the same samples', tone.model, 'dashed']] : []), ['Top of the input span', tone.limit, 'dashed'], ...(clipped ? [['Clipped sample', tone.fault, 'dot']] : [])]} />
    <ControlGroup title="Converter">
      <Slider name="Sample rate" value={rate} min={8} max={24} step={2} format={inUnit('samples/s')} onChange={setRate} />
      <Slider name="Converter bit depth" value={bits} min={4} max={16} format={inUnit('bits')} onChange={setBits} />
      <Slider name="Input span" value={span} min={2} max={4} step={0.1} format={inUnit('V', 1)} onChange={setSpan} />
      <ChipToggle label="Ideal filter before the converter" checked={filter} onChange={setFilter} />
    </ControlGroup>
    <Metrics items={[['What the record shows', outcome], ['Bin height', show(binMillivolts, 3, 'mV')], [clipped ? 'Standard uncertainty from rounding, for samples inside the span' : 'Standard uncertainty from rounding', show(binMillivolts / Math.sqrt(12), 3, 'mV')], ['Clipped samples', String(clipped)]]} />
    <Ledger label="Inspect converted samples" columns={['Time (s)', 'Input (V)', 'Code', 'Middle of bin (V)', 'Status']} rows={points.map(p => [p.time.toFixed(3), p.voltage.toFixed(4), p.code, p.midpoint.toFixed(4), p.clipped ? 'Clipped' : 'In span'])} />
  </Lab>;
}
