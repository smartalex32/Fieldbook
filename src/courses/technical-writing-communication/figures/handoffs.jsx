import React from 'react';
import { Arrow, Bubble, c, Colleague, Cross, Device, Guide, Label, Mark, Reading, Scribble, Sheet, Text, Tick, tone, Watch, Written } from './parts.jsx';

const NeedToObligation = () => <g>
  <Colleague x={44} y={62} tone={tone.reader} name="operator" /><Bubble x={14} y={128} w={112} lines={['I need the', 'missing hour']} tone={tone.reader} from="top" at={0.26} />
  <Arrow x1={76} y1={60} x2={132} y2={60} color={tone.reader} width={2.4} />
  <Sheet x={142} y={16} w={120} h={98} tone={tone.gateway} title="Requirement"><Text x={152} y={56} anchor="start" lines={['each of 4 IDs', 'confirmed', 'within 20 s']} /></Sheet>
  <Arrow x1={272} y1={60} x2={324} y2={60} color={tone.good} width={2.4} />
  <Colleague x={354} y={62} tone={tone.good} name="tester" /><Watch x={330} y={150} color={tone.good} /><Tick x={366} y={150} size={9} /><Mark x={348} y={188} color={c.muted}>can check it</Mark><Mark x={202} y={136} color={c.muted}>the team agrees to it</Mark>
</g>;

const HoldUntilConfirmed = () => <g>{[['Link down: hold it', false, false, true], ['Send a copy, keep one', true, false, true], ['Confirmed: now remove', true, true, false]].map(([name, sent, confirmed, held], k) => { const y = 46 + k * 84; return <g key={name}>
  <Mark x={200} y={y - 26}>{(k + 1) + '. ' + name}</Mark><Device kind="gateway" x={42} y={y + 8} tone={tone.gateway} /><Device kind="server" x={358} y={y + 8} tone={tone.service} />
  {held ? <Reading x={92} y={y + 8} id="41" color={tone.gateway} /> : <rect x="77" y={y - 3} width="30" height="22" rx="4" fill="none" stroke={tone.frame} strokeWidth="1.5" strokeDasharray="3 3" />}
  {k === 0 && <g><path d={`M118 ${y + 8}H190M214 ${y + 8}H330`} stroke={c.axis} strokeWidth="2" strokeDasharray="5 4" /><Cross x={202} y={y + 8} /></g>}
  {k === 1 && <g><Arrow x1={118} y1={y + 8} x2={328} y2={y + 8} color={tone.gateway} width={2.4} /><Reading x={218} y={y + 8} id="41" color={tone.gateway} /></g>}
  {k === 2 && <g><Arrow x1={328} y1={y + 8} x2={118} y2={y + 8} color={tone.good} width={2.4} dashed="6 4" /><Mark x={222} y={y + 28} color={tone.good}>got 41</Mark></g>}
</g>; })}<Mark x={42} y={256}>gateway</Mark><Mark x={358} y={256}>dashboard</Mark></g>;

const ChoiceAndReason = () => <g>
  <Mark x={96} y={20}>design document</Mark><Mark x={312} y={20}>decision record</Mark>
  <Sheet x={14} y={32} w={164} h={158} tone={tone.gateway}>{['send directly', 'queue at gateway', 'queue at station'].map((name, k) => <g key={name}><circle cx="32" cy={64 + k * 44} r="7" fill={k === 1 ? tone.gateway : 'none'} fillOpacity=".4" stroke={tone.gateway} strokeWidth="1.7" /><Mark x={46} y={68 + k * 44} anchor="start">{name}</Mark><Scribble x={46} y={80 + k * 44} w={96} widths={[1]} /></g>)}</Sheet>
  <Mark x={96} y={210} color={c.muted}>several ways, compared</Mark><Arrow x1={186} y1={110} x2={228} y2={110} color={tone.good} width={2.8} />
  <Sheet x={238} y={52} w={148} h={118} tone={tone.good}><Written x={250} y={82} pieces={[['queue at gateway', 'new']]} /><Mark x={250} y={108} anchor="start">because …</Mark><Mark x={250} y={130} anchor="start">so we must …</Mark><Tick x={362} y={150} size={8} /></Sheet><Mark x={312} y={210} color={c.muted}>one choice, and why</Mark>
