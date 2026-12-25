import React, { useId, useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Button, tone } from '../parts.jsx';
import { Actions, Bench, Result } from './bench.jsx';
import { focusView, pageControls, pilot, studySummary } from './models.js';

function SessionDrawing({ attempts, cutoff }) {
  return <Drawing height={216} maxWidth={620} label={attempts.map((attempt, index) => `Session ${index + 1}: ${attempt.result}, ${attempt.time} seconds`).join('. ') + `. Limit ${cutoff} seconds.`}>
    {width => {
      const x = seconds => 30 + seconds * (width - 60) / 60;
      return <>
        {attempts.map(({ time, result }, index) => { const y = 34 + index * 36; const alone = result === 'Unassisted'; const colour = !alone ? tone.stop : time <= cutoff ? tone.good : tone.limit; return <g key={index}>
          <Label x={18} y={y + 17} size={13} mono>{index + 1}</Label><rect x={x(0)} y={y} width={x(time) - x(0)} height="26" rx="3" fill={colour} fillOpacity=".28" stroke={colour} strokeWidth="1.6" />
          <Label x={x(0) + 8} y={y + 18} anchor="start" size={13} weight={500} halo="none">{alone ? time <= cutoff ? 'done' : 'done, late' : result === 'Wrong station' ? 'wrong one' : result.toLowerCase()}</Label>
          {alone ? <Tick x={x(time) - 14} y={y + 13} tone={colour} /> : <Cross x={x(time) + 13} y={y + 13} size={5} />}</g>; })}
        <path d={`M${x(cutoff)} 26V180`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" /><Label x={Math.min(width - 48, x(cutoff))} y={18} size={13} tone={tone.limit}>limit {cutoff} s</Label>
        {[0, 20, 40, 60].map(value => <Label key={value} x={x(value)} y={200} size={13} mono weight={500}>{value}</Label>)}
      </>;
    }}
  </Drawing>;
}

export function EvaluationLab() {
  const [version, setVersion] = useState('a');
  const [cutoff, setCutoff] = useState(45);
  const both = { a: studySummary(pilot.a, cutoff), b: studySummary(pilot.b, cutoff) };
  const result = both[version];
  const comparison = both.a.timely === both.b.timely ? `With a limit of ${cutoff} s, both versions have ${both.a.timely} timely successes out of 4.`
    : `With a limit of ${cutoff} s, B has ${both.b.timely} timely successes and A has ${both.a.timely}, out of 4 each.`;
  return <Bench caption="A shows a general status message. B shows the age of the reading next to the button. The requirement fixes 45 s in advance. Moving the limit afterwards is only a way to see how much depends on it.">
    <PlotStage formula={'version ' + version.toUpperCase()} status={`${result.timely} of 4 in time`} tone={result.timely === 4 ? 'success' : 'signal'}>
      <SessionDrawing attempts={pilot[version]} cutoff={cutoff} />
    </PlotStage>
    <ControlGroup title="Sessions and limit">
      <Segmented label="Prototype" value={version} onChange={setVersion} options={[['a', 'Version A'], ['b', 'Version B']]} />
      <Slider name="Time limit" min={25} max={60} step={1} value={cutoff} format={value => value + ' s'} onChange={setCutoff} />
    </ControlGroup>
    <Result items={[['Done alone', `${result.successes} of ${result.attempts}`], ['Done alone in time', `${result.timely} of ${result.attempts}`], ['Median time when done alone', result.median + ' s'], ['Mean SUS score', result.meanSus.toFixed(1) + ' of 100']]}>{comparison}</Result>
  </Bench>;
}

const windowHeight = 200;

function PanelDrawing({ index, panel, reserved, stops }) {
  const clip = useId();
  const view = focusView(index, windowHeight, panel, reserved);
  return <Drawing height={294} maxWidth={460} label={`Focus is on ${pageControls[index][0]}. ${view.visible === 36 ? 'It is fully visible.' : view.visible ? `Only ${view.visible} of its 36 pixels are visible.` : 'It is hidden behind the panel.'}`}>
    {width => {
      const w = Math.min(300, width - 16);
      const left = (width - w) / 2;
      const gap = (width - 16) / 5;
      return <>
        <defs><clipPath id={clip}><rect x={left} y="8" width={w} height={windowHeight} /></clipPath></defs>
        <rect x={left} y="8" width={w} height={windowHeight} fill={c.surface} />
        <g clipPath={`url(#${clip})`}>
          {pageControls.map(([name, top], control) => top - view.scroll < windowHeight && top + 36 > view.scroll && <Button key={name} x={left + 24} y={8 + top - view.scroll} w={w - 90} h={36} focus={control === index}>{name}</Button>)}
          <rect x={left} y={8 + windowHeight - panel} width={w} height={panel} fill={c.surface} /><rect x={left} y={8 + windowHeight - panel} width={w} height={panel} fill={tone.rest} fillOpacity=".3" stroke={c.axis} />
        </g>
        <rect x={left} y="8" width={w} height={windowHeight} rx="4" fill="none" stroke={tone.screen} strokeWidth="2" />
        {panel >= 20 && <Label x={left + w - 12} y={8 + windowHeight - panel / 2 + 5} anchor="end" size={13} halo="none">alerts</Label>}
        {stops.map((visible, control) => <g key={control}>{visible ? <Tick x={8 + gap * (control + 0.5)} y={236} tone={visible === 36 ? tone.good : tone.limit} /> : <Cross x={8 + gap * (control + 0.5)} y={236} />}
          <Label x={8 + gap * (control + 0.5)} y={262 + control % 2 * 17} size={13} weight={control === index ? 700 : 500} tone={control === index ? tone.person : c.ink}>{pageControls[control][0]}</Label></g>)}
      </>;
    }}
  </Drawing>;
}

export function PanelLab() {
  const [index, setIndex] = useState(0);
  const [panel, setPanel] = useState(80);
  const [reserved, setReserved] = useState(false);
  const stops = pageControls.map((_, control) => focusView(control, windowHeight, panel, reserved).visible);
  const hidden = stops.filter(visible => visible === 0).length;
  const partly = stops.filter(visible => visible > 0 && visible < 36).length;
  const now = stops[index];
  return <Bench caption="The window is 200 px high and every control is 36 px high. The marks below the window show what happens at each of the five stops.">
    <PlotStage formula="criterion 2.4.11" status={now === 36 ? 'Focus visible' : now ? 'Partly covered' : 'Focus hidden'} tone={now === 36 ? 'success' : now ? 'signal' : 'danger'}>
      <PanelDrawing index={index} panel={panel} reserved={reserved} stops={stops} />
    </PlotStage>
    <Actions><button type="button" className="button button-primary" onClick={() => setIndex((index + 1) % pageControls.length)}>Next control</button></Actions>
    <ControlGroup title="Alerts panel">
      <Slider name="Panel height" min={0} max={120} step={10} value={panel} format={value => value + ' px'} onChange={setPanel} />
      <ChipToggle label="Reserve space for it" checked={reserved} onChange={setReserved} />
    </ControlGroup>
    <Result items={[['Stops hidden', `${hidden} of 5`], ['Stops partly covered', `${partly} of 5`], ['Focus now', pageControls[index][0]]]}>
      {hidden ? 'The browser scrolls the control to the bottom of the window, which is where the panel lies. At those stops the focus disappears.'
        : partly ? 'Something of every focus can be seen, so level AA is met. A covered label is still hard to use.'
          : reserved && panel ? 'The browser now scrolls the control to a place above the panel. This works for every panel height shown here.' : 'Nothing covers the controls at any stop.'}
    </Result>
  </Bench>;
}
