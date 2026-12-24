import React, { useState } from 'react';
import { closeLoop, largestError, loopSteps, trueLoop, walk } from './loop.js';
import { c, ControlGroup, Drawing, inUnit, Lab, Legend, linePath, Metrics, PlotStage, Segmented, Slider, tone } from './LabParts.jsx';

const matches = { none: 0, start: loopSteps, wrong: loopSteps / 2 };

/** Wall pieces seen 0.6 m to the right of each step, drawn from the poses that saw them. */
const walls = points => points.slice(1).map(([x, y], index) => {
  const [px, py] = points[index];
  const length = Math.hypot(x - px, y - py) || 1;
  const [dx, dy] = [(y - py) / length * 0.6, -(x - px) / length * 0.6];
  return [[px + dx, py + dy], [x + dx, y + dy]];
});

function MapView({ points, match }) {
  return <Drawing height={width => Math.min(width, 380)} maxWidth={560} label={`Path of ${loopSteps} steps and the walls seen from it. The end of the path is ${inUnit('m')(Math.hypot(...points.at(-1)))} from the start.`}>
    {(width, height) => {
      const s = Math.min(width, height) / 7.4;
      const px = value => width / 2 + (value - 1.8) * s;
      const py = value => height / 2 - (value - 1.9) * s;
      const end = points.at(-1);
      const tied = match ? points[match] : null;
      return <>
        <path d={linePath(trueLoop(), px, py)} fill="none" stroke={tone.world} strokeWidth="1.8" strokeDasharray="3 4" />
        {walls(points).map((piece, index) => <path key={index} d={linePath(piece, px, py)} stroke={tone.world} strokeWidth="6" strokeLinecap="round" />)}
        <path d={linePath(points, px, py)} fill="none" stroke={tone.sensed} strokeWidth="2.6" />
        {points.map(([x, y], index) => <circle key={index} cx={px(x)} cy={py(y)} r="3.6" fill={tone.sensed} />)}
        <circle cx={px(0)} cy={py(0)} r="8" fill={c.plot} stroke={tone.body} strokeWidth="2.6" />
        <circle cx={px(end[0])} cy={py(end[1])} r="5.5" fill={tone.body} stroke={c.plot} strokeWidth="1.6" />
        {tied && <circle cx={px(tied[0])} cy={py(tied[1])} r="12" fill="none" stroke={tone.wanted} strokeWidth="2.6" strokeDasharray="4 3" />}
      </>;
    }}
  </Drawing>;
}

export default function LoopLab() {
  const [bias, setBias] = useState(1.5);
  const [choice, setChoice] = useState('none');
  const measured = walk(bias);
  const points = closeLoop(bias, matches[choice]);
  const badge = { none: ['no revisit used', 'primary'], start: ['loop closed', 'success'], wrong: ['two places joined by mistake', 'danger'] }[choice];
  return <Lab caption="The rover drives round a 4 m square and draws the outer wall as it goes. The dotted square is the real path. Try all three choices. A correct match pulls the whole map into place, and a wrong one folds it.">
    <PlotStage formula="path and map together" status={badge[0]} tone={badge[1]}><MapView points={points} match={matches[choice]} /></PlotStage>
    <Legend items={[['Estimated path', tone.sensed], ['Wall drawn from that path', tone.world], ['Start (ring) and end (dot)', tone.body], ['Pose tied to the start', tone.wanted, 'dashed']]} />
    <Segmented label="Which pose is matched to the start?" value={choice} onChange={setChoice} options={[['none', 'None'], ['start', 'The last pose'], ['wrong', 'Far corner']]} />
    <ControlGroup title="Drift">
      <Slider name="Unnoticed turn per metre" value={bias} min={0} max={3} step={0.25} onChange={setBias} format={inUnit('°')} />
    </ControlGroup>
    <Metrics items={[['Gap before matching', inUnit('m')(Math.hypot(...measured.at(-1)))], ['Gap between start and end now', inUnit('m')(Math.hypot(...points.at(-1)))], ['Largest position error now', inUnit('m')(largestError(points))]]} />
  </Lab>;
}
