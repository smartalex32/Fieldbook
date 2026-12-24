import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Bolt, Cell, tone } from '../parts.jsx';
import { Bench, plural, Result } from './bench.jsx';
import { resumeRun, runSteps } from './models.js';

const colours = { source: tone.first, fixture: tone.second, join: tone.code, review: tone.proof };
const lastMinute = 30;

function RunDrawing({ run, crashAfter }) {
  return <Drawing height={232} maxWidth={640} label={`Crash after ${crashAfter} minutes. ${plural(run.kept, 'step')} kept. The run finishes at minute ${run.finish}.`}>
    {width => {
      const px = minute => 8 + minute * (width - 20) / lastMinute;
      const step = (index, from, length, y, ghost) => <Cell key={index} x={px(from) + 0.8} y={y} w={px(from + length) - px(from) - 1.6} h={32} tone={colours[runSteps[index].id]} strong={!ghost} dash={ghost ? '3 3' : undefined}>
        {length * (width - 20) / lastMinute > 13 ? runSteps[index].name[0] : undefined}</Cell>;
      const starts = run.ends.map((end, index) => end - runSteps[index].minutes);
      const offset = crashAfter - (run.kept ? run.ends[run.kept - 1] : 0);
      const lostFrom = crashAfter - run.repeated;
      return <>
        {[0, 5, 10, 15, 20, 25, 30].map(minute => <g key={minute}><path d={`M${px(minute)} 24V192`} stroke={c.grid} /><Label x={px(minute)} y={210} size={13} mono tone={c.muted}>{minute}</Label></g>)}
        <Label x={px(15)} y={227} size={13} tone={c.muted}>minutes</Label>
        <Label x={8} y={16} anchor="start" size={13} weight={700}>First run</Label>
        {runSteps.map(({ minutes }, index) => starts[index] < crashAfter && step(index, starts[index], Math.min(minutes, crashAfter - starts[index]), 30))}
        {run.checkpoints.map(index => <path key={index} d={`M${px(run.ends[index - 1])} 24V72l-5 7h10l-5 -7`} stroke={tone.saved} fill={tone.saved} strokeWidth="3" />)}
        <Bolt x={px(crashAfter) + 8} y={46} />
        {run.repeated > 0 && <><path d={`M${px(lostFrom) + 1} 88v5H${px(crashAfter) - 1}v-5`} fill="none" stroke={tone.stop} strokeWidth="2.4" /><Label x={Math.max(px(lostFrom), 8)} y={109} anchor="start" size={13} tone={tone.stop}>{run.repeated} min lost</Label></>}
        {run.repeated === 0 && <Label x={px(crashAfter) + 4} y={100} anchor="start" size={13} tone={tone.proof}>nothing lost</Label>}
        <Label x={8} y={128} anchor="start" size={13} weight={700}>After the restart</Label>
        {runSteps.map(({ minutes }, index) => index < run.kept
          ? <Tick key={index} x={px(starts[index] + minutes / 2)} y={168} size={6} />
          : step(index, starts[index] + offset, minutes, 152))}
        <path d={`M${px(run.finish)} 140V192`} stroke={c.ink} strokeWidth="2.4" /><Label x={px(run.finish) - 4} y={146} anchor="end" size={13}>done at {run.finish}</Label>
      </>;
    }}
  </Drawing>;
}

export default function ResumeLab() {
  const [crashAfter, setCrash] = useState(10);
  const [saves, setSaves] = useState('each');
  const run = resumeRun({ crashAfter, saves });
  return <Bench>
    <PlotStage formula={`${run.total} minutes without a crash`} status={run.repeated ? `${run.repeated} min done twice` : 'Nothing repeated'} tone={run.repeated > 4 ? 'danger' : run.repeated ? 'signal' : 'success'}>
      <RunDrawing run={run} crashAfter={crashAfter} />
    </PlotStage>
    <Legend items={[...runSteps.map(({ id, name }) => [name, colours[id], 'band']), ['Checkpoint', tone.saved, 'line']]} />
    <ControlGroup title="The run">
      <Slider name="Crash after" min={1} max={run.total - 1} value={crashAfter} format={value => value + ' min'} onChange={setCrash} />
      <Segmented label="Save a checkpoint" value={saves} onChange={setSaves} options={[['each', 'After every step'], ['once', 'After the fixture'], ['never', 'Never']]} />
    </ControlGroup>
    <Result items={[['Steps kept', `${run.kept} of ${runSteps.length}`], ['Minutes repeated', run.repeated], ['Finished at', 'minute ' + run.finish]]}>
      {!run.kept ? `There is no checkpoint yet, so the whole run starts again. ${run.repeated === 1 ? 'The first minute is' : `The first ${run.repeated} minutes are`} lost.`
        : run.repeated ? `The new worker loads the checkpoint after the ${runSteps[run.kept - 1].name.toLowerCase()}. ${plural(run.repeated, 'minute')} of later work ${run.repeated === 1 ? 'has' : 'have'} to be done again.`
          : `The ${runSteps[run.kept - 1].name.toLowerCase()} was saved just before the crash. The new worker carries on with the next step.`}
    </Result>
    <p className="lab-caption">The minutes are invented. A tick marks a step whose result is loaded from the checkpoint. Saving and restarting take no time here, but in a real system they do.</p>
  </Bench>;
}
