import React, { useState } from 'react';
import { ControlGroup, Curve, Dots, Drawing, FigurePlot, Guide, Mark, Mast, PlotStage, ProjectLab, Screen, Segmented, Slider, StagePair, stateTone, tone, c } from './parts.jsx';
import { freshnessAt, stationReadings } from './models.js';

const ages = [[100, 0], [225, 125]];
const why = {
  Current: (age, cutoff) => `The reading is ${age} s old, which is within the ${cutoff} s limit.`,
  Stale: (age, cutoff) => `The reading is ${age} s old, past the ${cutoff} s limit. No message was needed to change the label.`,
  Unknown: () => 'Without a usable time there is no age, so the workspace must not guess a label.',
};

export default function AgeingLab() {
  const [clock, setClock] = useState(221);
  const [cutoff, setCutoff] = useState(120);
  const [time, setTime] = useState('usable');
  const usable = time === 'usable';
  const { reading, age, state } = freshnessAt(clock, cutoff, usable);
  // The station sends at both ends of the quiet stretch.
  const sending = clock === stationReadings[0].arrives || clock >= stationReadings[1].arrives;
  const taken = usable ? `taken at ${reading.taken} s` : 'time missing';
  return <ProjectLab result={why[state](age, cutoff)}
    items={[['Label', state], ['Age', age === null ? 'Cannot be worked out' : `${age} s`], ['Reading on screen', `${reading.value.toFixed(1)} °C, ${taken}`]]}
    caption="Time is in seconds on one simulated clock. The next reading is taken at 224 s and arrives at 225 s. The limit itself still counts as Current.">
    <StagePair>
      <PlotStage formula="Age = time now − time taken">
        <Drawing height={250} maxWidth={460} label={usable ? `The age climbs from zero at 100 seconds and drops to 1 at 225 seconds. At ${clock} seconds the age is ${age} seconds. The limit is ${cutoff} seconds.` : 'No age can be drawn because the reading has no usable time.'}>{width =>
          <FigurePlot x={46} y={26} w={width - 62} h={168} xDomain={[100, 240]} yDomain={[0, 150]} xTicks={[100, 140, 180, 220]} yTicks={[0, 30, 60, 90, 120, 150]} xLabel="clock time, s" yLabel="age, s">{(px, py) => usable ? <>
            <Curve points={ages} px={px} py={py} tone={c.muted} width={1.6} dash="4 4" /><Curve points={[[225, 1], [240, 16]]} px={px} py={py} tone={c.muted} width={1.6} dash="4 4" />
            <Curve points={[[100, 0], [Math.min(clock, 224.99), Math.min(clock, 224.99) - 100]]} px={px} py={py} tone={tone.work} width={3} />{clock >= 225 && <><Guide d={`M${px(225)} ${py(125)}V${py(1)}`} color={tone.need} /><Curve points={[[225, 1], [Math.max(clock, 225.01), Math.max(clock, 225.01) - 224]]} px={px} py={py} tone={tone.work} width={3} /></>}
            <Guide d={`M${px(100)} ${py(cutoff)}H${px(240)}`} color={tone.limit} width={2.4} /><Mark x={px(102)} y={py(cutoff) - 7} anchor="start" color={tone.limit}>{`limit ${cutoff} s`}</Mark>
            <Guide d={`M${px(clock)} ${py(0)}V${py(age)}`} color={stateTone[state]} width={2} /><Dots points={[[px(clock), py(age)]]} color={stateTone[state]} r={6} />
          </> : <Mark x={px(170)} y={py(75)}>no time, no age</Mark>}</FigurePlot>}</Drawing>
      </PlotStage>
      <PlotStage formula="What the operator sees" status={state}>
        <Drawing height={250} maxWidth={460} label={`North 07 shows ${reading.value.toFixed(1)} degrees, ${taken}, labelled ${state}.${usable ? ` The station is ${sending ? 'sending' : 'silent'}.` : ''}`}>{width => { const w = Math.min(190, width - 100); return <>
          <Mast x={42} y={100} silent={!sending && usable} color={!sending && usable ? tone.frame : tone.work} />{usable && <Mark x={10} y={156} anchor="start" color={sending ? tone.need : c.muted}>{sending ? 'sending' : 'silent'}</Mark>}
          <Screen x={86} y={60} w={w} h={110} value={reading.value.toFixed(1) + ' °C'} time={taken} state={state} color={stateTone[state]} strong /><Mark x={86} y={196} anchor="start">{usable ? `workspace clock ${clock} s` : 'workspace clock running'}</Mark></>; }}</Drawing>
      </PlotStage>
    </StagePair>
    <ControlGroup title="Let time pass">
      <Segmented label="Time on the reading" value={time} onChange={setTime} options={[['usable', 'Usable'], ['missing', 'Missing']]} />
      {usable && <Segmented label="Oldest age shown as Current" value={String(cutoff)} onChange={value => setCutoff(Number(value))} options={[['120', '120 s'], ['90', '90 s']]} />}
      {usable && <Slider name="Clock time" value={clock} min={stationReadings[0].taken} max={240} format={value => value + ' s'} onChange={setClock} />}
    </ControlGroup>
  </ProjectLab>;
}
