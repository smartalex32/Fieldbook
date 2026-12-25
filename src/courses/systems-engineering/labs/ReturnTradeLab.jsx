import React, { useState } from 'react';
import { Bar, c, ChipToggle, ControlGroup, Drawing, FigurePlot, Guide, Key, Legend, Mark, PlotStage, ProjectLab, Slider, StagePair, Status, tone } from '../../../components/lab/ProjectLab.jsx';
import { outageTarget, rankReturnOptions, returnOptions } from './models.js';

const look = { kiosk: { color: tone.need, dash: undefined }, branch: { color: tone.work, dash: '7 4' } };
const surveyed = returnOptions.map(option => option.id === 'branch' ? { ...option, capacity: 119 } : option);

export default function ReturnTradeLab() {
  const [recovery, setRecovery] = useState(50);
  const [survey, setSurvey] = useState(false);
  const options = survey ? surveyed : returnOptions;
  const { results, leaders } = rankReturnOptions(recovery, outageTarget, options);
  const ranked = results.filter(({ score }) => score !== null);
  const names = leaders.map(id => results.find(option => option.id === id).name);
  const [first, second] = [...ranked].sort((a, b) => b.score - a.score);
  const result = ranked.length === 1 ? `${first.name} is the only design with enough room, so there is nothing to rank.`
    : names.length === 2 ? `${names.join(' and ')} tie at ${first.score.toFixed(2)} points.`
      : `${first.name} leads by ${(first.score - second.score).toFixed(2)} points at this weight.`;
  return <ProjectLab result={result}
    items={[['Maintainability weight', `${100 - recovery}%`], ...results.map(({ name, score }) => [name, score === null ? 'Not ranked' : `${score.toFixed(2)} points`])]}
    caption="Capacities and ratings are example values. The ratings stay fixed. A design that is too small is never scored, however easy it is to run. The winner still needs an integrated test.">
    <StagePair>
      <PlotStage formula="First: is there enough room?">
        <Drawing height={230} maxWidth={440} label={`Estimated outage capacity: ${results.map(({ name, capacity }) => `${name} ${capacity}`).join(', ')}. The requirement is ${outageTarget}.`}>{width => {
          const at = index => width * (index + 0.5) / 3;
          return <><path d={`M10 176H${width - 10}`} stroke={c.axis} strokeWidth="1.8" />
            {results.map(({ id, name, capacity, score }, index) => <g key={id}><Bar x={at(index)} base={176} w={Math.min(60, width / 5)} h={capacity * 0.7} color={score === null ? tone.fault : tone.proof} text={capacity} name={name.split(' ')[0]} /><Status x={at(index)} y={211} is={score === null ? 'no' : 'yes'} /></g>)}
            <Guide d={`M10 ${176 - outageTarget * 0.7}H${width - 10}`} color={tone.limit} width={2.4} /><Mark x={12} y={176 - outageTarget * 0.7 - 8} anchor="start" color={tone.limit}>needs 120</Mark></>;
        }}</Drawing>
      </PlotStage>
      <PlotStage formula="Then: which do we prefer?" status={names.length === 2 ? 'tie' : first.name}>
        <Drawing height={230} maxWidth={440} label={`Weighted scores against recovery weight. At ${recovery} percent: ${ranked.map(({ name, score }) => `${name} ${score.toFixed(2)}`).join(', ')}.`}>{width =>
          <FigurePlot x={36} y={32} w={width - 58} h={148} xDomain={[-4, 100]} yDomain={[0, 5]} xTicks={[0, 25, 50, 75, 100]} yTicks={[0, 1, 2, 3, 4, 5]} xLabel="recovery weight, %" yLabel="score">{(px, py) => <>
            {ranked.map(({ id, recovery: r, maintenance: m, score }) => <g key={id}><path d={`M${px(0)} ${py(m)}L${px(100)} ${py(r)}`} stroke={look[id].color} strokeWidth="2.6" strokeDasharray={look[id].dash} /><circle cx={px(recovery)} cy={py(score)} r="5.5" fill={look[id].color} /></g>)}
            <Guide d={`M${px(recovery)} ${py(0)}V${py(5)}`} color={c.ink} />
          </>}</FigurePlot>}</Drawing>
        <Key><Legend items={ranked.map(({ id, name }) => [name, look[id].color, look[id].dash ? 'dashed' : 'solid'])} /></Key>
      </PlotStage>
    </StagePair>
    <ControlGroup title="Decision inputs">
      <Slider name="Recovery weight" value={recovery} min={0} max={100} format={value => value + '%'} onChange={setRecovery} />
      <ChipToggle label="A survey finds room for only 119 at the branch" checked={survey} onChange={setSurvey} />
    </ControlGroup>
  </ProjectLab>;
}
