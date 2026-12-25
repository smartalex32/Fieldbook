import React from 'react';
import { deadline, expectedIds, observationEnd, runs, timingBound } from '../content/parkline.js';
import { Arrow, c, Colleague, Device, Guide, Label, Mark, Sheet, Span, Text, Tick, tone, Unknown, Watch, Written } from './parts.jsx';

const ChainBack = () => <g>{[['event', '41 is logged', tone.service], ['record', '41: 8 s', tone.record], ['result', '4 of 4 in time', tone.gateway], ['claim', 'it recovers', tone.good]].map(([name, line, color], k) => { const x = 10 + k * 97; const y = 156 - k * 38; return <g key={name}><rect x={x} y={y} width="92" height={200 - y} fill={color} fillOpacity=".12" stroke={color} strokeWidth="1.7" /><Mark x={x + 46} y={y - 8} color={color}>{name}</Mark><Mark x={x + 46} y={y + 22}>{line}</Mark></g>; })}
  <path d="M318 26C260 10 140 26 66 122" fill="none" stroke={tone.reader} strokeWidth="2.4" strokeDasharray="6 4" /><path d="M66 122l3 -13M66 122l12 -6" stroke={tone.reader} strokeWidth="2.4" strokeLinecap="round" /><Text x={100} y={36} lines={['a reader can walk', 'back down']} tone={tone.reader} /></g>;

const FindingToAction = () => <g>
  <Mark x={98} y={20}>only the advice</Mark><Mark x={300} y={20}>advice with its trail</Mark><Guide d="M190 10V222" />
  <Sheet x={24} y={34} w={146} h={50} tone={tone.bad}><Mark x={36} y={64} anchor="start">Use the queue.</Mark></Sheet><Unknown x={96} y={122} r={15} /><Colleague x={96} y={180} tone={tone.reader} /><Mark x={96} y={218} color={tone.bad}>trust me?</Mark>
  {[['Test it under busy load', tone.reader], ['normal load only, so far', tone.gap], ['4 of 4 in time', tone.gateway], ['run Q1, IDs 41 to 44', tone.record]].map(([line, color], k) => <g key={line}><rect x="208" y={34 + k * 48} width="180" height="30" rx="5" fill={color} fillOpacity=".12" stroke={color} strokeWidth="1.7" /><Mark x={298} y={54 + k * 48}>{line}</Mark>{k < 3 && <Arrow x1={298} y1={66 + k * 48} x2={298} y2={80 + k * 48} color={c.axis} width={2} head={6} />}</g>)}
</g>;

const x30 = s => 46 + s * 11;
const Ticks = ({ y, x = x30, at = [0, 10, 20, 30] }) => <g><path d={`M${x(at[0])} ${y}H${x(at.at(-1))}`} stroke={c.axis} strokeWidth="1.8" />{at.map(s => <g key={s}><path d={`M${x(s)} ${y}v6`} stroke={c.axis} strokeWidth="1.8" /><Label x={x(s)} y={y + 21} size={13} mono weight={500} tone={c.muted}>{s}</Label></g>)}</g>;
const SpreadOrBlur = () => <g>
  <Mark x={200} y={20}>one run: how exact is this time?</Mark><rect x={x30(14)} y="34" width={x30(16) - x30(14)} height="46" fill={tone.gateway} fillOpacity=".26" /><Span x={x30(15)} low={x30(14)} high={x30(16)} y={57} color={tone.gateway} /><Mark x={x30(16) + 10} y={62} anchor="start">15 s, give or take 1 s</Mark>
  <Guide d="M20 98H380" /><Mark x={200} y={120}>five runs: how much does it change?</Mark>{[11, 13, 15, 19, 24].map((s, k) => <Span key={s} x={x30(s)} low={x30(s - 1)} high={x30(s + 1)} y={138 + k * 13} color={tone.gap} />)}<Ticks y={208} /><Mark x={x30(15)} y={246} color={c.muted}>Seconds after the link returned</Mark>
