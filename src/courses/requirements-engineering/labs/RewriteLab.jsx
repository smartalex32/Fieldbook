import React, { useState } from 'react';
import { c, ControlGroup, Drawing, Guide, Label, Mark, Note, plural, PlotStage, ProjectLab, Segmented, show, Span, tone } from './parts.jsx';
import { markWords, readSentence, reviewDraft, rewriteCases } from './models.js';

/** Words placed on lines of at most `limit` characters. A longer word is cut to one line. */
function wrapWords(words, limit) {
  const lines = [[]];
  let used = 0;
  for (const { word, vague } of words) {
    const text = word.length > limit ? word.slice(0, limit - 1) + '…' : word;
    if (used && used + 1 + text.length > limit) { lines.push([]); used = 0; }
    lines.at(-1).push({ text, vague, at: used ? used + 1 : 0 });
    used += (used ? 1 : 0) + text.length;
  }
  return lines;
}

function Meaning({ y, width, caseId, limitSeconds, opening }) {
  const [left, right] = [22, width - 22];
  const at = share => left + (right - left) * share;
  const axis = <path d={`M${left} ${y + 34}H${right}`} stroke={c.axis} strokeWidth="1.8" />;
  if (caseId === 'timing') return <>{axis}<circle cx={at(0.08)} cy={y + 34} r="5" fill={tone.work} /><Note x={at(0.08)} y={y + 56} anchor="start">start</Note>
    {limitSeconds === null ? <><Guide d={`M${at(0.08)} ${y + 20}H${right}`} color={tone.fault} width={2.4} /><Mark x={at(0.5)} y={y + 9} color={tone.fault}>no limit: any delay passes</Mark></>
      : <><Span x1={at(0.08)} y1={y + 20} x2={at(0.7)} y2={y + 20} color={tone.proof} /><Guide d={`M${at(0.7)} ${y + 12}V${y + 44}`} color={tone.limit} width={2.4} /><Mark x={at(0.39)} y={y + 9} color={tone.proof}>{limitSeconds < 1 ? `${show(limitSeconds * 1000, 0)} ms` : `${show(limitSeconds, limitSeconds % 1 ? 1 : 0)} s`}</Mark><Note x={at(0.85)} y={y + 24}>late</Note></>}</>;
  return <>{axis}{opening === 'while'
    ? <><rect x={at(0.25)} y={y + 14} width={at(0.8) - at(0.25)} height="20" fill={tone.proof} fillOpacity=".28" stroke={tone.proof} strokeWidth="1.8" /><Mark x={at(0.525)} y={y + 6} color={tone.proof}>holds the whole time</Mark></>
    : opening === 'when' ? <><path d={`M${at(0.25)} ${y + 6}V${y + 34}`} stroke={tone.limit} strokeWidth="3.4" /><Mark x={at(0.25) + 10} y={y + 14} anchor="start" color={tone.limit}>one moment, then nothing</Mark></>
      : <Mark x={at(0.5)} y={y + 14} color={tone.fault}>no opening: when does it apply?</Mark>}
  <Note x={at(0.25)} y={y + 56}>turns stale</Note><Note x={at(0.8)} y={y + 56}>new reading</Note></>;
}

export default function RewriteLab({ initialCase = 'timing' }) {
  const [caseId, setCaseId] = useState(initialCase);
  const [draft, setDraft] = useState(rewriteCases[initialCase].draft);
  const exercise = rewriteCases[caseId];
  const prompts = reviewDraft(draft, caseId);
  const words = markWords(draft);
  const vague = words.filter(word => word.vague).length;
  const choose = id => { setCaseId(id); setDraft(rewriteCases[id].draft); };
  return <ProjectLab
    result={!words.length ? prompts[0] : prompts.length ? `${plural(prompts.length, 'thing')} to look at in this sentence.` : 'Nothing on the list was found. Now ask the operator whether the promise is the right one.'}
    items={[['Vague words found', String(vague)], ['Reviewer’s prompts', String(prompts.length)]]}
    caption="The lab looks for a short list of words and patterns. It can miss a real fault or mark a good word. It cannot tell whether the limit is the right one.">
    <PlotStage formula="What a reader can take from the sentence" status={prompts.length ? undefined : 'nothing flagged'}>
      <Drawing height={width => 44 + Math.max(1, wrapWords(words, Math.floor((width - 28) / 8.8)).length) * 24 + 70} maxWidth={620} label={`Draft: ${draft.trim() || 'empty'}. ${vague ? `Marked as vague: ${words.filter(word => word.vague).map(({ word }) => word).join(', ')}.` : 'No word is marked as vague.'}`}>{width => {
        const lines = wrapWords(words, Math.floor((width - 28) / 8.8));
        const bottom = 20 + Math.max(1, lines.length) * 24;
        return <>{!words.length && <Note x={14} y={30} anchor="start">Write a sentence below.</Note>}
          {lines.map((line, row) => line.map(({ text, vague: weak, at }, index) => <g key={row + '-' + index}>{weak && <rect x={12 + at * 8.6} y={13 + row * 24} width={text.length * 8.6 + 4} height="22" rx="4" fill={tone.fault} fillOpacity=".16" stroke={tone.fault} strokeWidth="1.6" />}<Label x={14 + at * 8.6} y={30 + row * 24} anchor="start" mono size={14} halo="none">{text}</Label></g>))}
          <Meaning y={bottom + 24} width={width} caseId={caseId} {...readSentence(draft)} /></>;
      }}</Drawing>
    </PlotStage>
    {prompts.length > 0 && <ul className="project-prompts">{prompts.map(prompt => <li key={prompt}>{prompt}</li>)}</ul>}
    <ControlGroup title="Your sentence">
      <Segmented label="Kind of requirement" value={caseId} onChange={choose} options={Object.entries(rewriteCases).map(([id, { title }]) => [id, title])} />
      <label className="project-text">Draft requirement<textarea maxLength={260} value={draft} onChange={event => setDraft(event.target.value)} /></label>
      <button type="button" className="button" disabled={draft === exercise.draft} onClick={() => setDraft(exercise.draft)}>Back to the first draft</button>
      <button type="button" className="button" disabled={draft === exercise.reference} onClick={() => setDraft(exercise.reference)}>Show a worked rewrite</button>
    </ControlGroup>
    {draft === exercise.reference && <p className="lab-caption">{exercise.review}</p>}
  </ProjectLab>;
}