</g>;

const Clock = ({ y, x1, x2, who, note, start, color }) => <g><Colleague x={32} y={y} s={0.8} tone={color} />{start && <Mark x={x1} y={y + 24} anchor="start" color={color}>{start}</Mark>}<path d={`M72 ${y}H388`} stroke={c.axis} strokeWidth="1.6" /><path d={`M${x1} ${y}H${x2}`} stroke={color} strokeWidth="6" /><path d={`M${x1} ${y - 9}v18M${x2} ${y - 9}v18`} stroke={color} strokeWidth="2.4" /><Mark x={(x1 + x2) / 2} y={y - 14} color={color}>{note}</Mark>{who && <Mark x={32} y={y + 30}>{who}</Mark>}</g>;
const t = s => 84 + s * 10;
const TwoReadersOneTest = () => <g>
  <Written x={200} y={22} anchor="middle" pieces={['“After reconnect, sync data ', ['quickly', 'cut'], '”']} />
  <Clock y={70} x1={t(2)} x2={t(9)} who="tester 1" start="from the first send" note="first arrival: 7 s" color={tone.gap} /><Clock y={132} x1={t(0)} x2={t(27)} who="tester 2" start="from link restored" note="last arrival: 27 s" color={tone.bad} />
  <Guide d="M14 176H386" />
  <Written x={200} y={200} anchor="middle" pieces={[['each', 'new'], ' ID, ', ['link back', 'new'], ' to ', ['service log', 'new'], ', ', ['20 s', 'new']]} />
  <Clock y={240} x1={t(0)} x2={t(27)} who="anyone" note="" color={tone.good} /><path d={`M${t(20)} 218v46`} stroke={tone.reader} strokeWidth="2.4" strokeDasharray="5 4" /><Mark x={t(20)} y={280} color={tone.reader}>20 s limit</Mark><Mark x={t(8)} y={263} color={tone.good}>same clock, same verdict</Mark><Mark x={t(27)} y={228} color={tone.bad}>late</Mark>
</g>;

const FollowTheId = () => <g>
  <path d="M200 66V104M200 104H72V128M200 104V128M200 104H328V128" fill="none" stroke={tone.gateway} strokeWidth="2.4" />
  <Sheet x={128} y={12} w={144} h={54} tone={tone.gateway} title="Requirement"><Label x={138} y={50} anchor="start" size={15} mono tone={tone.gateway}>REC-01</Label></Sheet>
  {[['Design', 'DD-04', 72], ['Test', 'V-01', 200], ['Report', 'BR-01', 328]].map(([name, id, x]) => <g key={name}><Sheet x={x - 54} y={130} w={108} h={96} title={name}><Label x={x - 44} y={170} anchor="start" size={14} mono>{id}</Label><Scribble x={x - 44} y={184} w={84} widths={[0.9]} /><Label x={x - 44} y={210} anchor="start" size={14} mono tone={tone.gateway}>→ REC-01</Label></Sheet></g>)}
  <Mark x={200} y={250} color={c.muted}>change the requirement, and you know what to recheck</Mark>
</g>;

const FourVerdicts = () => { const x = s => 74 + s * 9.6; return <g>
  <path d={`M${x(0)} 30V184`} stroke={tone.gateway} strokeWidth="2.4" /><Mark x={x(0)} y={20} color={tone.gateway}>link back</Mark><path d={`M${x(20)} 30V184`} stroke={tone.reader} strokeWidth="2.4" strokeDasharray="6 4" /><Mark x={x(20)} y={20} color={tone.reader}>20 s limit</Mark><path d={`M${x(30)} 30V184`} stroke={c.axis} strokeWidth="1.8" /><Mark x={x(30)} y={20} color={c.muted}>log ends</Mark>
  {[[41, 6], [42, 10], [43, 14], [44, null]].map(([id, s], k) => { const y = 52 + k * 36; return <g key={id}><Reading x={32} y={y} id={id} lost={s === null} /><Guide d={`M${x(0)} ${y}H${x(s ?? 30)}`} tone={s === null ? tone.bad : tone.good} width={2} dash={s === null ? '3 5' : 'none'} />{s === null ? <Mark x={x(10)} y={y - 7} color={tone.bad}>nothing in the log</Mark> : <g><circle cx={x(s)} cy={y} r="6" fill={tone.good} /><Label x={x(s) + 14} y={y + 5} anchor="start" size={13} mono>{s + ' s'}</Label></g>}</g>; })}
  <Mark x={200} y={208}>3 of 4 confirmed, so the requirement is not met</Mark></g>; };