</g>;

const PathOrTable = () => <g>
  <Written x={200} y={22} anchor="middle" pieces={['“Where does the ', ['clock stop', 'mark'], '?”']} /><Device kind="gateway" x={64} y={66} tone={tone.gateway} /><Device kind="server" x={200} y={66} tone={tone.service} /><Device kind="laptop" x={336} y={66} tone={tone.reader} /><Arrow x1={90} y1={66} x2={172} y2={66} color={tone.record} /><Arrow x1={226} y1={66} x2={308} y2={66} color={tone.record} /><Watch x={200} y={118} r={13} color={tone.good} /><Mark x={222} y={124} anchor="start" color={tone.good}>here</Mark>
  <Guide d="M20 148H380" /><Written x={200} y={174} anchor="middle" pieces={['“', ['Which ID', 'mark'], ' was late?”']} />
  {runs.baseline.elapsed.map((s, k) => { const late = s > deadline; return <g key={k}><rect x={60 + k * 70} y="188" width="70" height="28" fill={tone.record} fillOpacity=".08" stroke={c.axis} /><rect x={60 + k * 70} y="216" width="70" height="32" fill={late ? tone.bad : tone.good} fillOpacity=".14" stroke={c.axis} /><Mark x={95 + k * 70} y={207}>{'ID ' + expectedIds[k]}</Mark><Label x={95 + k * 70} y={237} size={14} mono tone={late ? tone.bad : c.ink}>{s + ' s'}</Label></g>; })}<Mark x={200} y={270} color={c.muted}>a path shows order, a table shows values</Mark>
</g>;

const TimingBoundary = () => <g>
  <rect x="58" y="28" width="196" height="124" fill={tone.good} fillOpacity=".1" /><path d="M58 28V96M58 136V152M254 28V96M254 136V152" stroke={tone.good} strokeWidth="2.6" /><Mark x={58} y={20} color={tone.good}>start</Mark><Mark x={254} y={20} color={tone.good}>stop</Mark>
  <path d="M20 86H376" stroke={c.axis} strokeWidth="2" /><Device kind="gateway" x={58} y={70} tone={tone.gateway} /><Device kind="gateway" x={156} y={70} tone={tone.gateway} /><Device kind="server" x={254} y={70} tone={tone.service} /><Device kind="laptop" x={348} y={70} tone={tone.reader} muted />
  <Text x={58} y={112} lines={['link back,', 'logged']} /><Text x={156} y={112} lines={['sends', 'the ID']} /><Text x={254} y={112} lines={['service', 'logs it']} /><Text x={348} y={112} lines={['screen', 'draws it']} tone={c.muted} />
  <Arrow x1={82} y1={70} x2={130} y2={70} color={tone.record} /><Arrow x1={182} y1={70} x2={228} y2={70} color={tone.record} /><Arrow x1={280} y1={70} x2={322} y2={70} color={tone.record} dashed="4 4" /><Mark x={156} y={174} color={tone.good}>elapsed time for this ID</Mark><Mark x={336} y={152} color={tone.gap}>not timed</Mark>
</g>;

const GapStays = () => { const x = s => 74 + s * 9.6; const row = (y, keep) => <g><path d={`M${x(0)} ${y}H${x(30)}`} stroke={c.axis} strokeWidth="1.8" />{runs.busy.elapsed.map((s, k) => s !== null ? <g key={k}><circle cx={x(s)} cy={y} r="6.5" fill={tone.gateway} /><Mark x={x(s)} y={y - 14}>{expectedIds[k]}</Mark></g> : keep && <g key={k}><circle cx={x(observationEnd)} cy={y} r="7" fill={c.plot} stroke={tone.bad} strokeWidth="2.2" strokeDasharray="4 2.5" /><Mark x={x(observationEnd)} y={y - 14} color={tone.bad}>{expectedIds[k]}</Mark></g>)}</g>; return <g>
  <Mark x={14} y={22} anchor="start" color={tone.bad}>dropped: “three readings, all by 20 s”</Mark>{row(62, false)}<Guide d="M14 88H386" /><Mark x={14} y={112} anchor="start" color={tone.good}>kept: “44 has no entry by 30 s”</Mark>{row(152, true)}
  {[0, 10, 20, 30].map(s => <Label key={s} x={x(s)} y={182} size={13} mono weight={500} tone={c.muted}>{s}</Label>)}<Mark x={x(15)} y={202} color={c.muted}>Seconds after the link returned, run Q2</Mark></g>; };

