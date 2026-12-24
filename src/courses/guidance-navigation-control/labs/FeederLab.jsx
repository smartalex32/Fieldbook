import React, { useState } from 'react';
import { feederPlans } from './plants.js';
import { c, ControlGroup, Curve, Drawing, FigurePlot, inUnit, Lab, Legend, Metrics, PlotStage, Slider, Target, tone } from './LabParts.jsx';

const speeds = [0, 0.2, 0.4, 0.6, 0.8, 1, 1.2];
const most = 6;
const neat = value => Number(value.toFixed(6));

function Fan({ track, plans, best, goal, horizon }) {
  const tick = track.length - 1;
  const position = track.at(-1);
  const top = Math.max(2.6, goal + 0.3);
  const edges = new Map();
  for (const { plan, allowed } of plans) {
    let at = position;
    plan.forEach((speed, k) => {
      const next = neat(at + speed);
      if (at >= top) return;
      // A line that leaves the chart stops at its top edge.
      const share = next > top ? (top - at) / speed : 1;
      const key = `${k} ${at} ${next}`;
      edges.set(key, { points: [[tick + k, at], [tick + k + share, Math.min(next, top)]], allowed: allowed || edges.get(key)?.allowed });
      at = next;
    });
  }
  const route = [[tick, position]];
  best?.plan.forEach((speed, k) => route.push([tick + k + 1, route.at(-1)[1] + speed]));
  return <Drawing height={320} maxWidth={620} label={`Feeder at ${position.toFixed(2)} metres after ${tick} moves, with possible plans for the next ${horizon} moves.`}>
    {width => <FigurePlot x={48} y={32} w={width - 70} h={236} xDomain={[0, most + 3]} yDomain={[-0.15, top]} xTicks={[0, 3, 6, 9]} yTicks={[0, 1, 2]} yLabel="Feeder position (m)" xLabel="Time (s)">{(px, py) => <>
      <line x1={px(0)} x2={px(most + 3)} y1={py(goal)} y2={py(goal)} stroke={tone.wanted} strokeWidth="1.8" strokeDasharray="5 4" />
      {[...edges.values()].filter(edge => edge.allowed).map((edge, i) => <Curve key={i} points={edge.points} px={px} py={py} tone={tone.world} width={1.3} />)}
      {best && <><Curve points={route} px={px} py={py} tone={tone.wanted} width={3} dash="7 5" /><Curve points={route.slice(0, 2)} px={px} py={py} tone={tone.wanted} width={6} /></>}
      <Curve points={track.map((value, k) => [k, value])} px={px} py={py} width={3.2} />
      {track.map((value, k) => <circle key={k} cx={px(k)} cy={py(value)} r="5" fill={c.plot} stroke={tone.body} strokeWidth="2.6" />)}
      <Target x={px(tick + horizon)} y={py(goal)} r={6} />
    </>}</FigurePlot>}
  </Drawing>;
}

export default function FeederLab() {
  const [goal, setGoal] = useState(1.2);
  const [cap, setCap] = useState(0.6);
  const [horizon, setHorizon] = useState(2);
  const [slip, setSlip] = useState(25);
  const [track, setTrack] = useState([0]);
  const position = track.at(-1);
  const plans = feederPlans({ position, goal, speeds, cap, steps: horizon });
  const best = plans.find(plan => plan.allowed);
  const short = Math.sqrt(best.cost);
  const beyond = position + cap * horizon < goal - 1e-9;
  const verdict = beyond ? 'goal is beyond this plan' : short > 0.001 ? `closest listed speeds miss by ${short.toFixed(2)} m` : 'plan reaches the goal';
  const done = track.length > most;
  const move = () => setTrack(old => [...old, neat(old.at(-1) + best.plan[0] * (1 - slip / 100))]);
  const change = set => value => { set(value); setTrack([0]); };
  return <Lab caption="The thin lines are all the moves the speed cap allows. The dashed line is the cheapest plan and its thick part is the only move that is used. The belt slips, so each move falls short, and the next plan starts from where the feeder really is. Changing a setting starts the run again.">
    <PlotStage formula="plan, move once, plan again" status={verdict} tone={beyond ? 'signal' : 'success'}><Fan {...{ track, plans, best, goal, horizon }} /></PlotStage>
    <div className="lab-playback"><span className="lab-playback-readout">{`${track.length - 1} of ${most} moves`}</span><div className="lab-playback-buttons">
      <button type="button" onClick={() => setTrack([0])}>Start again</button>
      <button type="button" disabled={done} onClick={move}>Make the first move</button>
    </div></div>
    <Legend items={[['Moves made', tone.body], ['Chosen plan and goal', tone.wanted, 'dashed'], ['Other allowed moves', tone.world]]} />
    <ControlGroup title="Feeder">
      <Slider name="Goal" value={goal} min={0.6} max={2.4} step={0.2} onChange={change(setGoal)} format={inUnit('m', 1)} />
      <Slider name="Speed cap" value={cap} min={0.2} max={1.2} step={0.2} onChange={change(setCap)} format={inUnit('m/s', 1)} />
      <Slider name="Moves planned ahead" value={horizon} min={1} max={3} onChange={change(setHorizon)} format={String} />
      <Slider name="Belt slip" value={slip} min={0} max={50} step={5} onChange={change(setSlip)} format={value => `${value}%`} />
    </ControlGroup>
    <Metrics items={[['Measured position', inUnit('m')(position)], ['Speeds in the plan', best.plan.map(value => value.toFixed(1)).join(', ') + ' m/s'], ['Used now', inUnit('m/s', 1)(best.plan[0])], ['Plan misses the goal by', inUnit('m')(short)]]} />
  </Lab>;
}
