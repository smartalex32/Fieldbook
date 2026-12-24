import React, { useState } from 'react';
import { ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Ledger, Select } from '../../../components/lab/SystemPlot.jsx';
import { chargeLimitReference } from '../content/station-reference.js';
import { Lines, Note, Outcome, range, Speech, tone } from '../drawing.jsx';
import { Bench, rate, Result } from './bench.jsx';
import { auditClaims, facetWord, passages, retrievalCases, retrievalMetrics } from './evidence.js';

const cases = [
  ['standard', chargeLimitReference.id + ' · Limit, referral and probe'],
  ['weakCitation', 'Correct answer, weak citation'],
  ['missing', 'Unassessed relevance'],
  ['noResults', 'No retrieved passages'],
];

const slotHeight = 46;

function RankedList({ task, cutoff, result }) {
  const { relevant, ranked } = task;
  const label = range(4).map(index => ranked[index] ? `Rank ${index + 1}: ${passages[ranked[index]].source}` : `Rank ${index + 1}: empty`).join('. ');
  return <Drawing height={relevant ? 266 : 222} maxWidth={560} label={`${label}. The cutoff is after rank ${cutoff}.`}>
    {width => {
      const line = 24 + cutoff * slotHeight;
      const chip = (width - 24) / 2;
      return <>
        <rect x="4" y="20" width={width - 8} height={line - 20} rx="6" fill={tone.limit} fillOpacity=".09" />
        {range(4).map(index => {
          const page = passages[ranked[index]];
          const y = 26 + index * slotHeight;
          const inside = index < cutoff;
          const hit = relevant?.includes(ranked[index]);
          const colour = hit ? tone.truth : tone.plain;
          return <g key={index}>
            <Note x={20} y={y + 24} mono weight={700}>{index + 1}</Note>
            <rect x="36" y={y} width={width - 80} height="36" rx="5" fill={colour} fillOpacity={page ? inside ? 0.18 : 0.05 : 0} stroke={colour} strokeWidth={inside && page ? 2 : 1.3} strokeDasharray={inside && page ? undefined : '4 4'} />
            <Note x={46} y={y + 16} anchor="start" weight={700} halo="none">{page?.source ?? 'empty slot'}</Note>
            {page && <Note x={46} y={y + 31} anchor="start" weight={500} halo="none" tone={c.muted}>{page.status.toLowerCase()}</Note>}
            {inside && (relevant || !page ? <Outcome x={width - 24} y={y + 18} kind={hit ? 'pass' : 'fail'} /> : <Outcome x={width - 24} y={y + 18} kind="unknown" />)}
          </g>;
        })}
        <path d={`M4 ${line}H${width - 4}`} stroke={tone.limit} strokeWidth="2.8" />
        <Note x={8} y={14} anchor="start" weight={700}>search results, best first</Note>
        {relevant && <>
          <Note x={8} y={230} anchor="start" weight={700}>known relevant: {result.hits} of {result.known} reached</Note>
          {relevant.map((id, index) => {
            const reached = result.shown.includes(id);
            return <g key={id}><rect x={8 + index * (chip + 8)} y="238" width={chip} height="24" rx="5" fill={reached ? tone.truth : 'none'} fillOpacity=".2" stroke={reached ? tone.truth : tone.fail} strokeWidth="1.8" strokeDasharray={reached ? undefined : '4 4'} />
              <Note x={8 + index * (chip + 8) + chip / 2} y={255} halo="none">{passages[id].source}</Note></g>;
          })}
        </>}
      </>;
    }}
  </Drawing>;
}

const factKind = { True: 'pass', False: 'fail', Unknown: 'unknown' };
const factText = { True: 'fact is right', False: 'fact is wrong', Unknown: 'not settled' };
const facetName = { limit: 'limit', review: 'referral', probe: 'probe' };