const TraceTheTotal = () => <g>
  <Sheet x={14} y={14} w={150} h={188} title="Record of Q1">{runs.normal.elapsed.map((s, k) => <g key={k}><Label x={28} y={62 + k * 36} anchor="start" size={14} mono>{expectedIds[k]}</Label><Label x={150} y={62 + k * 36} anchor="end" size={14} mono>{s + ' s'}</Label><path d={`M24 ${72 + k * 36}H154`} stroke={c.grid} strokeWidth="1.4" /></g>)}</Sheet>
  {runs.normal.elapsed.map((s, k) => <g key={k}><Label x={208} y={62 + k * 36} size={13} mono tone={tone.gateway}>{`≤ ${s + timingBound} s`}</Label><Tick x={248} y={58 + k * 36} /><Guide d={`M262 ${58 + k * 36}L300 112`} tone={tone.good} /></g>)}
  <rect x="302" y="84" width="88" height="54" rx="6" fill={tone.good} fillOpacity=".14" stroke={tone.good} strokeWidth="2" /><Label x={346} y={108} size={17} mono>4 of 4</Label><Mark x={346} y={128}>by 20 s</Mark><Mark x={208} y={32} color={c.muted}>add 1 s</Mark>
</g>;

const DeadlineIntervals = () => { const x = s => 104 + (s - 13) * 25; return <g>
  <rect x={x(13)} y="34" width={x(deadline) - x(13)} height="136" fill={tone.good} fillOpacity=".08" /><path d={`M${x(deadline)} 30V170`} stroke={tone.reader} strokeWidth="2.6" strokeDasharray="6 4" /><Mark x={x(deadline)} y={20} color={tone.reader}>20 s still counts</Mark>
  {[['Q1, ID 44', 15, tone.good, 'in time'], ['Q2, ID 43', 20, tone.gap, 'cannot tell'], ['B1, ID 43', 22, tone.bad, 'late']].map(([name, s, color, verdict], k) => { const y = 64 + k * 44; return <g key={name}><Mark x={10} y={y + 5} anchor="start">{name}</Mark><Span x={x(s)} low={x(s - timingBound)} high={x(s + timingBound)} y={y} color={color} /><Mark x={x(s)} y={y - 13} color={color}>{verdict}</Mark></g>; })}
  <path d={`M${x(13)} 170H${x(24)}`} stroke={c.axis} strokeWidth="1.8" />{[14, 16, 18, 20, 22, 24].map(s => <g key={s}><path d={`M${x(s)} 170v6`} stroke={c.axis} strokeWidth="1.8" /><Label x={x(s)} y={191} size={13} mono weight={500} tone={c.muted}>{s}</Label></g>)}<Mark x={x(18.5)} y={212} color={c.muted}>Elapsed time (s)</Mark></g>; };

