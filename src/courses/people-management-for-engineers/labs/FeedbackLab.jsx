import React, { useState } from 'react';
import { handoffs } from '../content/alder.js';
import { c, Colleague, ControlGroup, Cross, Drawing, Lab, Link, Mark, PlotStage, Select, Sheet, Tick, tone, Unknown } from './LabParts.jsx';
import { feedbackCase, openingParts } from './feedback-model.js';
import './case-controls.css';

const verdicts = {
  seen: ['anyone can check it', tone.team], unknown: ['no record says so', tone.open], wrong: ['the record says otherwise', tone.short],
  guess: ['a guess about a motive', tone.short], asked: ['still to be answered', tone.open], answered: ['answered on day 6', tone.team],
};

export default function FeedbackLab() {
  const [opening, setOpening] = useState('assumption');
  const [alternateFound, setAlternateFound] = useState(false);
  const result = feedbackCase(opening, alternateFound);
  const parts = openingParts(opening, alternateFound);
  const weak = parts.filter(([, verdict]) => verdict === 'unknown' || verdict === 'wrong' || verdict === 'guess').length;

  return <Lab caption="Each line is one part of what Mira says, set against the record. The case shows what the evidence supports. It does not predict how a colleague will react.">
    <p>In this fictional one-on-one, Mira can agree work support. Inez owns technical acceptance. {handoffs.expectation}</p>
    <PlotStage formula="What the opening claims" status={weak ? `${weak} ${weak === 1 ? 'part goes' : 'parts go'} beyond the record` : 'the record supports it'} tone={weak ? 'danger' : 'primary'}><Drawing height={252} maxWidth={560} label={parts.map(([text, verdict]) => `${text}: ${verdicts[verdict][0]}`).join('; ')}>{width => { const half = width / 2; return <>
      <Colleague x={28} y={32} tone={tone.manager} />{parts.map(([text, verdict], k) => { const [note, color] = verdicts[verdict]; const y = 14 + k * 44; return <g key={text}><rect x="54" y={y} width={width - 62} height="38" rx="6" fill={color} fillOpacity=".1" stroke={color} strokeWidth="1.7" strokeDasharray={verdict === 'unknown' || verdict === 'asked' ? '5 3' : undefined} /><Mark x={64} y={y + 16} anchor="start">{'“' + text + '”'}</Mark><Mark x={64} y={y + 32} anchor="start" color={color}>{note}</Mark>{verdict === 'seen' || verdict === 'answered' ? <Tick x={width - 26} y={y + 19} size={7} /> : verdict === 'wrong' ? <Cross x={width - 26} y={y + 19} /> : <Unknown x={width - 26} y={y + 19} r={10} />}</g>; })}
      <Mark x={14} y={164} anchor="start" color={c.muted}>the records</Mark><Sheet x={half - 116} y={174} w={104} h={66} title="day 5, B" tone={tone.record}><Link x={half - 64} y={218} missing /></Sheet><Sheet x={half + 12} y={174} w={104} h={66} title="day 6" tone={alternateFound ? tone.team : c.muted} dash={alternateFound ? undefined : '5 3'}>{alternateFound ? <Link x={half + 64} y={218} /> : <Mark x={half + 64} y={222} color={c.muted}>nothing yet</Mark>}</Sheet></>; }}</Drawing></PlotStage>
    <ControlGroup title="Conversation"><Select name="Conversation opening" value={opening} options={[['assumption', 'Assumption'], ['observation', 'Observation']]} onChange={setOpening} /><Select name="Available record" value={alternateFound ? 'alternate' : 'initial'} options={[['initial', 'Day 5 handoff'], ['alternate', 'Day 6 update']]} onChange={value => setAlternateFound(value === 'alternate')} /></ControlGroup>
    <div className="alder-result" role="status" aria-label="Feedback result">
      <p><strong>Observed evidence.</strong> {result.evidence}</p>
      <p><strong>Opening.</strong> {result.opening}</p>
      <p><strong>Check the wording.</strong> {result.wordingCheck}</p>
      <p><strong>Next action.</strong> {result.nextStep}</p>
      <p><strong>When to revisit.</strong> {result.revisit}</p>
    </div>
  </Lab>;
}