function ClaimLinks({ audit }) {
  const { claims, requiredFacets } = audit;
  const rows = Math.max(1, claims.length);
  const height = 40 + rows * 66 + (requiredFacets.length ? 76 : 0);
  return <Drawing height={height} maxWidth={560} label={[...(claims.length ? claims.map(claim => `${claim.text} ${factText[claim.truth]}. ${claim.citation ? 'Cites ' + passages[claim.citation].source : 'No citation'}`) : ['The saved answer makes no claims']),
    ...(requiredFacets.length ? ['Parts the answer needs: ' + requiredFacets.map(([name, status]) => `${facetName[name]} ${facetWord[status]}`).join(', ')] : [])].join('. ')}>
    {width => {
      const claimWidth = Math.min(180, width * 0.54);
      const page = Math.min(130, width - claimWidth - 48);
      const left = width - page - 6;
      const facet = (width - 16 - (requiredFacets.length - 1) * 6) / requiredFacets.length;
      return <>
        <Note x={8} y={16} anchor="start" weight={700}>claim</Note><Note x={left + page / 2} y={16} weight={700}>cited page</Note>
        {claims.length === 0 && <Note x={width / 2} y={64} tone={c.muted}>the saved answer makes no claims</Note>}
        {claims.map((claim, index) => {
          const y = 28 + index * 66;
          const good = claim.supports.includes(claim.citation);
          return <g key={claim.facet}>
            <Speech x={6} y={y} w={claimWidth} lines={[claim.short]} />
            <Outcome x={17} y={y + 45} kind={factKind[claim.truth]} r={8} /><Note x={30} y={y + 50} anchor="start" tone={c.muted}>{factText[claim.truth]}</Note>
            {claim.citation && <><path d={`M${claimWidth + 8} ${y + 16}H${left - 2}`} stroke={good ? tone.truth : tone.fail} strokeWidth="2.2" strokeDasharray={good ? undefined : '5 4'} />
              {!good && <Cross x={(claimWidth + left + 6) / 2} y={y + 16} />}</>}
            <rect x={left} y={y} width={page} height="31" rx="4" fill={claim.citation ? good ? tone.truth : tone.plain : 'none'} fillOpacity=".14" stroke={good ? tone.truth : tone.plain} strokeWidth="1.6" strokeDasharray={claim.citation ? undefined : '4 4'} />
            <Note x={left + page / 2} y={y + 21} halo="none" tone={claim.citation ? c.ink : c.muted}>{claim.citation ? passages[claim.citation].source : 'none'}</Note>
            {claim.citation && <Note x={left + page / 2} y={y + 50} tone={good ? tone.truth : tone.fail}>{good ? 'backs it' : passages[claim.citation].status === 'Superseded' ? 'out of date' : 'off topic'}</Note>}
          </g>;
        })}
        {requiredFacets.length > 0 && <Note x={8} y={height - 62} anchor="start" weight={700}>parts the answer needs</Note>}
        {requiredFacets.map(([name, status], index) => {
          const x = 8 + index * (facet + 6);
          const good = status === 'Correct';
          const missing = status === 'Omitted';
          return <g key={name}><rect x={x} y={height - 52} width={facet} height="46" rx="5" fill={good ? tone.truth : 'none'} fillOpacity=".18" stroke={good ? tone.truth : tone.fail} strokeWidth="1.8" strokeDasharray={missing ? '4 4' : undefined} />
            {!missing && <Outcome x={x + 15} y={height - 29} kind={good ? 'pass' : 'fail'} r={8} />}
            <Lines x={x + (missing ? facet / 2 : 27)} y={height - 34} anchor={missing ? 'middle' : 'start'} lines={[facetName[name], facetWord[status]]} halo="none" /></g>;
        })}
      </>;
    }}
  </Drawing>;
}

function explain({ result, cutoff, audit, showClaims }) {
  const ranking = result.known === null ? 'Nobody has judged these passages for this question, so the ranking gets no score.'
    : result.returned === 0 ? `The search returned nothing. ${cutoff === 1 ? 'The single slot counts as a miss' : `All ${cutoff} slots count as misses`}, and the current limit stays out of reach.`
      : result.hits === 0 ? 'No relevant passage is above the line yet.'
        : result.hits === result.known ? `Every known relevant passage is within the first ${cutoff === 1 ? 'slot' : cutoff + ' slots'}.`
          : `One of the ${result.known} relevant passages is above the line. The other is still out of reach.`;
  if (!showClaims) return ranking;
  if (!audit.claims.length) return ranking + ' The saved answer makes no claims.';
  return `${ranking} The saved answer stays the same at every cutoff: ${audit.supported} of its ${audit.claims.length} ${audit.claims.length === 1 ? 'claim' : 'claims'} ${audit.supported === 1 ? 'is' : 'are'} backed by the evidence shown with it.`;
}

