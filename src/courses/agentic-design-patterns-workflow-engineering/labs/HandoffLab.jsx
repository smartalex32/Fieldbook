import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Arrow, c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Cell, Page, Person, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { openHandoff } from './models.js';

const fields = [['patch', 'Patch revision'], ['baseline', 'Baseline revision'], ['fixture', 'Fixture version'], ['evidence', 'Place in the note'], ['question', 'Open question']];

function ReviewerDrawing({ view }) {
  const { opened, compares, fixture, findsRule, knowsOpen } = view;
  const right = opened === 'c108';
  return <Drawing height={330} maxWidth={520} label={`The reviewer opens ${opened}, ${compares ? 'compares it with c102' : 'has no version to compare it with'}, uses fixture ${fixture}, ${findsRule ? 'finds the rule' : 'does not find the rule'} and ${knowsOpen ? 'knows' : 'does not know'} the open question.`}>
    {width => {
      const x = { c102: 34, c108: width / 2, c109: width - 34 };
      const at = x[opened];
      const colour = right ? tone.proof : tone.stop;
      const half = (width - 12) / 2;
      const noteX = width - half - 2;
      return <>
        <Person x={at} y={24} tone={tone.second} /><Arrow x1={at} y1={42} x2={at} y2={62} color={colour} width={2.6} />
        <path d={`M${x.c102} 76H${x.c109}`} stroke={tone.code} strokeWidth="2.4" />
        {compares && <path d={`M${x.c102 + 9} 76H${at - 9}`} stroke={colour} strokeWidth="7" strokeOpacity=".5" />}
        {Object.entries(x).map(([name, px]) => <g key={name}><circle cx={px} cy="76" r="9" fill={c.plot} stroke={name === opened ? colour : tone.code} strokeWidth="3" /><Label x={px} y={104} size={13} mono>{name}</Label></g>)}
        <Label x={width / 2} y={126} size={13} tone={compares ? c.ink : tone.limit}>{compares ? `sees every change since c102` : 'changed since when?'}</Label>
        <Page x={2} y={146} w={half} h={104} tone={fixture === 'v4' ? tone.second : tone.stop} title={'Fixture ' + fixture} lines={fixture === 'v4' ? ['2, blank, 0', '→ 1.0 mm'] : ['2, 1, 0', '→ 1.0 mm']} gap={20} />
        <Label x={2 + half / 2} y={272} size={13} tone={fixture === 'v4' ? tone.proof : tone.stop}>{fixture === 'v4' ? 'author’s test' : 'another test'}</Label>
        <Page x={noteX} y={146} w={half} h={104} tone={tone.saved} title="Note v3" />
        {[0, 1, 2, 3, 4].map(row => <path key={row} d={`M${noteX + 10} ${180 + row * 14}h${(half - 22) * [1, 0.8, 0.9, 0.7, 0.85][row]}`} stroke={findsRule && row === 2 ? tone.proof : tone.code} strokeWidth={findsRule && row === 2 ? 6 : 2} strokeOpacity={findsRule && row === 2 ? 1 : 0.55} />)}
        <Label x={noteX + half / 2} y={272} size={13} tone={findsRule ? tone.proof : tone.limit}>{findsRule ? 'rule at §4.2' : 'which line?'}</Label>
        <Cell x={2} y={288} w={width - 4} h={36} tone={knowsOpen ? tone.limit : tone.stop} strong={knowsOpen} dash={knowsOpen ? undefined : '4 3'}>{knowsOpen ? 'Still open: format v2' : 'Nothing said, so v2 “is fine”'}</Cell>
      </>;
    }}
  </Drawing>;
}

function explain(view, sent) {
  const missing = fields.filter(([id]) => !sent[id]).length;
  if (!missing) return 'The reviewer opens the author’s patch, repeats the author’s test and knows what is still open.';
  if (view.hidden === 0) return `The reviewer notices ${view.noticed === 1 ? 'the gap' : 'both gaps'} and has to ask. That costs time, but nothing goes wrong unseen.`;
  const effects = [
    !sent.patch && 'opens c109 instead of the author’s c108',
    !sent.fixture && 'tests with a fixture that has no blank in it',
    !sent.question && 'believes that v2 is settled',
  ].filter(Boolean);
  return `The reviewer ${effects.length > 1 ? effects.slice(0, -1).join(', ') + ' and ' + effects.at(-1) : effects[0]}. ${view.noticed ? 'The gaps that show will be asked about, but not this.' : 'Nothing looks wrong, so nobody asks.'}`;
}

export default function HandoffLab() {
  const [sent, setSent] = useState({ patch: true, baseline: true, fixture: true, evidence: true, question: true });
  const view = openHandoff(sent);
  return <Bench>
    <PlotStage formula="what the reviewer sees" status={view.hidden ? 'Hidden gap' : view.noticed ? 'Reviewer has to ask' : 'Can be checked'} tone={view.hidden ? 'danger' : view.noticed ? 'signal' : 'success'}>
      <ReviewerDrawing view={view} />
    </PlotStage>
    <ControlGroup title="Fields in the handoff">
      {fields.map(([id, label]) => <ChipToggle key={id} label={label} checked={sent[id]} onChange={value => setSent({ ...sent, [id]: value })} />)}
    </ControlGroup>
    <Result items={[['Opened patch', view.opened], ['Gaps noticed', view.noticed], ['Gaps hidden', view.hidden]]}>{explain(view, sent)}</Result>
    <p className="lab-caption">Without a version, this reviewer takes the newest one: patch c109 and fixture v5.</p>
  </Bench>;
}
