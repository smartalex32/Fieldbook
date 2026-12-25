import React from 'react';
import { Arrow, Barrier, c, Colleague, Device, Guide, Label, Mark, Scribble, Sheet, Text, Tick, tone, Unknown, Watch } from './parts.jsx';

const BackAndForward = () => <g>
  <path d="M14 132H386" stroke={c.axis} strokeWidth="2.2" /><path d="M200 26V140" stroke={tone.reader} strokeWidth="2.6" /><Mark x={200} y={18} color={tone.reader}>today</Mark>
  <Sheet x={34} y={38} w={120} h={74} tone={tone.gateway} title="Report"><Scribble x={46} y={70} w={92} widths={[1, 0.8, 0.5]} /></Sheet><Sheet x={246} y={38} w={120} h={74} tone={tone.reader} title="Proposal" dash="6 4"><Scribble x={258} y={70} w={92} widths={[1, 0.8, 0.5]} /></Sheet>
  <Arrow x1={190} y1={76} x2={162} y2={76} color={tone.gateway} width={2.6} /><Arrow x1={210} y1={76} x2={238} y2={76} color={tone.reader} width={2.6} />
  {[60, 94, 128].map(x => <Watch key={x} x={x} y={160} r={10} color={tone.gateway} />)}{[272, 306, 340].map(x => <circle key={x} cx={x} cy="160" r="10" fill="none" stroke={tone.reader} strokeWidth="1.8" strokeDasharray="3 3" />)}
  <Mark x={94} y={194}>tests we ran</Mark><Mark x={306} y={194}>work we ask for</Mark>
</g>;

const MinutesForTheDecision = () => { const x = m => 20 + m * 36; return <g>{[['background first', [['history of the queue', 0, 7, tone.record], ['ask', 7, 10, tone.reader]], tone.bad], ['request first', [['ask', 0, 2, tone.reader], ['evidence', 2, 4, tone.gateway], ['decide', 4, 6, tone.good], ['more questions', 6, 10, tone.record]], tone.good]].map(([name, parts, color], k) => { const y = 38 + k * 84; return <g key={name}><Mark x={20} y={y - 12} anchor="start" color={color}>{name}</Mark>{parts.map(([text, a, b, fill]) => <g key={text}><rect x={x(a) + 1} y={y} width={x(b) - x(a) - 2} height="34" rx="3" fill={fill} fillOpacity=".22" stroke={fill} strokeWidth="1.7" /><Mark x={(x(a) + x(b)) / 2} y={y + 22}>{text}</Mark></g>)}</g>; })}
  <path d={`M${x(6)} 30V82M${x(6)} 104V164`} stroke={tone.gap} strokeWidth="2.6" strokeDasharray="6 4" /><Mark x={x(6)} y={96} color={tone.gap}>the sponsor is called away</Mark>{[0, 2, 4, 6, 8, 10].map(m => <Label key={m} x={x(m)} y={182} size={13} mono weight={500} tone={c.muted}>{m}</Label>)}<Mark x={200} y={202} color={c.muted}>Minutes into the meeting</Mark></g>; };

const Station = ({ x, y, ok }) => <g transform={`translate(${x} ${y}) scale(.62)`}><Device kind="sensor" x={0} y={0} tone={ok ? tone.record : tone.gap} /></g>;
const CostOfEachChoice = () => <g>{[['wait', 'no cost now', 'question still open', tone.record], ['test for half a day', 'one bench, one engineer', 'evidence to decide with', tone.reader], ['roll out now', 'every station', 'you find out in the field', tone.bad]].map(([name, cost, result, color], k) => { const y = 46 + k * 86; return <g key={name}>
  <Mark x={14} y={y - 22} anchor="start" color={color}>{name}</Mark>
  {k === 0 && <path d={`M30 ${y - 8}h20l-20 28h20zM30 ${y - 8}h20M30 ${y + 20}h20`} fill={color} fillOpacity=".12" stroke={color} strokeWidth="2" strokeLinejoin="round" />}{k === 1 && <g><Watch x={40} y={y + 6} r={14} color={color} /></g>}{k === 2 && [20, 42, 64].map(x => <Station key={x} x={x} y={y + 10} />)}
  <Mark x={92} y={y + 11} anchor="start">{cost}</Mark><Arrow x1={260} y1={y + 6} x2={280} y2={y + 6} color={color} width={2.4} />
  {k === 0 ? <Unknown x={300} y={y + 6} /> : k === 1 ? <g><rect x="290" y={y - 7} width="20" height="26" rx="2" fill={c.plot} stroke={color} strokeWidth="1.8" /><Scribble x={294} y={y} w={12} widths={[1, 0.7, 1]} gap={6} /></g> : <Unknown x={300} y={y + 6} />}
  <Mark x={384} y={y + 36} anchor="end" color={c.muted}>{result}</Mark>{k < 2 && <Guide d={`M14 ${y + 45}H386`} />}</g>; })}</g>;