const LimitsOrCoverage = () => <g>
  <Mark x={200} y={20}>normal load</Mark><Mark x={326} y={20}>busy load</Mark><Mark x={10} y={72} anchor="start">current</Mark><Mark x={10} y={88} anchor="start">design</Mark><Mark x={10} y={156} anchor="start">queue</Mark>
  {[[142, 34, 'B1', '2 of 4', tone.record], [268, 34], [142, 114, 'Q1', '4 of 4', tone.gateway], [268, 114, 'Q2', '2 of 4', tone.gateway]].map(([x, y, run, count, color]) => <g key={x + '-' + y}><rect x={x} y={y} width="118" height="72" rx="6" fill={run ? color : 'none'} fillOpacity=".1" stroke={run ? color : tone.gap} strokeWidth="1.8" strokeDasharray={run ? undefined : '5 4'} />{run ? <g><Mark x={x + 59} y={y + 28}>{'one run, ' + run}</Mark><Label x={x + 59} y={y + 52} size={16} mono>{count}</Label></g> : <g><Unknown x={x + 59} y={y + 28} r={13} /><Mark x={x + 59} y={y + 60} color={tone.gap}>never run</Mark></g>}</g>)}
  <path d="M388 60C398 90 398 120 388 150" fill="none" stroke={tone.gap} strokeWidth="2" /><Mark x={296} y={206} color={tone.gap}>nothing to compare Q2 with</Mark>
</g>;

const TwoMessages = () => <g>
  <rect x="70" y="10" width="260" height="50" rx="6" fill={tone.gateway} fillOpacity=".1" stroke={tone.gateway} strokeWidth="1.8" /><Mark x={200} y={30}>B1: 2 of 4, Q1: 4 of 4</Mark><Mark x={200} y={49} color={c.muted}>normal load, one run each</Mark><Arrow x1={140} y1={64} x2={104} y2={92} color={tone.gateway} width={2.2} /><Arrow x1={260} y1={64} x2={296} y2={92} color={tone.gateway} width={2.2} />
  <Sheet x={12} y={96} w={180} h={74} tone={tone.gateway}><Text x={24} y={122} anchor="start" lines={['Check B1 and Q1', 'against the 20 s limit.']} /></Sheet><Sheet x={208} y={96} w={180} h={74} tone={tone.reader}><Text x={220} y={122} anchor="start" lines={['Please approve half', 'a day of busy tests.']} /></Sheet>
  <Colleague x={102} y={200} tone={tone.gateway} name="verifier" /><Colleague x={298} y={200} tone={tone.reader} name="sponsor" />
</g>;

const StretchTheClaim = () => { const strip = (y, w, color, text, dash) => <g><rect x="20" y={y} width={w} height="30" rx="4" fill={color} fillOpacity=".16" stroke={color} strokeWidth="1.9" strokeDasharray={dash} /><Mark x={20 + w / 2} y={y + 20}>{text}</Mark></g>; return <g>
  {[['normal bench', 80], ['busy bench', 200], ['field', 320]].map(([name, x]) => <g key={name}><Mark x={x} y={20} color={c.muted}>{name}</Mark></g>)}<Guide d="M140 30V98M260 30V98M140 118V162M260 118V162M140 182V214M260 182V214" />
  <Mark x={20} y={48} anchor="start">what was tested</Mark>{strip(56, 116, tone.gateway, 'four in time')}<rect x="144" y="56" width="112" height="30" rx="4" fill={tone.gap} fillOpacity=".12" stroke={tone.gap} strokeWidth="1.8" /><Mark x={200} y={76}>two problems</Mark>
  <Mark x={20} y={112} anchor="start" color={tone.bad}>“The queue fixed recovery.”</Mark>{strip(120, 360, tone.bad, 'claims all of this', '7 4')}<Mark x={20} y={176} anchor="start" color={tone.good}>“Four of four, normal bench.”</Mark>{strip(184, 116, tone.good, 'claims this')}</g>; };

export default {
  'chain-back-to-the-event': [208, ChainBack], 'finding-to-action': [228, FindingToAction], 'spread-or-blur': [256, SpreadOrBlur],
  'path-or-table': [280, PathOrTable], 'evidence-diagrams': [184, TimingBoundary], 'a-gap-that-stays-visible': [212, GapStays],
  'trace-the-total': [212, TraceTheTotal], 'reports-and-uncertainty': [222, DeadlineIntervals], 'limits-or-coverage': [216, LimitsOrCoverage],
  'same-evidence-two-messages': [240, TwoMessages], 'stretch-the-claim': [222, StretchTheClaim],
};
