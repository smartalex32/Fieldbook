import React from 'react';
import { Arrow, Bubble, c, Colleague, Cross, Device, Guide, Mark, Reading, Scribble, Sheet, Text, Tick, tone, Unknown, Written } from './parts.jsx';

/** Dots on a screen, with nothing where the link was down. */
const Trace = ({ x, y, w }) => <g>{Array.from({ length: 13 }, (_, k) => ({ k, down: k > 4 && k < 8 })).map(({ k, down }) => !down && <circle key={k} cx={x + 12 + k * (w - 24) / 12} cy={y + Math.sin(k * 0.9) * 9} r="4.2" fill={tone.service} />)}</g>;

const GapOnTheScreen = () => <g>
  <rect x="60" y="14" width="280" height="98" rx="6" fill={tone.service} fillOpacity=".08" stroke={tone.service} strokeWidth="1.9" />
  <Trace x={60} y={66} w={280} />
  <rect x="166" y="38" width="72" height="54" rx="4" fill="none" stroke={tone.gap} strokeWidth="1.9" strokeDasharray="5 4" /><Mark x={202} y={32} color={tone.gap}>link down</Mark><Mark x={202} y={70} color={tone.gap}>nothing</Mark>
  <Colleague x={62} y={208} tone={tone.reader} name="operator" /><Bubble x={14} y={124} w={168} lines={['Can I write today’s', 'summary?']} tone={tone.reader} from="bottom" at={0.28} />
  <Colleague x={338} y={208} tone={tone.gateway} name="engineer" /><Bubble x={218} y={124} w={168} lines={['Which part should', 'I look at?']} tone={tone.gateway} from="bottom" at={0.72} />
</g>;

const OneNoteTwoActions = () => <g>
  <Colleague x={46} y={56} tone={tone.reader} name="operator" /><Arrow x1={76} y1={56} x2={136} y2={56} color={tone.reader} />
  <Sheet x={150} y={12} w={176} h={92} title="Daily summary">{[0, 1, 2, 3].map(k => <g key={k}><rect x={162 + k * 39} y="48" width="34" height="34" rx="3" fill={k === 2 ? 'none' : tone.good} fillOpacity=".24" stroke={k === 2 ? tone.gap : tone.good} strokeWidth="1.7" strokeDasharray={k === 2 ? '4 3' : undefined} /></g>)}<Mark x={257} y={70} color={tone.gap}>?</Mark></Sheet>
  <Mark x={238} y={122} color={c.muted}>leave one window out, or not?</Mark>
  <Guide d="M20 140H380" />
  <Colleague x={46} y={196} tone={tone.gateway} name="engineer" /><Arrow x1={76} y1={196} x2={136} y2={196} color={tone.gateway} />
  <Mark x={184} y={164}>gateway</Mark><Mark x={292} y={164}>dashboard</Mark>
  {[41, 42, 51].map((id, k) => <g key={id}><Reading x={184} y={184 + k * 28} id={id} color={tone.gateway} /><Reading x={292} y={184 + k * 28} id={id} color={tone.service} lost={k < 2} /><Guide d={`M206 ${184 + k * 28}H270`} tone={k < 2 ? tone.bad : tone.good} />{k < 2 ? <Cross x={238} y={184 + k * 28} size={5} /> : <Tick x={238} y={184 + k * 28} />}</g>)}
  <Mark x={238} y={270} color={c.muted}>which IDs stopped, and where?</Mark>
</g>;

const LiveOrRecovered = () => <g>
  <rect x="96" y="30" width="120" height="158" fill={tone.gap} fillOpacity=".12" /><Mark x={156} y={22} color={tone.gap}>link down</Mark>
  <Mark x={14} y={54} anchor="start">recorded</Mark><Mark x={14} y={70} anchor="start">at station</Mark><path d="M106 66H386M106 164H386" stroke={c.axis} strokeWidth="1.8" />
  <Mark x={14} y={160} anchor="start">confirmed by</Mark><Mark x={14} y={176} anchor="start">dashboard</Mark>
  <Arrow x1={130} y1={80} x2={272} y2={150} color={tone.gateway} width={2.4} /><Arrow x1={182} y1={80} x2={308} y2={150} color={tone.gateway} width={2.4} /><Arrow x1={352} y1={80} x2={360} y2={150} color={tone.good} width={2.4} />
  <Reading x={130} y={66} id="41" color={tone.gateway} /><Reading x={182} y={66} id="42" color={tone.gateway} /><Reading x={352} y={66} id="51" color={tone.good} />
  <Reading x={274} y={164} id="41" color={tone.gateway} /><Reading x={312} y={164} id="42" color={tone.gateway} /><Reading x={362} y={164} id="51" color={tone.good} />
  <Mark x={214} y={212} color={tone.gateway}>recovered: recorded early, arrives late</Mark><Mark x={384} y={42} anchor="end" color={tone.good}>live: arrives at once</Mark>