const GateBeforeThePilot = () => <g>
  <path d="M14 116H386" stroke={c.axis} strokeWidth="2.4" /><Watch x={44} y={86} color={tone.gateway} /><Text x={52} y={140} lines={['half a day', 'on the bench']} />
  <Arrow x1={70} y1={92} x2={124} y2={92} color={tone.gateway} width={2.4} /><Barrier x={150} y={116} open color={tone.good} /><Text x={176} y={22} lines={['all in time,', 'nothing missing']} tone={tone.good} /><Arrow x1={204} y1={92} x2={268} y2={92} color={tone.good} width={2.4} />
  <Device kind="sensor" x={312} y={90} tone={tone.record} /><Colleague x={350} y={90} tone={tone.reader} s={0.8} /><Text x={330} y={140} lines={['sponsor reviews', 'one-station pilot']} />
  <path d="M150 122V184H176" fill="none" stroke={tone.bad} strokeWidth="2.4" strokeDasharray="6 4" /><rect x="180" y="170" width="190" height="30" rx="5" fill={tone.bad} fillOpacity=".1" stroke={tone.bad} strokeWidth="1.8" /><Mark x={275} y={190}>stop and find out why</Mark><Text x={82} y={184} lines={['late, missing', 'or cannot tell']} tone={tone.bad} />
</g>;

const OneThread = () => <g>
  <path d="M14 92C60 128 110 128 134 92S250 56 266 92S316 116 330 116" fill="none" stroke={tone.reader} strokeWidth="3" />
  {[['1', ['Give us half', 'a day to test'], tone.reader], ['2', ['The queue met', '20 s in one run'], tone.gateway], ['3', ['Pilot only if', 'both tests pass'], tone.good]].map(([n, lines, color], k) => { const x = 12 + k * 129; return <g key={n}><rect x={x} y="26" width="118" height="104" rx="5" fill={c.plot} /><rect x={x} y="26" width="118" height="104" rx="5" fill={color} fillOpacity=".08" stroke={color} strokeWidth="1.9" /><Text x={x + 59} y={48} lines={lines} />
    {k === 0 && <Watch x={x + 59} y={102} r={14} color={color} />}{k === 1 && [[2, tone.record], [4, tone.gateway]].map(([count, fill], j) => <g key={count}>{[0, 1, 2, 3].map(i => <rect key={i} x={x + 28 + j * 38} y={112 - i * 9} width="24" height="7" fill={i < count ? fill : 'none'} fillOpacity=".5" stroke={fill} strokeWidth="1.2" />)}</g>)}{k === 2 && <Barrier x={x + 44} y={124} color={color} w={34} />}<Mark x={x + 59} y={18} color={color}>{'slide ' + n}</Mark></g>; })}
  <Guide d="M200 134V160" /><Sheet x={116} y={162} w={168} h={42} tone={tone.frame} title="backup: every time" /><Mark x={200} y={224} color={c.muted}>ready if somebody asks</Mark>
</g>;

const AnswerInsideTheFence = () => <g>
  <Mark x={200} y={20} color={tone.reader}>“Will it work in the field?”</Mark>
  <rect x="14" y="36" width="182" height="142" rx="8" fill={tone.good} fillOpacity=".08" stroke={tone.good} strokeWidth="2.2" /><Mark x={105} y={58} color={tone.good}>on the bench</Mark>
  <Mark x={28} y={90} anchor="start">normal run</Mark><Label x={150} y={91} size={16} mono>4 of 4</Label><Guide d="M28 106H182" /><Mark x={28} y={130} anchor="start">busy run</Mark><Label x={150} y={131} size={16} mono>2 of 4</Label><Mark x={105} y={162} color={c.muted}>confirmed in 20 s</Mark>
  <rect x="208" y="36" width="178" height="142" rx="8" fill={tone.gap} fillOpacity=".07" stroke={tone.gap} strokeWidth="1.8" strokeDasharray="6 5" /><Mark x={297} y={58} color={tone.gap}>in the field</Mark>
  {['weather', 'long outages', 'and more'].map((name, k) => <g key={name}><Unknown x={230} y={86 + k * 32} r={9} /><Mark x={248} y={91 + k * 32} anchor="start" color={c.muted}>{name}</Mark></g>)}
  <Text x={105} y={204} lines={['“Yes for one', 'normal bench run.”']} tone={tone.good} /><Text x={297} y={204} lines={['“Next a busy bench test,', 'then maybe a pilot.”']} tone={tone.gap} />
</g>;

export default {
  'back-and-forward': [204, BackAndForward], 'minutes-for-the-decision': [212, MinutesForTheDecision], 'cost-of-each-choice': [266, CostOfEachChoice],
  'pilot-proposal': [212, GateBeforeThePilot], 'decision-presentation': [234, OneThread], 'answer-inside-the-fence': [234, AnswerInsideTheFence],
};
