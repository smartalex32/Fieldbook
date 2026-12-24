import React, { useState } from 'react';
import { probeTicks, tickMission } from './mission.js';
import { Arrow, c, ChipToggle, ControlGroup, Drawing, Ground, Lab, Label, Metrics, PlotStage, RoverSide, StagePair, tone } from './LabParts.jsx';

const stateTone = { success: tone.sensed, running: tone.body, failure: tone.fault, halted: tone.limit, 'not asked': tone.world };

function Tree({ states }) {
  const rows = [['Fallback', 'root', 0], ['Sequence', 'sequence', 1], ['Position fresh?', 'position', 2], ['Base stopped?', 'base', 2], ['Lower the probe', 'probe', 2], ['Enter hold', 'hold', 1]];
  return <Drawing height={288} maxWidth={440} label={rows.map(([name, key]) => `${name}: ${states[key]}`).join('. ')}>
    {width => <>
      <path d="M16 40V260H32M16 72H32M40 88V212H56M40 120H56M40 166H56" fill="none" stroke={tone.world} strokeWidth="2" transform="translate(0 0)" />
      {rows.map(([name, key, depth], index) => {
        const y = 6 + index * 47;
        const x = 6 + depth * 24;
        const color = stateTone[states[key]];
        const quiet = states[key] === 'not asked';
        return <g key={key}>
          <rect x={x} y={y} width={width - x - 6} height="37" rx="5" fill={c.plot} />
          <rect x={x} y={y} width={width - x - 6} height="37" rx="5" fill={color} fillOpacity={quiet ? 0.05 : 0.16} stroke={color} strokeWidth="2" strokeDasharray={quiet ? '4 3' : undefined} />
          <Label x={x + 10} y={y + 23} anchor="start" size={13}>{name}</Label>
          <Label x={width - 14} y={y + 23} anchor="end" size={13} tone={quiet ? c.muted : color}>{states[key]}</Label>
        </g>;
      })}
    </>}
  </Drawing>;
}

function ProbeView({ lowered, states, stopped, fresh }) {
  return <Drawing height={288} maxWidth={440} label={`The probe is ${lowered} of ${probeTicks} steps down. ${states.hold === 'running' ? 'The rover is held.' : ''}`}>
    {width => {
      const x = width / 2;
      const tip = 160 + lowered * 22;
      return <>
        <Ground x1={14} x2={width - 14} y={226} />
        <RoverSide x={x} ground={226} scale={1.9} />
        <path d={`M${x} 150V${tip}`} stroke={tone.sensed} strokeWidth="7" strokeLinecap="round" />
        {!stopped && <Arrow x1={x + 74} y1={182} x2={x + 112} y2={182} color={tone.body} width={3} />}
        <Label x={x} y={24} size={13} tone={fresh ? tone.sensed : tone.fault}>{fresh ? 'position is fresh' : 'position is out of date'}</Label>
        <Label x={x} y={46} size={13} tone={stopped ? c.ink : tone.fault}>{stopped ? 'base is stopped' : 'base is still rolling'}</Label>
        <Label x={x} y={266} size={13} tone={states.hold === 'running' ? tone.limit : tone.sensed}>{states.hold === 'running' ? 'held: probe does not move' : lowered === probeTicks ? 'probe is in the ground' : 'probe is moving down'}</Label>
      </>;
    }}
  </Drawing>;
}

export default function MissionLab() {
  const [fresh, setFresh] = useState(true);
  const [stopped, setStopped] = useState(true);
  const [run, setRun] = useState({ tick: 1, states: tickMission({ fresh: true, stopped: true, lowered: 0 }) });
  const { states, tick } = run;
  const stale = states.position !== (fresh ? 'success' : 'failure') || (fresh && states.base !== (stopped ? 'success' : 'failure'));
  return <Lab caption="Change a condition and then tick the tree. Nothing reacts until the next tick, because that is when the questions are asked again. This tree carries on as soon as both conditions are true. A latched hold would also wait for a person to confirm.">
    <StagePair>
      <PlotStage formula={`the tree at tick ${tick}`} status={stale ? 'changed since this tick' : undefined} tone="signal"><Tree states={states} /></PlotStage>
      <PlotStage formula="the rover"><ProbeView lowered={states.lowered} states={states} stopped={stopped} fresh={fresh} /></PlotStage>
    </StagePair>
    <ControlGroup title="Conditions">
      <ChipToggle label="Position is fresh" checked={fresh} onChange={setFresh} />
      <ChipToggle label="Base is stopped" checked={stopped} onChange={setStopped} />
    </ControlGroup>
    <div className="lab-playback"><span className="lab-playback-readout">{`Tick ${tick}`}</span><div className="lab-playback-buttons">
      <button type="button" onClick={() => setRun({ tick: 1, states: tickMission({ fresh, stopped, lowered: 0 }) })}>Start again</button>
      <button type="button" onClick={() => setRun({ tick: tick + 1, states: tickMission({ fresh, stopped, lowered: states.lowered }) })}>Tick the tree</button>
    </div></div>
    <Metrics items={[['Tree reports', states.root], ['Probe', `${states.lowered} of ${probeTicks} steps down`], ['Active branch', states.hold === 'running' ? 'Enter hold' : 'Sequence']]} />
  </Lab>;
}
