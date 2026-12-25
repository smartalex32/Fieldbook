import React, { useState } from 'react';
import { c, ControlGroup, Drawing, Guide, Mark, Note, PlotStage, ProjectLab, Segmented, show, Slider, Span, StagePair, tone } from './parts.jsx';
import { crossingTimeline, screenSampling, stationLimits } from './models.js';

export default function CrossingLab() {
  const [period, setPeriod] = useState(30);
  const [share, setShare] = useState(0);
  const { crossing, receipt, wait, elapsed } = crossingTimeline(period, share / 100);
  const { latencySeconds, averageWatts, meetsPower } = screenSampling(period, 6, 35);
  const digits = Number.isInteger(crossing) ? 0 : 1;
  return <ProjectLab
    result={`This crossing waits ${show(wait, digits)} s for the next sample and 5 s more for the receipt: ${show(elapsed, digits)} s in all.${share === 0 ? ' It only just missed a sample, so this is the longest case.' : ''}`}
    items={[['Longest case at this period', `${period} + 5 = ${latencySeconds} s`], ['Average power', `0.80 + 6 ÷ ${period} = ${averageWatts.toFixed(2)} W`], ['Power budget of 1.15 W', meetsPower ? 'Met' : 'Exceeded']]}
    caption="The water stays above the reporting level after it crosses. The link works, and the 5 s after each sample never changes. One value, the sample period, feeds both pictures.">
    <PlotStage formula="From the crossing to the receipt" status={`${show(elapsed, digits)} s`}>
      <Drawing height={190} maxWidth={680} label={`Samples every ${period} seconds. The water crosses ${show(crossing, digits)} seconds after one, and the receipt arrives ${show(elapsed, digits)} seconds later.`}>{width => {
        const x = seconds => 18 + seconds * (width - 48) / 40;
        const samplesAt = Array.from({ length: Math.floor(40 / period) + 1 }, (_, index) => index * period);
        return <><path d={`M${x(0)} 104H${x(40)}`} stroke={c.axis} strokeWidth="1.8" />{samplesAt.map(at => <g key={at}><path d={`M${x(at)} 60V104`} stroke={tone.work} strokeWidth={at === period ? 4 : 2} strokeOpacity={at === period ? 1 : 0.5} /></g>)}<Mark x={x(period)} y={24} color={tone.work}>next sample</Mark><Guide d={`M${x(period)} 30V58`} color={tone.work} />
          <Span x1={x(crossing)} y1={46} x2={x(period)} y2={46} color={tone.need} /><rect x={x(period)} y="76" width={x(receipt) - x(period)} height="28" fill={tone.limit} fillOpacity=".35" stroke={tone.limit} strokeWidth="1.6" /><Mark x={x((period + receipt) / 2)} y={95} halo="none">5</Mark>
          <circle cx={x(crossing)} cy="104" r="7" fill={tone.need} stroke={c.plot} strokeWidth="2" /><circle cx={x(receipt)} cy="104" r="7" fill={tone.proof} stroke={c.plot} strokeWidth="2" />
          {[0, 10, 20, 30, 40].map(at => <Note key={at} x={x(at)} y={128} mono>{at}</Note>)}<Note x={x(20)} y={146}>seconds after a sample</Note><Mark x={18} y={174} anchor="start" color={tone.need}>● water crosses</Mark><Mark x={width - 18} y={174} anchor="end" color={tone.proof}>● receipt</Mark></>;
      }}</Drawing>
    </PlotStage>
    <StagePair>
      <PlotStage formula="Longest time, limit 35 s"><Meter value={latencySeconds} limit={35} max={45} text={`${latencySeconds} s`} /></PlotStage>
      <PlotStage formula="Average power, limit 1.15 W" tone="danger" status={meetsPower ? undefined : 'too high'}><Meter value={averageWatts} limit={1.15} max={1.5} text={`${averageWatts.toFixed(2)} W`} /></PlotStage>
    </StagePair>
    <ControlGroup title="One value feeds both sums">
      <Segmented label="Sample period" value={String(period)} onChange={value => setPeriod(Number(value))} options={[['10', '10 s'], ['15', '15 s'], ['20', '20 s'], ['30', '30 s']]} />
      <Slider name="Moment of the crossing" value={share} min={0} max={90} step={10} onChange={setShare} format={value => `${show(period * value / 100, Number.isInteger(period * value / 100) ? 0 : 1)} s after a sample`} />
    </ControlGroup>
  </ProjectLab>;
}

function Meter({ value, limit, max, text }) {
  return <Drawing height={70} maxWidth={420} label={`${text} against a limit of ${limit}.`}>{width => {
    const x = amount => 14 + amount / max * (width - 28);
    const over = value > limit + 1e-9;
    const color = over ? tone.fault : tone.proof;
    return <><rect x={x(0)} y="16" width={width - 28} height="26" fill="none" stroke={c.line} /><rect x={x(0)} y="16" width={x(value) - x(0)} height="26" fill={color} fillOpacity=".3" stroke={color} strokeWidth="1.8" /><path d={`M${x(limit)} 10V48`} stroke={tone.limit} strokeWidth="3" /><Mark x={x(0) + 10} y={34} anchor="start" halo="none">{text}</Mark><Mark x={x(limit)} y={64} color={tone.limit}>limit</Mark></>;
  }}</Drawing>;
}
