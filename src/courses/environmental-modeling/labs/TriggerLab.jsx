import React, { useMemo, useState } from 'react';
import { changeAfter, firstTrigger, stormPeaks, triggerRates, watchedStorms } from './system-models.js';
import { c, Column, ControlGroup, count, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, percent, PlotStage, Slider, StagePair, tone } from './LabParts.jsx';

export default function TriggerLab() {
  const [limit, setLimit] = useState(4);
  const [needed, setNeeded] = useState(2);
  const [changePercent, setChange] = useState(40);
  const [record, setRecord] = useState(3);
  const change = changePercent / 100;
  const peaks = stormPeaks({ change, seed: record * 1_009 }); const at = firstTrigger(peaks, { limit, needed });
  const rates = useMemo(() => triggerRates({ limit, needed, change }), [limit, needed, change]);
  const verdict = at < 0 ? 'no call' : at < changeAfter ? 'false alarm' : change ? 'real change' : 'false alarm';
  return <Lab caption="Something changes after storm 12 and the typical peak becomes higher. The rule calls the team when enough of the last six storms pass the limit. The second chart tries the same rule on 300 different records.">
    <StagePair>
      <PlotStage formula={at < 0 ? 'the rule never calls' : `the rule calls at storm ${at + 1}`}><Drawing height={260} maxWidth={440} label={`24 storm peaks. ${at < 0 ? 'The rule never calls.' : `The rule calls at storm ${at + 1}.`}`}>{width => <FigurePlot x={36} y={34} w={width - 54} h={170} xDomain={[0, watchedStorms]} yDomain={[0, 9]} xTicks={[[0.5, '1'], [11.5, '12'], [23.5, '24']]} yTicks={[0, 4, 8]} xLabel="Storm" yLabel="Peak flow (m³/s)">{(px, py) => <><rect x={px(changeAfter)} y={py(9)} width={px(24) - px(12)} height={py(0) - py(9)} fill={tone.store} fillOpacity=".12" />{peaks.map((v, k) => <Column key={k} x={px(k + 0.5)} base={py(0)} w={px(1) - px(0) - 2} h={py(0) - py(Math.min(9, v))} color={v > limit ? tone.load : tone.water} />)}<path d={`M${px(0)} ${py(limit)}H${px(24)}`} stroke={c.ink} strokeWidth="2.2" strokeDasharray="6 4" />{at >= 0 && <path d={`M${px(at + 0.5)} ${py(8.4)}v12m-5 -6l5 6l5 -6`} fill="none" stroke={c.ink} strokeWidth="2.8" />}</>}</FigurePlot>}</Drawing></PlotStage>
      <PlotStage formula="the same rule on 300 records"><Drawing height={260} maxWidth={440} label={`${percent(rates.early)} of the records call before anything has changed. ${percent(rates.later)} of the others call afterwards.`}>{width => { const x0 = 12; const w = width - 24; const row = (y, a, share, color) => <g><Mark x={x0} y={y} anchor="start">{a}</Mark><rect x={x0} y={y + 12} width={w} height="34" fill="none" stroke={c.axis} strokeWidth="1.8" /><rect x={x0} y={y + 12} width={w * share} height="34" fill={color} fillOpacity=".45" /><Mark x={x0 + w / 2} y={y + 34}>{percent(share)}</Mark></g>; return <>{row(56, 'call before any change', rates.early, tone.load)}{row(150, change ? 'call after the change' : 'call later, with no change', rates.later, change ? tone.life : tone.load)}<Mark x={width / 2} y={240}>share of the records</Mark></>; }}</Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Above the limit, or false alarm', tone.load], ['Below the limit', tone.water], ['Real change found', tone.life], ['After the change', tone.store]]} />
    <ControlGroup title="Rule and world">
      <Slider name="Limit" value={limit} min={3} max={6} step={0.25} format={value => `${count(value, 2)} m³/s`} onChange={setLimit} />
      <Slider name="Storms needed" value={needed} min={1} max={4} format={value => `${value} of the last 6`} onChange={setNeeded} />
      <Slider name="Real rise in peaks" value={changePercent} min={0} max={60} step={10} format={value => `${value}%`} onChange={setChange} />
      <Slider name="Record shown" value={record} min={1} max={12} format={value => `number ${value}`} onChange={setRecord} />
    </ControlGroup>
    <Metrics items={[['First call', at < 0 ? 'never' : `storm ${at + 1}`], ['In this record', verdict], ['Calls too early', percent(rates.early)], ['Finds the change', change ? percent(rates.later) : 'nothing to find']]} />
  </Lab>;
}