</g>;

const FirstLineFirst = () => <g>
  {[[14, false], [214, true]].map(([x, first]) => <g key={x}><Sheet x={x} y={34} w={172} h={176} tone={first ? tone.good : tone.bad} />
    {[0, 1, 2, 3, 4].map(k => { const action = k === (first ? 0 : 4); return <g key={k}>{action ? <Text x={x + 12} y={62 + k * 32} anchor="start" lines={['Leave 41 and 42 out']} tone={tone.reader} /> : <Scribble x={x + 12} y={54 + k * 32} w={138} widths={[1, 0.7]} />}</g>; })}
    <Mark x={x + 86} y={22}>{first ? 'action first' : 'action last'}</Mark></g>)}
  <Guide d="M8 124H392" tone={tone.gap} dash="7 4" width={2.2} /><Mark x={200} y={230} color={tone.gap}>dashed line: where a busy reader stops</Mark>
</g>;

const WhoSentWhat = () => <g>
  <Written x={200} y={26} anchor="middle" pieces={[['They', 'cut'], ' were sent after ', ['it', 'cut'], ' came back.']} />
  {[['41, 42?', 58], ['alerts?', 142]].map(([name, x]) => <g key={name}><Guide d={`M108 34L${x} 62`} tone={tone.gap} /><rect x={x - 36} y="64" width="72" height="26" rx="13" fill={c.plot} stroke={tone.gap} strokeWidth="1.6" strokeDasharray="4 3" /><Mark x={x} y={82}>{name}</Mark></g>)}
  {[['link?', 236], ['gateway?', 338]].map(([name, x]) => <g key={name}><Guide d={`M240 34L${x} 62`} tone={tone.gap} /><rect x={x - 38} y="64" width="76" height="26" rx="13" fill={c.plot} stroke={tone.gap} strokeWidth="1.6" strokeDasharray="4 3" /><Mark x={x} y={82}>{name}</Mark></g>)}
  <Guide d="M20 112H380" />
  <Written x={200} y={142} anchor="middle" pieces={[['The gateway', 'new'], ' sent ', ['IDs 41 and 42', 'new']]} /><Written x={200} y={162} anchor="middle" pieces={['after ', ['the link', 'new'], ' returned.']} />
  <Device kind="gateway" x={62} y={208} label="gateway" tone={tone.gateway} /><Device kind="server" x={338} y={208} label="dashboard" tone={tone.service} /><Arrow x1={92} y1={208} x2={308} y2={208} color={tone.good} width={2.6} /><Reading x={172} y={208} id="41" color={tone.gateway} /><Reading x={216} y={208} id="42" color={tone.gateway} />
</g>;

const MarkedUpNote = () => <g>
  <Sheet x={10} y={8} w={380} h={98} tone={tone.bad} title="First draft">
    <Written x={20} y={54} pieces={['Ingest is ', ['back in business', 'cut'], '. ', ['It', 'cut'], ' synced, but']} /><Written x={20} y={82} pieces={[['two of them', 'cut'], ' ', ['may need checking', 'cut'], '.']} />
  </Sheet>
  <Mark x={384} y={82} anchor="end" color={tone.bad}>which two? do what?</Mark>
  <Arrow x1={200} y1={112} x2={200} y2={134} color={tone.good} width={2.6} />
  <Sheet x={10} y={140} w={380} h={126} tone={tone.good} title="For the operator">
    <Written x={20} y={186} pieces={[['Leave the outage window out', 'new'], ' of the summary.']} /><Written x={20} y={214} pieces={['Readings ', ['41 and 42', 'new'], ' are not confirmed yet.']} /><Written x={20} y={242} pieces={[['Ask station support', 'new'], ' to check those IDs.']} />
  </Sheet>
</g>;