const InsideTheReview = () => <g>
  <rect x="92" y="34" width="216" height="142" rx="10" fill={tone.gateway} fillOpacity=".09" stroke={tone.gateway} strokeWidth="2.4" strokeDasharray="8 4" /><Mark x={200} y={24} color={tone.gateway}>please review this</Mark>
  <Device kind="sensor" x={128} y={90} tone={tone.record} /><Device kind="gateway" x={200} y={90} tone={tone.gateway} /><Device kind="server" x={272} y={90} tone={tone.service} /><path d="M146 90h32M222 90h30" stroke={c.axis} strokeWidth="2" /><Mark x={200} y={136}>one station,</Mark><Mark x={200} y={152}>normal load</Mark>
  {[[44, ['screen', 'changes']], [356, ['busy', 'load']]].map(([x, lines]) => <g key={x}><rect x={x - 34} y="64" width="68" height="54" rx="6" fill="none" stroke={tone.gap} strokeWidth="1.7" strokeDasharray="4 4" /><Text x={x} y={88} lines={lines} tone={c.muted} /></g>)}<Mark x={44} y={138} color={tone.gap}>not now</Mark><Mark x={356} y={138} color={tone.gap}>not now</Mark>
</g>;

const SystemPath = () => <g>
  <Device kind="sensor" x={40} y={72} label="station" tone={tone.record} /><Device kind="gateway" x={160} y={72} label="gateway" tone={tone.gateway} /><Device kind="server" x={352} y={72} label="dashboard" sub="service" tone={tone.service} />
  <Arrow x1={64} y1={72} x2={134} y2={72} color={tone.record} width={2.2} /><Reading x={98} y={50} id="41" />
  <Reading x={160} y={34} id="41" color={tone.gateway} /><Mark x={160} y={16} color={tone.gateway}>local copy</Mark>
  <Arrow x1={186} y1={66} x2={328} y2={66} color={tone.gateway} width={2.6} /><Reading x={256} y={50} id="41" color={tone.gateway} />
  <Arrow x1={328} y1={84} x2={186} y2={84} color={tone.good} width={2.6} dashed="6 4" /><Mark x={256} y={104} color={tone.good}>got 41</Mark><Mark x={200} y={148} color={c.muted}>the copy stays until “got 41” returns</Mark>
</g>;

const RepeatedId = () => <g>
  <Mark x={80} y={18} color={tone.gateway}>gateway</Mark><Mark x={320} y={18} color={tone.service}>service</Mark><path d="M80 26V226M320 26V226" stroke={c.axis} strokeWidth="2" />
  <Arrow x1={80} y1={44} x2={318} y2={58} color={tone.gateway} width={2.4} /><Reading x={176} y={49} id="41" color={tone.gateway} /><Mark x={332} y={64} anchor="start" color={tone.good}>keep</Mark>
  <Arrow x1={320} y1={84} x2={204} y2={92} color={tone.good} width={2.4} dashed="6 4" /><Cross x={190} y={93} /><Mark x={256} y={80} color={tone.good}>got 41</Mark><Mark x={178} y={114} anchor="end" color={tone.bad}>lost</Mark>
  <Arrow x1={80} y1={134} x2={318} y2={148} color={tone.gateway} width={2.4} /><Reading x={176} y={139} id="41" color={tone.gateway} /><Mark x={70} y={138} anchor="end">again</Mark><Mark x={332} y={150} anchor="start">seen</Mark><Mark x={332} y={166} anchor="start">before</Mark>
  <Arrow x1={320} y1={184} x2={82} y2={198} color={tone.good} width={2.4} dashed="6 4" /><Mark x={200} y={182} color={tone.good}>got 41</Mark><Mark x={200} y={246} color={c.muted}>sent twice, counted once</Mark>
</g>;

