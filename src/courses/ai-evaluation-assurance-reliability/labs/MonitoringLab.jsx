import React, { useState } from 'react';
import { ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Line, Note, tone } from '../drawing.jsx';
import { Bench, Result } from './bench.jsx';
import { dailyRequests, days, faultDay, lastDay, monitor } from './monitoring.js';

const share = count => count / dailyRequests * 100;

/** Both series on one calendar. A reviewed result is drawn on the day it becomes known. */
function Signals({ line, delay, result }) {
  const { early, late, falseAlarms, falseReviews, rings, reviewRings } = result;
  return <Drawing height={374} maxWidth={680} label={`Fault on day ${faultDay}. Early alarm ${early ? 'on day ' + early : 'never'}. Reviews show it ${late ? 'on day ' + late : 'after day ' + lastDay}. ${falseAlarms} false alarms in the early signal and ${falseReviews} in the reviews.`}>
    {width => {
      const px = day => 40 + (day - 1) / (lastDay - 1) * (width - 54);
      const py = value => 236 - value / 40 * 176;
      const arrived = days.filter(row => row.day + delay <= lastDay);
      const flag = (day, y, text, colour) => {
        const right = px(day) > width * 0.5;
        return <g><path d={`M${px(day)} ${y}V${py(0)}`} stroke={colour} strokeWidth="2" /><path d={`M${px(day)} ${y}h${right ? -13 : 13}l${right ? 4 : -4} 6 ${right ? -4 : 4} 6h${right ? 13 : -13}Z`} fill={colour} /><Note x={px(day) + (right ? -18 : 18)} y={y + 11} anchor={right ? 'end' : 'start'}>{text}</Note></g>;
      };
      const strip = (y, name, marks) => <g>
        <Note x={px(1) - 3} y={y} anchor="start">{name}</Note>
        {days.map(({ day }) => {
          const ring = marks.find(mark => mark.day === day);
          const colour = ring ? ring.colour : c.axis;
          return <rect key={day} x={px(day) - cell / 2} y={y + 7} width={cell} height="16" rx="1.5" fill={colour} fillOpacity={ring ? 0.75 : 0.06} stroke={colour} strokeWidth="1" strokeOpacity={ring ? 1 : 0.6} />;
        })}
      </g>;
      const cell = Math.min(14, px(2) - px(1) - 1.4);
      return <>
        <rect x={px(faultDay)} y={py(40)} width={px(lastDay) - px(faultDay)} height={176} fill={tone.fail} fillOpacity=".07" />
        {[0, 20, 40].map(value => <g key={value}><path d={`M${px(1)} ${py(value)}H${px(lastDay)}`} stroke={value ? c.grid : c.axis} strokeWidth="1.3" /><Note x={34} y={py(value) + 5} anchor="end" mono weight={500} tone={c.muted}>{value}%</Note></g>)}
        <Line px={px} py={py} points={arrived.map(row => [row.day + delay, share(row.wrong)])} tone={tone.human} dash="6 3" width={2} />
        <Line px={px} py={py} points={days.map(row => [row.day, share(row.unsupported)])} />
        {days.filter(row => row.day < faultDay && share(row.unsupported) > line).map(row => <circle key={row.day} cx={px(row.day)} cy={py(share(row.unsupported))} r="6" fill="none" stroke={tone.fail} strokeWidth="2" />)}
        <path d={`M${px(1)} ${py(line)}H${px(lastDay)}`} stroke={tone.limit} strokeWidth="2.6" />
        {early && flag(early, 12, `early: day ${early}`, tone.answer)}{late && flag(late, 34, `reviews: day ${late}`, tone.human)}
        {[1, 10, 20, 30].map(day => <Note key={day} x={px(day)} y={256} anchor={day === 30 ? 'end' : 'middle'} mono weight={500} tone={day === faultDay ? tone.fail : c.muted}>{day}</Note>)}
        <Note x={px(faultDay)} y={274} tone={tone.fail}>annex lost</Note><Note x={px(lastDay)} y={274} anchor="end" tone={c.muted}>day</Note>
        {strip(302, 'days when the early alarm rings', rings.map(day => ({ day, colour: day < faultDay ? tone.fail : tone.answer })))}
        {strip(344, 'days when the reviews ring', reviewRings.map(({ day, normal }) => ({ day, colour: normal ? tone.fail : tone.human })))}
      </>;
    }}
  </Drawing>;
}

function explain({ early, late, falseAlarms, falseReviews, wrongEarly, wrongLate }) {
  if (falseAlarms) return `The alarm had already rung on ${falseAlarms} normal ${falseAlarms === 1 ? 'day' : 'days'}, so ${falseAlarms === 1 ? `people may doubt it on day ${early}` : `day ${early} would not stand out`}. The reviews mark ${falseReviews} normal ${falseReviews === 1 ? 'day' : 'days'} as well.`;
  if (!early && !late) return `Neither signal crosses the line in 30 days. ${wrongEarly} wrong answers go out from day 10 on.`;
  if (!early) return `The early signal never crosses the line. The reviews show the problem on day ${late}, after ${wrongLate} wrong answers.`;
  if (!late) return `The early alarm comes on day ${early}, after ${wrongEarly} wrong answers. The reviews show nothing above the line within the 30 days.`;
  if (early >= late) return `The line is so high that the early alarm comes on day ${early}. The reviews ${early === late ? 'show the problem on the same day' : `are quicker and show the problem on day ${late}`}.`;
  return `The early alarm comes on day ${early}, after ${wrongEarly} wrong answers. Waiting for the reviews until day ${late} would let ${wrongLate} through.`;
}

export default function MonitoringLab() {
  const [line, setLine] = useState(16);
  const [delay, setDelay] = useState(7);
  const result = monitor(line, delay);
  const { early, late, falseAlarms, falseReviews, wrongEarly, wrongLate } = result;
  return <Bench>
    <ControlGroup title="Set the alarm and the reviews">
      <Slider name="Alert line" value={line} min={2} max={40} step={2} format={value => value + '%'} onChange={setLine} />
      <Slider name="Review delay" value={delay} min={1} max={14} format={value => value + (value === 1 ? ' day' : ' days')} onChange={setDelay} />
    </ControlGroup>
    <PlotStage formula="share of 40 requests a day" status={falseAlarms ? `${falseAlarms} false ${falseAlarms === 1 ? 'alarm' : 'alarms'} first` : early ? `early alarm: day ${early}` : 'no early alarm'} tone={falseAlarms ? 'signal' : early ? 'success' : 'danger'}><Signals line={line} delay={delay} result={result} /></PlotStage>
    <Legend items={[['Answers without a current source, known the same day', tone.answer], ['Answers marked wrong, known after review', tone.human, 'dashed'], ['Alert line', tone.limit], ['False alarm', tone.fail, 'marker']]} />
    <Result items={[['Early alarm', early ? 'Day ' + early : 'None'], ['Reviews show it', late ? 'Day ' + late : 'Not by day 30'], ['False alarms', falseAlarms], ['False alarms in the reviews', falseReviews], ['Wrong answers from day 10 to early alarm', early ? wrongEarly : wrongEarly + ' by day 30'], ['Wrong answers from day 10 to reviews', late ? wrongLate : wrongLate + ' by day 30']]}>{explain(result)}</Result>
  </Bench>;
}
