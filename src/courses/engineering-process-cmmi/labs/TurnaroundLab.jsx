import React, { useState } from 'react';
import { c, Drawing, Guide, Mark, MixBlocks, Note, Pick, PlotStage, ProjectLab, Requests, ScrollableTable, StagePair, tone, work } from './parts.jsx';
import { cohorts, summarizeCohort } from './turnaround-model.js';

const percent = value => value === null ? 'Unavailable' : (value * 100).toFixed(1) + '%';
const reportRate = (count, total, rate) => `${count}/${total} · ${percent(rate)}`;

function measures(cohort) {
  const summary = summarizeCohort(cohort);
  return {
    routine: reportRate(cohort.routine.onTime, cohort.routine.eligible, summary.routineRate),
    elevated: reportRate(cohort.elevated.onTime, cohort.elevated.eligible, summary.elevatedRate),
    pooled: reportRate(summary.onTime, summary.total, summary.pooledRate),
    fixed: percent(summary.fixedMixRate),
    rework: reportRate(cohort.rework, summary.total, summary.reworkRate),
  };
}

const baseline = measures(cohorts.baseline);
const metrics = [
  ['Routine on time', 'routine'],
  ['Elevated on time', 'elevated'],
  ['Pooled on time', 'pooled'],
  ['At baseline mix', 'fixed'],
  ['Seven-day rework', 'rework'],
];
const say = {
  mix: 'The pooled rate rises. The group rates and the baseline-mix comparison stay fixed.',
  pilot: 'Both group rates rise. Rework increases from 3 to 4 requests and crosses the trial ceiling of 10%.',
};

function Blocks({ cohort, title }) {
  const { routineRate, elevatedRate, pooledRate, total } = summarizeCohort(cohort);
  const share = cohort.routine.eligible / total;
  return <PlotStage formula={title} status={percent(pooledRate)}>
    <Drawing height={206} label={`${title}. Routine ${cohort.routine.onTime} of ${cohort.routine.eligible} on time. Elevated ${cohort.elevated.onTime} of ${cohort.elevated.eligible} on time. Together ${percent(pooledRate)}.`}>{width => {
      const [x, w, y, h] = [46, width - 60, 14, 136];
      const middles = [x + w * share / 2, x + w * (1 + share) / 2];
      return <>{[0, 50, 100].map(at => <Note key={at} x={x - 7} y={y + h - h * at / 100 + 5} anchor="end" mono>{at + '%'}</Note>)}<MixBlocks {...{ x, y, w, h, share }} routine={routineRate} elevated={elevatedRate} />
        {[[cohort.routine, work.routine], [cohort.elevated, work.elevated]].map(([group, color], index) => <g key={color}><Mark x={middles[index]} y={y + h - 12} halo="none">{`${group.onTime}/${group.eligible}`}</Mark><Mark x={middles[index]} y={y + h + 20} color={color}>{index ? 'elevated' : 'routine'}</Mark></g>)}
        <Guide d={`M${x} ${y + h * (1 - pooledRate)}H${x + w}`} color={tone.fault} width={2.8} /><Note x={x + w / 2} y={y + h + 42}>width: number of requests</Note></>;
    }}</Drawing>
  </PlotStage>;
}

export default function TurnaroundLab() {
  const [scenario, setScenario] = useState('mix');
  const cohort = cohorts[scenario];
  const comparison = measures(cohort);
  const summary = summarizeCohort(cohort);
  const base = summarizeCohort(cohorts.baseline);

  return <div className="process-lab"><ProjectLab
    result={scenario === 'mix' ? 'Nobody got faster. More of the requests were easy ones.' : 'Both kinds of request got faster, and one more of them had to be done again.'}
    items={[['Baseline pooled', baseline.pooled], [`${cohort.label} pooled`, comparison.pooled], [`${cohort.label} at baseline mix`, comparison.fixed]]}
    caption="On time means released within 24 hours of being ready. Every request here was finished and then watched for seven days. Tarn decided before the pilot that at most 10% may need rework, which is 3 of 30. The counts are invented, and they do not prove that the pilot caused the change.">
    <StagePair><Blocks cohort={cohorts.baseline} title="Baseline" /><Blocks cohort={cohort} title={cohort.label} /></StagePair>
    <PlotStage formula="Give both the baseline mix" status={percent(summary.fixedMixRate)}>
      <Drawing height={104} label={`With one third routine work, the baseline reaches ${percent(base.fixedMixRate)} and ${cohort.label.toLowerCase()} ${percent(summary.fixedMixRate)}.`}>{width => { const scale = (width - 100) / 100; return [[base, 'baseline', c.axis], [summary, scenario === 'mix' ? 'mix only' : 'pilot', tone.proof]].map(([item, name, color], index) => { const y = 14 + index * 44; const end = 84 + item.fixedMixRate * 100 * scale; return <g key={name}><Mark x={10} y={y + 20} anchor="start">{name}</Mark><rect x="84" y={y} width={100 * scale} height="30" fill="none" stroke={c.line} /><rect x="84" y={y} width={end - 84} height="30" fill={color} fillOpacity=".3" stroke={color} strokeWidth="1.8" /><Mark x={end - 8} y={y + 20} anchor="end" mono halo="none">{percent(item.fixedMixRate)}</Mark></g>; }); }}</Drawing>
    </PlotStage>
    <PlotStage formula="Sent back within seven days" status={`${cohort.rework} of 30`} tone={cohort.rework > 3 ? 'warning' : 'primary'}>
      <Drawing height={112} label={`Baseline: ${cohorts.baseline.rework} of 30 needed rework. ${cohort.label}: ${cohort.rework} of 30. The trial allows 3.`}>{width => [[cohorts.baseline.rework, 'baseline'], [cohort.rework, scenario === 'mix' ? 'mix only' : 'pilot']].map(([count, name], index) => { const x = index * width / 2 + 12; return <g key={name}><Mark x={x} y={20} anchor="start">{name}</Mark><Requests x={x} y={30} count={30} on={count} size={Math.min(13, (width / 2 - 24) / 10 - 2)} gap={2} color={count > 3 ? tone.fault : tone.limit} /><Note x={x} y={96} anchor="start">{count > 3 ? 'over the limit of 3' : 'within the limit'}</Note></g>; })}</Drawing>
    </PlotStage>
    <div className="process-controls"><Pick name="Comparison cohort" value={scenario} options={[['mix', 'Mix only'], ['pilot', cohorts.pilot.label]]} onChange={setScenario} /></div>
    <ScrollableTable label="Turnaround comparison">
      <thead><tr><th scope="col">Measure</th><th scope="col">Baseline</th><th scope="col">{cohort.label}</th></tr></thead>
      <tbody>{metrics.map(([label, key]) => <tr key={key}>
        <th scope="row">{label}</th><td>{baseline[key]}</td><td>{comparison[key]}</td>
      </tr>)}</tbody>
    </ScrollableTable>
    <p className="process-result" role="status">{say[scenario]}</p>
  </ProjectLab></div>;
}