const SameFour = () => <g>{[['send directly', false], ['queue at the gateway', true]].map(([name, queue], k) => { const y = 74 + k * 114; return <g key={name}>
  <Mark x={14} y={y - 44} anchor="start" color={queue ? tone.gateway : tone.record}>{name}</Mark><Device kind="gateway" x={44} y={y} tone={queue ? tone.gateway : tone.record} /><Device kind="server" x={356} y={y} tone={tone.service} />
  <path d={`M72 ${y}H176M224 ${y}H328`} stroke={c.axis} strokeWidth="2" /><Mark x={200} y={y + 4} color={tone.gap}>link down</Mark>
  {[41, 42, 43, 44].map((id, j) => <Reading key={id} x={(queue ? 86 : 144) + j * 36} y={y - 24} id={id} lost={!queue} color={tone.gateway} />)}
  <Mark x={200} y={y + 32} color={queue ? tone.gateway : tone.bad}>{queue ? 'kept, and the queue takes space' : 'no copy to send again'}</Mark></g>; })}<Guide d="M14 124H386" /></g>;

const Forgotten = () => <g>
  <Mark x={98} y={20}>meeting note</Mark><Mark x={302} y={20}>decision record</Mark><Guide d="M200 10V236" />
  <Sheet x={20} y={32} w={156} h={106} tone={tone.bad}><Text x={32} y={74} anchor="start" lines={['“Everyone liked', 'the queue.', 'Go ahead.”']} /></Sheet>
  <Sheet x={220} y={32} w={164} h={106} tone={tone.good} title="ADR-07"><Written x={230} y={74} pieces={[['queue at gateway', 'new']]} size={13} /><Written x={230} y={96} pieces={[['nothing resends now', 'new']]} size={13} /><Written x={230} y={118} pieces={[['limit its size', 'new']]} size={13} /></Sheet>
  {['Which queue?', 'Why?', 'What must we watch?'].map((q, k) => <g key={q}><Mark x={42} y={168 + k * 26} anchor="start">{q}</Mark><Cross x={26} y={164 + k * 26} size={5} /><Mark x={246} y={168 + k * 26} anchor="start">{q}</Mark><Tick x={230} y={164 + k * 26} /></g>)}
</g>;

const OldRecordStays = () => <g>
  <path d="M14 134H386" stroke={c.axis} strokeWidth="2" />
  <Sheet x={26} y={18} w={132} h={92} tone={tone.frame} title="ADR-07"><Mark x={36} y={60} anchor="start">queue at gateway</Mark><Mark x={36} y={92} anchor="start" color={tone.bad}>superseded</Mark></Sheet>
  <Sheet x={246} y={18} w={132} h={92} tone={tone.good} title="ADR-12"><Mark x={256} y={60} anchor="start">queue on disk</Mark><Mark x={256} y={92} anchor="start" color={tone.good}>accepted</Mark></Sheet>
  <Arrow x1={164} y1={54} x2={240} y2={54} color={tone.gateway} width={2.2} /><Arrow x1={240} y1={76} x2={164} y2={76} color={tone.gateway} width={2.2} /><Mark x={202} y={44} color={c.muted}>linked</Mark>
  <path d="M92 110V134M312 110V134M202 128v12" stroke={c.axis} strokeWidth="2" /><Mark x={202} y={156} color={tone.gap}>new evidence</Mark>
  {[62, 120].map(x => <g key={x}><Watch x={x} y={186} r={12} color={tone.gateway} /><Guide d={`M${x} 166V138`} tone={tone.gateway} /></g>)}<Mark x={92} y={218} color={c.muted}>these tests make sense</Mark><Mark x={92} y={234} color={c.muted}>only with ADR-07</Mark><Watch x={312} y={186} r={12} color={tone.good} /><Guide d="M312 166V138" tone={tone.good} />
</g>;

export default {
  'need-to-obligation': [200, NeedToObligation], 'hold-until-confirmed': [266, HoldUntilConfirmed], 'choice-and-reason': [222, ChoiceAndReason],
  'requirements-handoff': [290, TwoReadersOneTest], 'follow-the-id': [262, FollowTheId], 'four-verdicts': [220, FourVerdicts],
  'inside-the-review': [188, InsideTheReview], 'design-docs': [160, SystemPath], 'repeated-id': [258, RepeatedId], 'same-four-readings': [230, SameFour],
  'decision-records': [240, Forgotten], 'old-record-stays': [244, OldRecordStays],
};
