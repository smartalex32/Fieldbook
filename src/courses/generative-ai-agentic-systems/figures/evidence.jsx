import React from 'react';
import { Arrow, Box, c, Cross, Device, Label, Region, Tag, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { records } from '../examples/corpus.js';
import { contextBudget, cosine } from '../labs/models.js';
import { Bolt, Cell, Lines, Page, tone } from '../parts.jsx';

function PromptContract() {
  const row = (y, h, colour, name, lines) => <g key={name}>
    <rect x="96" y={y} width="292" height={h} rx="4" fill={colour} fillOpacity=".1" stroke={colour} strokeWidth="1.6" />
    <Lines x={88} y={y + 20} anchor="end" lines={name} weight={700} tone={colour === tone.app ? c.ink : colour} />
    <Lines x={106} y={y + 20} anchor="start" lines={lines} weight={550} />
  </g>;
  return <>
    {row(8, 48, tone.app, ['Rules', 'from the app'], ['Answer only from the evidence below.', 'If it is missing, say “insufficient”.'])}
    {row(64, 32, tone.ask, ['Question'], ['How often is North Bench inspected?'])}
    {row(104, 48, tone.evidence, ['Evidence'], ['CAL-17@2', 'Inspect every 30 days at North Bench.'])}
    {row(160, 32, tone.model, ['Reply with'], ['status, answer, sourceIds'])}
  </>;
}

function ReplyOutcomes() {
  const rows = [
    ['{"status":"answered", …}', 'complete', 'check it further', tone.evidence, 214],
    ['{"status":"answ', 'cut short', 'ask once more', tone.limit, 140],
    ['"sourceIds": "CAL-17"', 'wrong type', 'ask once more', tone.limit, 190],
    ['I cannot help with that.', 'refused', 'report it', tone.stop, 214],
  ];
  return <>
    <Tag y={14}>WHAT CAME BACK</Tag>
    <Tag x={236} y={14}>WHAT THE APP DOES</Tag>
    {rows.map(([text, name, action, colour, w], index) => {
      const y = 26 + index * 46;
      const cut = index === 1;
      return <g key={name}>
        <path d={cut ? `M8 ${y}H${w}l-6 7l6 7l-6 7l6 7l-6 6H8Z` : `M8 ${y}H${w}V${y + 34}H8Z`} fill={colour} fillOpacity=".1" stroke={colour} strokeWidth="1.7" />
        <text x="16" y={y + 21} fontSize="13" fontFamily="var(--mono)" fill={c.ink} textLength={Math.min(w - 20, text.length * 7.8)} lengthAdjust="spacingAndGlyphs">{text}</text>
        <Label x={238} y={y + 14} anchor="start" size={13} weight={700} tone={colour}>{name}</Label>
        <Label x={238} y={y + 31} anchor="start" size={13}>{action}</Label>
      </g>;
    })}
  </>;
}

function ShapeThenEvidence() {
  return <>
    <Page x={6} y={38} w={140} h={104} tone={tone.model} title="Reply">
      <Lines x={16} y={79} anchor="start" lines={['answered', '“30 days”']} weight={550} />
      <Cell x={14} y={106} w={100} tone={tone.stop} mono>CAL-17@9</Cell>
    </Page>
    <Arrow x1={150} y1={70} x2={184} y2={70} color={tone.model} />
    <Label x={212} y={26} size={13} weight={700}>Shape</Label>
    <rect x="188" y="38" width="48" height="104" rx="5" fill={tone.evidence} fillOpacity=".12" stroke={tone.evidence} strokeWidth="1.8" />
    <Tick x={212} y={70} size={9} />
    <Lines x={212} y={104} lines={['fields', 'fit']} tone={c.muted} />
    <Arrow x1={240} y1={70} x2={262} y2={70} color={tone.model} />
    <Label x={330} y={26} size={13} weight={700}>Evidence supplied</Label>
    <rect x="266" y="38" width="128" height="104" rx="5" fill={tone.stop} fillOpacity=".06" stroke={tone.stop} strokeWidth="1.8" />
    <Cell x={280} y={48} w={100} tone={tone.evidence} mono>CAL-17@2</Cell>
    <Cross x={330} y={92} size={8} />
    <Lines x={330} y={118} lines={['no @9 here:', 'hold it back']} tone={tone.stop} />
  </>;
}

function BudgetShelves() {
  const scale = 380 / 4736;
  const shelf = (y, history, title) => {
    const { evidence, overage } = contextBudget(4096, 384, history, 768);
    let at = 10;
    return <g>
      <Label x={10} y={y - 8} anchor="start" size={13} weight={700}>{title}</Label>
      {[['384', 384, tone.app], [history.toLocaleString('en'), history, tone.ask], [evidence.toLocaleString('en') + ' free', evidence, tone.evidence], ['768', 768, tone.model]].map(([label, count, colour], index) => {
        const x = at;
        at += count * scale;
        return count > 0 && <g key={index}>
          <rect x={x} y={y} width={count * scale} height="36" fill={colour} fillOpacity={index === 2 ? 0.1 : 0.28} stroke={colour} strokeWidth="1.6" strokeDasharray={index === 2 ? '4 3' : undefined} />
          <Label x={x + count * scale / 2} y={y + 23} size={13} halo="none">{label}</Label>
        </g>;
      })}
      <rect x="10" y={y - 3} width={4096 * scale} height="42" fill="none" stroke={c.ink} strokeWidth="2.4" />
      {overage > 0 && <Label x={390} y={y + 56} anchor="end" size={13} tone={tone.stop}>{overage} too many</Label>}
    </g>;
  };
  return <>
    {shelf(34, 512, 'Short history')}
    <Label x={10} y={90} anchor="start" size={13} tone={c.muted}>rules</Label>
    <Label x={50} y={90} anchor="start" size={13} tone={tone.ask}>history</Label>
    <Label x={180} y={90} size={13} tone={tone.evidence}>evidence</Label>
    <Label x={308} y={90} size={13} tone={tone.model}>answer</Label>
    {shelf(124, 3584, 'Long history: no room for evidence')}
    <Label x={10} y={180} anchor="start" size={13} tone={c.muted}>frame: 4,096 tokens</Label>
  </>;
}

function AfterARestart() {
  const store = (y, kind, name, detail, colour, survives) => <g key={name}>
    <Device kind={kind} x={34} y={y} tone={colour} scale={0.9} />
    <Label x={64} y={y - 2} anchor="start" size={13} weight={700}>{name}</Label>
    <Label x={64} y={y + 15} anchor="start" size={13} tone={c.muted}>{detail}</Label>
    {survives ? <>
      <Arrow x1={196} y1={y + 2} x2={252} y2={y + 2} color={colour} />
      <Device kind={kind} x={280} y={y} tone={colour} scale={0.9} />
      <Label x={308} y={y + 6} anchor="start" size={13} tone={tone.evidence}>still there</Label>
    </> : <>
      <Cross x={224} y={y + 2} />
      <rect x="264" y={y - 16} width="32" height="32" rx="4" fill="none" stroke={c.axis} strokeDasharray="4 3" strokeWidth="1.6" />
      <Label x={308} y={y + 6} anchor="start" size={13} tone={tone.stop}>empty</Label>
    </>}
  </g>;
  return <>
    <path d="M224 26V204" stroke={tone.stop} strokeWidth="2" strokeDasharray="5 4" />
    <Bolt x={224} y={20} />
    <Label x={100} y={18} size={13} weight={700}>Before a restart</Label>
    <Label x={314} y={18} size={13} weight={700}>After</Label>
    {store(56, 'chip', 'Key/value cache', 'speeds up one reply', tone.model, false)}
    {store(116, 'database', 'App records', 'approval: none', tone.state, true)}
    {store(176, 'database', 'Saved memory', 'kept on purpose', tone.state, true)}
  </>;
}

function SummaryLosesDetail() {
  return <>
    <Tag y={14}>WHAT WAS SAID</Tag>
    <Box x={8} y={24} w={156} h={46} lines={['1 · “Publish revision', '2 today?”']} size={13} tone={tone.ask} />
    <Box x={24} y={80} w={156} h={46} lines={['2 · “Only after', 'it is approved.”']} size={13} tone={tone.ask} />
    <Arrow x1={184} y1={58} x2={226} y2={46} color={tone.model} />
    <Arrow x1={184} y1={106} x2={226} y2={120} color={tone.state} />
    <Box x={230} y={20} w={162} h={48} lines={['Loose summary', '“Revision 2 approved”']} size={13} tone={tone.stop} dash="5 3" />
    <Cross x={390} y={20} />
    <Page x={230} y={88} w={162} h={72} tone={tone.state} title="Saved fields">
      <Lines x={240} y={128} anchor="start" lines={['approval: none', 'from message 2']} />
    </Page>
  </>;
}

const corpus = Object.fromEntries(records.map(record => [record.id, record]));
const vectorPoint = ([x, y], scale, ox, oy) => [ox + x * scale, oy - y * scale];

function EvidencePipeline() {
  return <>
    <Tag y={14}>BEFORE ANY QUESTION</Tag>
    <Page x={8} y={26} w={86} h={70} title="Manual"><Lines x={18} y={66} anchor="start" lines={['CAL-17', 'revision 2']} weight={500} /></Page>
    <Arrow x1={98} y1={60} x2={124} y2={60} color={tone.evidence} />
    {[0, 1, 2].map(index => <Cell key={index} x={128} y={24 + index * 26} w={112} h={22} tone={tone.evidence} strong={index === 1}>{['heading', '@2, sentence 1', 'cleaning'][index]}</Cell>)}
    <Arrow x1={244} y1={60} x2={278} y2={60} color={tone.evidence} />
    <Device kind="database" x={320} y={54} tone={tone.state} label="Index" size={13} />
    <path d="M8 118H392" stroke={c.line} />
    <Tag y={138}>WHEN SOMEONE ASKS</Tag>
    <Cell x={8} y={158} w={100} tone={tone.ask}>How often?</Cell>
    <Arrow x1={112} y1={171} x2={136} y2={171} color={tone.ask} />
    <Arrow x1={320} y1={94} x2={214} y2={152} color={tone.evidence} />
    <Box x={140} y={152} w={110} h={40} lines={['may they', 'read it?']} size={13} tone={tone.limit} />
    <Arrow x1={254} y1={171} x2={276} y2={171} color={tone.evidence} />
    <Box x={280} y={150} w={112} h={44} lines={['30 days', '[CAL-17@2]']} tone={tone.evidence} strong />
    <Label x={336} y={212} size={13} tone={c.muted}>answer and source</Label>
  </>;
}

function GoodAndBadCut() {
  return <>
    <Label x={98} y={16} weight={700} size={13}>Cut every so many words</Label>
    <Page x={8} y={26} w={180} h={50} dash="5 3" tone={tone.stop}><Lines x={18} y={46} anchor="start" lines={['…dry. Inspect every 30']} /></Page>
    <Page x={8} y={86} w={180} h={50} dash="5 3" tone={tone.stop}><Lines x={18} y={106} anchor="start" lines={['days. Wipe the plate…']} /></Page>
    <Label x={98} y={160} size={13} tone={tone.stop}>30 what? On which bench?</Label>
    <path d="M200 8V166" stroke={c.line} />
    <Label x={302} y={16} weight={700} size={13}>Cut at the section</Label>
    <Page x={212} y={26} w={180} h={110} tone={tone.evidence} title="North Bench">
      <Lines x={222} y={68} anchor="start" lines={['Inspect every 30 days.', '']} />
      <Label x={222} y={98} anchor="start" size={13} mono tone={c.muted}>CAL-17@2/s1</Label>
      <Label x={222} y={122} anchor="start" size={13} tone={c.muted}>source, revision, place</Label>
    </Page>
    <Label x={302} y={160} size={13} tone={tone.evidence}>makes sense on its own</Label>
  </>;
}

function TwoIndexes() {
  const terms = [['cal-17', ['D1', 'D3']], ['manual', ['D2']], ['log', ['D3']]];
  return <>
    <Label x={98} y={16} size={13} weight={700}>Word index</Label>
    {terms.map(([term, ids], index) => <g key={term}>
      <Cell x={8} y={34 + index * 38} w={70} tone={tone.state} strong={index === 0} mono>{term}</Cell>
      <Arrow x1={80} y1={47 + index * 38} x2={100} y2={47 + index * 38} color={index ? c.axis : tone.ask} />
      {ids.map((id, position) => <Cell key={id} x={104 + position * 42} y={34 + index * 38} w={36} tone={tone.evidence} strong={index === 0}>{id}</Cell>)}
    </g>)}
    <Label x={98} y={174} size={13} tone={c.muted}>finds the exact code</Label>
    <path d="M200 8V180" stroke={c.line} />
    <Label x={302} y={16} size={13} weight={700}>Vector index</Label>
    <rect x="212" y="30" width="180" height="122" fill={c.axis} fillOpacity=".05" stroke={c.axis} />
    <circle cx="272" cy="88" r="50" fill={tone.ask} fillOpacity=".08" stroke={tone.ask} strokeDasharray="4 3" />
    <path d="M286 83l14 14m0-14l-14 14" stroke={tone.ask} strokeWidth="2.6" />
    {[[258, 58, 'checks'], [246, 98, 'service']].map(([x, y, name]) => <g key={name}>
      <circle cx={x} cy={y} r="5" fill={tone.evidence} />
      <Label x={x + 9} y={y + (name === 'checks' ? 5 : 18)} anchor="start" size={13}>{name}</Label>
    </g>)}
    <Label x={306} y={80} anchor="start" size={13} tone={tone.ask}>“inspection”</Label>
    <circle cx="368" cy="100" r="5" fill={c.axis} /><Label x={382} y={118} anchor="end" size={13} tone={c.muted}>pay</Label>
    <Label x={302} y={174} size={13} tone={c.muted}>finds a similar meaning</Label>
  </>;
}

function FilterFirst() {
  const pool = [['B1', false], ['B2', false], ['D1', true], ['D3', true]];
  const row = (y, title, steps) => <g>
    <Label x={8} y={y} anchor="start" size={13} weight={700}>{title}</Label>
    {steps}
  </g>;
  const mark = (id, allowed, x, y) => <g key={id}>
    <Cell x={x} y={y} w={38} tone={allowed ? tone.evidence : tone.stop} dash={allowed ? undefined : '4 3'} strong={allowed}>{id}</Cell>
  </g>;
  return <>
    {row(18, 'Take the top 2, then check permission', <>
      {mark('B1', false, 8, 32)}{mark('B2', false, 52, 32)}
      {['D1', 'D3'].map((id, index) => <Cell key={id} x={96 + index * 44} y={32} w={38} tone={c.axis} dash="4 3">{id}</Cell>)}
      <line x1="93" x2="93" y1="26" y2="64" stroke={tone.limit} strokeWidth="2.4" />
      <Arrow x1={194} y1={45} x2={232} y2={45} color={tone.limit} />
      <Label x={244} y={50} anchor="start" size={13} tone={tone.stop}>nothing left to read</Label>
      <Label x={46} y={80} size={13} tone={tone.stop}>not allowed</Label><Label x={137} y={80} size={13} tone={c.muted}>cut off</Label>
    </>)}
    <path d="M8 98H392" stroke={c.line} />
    {row(122, 'Check permission, then take the top 2', <>
      {pool.map(([id, allowed], index) => mark(id, allowed, 8 + index * 44, 136))}
      <Cross x={46} y={136} size={5} /><Cross x={90} y={136} size={5} />
      <Arrow x1={194} y1={149} x2={232} y2={149} color={tone.evidence} />
      {mark('D1', true, 244, 136)}{mark('D3', true, 288, 136)}
    </>)}
  </>;
}

function VectorAngles() {
  const query = [1, 0];
  const colours = { D1: tone.evidence, D2: c.axis, D3: tone.evidence };
  return <>
    {[0, 1, 2, 3, 4].map(value => <g key={value}>
      <line x1={30 + value * 38} x2={30 + value * 38} y1="16" y2="180" stroke={value ? c.grid : c.axis} />
      <line x1="30" x2="192" y1={180 - value * 38} y2={180 - value * 38} stroke={value ? c.grid : c.axis} />
      {value > 0 && <Label x={30 + value * 38} y={198} size={13} mono tone={c.muted}>{value}</Label>}
      <Label x={22} y={185 - value * 38} anchor="end" size={13} mono tone={c.muted}>{value}</Label>
    </g>)}
    {records.map(({ id, vector }) => {
      const [x, y] = vectorPoint(vector, 38, 30, 180);
      return <g key={id}>
        <Arrow x1={30} y1={180} x2={x} y2={y} color={colours[id]} width={2.8} />
        <Label x={x + (id === 'D2' ? 4 : 8)} y={y + (id === 'D2' ? -10 : 4)} anchor="start" size={13} tone={colours[id]}>{id}</Label>
      </g>;
    })}
    <Arrow x1={30} y1={224} x2={68} y2={224} color={tone.ask} width={2.6} />
    <Label x={78} y={229} anchor="start" size={13} tone={tone.ask}>question (1, 0)</Label>
    {['D2', 'D1', 'D3'].map((id, index) => {
      const score = cosine(query, corpus[id].vector);
      return <g key={id}>
        <Label x={228} y={52 + index * 52} anchor="end" size={13} weight={700} tone={colours[id]}>{id}</Label>
        <rect x="236" y={38 + index * 52} width={score * 110} height="20" fill={colours[id]} fillOpacity=".35" stroke={colours[id]} />
        <Label x={242 + score * 110} y={53 + index * 52} anchor="start" size={13} mono>{score.toFixed(1)}</Label>
      </g>;
    })}
    <Label x={296} y={20} size={13} weight={700}>cosine score</Label>
    <Lines x={296} y={196} lines={['smaller angle to the', 'question, higher score']} tone={c.muted} />
  </>;
}

const lists = { dense: ['D2', 'D1', 'D3'], fused: ['D1', 'D3', 'D2'], exact: ['D1', 'D3'] };

function TwoLists() {
  const x = { dense: 58, fused: 200, exact: 342 };
  const y = index => 48 + index * 46;
  const colour = id => id === 'D2' ? c.axis : tone.evidence;
  return <>
    {[['dense', 'By meaning', tone.model], ['fused', 'Fused', c.ink], ['exact', 'By exact code', tone.state]].map(([key, name, hue]) => <Label key={key} x={x[key]} y={18} size={13} weight={700} tone={hue}>{name}</Label>)}
    {lists.dense.map((id, index) => <line key={id} x1={x.dense + 32} y1={y(index)} x2={x.fused - 32} y2={y(lists.fused.indexOf(id))} stroke={colour(id)} strokeWidth="2.2" />)}
    {lists.exact.map((id, index) => <line key={id} x1={x.exact - 32} y1={y(index)} x2={x.fused + 32} y2={y(lists.fused.indexOf(id))} stroke={colour(id)} strokeWidth="2.2" />)}
    {Object.entries(lists).flatMap(([key, ids]) => ids.map((id, index) => <Cell key={key + id} x={x[key] - 30} y={y(index) - 15} w={60} h={30} tone={colour(id)} strong={key === 'fused'}>{index + 1} · {id}</Cell>))}
    <rect x={x.exact - 30} y={y(2) - 15} width="60" height="30" rx="3" fill="none" stroke={c.axis} strokeDasharray="4 3" />
    <Label x={x.exact} y={y(2) + 5} size={13} tone={c.muted}>no D2</Label>
  </>;
}

function FusionScores() {
  const bars = [['D1', 2, 1], ['D3', 3, 2], ['D2', 1, null]];
  const px = 7200;
  return <>
    {bars.map(([id, dense, exact], index) => {
      const y = 24 + index * 46;
      const a = 1 / (60 + dense);
      const b = exact ? 1 / (60 + exact) : 0;
      return <g key={id}>
        <Label x={8} y={y + 19} anchor="start" size={13} weight={700}>{id}</Label>
        <rect x="38" y={y} width={a * px} height="28" fill={tone.model} fillOpacity=".3" stroke={tone.model} strokeWidth="1.6" />
        <Label x={38 + a * px / 2} y={y + 19} size={13} mono halo="none">1/{60 + dense}</Label>
        {exact && <>
          <rect x={38 + a * px} y={y} width={b * px} height="28" fill={tone.state} fillOpacity=".3" stroke={tone.state} strokeWidth="1.6" />
          <Label x={38 + a * px + b * px / 2} y={y + 19} size={13} mono halo="none">1/{60 + exact}</Label>
        </>}
        <Label x={46 + (a + b) * px} y={y + 19} anchor="start" size={13} mono>{(a + b).toFixed(5)}</Label>
      </g>;
    })}
    <rect x="38" y="164" width="14" height="14" fill={tone.model} fillOpacity=".3" stroke={tone.model} /><Label x={58} y={176} anchor="start" size={13}>rank by meaning</Label>
    <rect x="196" y="164" width="14" height="14" fill={tone.state} fillOpacity=".3" stroke={tone.state} /><Label x={216} y={176} anchor="start" size={13}>rank by exact code</Label>
  </>;
}

function RerankPool() {
  return <>
    <Label x={62} y={18} size={13} weight={700}>All records</Label>
    {['D1', 'D2', 'D3', 'D4'].map((id, index) => <Cell key={id} x={36} y={30 + index * 34} w={52} tone={index === 3 ? tone.stop : c.axis} strong={index === 3}>{id}</Cell>)}
    <Arrow x1={96} y1={76} x2={132} y2={76} color={c.muted} />
    <Wire d="M92 145H128" tone={tone.stop} dash="4 4" /><Cross x={138} y={145} />
    <Label x={150} y={150} anchor="start" size={13} tone={tone.stop}>D4 missed here never comes back</Label>
    <Region x={140} y={26} w={84} h={104} label="Shortlist" tone={tone.limit} />
    {['D2', 'D1', 'D3'].map((id, index) => <Cell key={id} x={156} y={40 + index * 29} w={52} h={24}>{id}</Cell>)}
    <Arrow x1={228} y1={76} x2={282} y2={76} />
    <Lines x={254} y={52} lines={['read', 'again']} tone={c.muted} />
    {['D1', 'D3', 'D2'].map((id, index) => <Cell key={id} x={290} y={40 + index * 29} w={52} h={24} tone={index < 2 ? tone.evidence : c.axis} strong={index < 2}>{id}</Cell>)}
    <Label x={316} y={18} size={13} weight={700}>New order</Label>
  </>;
}

function RecallAndRank() {
  return <>
    {lists.dense.map((id, index) => {
      const relevant = id !== 'D2';
      const y = 30 + index * 44;
      return <g key={id}>
        <Label x={20} y={y + 20} size={13} mono tone={c.muted}>{index + 1}</Label>
        <Cell x={36} y={y} w={140} h={30} tone={relevant ? tone.evidence : c.axis} strong={relevant}>{id} · {relevant ? 'relevant' : 'overview'}</Cell>
      </g>;
    })}
    <line x1="8" x2="200" y1="111" y2="111" stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" />
    <Label x={8} y={18} anchor="start" size={13} tone={tone.limit}>cutoff after 2</Label>
    <Label x={222} y={42} anchor="start" size={13} weight={700}>Recall at 2 = 1/2</Label>
    <Label x={222} y={60} anchor="start" size={13} tone={c.muted}>one of two relevant found</Label>
    <Label x={222} y={92} anchor="start" size={13} weight={700}>Hit at 2 = 1</Label>
    <Label x={222} y={110} anchor="start" size={13} tone={c.muted}>at least one was found</Label>
    <Label x={222} y={142} anchor="start" size={13} weight={700}>Reciprocal rank = 1/2</Label>
    <Label x={222} y={160} anchor="start" size={13} tone={c.muted}>the first is in place 2</Label>
  </>;
}

function ClaimAndSpan() {
  const claim = (y, scope, ok) => <g>
    <Cell x={8} y={y} w={62} h={30} tone={tone.evidence} strong>30 days</Cell>
    <Cell x={74} y={y} w={106} h={30} tone={ok ? tone.evidence : tone.stop} strong dash={ok ? undefined : '4 3'}>{scope}</Cell>
  </g>;
  return <>
    <Tag y={14}>CLAIM</Tag>
    <Tag x={220} y={14}>RECORD CAL-17@2</Tag>
    <Page x={214} y={24} w={180} h={150}>
      <Label x={226} y={62} anchor="start" size={13}>Inspect every</Label>
      <Cell x={226} y={76} w={68} h={28} tone={tone.evidence} strong>30 days</Cell>
      <Label x={302} y={95} anchor="start" size={13}>at</Label>
      <Cell x={226} y={118} w={96} h={28} tone={tone.evidence} strong>North Bench</Cell>
    </Page>
    {claim(44, 'at North Bench', true)}
    <Wire d="M184 59H204V90H224" tone={tone.evidence} width={2.4} />
    <Wire d="M204 90V132H224" tone={tone.evidence} width={2.4} />
    <Label x={8} y={94} anchor="start" size={13} tone={tone.evidence}>every part has a source</Label>
    {claim(128, 'at every bench', false)}
    <Cross x={198} y={150} />
    <Label x={8} y={178} anchor="start" size={13} tone={tone.stop}>no words say “every”</Label>
  </>;
}

function PickRevision() {
  return <>
    <line x1="20" x2="386" y1="100" y2="100" stroke={c.axis} strokeWidth="2" />
    <path d="M380 95l8 5l-8 5" fill="none" stroke={c.axis} strokeWidth="2" />
    <rect x="30" y="66" width="150" height="34" fill={c.axis} fillOpacity=".12" stroke={c.axis} strokeDasharray="4 3" />
    <Label x={105} y={88} size={13} halo="none">CAL-17@1 · 60 days</Label>
    <rect x="180" y="66" width="196" height="34" fill={tone.evidence} fillOpacity=".25" stroke={tone.evidence} strokeWidth="2" />
    <Label x={278} y={88} size={13} halo="none">CAL-17@2 · 30 days</Label>
    <Label x={180} y={120} size={13} tone={c.muted}>1 March</Label>
    <Arrow x1={300} y1={30} x2={300} y2={63} color={tone.ask} width={2.6} />
    <Label x={300} y={20} size={13} tone={tone.ask}>asked for today</Label>
    <Arrow x1={90} y1={30} x2={90} y2={63} color={tone.ask} dashed="4 3" />
    <Label x={90} y={20} size={13} tone={tone.ask}>asked about January</Label>
    <Label x={200} y={148} size={13} tone={c.muted}>The date in the question chooses the revision</Label>
  </>;
}

function LocateTheFailure() {
  const stages = [['Found', 132], ['Sent to model', 224], ['Used', 336]];
  const runs = [['Search', 0, 'fix the index'], ['Budget', 1, 'fix the selection'], ['Writing', 2, 'fix the drafting']];
  return <>
    {stages.map(([name, x]) => <g key={name}>
      <Label x={x} y={18} size={13} weight={700}>{name}</Label>
      <line x1={x} x2={x} y1="28" y2="190" stroke={c.grid} strokeWidth="2" />
    </g>)}
    {runs.map(([name, lost, repair], index) => {
      const y = 56 + index * 56;
      const end = stages[lost][1];
      return <g key={name}>
        <Cell x={8} y={y - 14} w={38} h={28} tone={tone.evidence} strong>D1</Cell>
        <line x1="46" x2={end - 9} y1={y} y2={y} stroke={tone.evidence} strokeWidth="3" />
        {stages.slice(0, lost).map(([stage, x]) => <circle key={stage} cx={x} cy={y} r="7" fill={tone.evidence} stroke={c.plot} strokeWidth="2" />)}
        <Cross x={end} y={y} size={7} />
        <Label x={end + (lost === 2 ? 0 : 14)} y={y + (lost === 2 ? 24 : 5)} anchor={lost === 2 ? 'middle' : 'start'} size={13} tone={tone.stop}>{repair}</Label>
      </g>;
    })}
  </>;
}

export default {
  'prompts-and-schemas': [200, PromptContract],
  'reply-outcomes': [212, ReplyOutcomes],
  'shape-then-evidence': [150, ShapeThenEvidence],
  'context-and-memory': [190, BudgetShelves],
  'after-a-restart': [210, AfterARestart],
  'summary-loses-detail': [168, SummaryLosesDetail],
  'retrieval-indexes': [220, EvidencePipeline],
  'good-and-bad-cut': [170, GoodAndBadCut],
  'two-indexes': [186, TwoIndexes],
  'filter-first': [170, FilterFirst],
  'ranking-and-retrieval': [238, VectorAngles],
  'two-lists': [162, TwoLists],
  'fusion-scores': [188, FusionScores],
  'rerank-pool': [168, RerankPool],
  'recall-and-rank': [172, RecallAndRank],
  'grounded-answers': [188, ClaimAndSpan],
  'pick-revision': [158, PickRevision],
  'locate-the-failure': [204, LocateTheFailure],
};
