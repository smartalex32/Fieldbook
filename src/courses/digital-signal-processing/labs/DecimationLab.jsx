import React, { useState } from 'react';
import { cosine, decimationExample, decimationTrace } from './models.js';
import { c, ControlGroup, counted, Curve, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, PlotStage, samples, Slider, StagePair, tone } from './LabParts.jsx';

export default function DecimationLab() {
  const [passes, setPasses] = useState(0);
  const { wantedAmplitude, aliasAmplitude, aliasFrequency, delayMs } = decimationExample(passes);
  const trace = decimationTrace(passes);
  const late = ms => (ms - delayMs) / 1000;
  const wanted = ms => wantedAmplitude * cosine(5, late(ms));
  // The filtered 25 Hz tone, seen on the 40 Hz clock, has the same kept samples as this 15 Hz tone.
  const phase = 2 * Math.PI * 25 * delayMs / 1000;
  const seen = ms => wanted(ms) + aliasAmplitude * Math.cos(2 * Math.PI * aliasFrequency * ms / 1000 + phase);
  const bars = [[5, wantedAmplitude, tone.result, 0.9], [aliasFrequency, aliasAmplitude, tone.unwanted, 0.06]];
  const passed = wantedAmplitude >= 0.9 && aliasAmplitude <= 0.06 && delayMs <= 25;
  return <Lab caption="The input is a wanted 5 Hz vibration of 1 m/s² and an unwanted 25 Hz vibration of 0.6 m/s². The filter runs at 80 Hz. Then every second sample is dropped, and whatever is left of the 25 Hz tone appears at 15 Hz.">
    <PlotStage formula="filtered samples at 80 Hz"><Drawing height={250} label={`Filtered trace over 300 milliseconds after ${counted(passes, 'averaging pass', 'averaging passes')}.`}>
      {width => <FigurePlot x={38} y={34} w={width - 54} h={164} xDomain={[0, 300]} yDomain={[-1.8, 1.8]} xTicks={[0, 100, 200, 300]} yTicks={[-1, 0, 1]} yLabel="Acceleration (m/s²)" xLabel="Time (ms)">{(px, py) => <><Curve points={samples(wanted, 0, 300, 200)} px={px} py={py} tone={tone.result} width={2.8} /><Curve points={samples(seen, 0, 300, 260)} px={px} py={py} tone={tone.unwanted} width={2} dash="6 4" />
        {trace.map(({ ms, filtered, kept }) => <circle key={ms} cx={px(ms)} cy={py(filtered)} r={kept ? 5 : 3.6} fill={kept ? c.ink : c.plot} stroke={kept ? c.ink : c.axis} strokeWidth="1.8" />)}</>}</FigurePlot>}
    </Drawing></PlotStage>
    <StagePair>
      <PlotStage formula="after dropping samples" status={passed ? 'all three limits met' : 'a limit is missed'} tone={passed ? 'success' : 'danger'}><Drawing height={260} maxWidth={440} label={`Amplitude ${wantedAmplitude.toFixed(3)} at 5 hertz and ${aliasAmplitude.toFixed(3)} at 15 hertz.`}>
        {width => <FigurePlot x={38} y={34} w={width - 54} h={174} xDomain={[0, 20]} yDomain={[0, 1.1]} xTicks={[0, 5, 10, 15, 20]} yTicks={[0, 0.5, 1]} yLabel="Peak (m/s²)" xLabel="Output frequency (Hz)">{(px, py) => bars.map(([f, value, color, limit]) => <g key={f}><rect x={px(f) - 14} y={py(value)} width="28" height={py(0) - py(value)} fill={color} fillOpacity=".5" stroke={color} strokeWidth="1.8" /><path d={`M${px(f) - 26} ${py(limit)}h52`} stroke={tone.limit} strokeWidth="2.8" strokeDasharray="5 3" /></g>)}</FigurePlot>}
      </Drawing></PlotStage>
      <PlotStage formula="filter delay"><Drawing height={260} maxWidth={440} label={`The filter delays the signal by ${delayMs.toFixed(1)} milliseconds of the 25 allowed.`}>
        {width => { const at = ms => 24 + ms * (width - 48) / 40; return <><path d={`M${at(0)} 130H${at(40)}`} stroke={c.axis} strokeWidth="1.8" />{[0, 10, 20, 30, 40].map(ms => <g key={ms}><path d={`M${at(ms)} 130v7`} stroke={c.axis} strokeWidth="1.8" /><Mark x={at(ms)} y={155} color={c.muted} mono>{ms}</Mark></g>)}<rect x={at(0)} y="84" width={at(delayMs) - at(0)} height="40" fill={delayMs > 25 ? tone.unwanted : tone.result} fillOpacity=".5" /><rect x={at(delayMs) - 1.5} y="84" width="3" height="46" fill={delayMs > 25 ? tone.unwanted : tone.result} /><path d={`M${at(25)} 62V130`} stroke={tone.limit} strokeWidth="2.8" strokeDasharray="5 3" /><Mark x={at(25)} y={52} color={tone.limit}>25 ms allowed</Mark><Mark x={width / 2} y={182}>Delay (ms)</Mark></>; }}
      </Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Wanted 5 Hz tone', tone.result], ['What the kept samples suggest', tone.unwanted, 'dashed'], ['Kept', c.ink, 'marker'], ['Limit', tone.limit, 'dashed']]} />
    <ControlGroup title="Filter"><Slider name="Two-tap averaging passes" value={passes} min={0} max={6} format={value => counted(value, 'pass', 'passes')} onChange={setPasses} /></ControlGroup>
    <Metrics items={[['5 Hz retained amplitude', `${wantedAmplitude.toFixed(3)} m/s²`], ['15 Hz alias amplitude', `${aliasAmplitude.toFixed(3)} m/s²`], ['Filter group delay', `${delayMs.toFixed(1)} ms`]]} />
  </Lab>;
}
