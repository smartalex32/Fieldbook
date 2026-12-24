import React, { useState } from 'react';
import { eulerLoss } from './system-models.js';
import { c, Column, ControlGroup, count, Curve, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, Playback, PlotStage, samples, Segmented, signed, Slider, StagePair, tone, usePlayhead } from './LabParts.jsx';

const hours = 10;

export default function StepSizeLab() {
  const [ratePerHour, setRate] = useState(0.4);
  const [stepHours, setStep] = useState('2');
  const h = Number(stepHours);
  const time = usePlayhead({ duration: hours, rate: 1.5, step: h, initial: 0 });
  const points = eulerLoss({ ratePerHour, stepHours: h, hours }); const exact = t => 100 * Math.exp(-ratePerHour * t);
  const index = Math.min(points.length - 2, Math.floor(time.time / h + 1e-6)); const [from, mass] = points[index]; const taken = mass * ratePerHour * h; const real = mass * (1 - Math.exp(-ratePerHour * h));
  const share = ratePerHour * h;
  return <Lab caption="The program reads the loss rate once at the start of each step and uses it for the whole step. The real rate falls all the time, so the program takes too much. A step that is too long can take more than there is.">
    <StagePair>
      <PlotStage formula="mass over ten hours"><Drawing height={260} maxWidth={440} label={`With steps of ${h} hours the program ends at ${count(points.at(-1)[1], 1)} kilograms. The exact answer is ${count(exact(hours), 1)}.`}>{width => <FigurePlot x={48} y={34} w={width - 66} h={170} xDomain={[0, hours]} yDomain={[-105, 105]} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[[-100, '−100'], 0, 50, 100]} xLabel="Hours" yLabel="Mass (kg)">{(px, py) => <><path d={`M${px(0)} ${py(0)}H${px(hours)}`} stroke={c.axis} strokeWidth="1.8" /><Curve points={samples(exact, 0, hours)} px={px} py={py} tone={tone.life} width={3} /><Curve points={points} px={px} py={py} tone={tone.load} width={2.4} dash="6 4" />{points.map(([t, m], k) => <circle key={t} cx={px(t)} cy={py(m)} r={k === index ? 6.5 : h < 1 ? 2.4 : 4} fill={k === index ? c.ink : tone.load} />)}</>}</FigurePlot>}</Drawing></PlotStage>
      <PlotStage formula={`the step from hour ${count(from, h < 0.5 ? 2 : h < 1 ? 1 : 0)}`}><Drawing height={260} maxWidth={440} label={mass < 0 ? 'The program now has less than nothing, so this step has no real meaning.' : `This step starts with ${count(mass, 1)} kilograms and takes away ${count(taken, 1)}. The real loss is ${count(real, 1)}.`}>{width => { if (mass < 0) return <>{['The program now has', 'less than nothing,', 'so this step has', 'no real meaning.'].map((line, k) => <Mark key={line} x={width / 2} y={102 + k * 20}>{line}</Mark>)}</>; const scale = 138 / Math.max(100, Math.abs(mass), Math.abs(taken)); const w = Math.min(74, width / 4 - 14); const place = k => width * (0.18 + k * 0.32); const bar = (k, value, color, a, b) => <g key={a}><Column x={place(k)} base={184} w={w} h={Math.max(1, Math.abs(value) * scale)} color={color} /><Mark x={place(k)} y={178 - Math.max(1, Math.abs(value) * scale)}>{count(value, 1)}</Mark><Mark x={place(k)} y={204}>{a}</Mark><Mark x={place(k)} y={221}>{b}</Mark></g>; return <><path d={`M8 184H${width - 8}`} stroke={c.axis} strokeWidth="2" />{bar(0, mass, tone.water, 'at the', 'start')}{bar(1, taken, tone.load, 'program', 'takes')}{bar(2, real, tone.life, 'real', 'loss')}<Mark x={width / 2} y={250}>kilograms in this one step</Mark></>; }}</Drawing></PlotStage>
    </StagePair>
    <Playback clock={time} stepLabel="Next step" readout={`hour ${count(time.time, 1)}`} />
    <Legend items={[['Exact answer', tone.life], ['Program', tone.load], ['Current step', c.ink]]} />
    <ControlGroup title="Step and rate">
      <Segmented label="Time step" value={stepHours} onChange={value => { setStep(value); time.reset(); }} options={[['0.25', '¼ h'], ['0.5', '½ h'], ['1', '1 h'], ['2', '2 h']]} />
      <Slider name="Loss rate" value={ratePerHour} min={0.1} max={1} step={0.1} format={value => `${count(value, 1)} per hour`} onChange={setRate} />
    </ControlGroup>
    <Metrics items={[['Rate × step', count(share, 2)], ['Error after one step', `${signed(points[1][1] - exact(h), 1)} kg`], ['Program after 10 h', `${count(points.at(-1)[1], 1)} kg`], ['Behaviour', share > 1 ? 'goes below zero' : share === 1 ? 'empties in one step' : 'stays above zero']]} />
  </Lab>;
}