const CommentOnTheLine = () => <g>
  <Sheet x={10} y={12} w={176} h={186} title="Daily note"><Scribble x={22} y={48} w={140} widths={[1, 0.8]} /><Written x={22} y={92} pieces={['The station']} /><Written x={22} y={112} pieces={[['restored all data', 'mark'], '.']} /><Scribble x={22} y={136} w={140} widths={[1, 0.9, 0.5]} /></Sheet>
  <Guide d="M138 118C170 128 180 44 212 44" tone={tone.reader} width={2} />
  {[['where', 'the exact words', 24, tone.reader], ['why it matters', 'ID 42 is not in the log', 84, tone.bad], ['what to change', 'say 42 is unconfirmed', 144, tone.good]].map(([head, line, y, color]) => <g key={head}><rect x="214" y={y} width="176" height="50" rx="6" fill={color} fillOpacity=".1" stroke={color} strokeWidth="1.7" /><Mark x={224} y={y + 20} anchor="start" color={color}>{head}</Mark><Mark x={224} y={y + 39} anchor="start">{line}</Mark></g>)}
  <path d="M302 74v10M302 134v10" stroke={c.axis} strokeWidth="2" />
</g>;

const ThreeKinds = () => <g>{[['blocking', 'fix this before use', tone.bad], ['question', 'answer, then we know', tone.gap], ['suggestion', 'usable either way', tone.good]].map(([name, line, color], k) => { const y = 54 + k * 76; return <g key={name}>
  <path d={`M112 ${y + 14}H388`} stroke={c.axis} strokeWidth="2" /><Mark x={12} y={y} anchor="start" color={color}>{name}</Mark><Sheet x={128} y={y - 28} w={34} h={40} tone={color}><Scribble x={134} y={y - 10} w={22} widths={[1, 0.6]} gap={8} /></Sheet>
  {k === 0 && <g stroke={color} strokeWidth="4"><path d={`M236 ${y + 14}v-42`} /><path d={`M212 ${y - 22}h48M212 ${y - 6}h48`} strokeWidth="5" /></g>}
  {k === 1 && <Unknown x={236} y={y - 10} r={15} />}
  {k === 2 && <path d={`M236 ${y + 14}v-42M236 ${y - 26}l22 -14`} stroke={color} strokeWidth="4" strokeLinecap="round" fill="none" />}
  <Arrow x1={172} y1={y - 8} x2={k === 0 ? 204 : k === 1 ? 214 : 330} y2={y - 8} color={color} width={2.4} />{k < 2 && <Arrow x1={270} y1={y - 8} x2={330} y2={y - 8} color={c.axis} width={1.8} dashed="4 4" />}
  <Mark x={k === 0 ? 236 : 236} y={y + 32} color={c.muted}>{line}</Mark><Mark x={362} y={y - 3}>use it</Mark></g>; })}</g>;

const ReasonStays = () => <g>
  <Mark x={100} y={20}>only in the chat</Mark><Mark x={300} y={20}>on the page</Mark><Guide d="M200 10V228" />
  <Bubble x={22} y={34} w={152} lines={['42 was missing,', 'so I changed it']} tone={tone.record} from="none" dash="4 4" /><Sheet x={48} y={110} w={104} h={46}><Scribble x={58} y={128} w={72} widths={[1, 0.8]} /></Sheet><Mark x={100} y={100} color={c.muted}>scrolls away</Mark>
  <Sheet x={224} y={34} w={152} h={118} tone={tone.good}><Scribble x={236} y={56} w={110} widths={[1, 0.8]} /><Written x={236} y={96} pieces={['42 unconfirmed']} /><Written x={236} y={118} pieces={[['see log, 30 s', 'new']]} /></Sheet>
  <Colleague x={52} y={190} tone={tone.reader} /><Colleague x={252} y={190} tone={tone.reader} /><Mark x={78} y={188} anchor="start" color={tone.bad}>Why was this</Mark><Mark x={78} y={204} anchor="start" color={tone.bad}>changed?</Mark><Mark x={278} y={188} anchor="start" color={tone.good}>I can check</Mark><Mark x={278} y={204} anchor="start" color={tone.good}>the log.</Mark><Mark x={200} y={246} color={c.muted}>a new reader, six months later</Mark>
</g>;

export default {
  'gap-on-the-screen': [248, GapOnTheScreen], 'one-note-two-actions': [280, OneNoteTwoActions], 'live-or-recovered': [222, LiveOrRecovered],
  'first-line-first': [240, FirstLineFirst], 'who-sent-what': [250, WhoSentWhat], 'audience-and-explanations': [274, MarkedUpNote],
  'constructive-review': [208, CommentOnTheLine], 'three-kinds-of-comment': [248, ThreeKinds], 'reason-stays-with-the-page': [256, ReasonStays],
};
