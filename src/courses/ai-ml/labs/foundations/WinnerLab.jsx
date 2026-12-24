import React, { useMemo, useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage } from '../../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../../components/lab/PlotKit.jsx';
import { Arrow, c, Drawing, Label, Wire } from '../../../../components/lab/SystemFigure.jsx';
import { tone } from '../../drawing.jsx';
import { MlLab, percent } from '../parts.jsx';
import { trueAccuracy, winnerStudy } from './selection-models.js';

function ScoreStack({ study, retest }) {
  const { scores, winner, fresh } = study;
  return <Drawing height={284} maxWidth={620} label={`${scores.length} candidates scored on the same validation cases. All have a true accuracy of 80%. The winner scored ${percent(scores[winner], 1)}${retest ? ` and then ${percent(fresh, 1)} on new cases` : ''}.`}>
    {width => {
      const px = value => 18 + (value - 0.5) * (width - 36) / 0.5;
      const base = 206;
      const slot = Math.max(12, (width - 36) / 50);
      const column = score => Math.round(px(score) / slot);
      const heights = {};
      scores.forEach(score => { heights[column(score)] = (heights[column(score)] ?? 0) + 1; });
      const rise = Math.min(11, (base - 48) / Math.max(...Object.values(heights)));
      const stacked = {};
      const order = scores.map((score, index) => ({ score, index })).sort((a, b) => Number(a.index === winner) - Number(b.index === winner));
      return <>
        <Wire d={`M${px(trueAccuracy)} 34V${base}`} tone={tone.check} width={3} dash="7 4" />
        <Label x={px(trueAccuracy)} y={24} size={13} tone={tone.check}>true accuracy of every one</Label>
        <Wire d={`M${px(0.5)} ${base}H${px(1)}`} />
        {(width > 420 ? [0.5, 0.6, 0.7, 0.8, 0.9, 1] : [0.5, 0.65, 0.8, 1]).map(value => <Label key={value} x={px(value)} y={base + 18} size={13} mono tone={c.muted} anchor={value === 0.5 ? 'start' : value === 1 ? 'end' : 'middle'}>{percent(value)}</Label>)}
        {order.map(({ score, index }) => {
          stacked[column(score)] = (stacked[column(score)] ?? 0) + 1;
          const y = base - stacked[column(score)] * rise + rise / 2 - 2;
          return index === winner
            ? <circle key={index} cx={px(score)} cy={y - 2} r="8" fill={tone.model} stroke={c.plot} strokeWidth="2" />
            : <circle key={index} cx={px(score)} cy={y} r="4.6" fill={tone.data} fillOpacity=".7" stroke={c.plot} />;
        })}
        <Label x={18} y={256} anchor="start" size={13} tone={c.muted}>{retest ? 'winner on new cases' : 'score on the validation cases'}</Label>
        {retest && <>
          {Math.abs(scores[winner] - fresh) > 0.012 && <Arrow x1={px(scores[winner])} y1={268} x2={px(fresh) + (fresh < scores[winner] ? 9 : -9)} y2={268} color={tone.model} width={2.4} />}
          <circle cx={px(fresh)} cy="268" r="7" fill={tone.check} stroke={c.plot} strokeWidth="2" />
        </>}
      </>;
    }}
  </Drawing>;
}

export default function WinnerLab() {
  const [candidates, setCandidates] = useState(20);
  const [cases, setCases] = useState(100);
  const [retest, setRetest] = useState(false);
  const study = useMemo(() => winnerStudy(candidates, cases), [candidates, cases]);
  const best = study.scores[study.winner];
  const tied = study.scores.filter(score => score === best).length > 1;
  return <MlLab
    message={candidates === 1 ? 'With one candidate there is no choice to make, so its score is noisy but fair on average.'
      : `The winner scored ${percent(best, 1)}, but it is no better than the rest. It was ${tied ? 'one of the luckiest' : 'the luckiest'} of ${candidates}.`}
    metrics={[
      ['Winning validation score', percent(best, 1)],
      ['Its true accuracy', percent(trueAccuracy)],
      ['Average winner over 120 repeats', percent(study.averageWinner, 1)],
      ['Winner on new cases', retest ? percent(study.fresh, 1) : 'not tested'],
    ]}
    caption="Every candidate is right on each case with the same 80% chance, so all the differences here are luck. The search shown was chosen because its winner is typical. Scores are drawn independently. Real candidates share cases and features, which usually makes the effect smaller.">
    <PlotStage formula="pick the best of equals" status={`${candidates} tried`} tone="signal"><ScoreStack study={study} retest={retest} /></PlotStage>
    <Legend items={[['One candidate', tone.data, 'marker'], ['Chosen winner', tone.model, 'marker'], ['True or fresh accuracy', tone.check, 'marker']]} />
    <ControlGroup title="Search">
      <Slider name="Candidates tried" value={candidates} min={1} max={40} onChange={setCandidates} />
      <Slider name="Validation cases" value={cases} min={20} max={1000} step={20} onChange={setCases} />
    </ControlGroup>
    <ChipToggle label="Score the winner on new cases" checked={retest} onChange={setRetest} />
  </MlLab>;
}