const withheld = 'Withheld · not judged';

export default function RetrievalLab({ initialCutoff = 3, showClaims = true }) {
  const [cutoff, setCutoff] = useState(initialCutoff);
  const [selected, setSelected] = useState('standard');
  const task = retrievalCases[selected];
  const result = retrievalMetrics(task.ranked, task.relevant, cutoff);
  const audit = auditClaims(task);
  const unassessed = result.known === null;
  return <Bench>
    <p>{task.id && <strong>{task.id} · </strong>}<strong>{task.prompt}</strong></p>
    <ControlGroup title="Choose a question">
      <Select name="Station question" options={showClaims ? cases : cases.filter(([id]) => id !== 'weakCitation')} value={selected} onChange={setSelected} />
    </ControlGroup>
    {showClaims && <PlotStage formula="saved answer, claim by claim" status={audit.required ? `${audit.facets} of ${audit.required} parts covered` : 'no reference yet'} tone={audit.required && audit.facets === audit.required ? 'success' : 'signal'}>
      <ClaimLinks audit={audit} />
    </PlotStage>}
    <ControlGroup title="Score the ranking">
      <Slider name="Rank cutoff" value={cutoff} min={1} max={4} format={value => value + (value === 1 ? ' slot' : ' slots')} onChange={setCutoff} />
    </ControlGroup>
    <PlotStage formula={`cutoff k = ${cutoff}`} status={unassessed ? 'not judged' : `${result.hits} ${result.hits === 1 ? 'hit' : 'hits'}`} tone={result.hits ? 'success' : 'signal'}>
      <RankedList task={task} cutoff={cutoff} result={result} />
    </PlotStage>
    <Result items={[
      ['Returned / slots', result.returned + '/' + cutoff],
      ['Precision at cutoff', unassessed ? withheld : rate(result.precision, result.hits, cutoff)],
      ['Recall at cutoff', unassessed ? withheld : rate(result.recall, result.hits, result.known)],
      ['Reciprocal rank', unassessed ? withheld : result.reciprocalRank === null ? 'Undefined' : result.reciprocalRank.toFixed(3)],
      ...(showClaims ? [
        ['Factual accuracy', rate(audit.factualAccuracy, audit.confirmed, audit.resolved)],
        ['Unresolved facts', audit.claims.length - audit.resolved],
        ['Claim support', rate(audit.groundedRate, audit.supported, audit.claims.length)],
        ['Citation accuracy', rate(audit.citationAccuracy, audit.correct, audit.cited)],
        ['Required facets covered', rate(audit.facetCoverage, audit.facets, audit.required)],
      ] : []),
    ]}>{explain({ result, cutoff, audit, showClaims })}</Result>
    {task.ranked.length > 0 && <Ledger label="Read the passages" columns={['Passage', 'Status', 'Text']} rows={task.ranked.map(id => [passages[id].source, passages[id].status, passages[id].excerpt])} />}
    {showClaims && audit.claims.length > 0 && <Ledger label="Read the claims" columns={['Claim', 'Fact check', 'Presented evidence', 'Citation']}
      rows={audit.claims.map(claim => [claim.text, claim.truth, claim.label, claim.citation ? passages[claim.citation].source : 'Absent'])} />}
    {showClaims && audit.required > 0 && <Ledger label="Read the required parts" columns={['Part', 'Correct answer', 'In the saved answer']}
      rows={audit.requiredFacets.map(([name, status]) => [chargeLimitReference.facets[name].label, chargeLimitReference.facets[name].answer, status])} />}
  </Bench>;
}
