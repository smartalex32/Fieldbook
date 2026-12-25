import React, { useState } from 'react';
import { Arrow, c, ControlGroup, Drawing, Guide, Mark, Note, Page, PlotStage, ProjectLab, Segmented, tone } from './parts.jsx';
import { exportedPeriods, importPeriod, modelPeriodSeconds } from './models.js';

const readable = seconds => seconds < 1 ? `${Number((seconds * 1000).toFixed(3))} ms` : seconds >= 3600 ? `${(seconds / 3600).toFixed(1)} h` : `${seconds} s`;
const factor = count => count.toLocaleString('en-GB');

export default function ExchangeLab() {
  const [unit, setUnit] = useState('none');
  const [reader, setReader] = useState('ms');
  const sent = exportedPeriods[unit];
  const { used, periodSeconds, matches } = importPeriod(sent, reader);
  const stopped = periodSeconds === null;
  const ratio = stopped ? null : periodSeconds / modelPeriodSeconds;
  const result = stopped ? 'The importer stops because no unit came with the number. An honest failure is safer than a guess.'
    : matches ? unit === 'none' ? 'The period is right, but only because the guess happened to be right. Nothing in the message would catch a wrong guess.' : 'The firmware has the period the model meant.'
      : ratio < 1 ? `The firmware would sample ${factor(Math.round(1 / ratio))} times too often.` : `The firmware would wait ${factor(Math.round(ratio))} times too long between samples.`;
  return <ProjectLab result={result}
    items={[['Period in the model', '15 s'], ['Period in the firmware', stopped ? 'None, import refused' : readable(periodSeconds)], ['Read-back check', stopped ? 'Not reached' : matches ? 'Same as the model' : 'Different, so stop the release']]}
    caption="The scale at the bottom multiplies by ten at each mark, because the wrong values are so far away. The read-back turns the firmware value into seconds and compares it with the model.">
    <PlotStage formula="One number crosses between two tools" status={stopped ? 'refused' : matches ? 'matches' : 'wrong period'} tone={matches ? undefined : 'danger'}>
      <Drawing height={248} maxWidth={620} label={`Sent ${sent.value} ${sent.unit ?? 'with no unit'}. ${stopped ? 'The import is refused.' : `Read as ${used === 's' ? 'seconds' : 'milliseconds'}, giving ${readable(periodSeconds)}. The model says 15 seconds.`}`}>{width => {
        const w = Math.min(120, width * 0.33);
        const x = seconds => 26 + (Math.log10(seconds) + 2) * (width - 52) / 7;
        const color = matches ? tone.proof : tone.fault;
        return <><Page x={8} y={16} w={w} h={50} strong title="model" lines={[`${sent.value} ${sent.unit ?? '?'}`]} mono /><Arrow x1={w + 14} y1={42} x2={width - w - 16} y2={42} color={stopped ? tone.fault : tone.need} dashed={stopped ? '5 4' : undefined} width={2.6} /><Mark x={width / 2} y={32}>{stopped ? 'stop' : `as ${used}`}</Mark>
          <Page x={width - w - 8} y={16} w={w} h={50} strong={!stopped} dash={stopped ? '5 4' : undefined} color={stopped ? tone.frame : color} title="firmware" lines={[stopped ? 'no value' : readable(periodSeconds)]} mono />
          <path d={`M${x(0.01)} 170H${x(100000)}`} stroke={c.axis} strokeWidth="1.8" />{[[0.01, '10 ms'], [1, '1 s'], [100, '100 s'], [10000, '10⁴ s']].map(([at, text]) => <g key={at}><path d={`M${x(at)} 164V176`} stroke={c.axis} strokeWidth="1.6" /><Note x={x(at)} y={196} anchor={at === 0.01 ? 'start' : 'middle'}>{text}</Note></g>)}
          <Guide d={`M${x(15)} 112V170`} color={tone.work} width={2.6} /><Mark x={x(15)} y={104} color={tone.work}>model 15 s</Mark>
          {!stopped && <><circle cx={x(periodSeconds)} cy="170" r="8" fill={color} stroke={c.plot} strokeWidth="2" /><Mark x={x(periodSeconds)} y={146} anchor={periodSeconds < 1 ? 'start' : periodSeconds > 1000 ? 'end' : 'middle'} color={color}>firmware</Mark></>}
          <Note x={width / 2} y={226}>time between samples</Note></>;
      }}</Drawing>
    </PlotStage>
    <ControlGroup title="Agree how to read the number">
      <Segmented label="The model sends" value={unit} onChange={setUnit} options={[['none', '15'], ['s', '15 s'], ['ms', '15000 ms']]} />
      <Segmented label="The importer" value={reader} onChange={setReader} options={[['label', 'Uses the unit'], ['ms', 'Assumes ms'], ['s', 'Assumes s']]} />
    </ControlGroup>
  </ProjectLab>;
}
