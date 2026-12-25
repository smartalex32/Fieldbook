import React from 'react';
import { Arrow, Bubble, c, Colleague, Cross, Curve, Days, FigurePlot, Guide, Label, Mark, Person, Redacted, Scribble, Sheet, Signature, Strip, Text, Tick, tone, Unknown } from './parts.jsx';

const Report = ({ x, y, w = 112, h = 132, hide }) => <Sheet x={x} y={y} w={w} h={h} title="Repair report" tone={tone.work}>
  {hide ? <Redacted x={x + 10} y={y + 42} w={w - 40} /> : <Mark x={x + 10} y={y + 43} anchor="start">call 0142…</Mark>}<Scribble x={x + 10} y={y + 56} w={w - 24} widths={[1, 0.8]} /><path d={`M${x + 14} ${y + h - 16}v-36h40v36ZM${x + 62} ${y + h - 16}l16 -30l16 30Z`} fill={tone.private} fillOpacity={hide ? 0 : 0.2} stroke={tone.private} strokeWidth="1.7" strokeDasharray={hide ? '3 3' : undefined} /></Sheet>;

function TwoUses() {
  return <><Report x={14} y={36} /><Arrow x1={132} y1={74} x2={232} y2={52} color={tone.people} /><Colleague x={268} y={48} tone={tone.work} /><Mark x={296} y={44} anchor="start">dispatcher</Mark><Mark x={296} y={61} anchor="start" color={c.muted}>one number</Mark><Mark x={182} y={42}>to book a visit</Mark>
    <Arrow x1={132} y1={130} x2={232} y2={150} color={tone.people} /><g fill={tone.people} fillOpacity=".3" stroke={tone.people} strokeWidth="1.6"><path d="M244 170v-22h12v22ZM262 170v-36h12v36ZM280 170v-14h12v14Z" /></g><Mark x={302} y={150} anchor="start">public meeting</Mark><Mark x={302} y={167} anchor="start" color={c.muted}>counts only</Mark><Mark x={182} y={168}>to explain delays</Mark></>;
}

function TwoChecks() {
  return <><Report x={144} y={18} /><path d="M150 47h84v19h-84Z" fill="none" stroke={tone.people} strokeWidth="2.4" /><path d="M152 92h92v48h-92Z" fill="none" stroke={tone.private} strokeWidth="2.4" /><Guide d="M116 56L148 56" tone={tone.people} /><Text x={64} y={50} lines={['could this harm', 'the resident?']} tone={tone.people} /><Guide d="M246 116L282 116" tone={tone.private} /><Text x={336} y={108} lines={['may the county', 'publish this', 'drawing?']} tone={tone.private} /></>;
}

function ThreeVersions() {
  const copy = (x, name, who, hidden) => <g><Sheet x={x} y={22} w={96} h={100} tone={tone.work}>{[0, 1, 2, 3, 4].map(k => hidden.includes(k) ? <Redacted key={k} x={x + 10} y={48 + k * 16} w={72} /> : <path key={k} d={`M${x + 10} ${43 + k * 16}h${[72, 60, 72, 44, 66][k]}`} stroke={tone.frame} strokeWidth="4" />)}</Sheet><Mark x={x + 48} y={142}>{name}</Mark><Mark x={x + 48} y={159} color={c.muted}>{who}</Mark></g>;
  return <>{copy(16, 'full record', 'two named staff', [])}{copy(152, 'repair notes', 'the repair team', [0, 1])}{copy(288, 'summary', 'everyone', [0, 1, 3])}</>;
}

function TwoNotices() {
  const x = h => 40 + h * 3.4;
  return <><Mark x={x(0)} y={24} anchor="start">the organisation learns of the breach</Mark><path d={`M${x(0)} 32V248`} stroke={tone.harm} strokeWidth="2.4" /><rect x={x(0)} y="52" width={x(72) - x(0)} height="34" fill={tone.decide} fillOpacity=".2" stroke={tone.decide} strokeWidth="1.8" /><Mark x={x(36)} y={74}>tell the regulator</Mark><path d={`M${x(72)} 40V96`} stroke={tone.unknown} strokeWidth="2.6" strokeDasharray="7 4" /><Mark x={x(72) + 8} y={74} anchor="start">72 hours</Mark>
    <path d={`M${x(0)} 106H${x(60)}V140H${x(0)}Z`} fill={tone.people} fillOpacity=".25" /><path d={`M${x(60)} 106h34v34h-34Z`} fill={tone.people} fillOpacity=".1" /><path d={`M${x(60)} 106H${x(0)}V140H${x(60)}`} fill="none" stroke={tone.people} strokeWidth="1.8" /><path d={`M${x(60)} 106h34M${x(60)} 140h34`} stroke={tone.people} strokeWidth="1.8" strokeDasharray="4 5" /><Mark x={x(0) + 8} y={128} anchor="start">tell people as soon as possible</Mark><Mark x={x(0) + 8} y={158} anchor="start">only if the risk is likely high</Mark>
    <path d={`M${x(0)} 206H${x(98)}`} stroke={tone.work} strokeWidth="7" strokeOpacity=".5" /><Mark x={x(2)} y={194} anchor="start">limit the harm, fix it, check the fix</Mark><path d={`M${x(0)} 240H${x(100)}`} stroke={c.axis} strokeWidth="2" />{[0, 24, 48, 72, 96].map(h => <Label key={h} x={x(h)} y={260} size={13} mono weight={500} tone={c.muted}>{h}</Label>)}<Mark x={x(48)} y={278} color={c.muted}>hours</Mark></>;
}

function MinimumReport() {
  return <><Sheet x={14} y={20} w={196} h={134} title="Case R-17" tone={tone.work}><Mark x={24} y={62} anchor="start">Resident notices, Tuesday</Mark><Mark x={24} y={82} anchor="start">may have reached others</Mark><Mark x={24} y={102} anchor="start">cause not known</Mark><Redacted x={24} y={122} w={130} /><Redacted x={24} y={139} w={90} /></Sheet>
    <Arrow x1={216} y1={62} x2={276} y2={48} color={tone.people} width={2.6} /><rect x="284" y="26" width="84" height="40" rx="5" fill={tone.people} fillOpacity=".15" stroke={tone.people} strokeWidth="2" /><Mark x={326} y={51}>case inbox</Mark><Tick x={380} y={46} size={7} /><Arrow x1={216} y1={118} x2={276} y2={130} color={tone.harm} dashed="5 4" /><rect x="284" y="110" width="84" height="40" rx="5" fill={tone.harm} fillOpacity=".08" stroke={tone.harm} strokeWidth="2" strokeDasharray="5 3" /><Mark x={326} y={135}>team chat</Mark><Cross x={381} y={130} /></>;
}

function NoReply() {
  return <><rect x="40" y="44" width="346" height="26" fill={tone.harm} fillOpacity=".16" /><Mark x={213} y={62}>people may still be exposed</Mark><Days y={104} x1={30} stops={[[40, 'sent'], [126, '“received”'], [238, 'follow-up due'], [330, 'escalate']]} /><path d="M238 30V110" stroke={tone.unknown} strokeWidth="2.4" strokeDasharray="6 4" /><Mark x={238} y={24} color={tone.unknown}>nobody owns the fix</Mark><Arrow x1={330} y1={140} x2={330} y2={160} color={tone.decide} /><Colleague x={330} y={184} s={0.9} tone={tone.decide} /><Text x={226} y={176} lines={['someone who can', 'name an owner']} /></>;
}

// Made-up appointments: position across the county and up it, in twelfths.
const visits = [[1, 1], [1.6, 2.4], [2.4, 1.4], [3.1, 2.7], [0.8, 3.2], [2.8, 0.7], [5, 1.2], [5.9, 2.1], [4.7, 3.1], [6.6, 0.8], [7.2, 2.9], [9, 1.1], [10.4, 2.6], [1.4, 5], [2.6, 6.2], [3.3, 5.1], [0.9, 7], [5.2, 5.4], [6.1, 6.6], [7, 5], [6.4, 7.3], [4.8, 6.9], [9.6, 6.1], [11, 5.2], [10.1, 7.2]];
function PointsToCounts() {
  const s = 14; const [left, right, top] = [14, 218, 38]; const count = (i, j) => visits.filter(([x, y]) => Math.floor(x / 4) === i && Math.floor(y / 4) === j).length;
  return <><Mark x={left + 84} y={24}>What the analyst asked for</Mark><Mark x={right + 84} y={24}>What the forecast needs</Mark><rect x={left} y={top} width={12 * s} height={8 * s} fill={tone.harm} fillOpacity=".05" stroke={tone.frame} strokeWidth="1.6" />{visits.map(([x, y]) => <circle key={x + '-' + y} cx={left + x * s} cy={top + y * s} r="3.4" fill={tone.harm} />)}<Mark x={left + 84} y={172} color={c.muted}>address and time of each</Mark>
    {[0, 1, 2].map(i => [0, 1].map(j => <g key={i + '-' + j}><rect x={right + i * 4 * s} y={top + j * 4 * s} width={4 * s} height={4 * s} fill={tone.people} fillOpacity={0.08 + count(i, j) * 0.05} stroke={tone.people} strokeWidth="1.6" /><Label x={right + i * 4 * s + 28} y={top + j * 4 * s + 34} size={17} mono>{count(i, j)}</Label></g>))}<Mark x={right + 84} y={172} color={c.muted}>visits in each area, by week</Mark></>;
}

function StillRecognisable() {
  return <><Sheet x={14} y={30} w={164} h={92} title="No name on it" tone={tone.work}><Mark x={24} y={70} anchor="start">code 5813</Mark><Mark x={24} y={90} anchor="start">Mill Lane, 14:05</Mark><Mark x={24} y={110} anchor="start">Tuesday</Mark></Sheet><Arrow x1={184} y1={80} x2={228} y2={80} color={tone.harm} dashed="5 4" />
    <g fill={tone.work} fillOpacity=".12" stroke={tone.work} strokeWidth="1.8"><path d="M322 78h52v44h-52ZM314 78l34 -26l34 26Z" /></g><path d="M340 122v-24h16v24" fill="none" stroke={tone.work} strokeWidth="1.8" /><Person x={272} ground={122} color={tone.people} /><path d="M232 124H386" stroke={tone.frame} strokeWidth="3" /><Mark x={306} y={36}>the only house on the lane</Mark><Mark x={200} y={154}>place and time can point to one person</Mark></>;
}

function HowLongEachLives() {
  return <><Mark x={14} y={24} anchor="start">Dispatcher’s contact record</Mark><Strip x={60} y={32} w={112} h={28} tone={tone.private} text="4 weeks" /><Cross x={190} y={46} /><Mark x={204} y={51} anchor="start">deleted</Mark><Mark x={14} y={88} anchor="start">Analyst’s weekly count</Mark><Strip x={60} y={96} w={322} h={28} tone={tone.people} text="kept for planning, names nobody" /><Days y={142} x1={60} stops={[[60, 'visit'], [172, 'week 4'], [340, 'next year']]} /></>;
}

function LicenceFence() {
  const Pic = ({ x, y }) => <Sheet x={x} y={y} w={62} h={62} tone={tone.private}><path d={`M${x + 8} ${y + 40}v-20h18v20ZM${x + 34} ${y + 40}l9 -20l9 20Z`} fill={tone.private} fillOpacity=".25" stroke={tone.private} strokeWidth="1.5" /><Mark x={x + 31} y={y + 56}>by Vera</Mark></Sheet>;
  return <><rect x="14" y="38" width="172" height="112" rx="8" fill={tone.people} fillOpacity=".1" stroke={tone.people} strokeWidth="2.4" /><Mark x={100} y={26}>staff only: permitted</Mark><Pic x={30} y={62} /><Colleague x={138} y={92} tone={tone.work} /><Arrow x1={194} y1={94} x2={252} y2={94} color={tone.harm} dashed="6 4" /><Cross x={222} y={76} size={8} /><rect x="262" y="48" width="122" height="96" rx="6" fill={c.surface} stroke={tone.harm} strokeWidth="2" strokeDasharray="6 4" /><path d="M262 64h122" stroke={tone.harm} strokeWidth="1.4" /><Pic x={292} y={72} /><Mark x={322} y={26}>public website</Mark><Mark x={200} y={174}>the credit is there, the permission is not</Mark></>;
}

function SeveralRights() {
  return <><g fill={tone.work} fillOpacity=".12" stroke={tone.work} strokeWidth="2"><circle cx="180" cy="96" r="38" /><rect x="214" y="70" width="70" height="52" rx="5" /><path d="M170 58v-22h20v22" /></g><circle cx="180" cy="96" r="10" fill="none" stroke={tone.work} strokeWidth="2" /><path d="M180 86v-22M171 101l-19 11M189 101l19 11" stroke={tone.work} strokeWidth="2" />
    <Guide d="M104 48L150 74" /><Text x={62} y={40} lines={['this drawing:', 'copyright']} tone={tone.private} /><Guide d="M296 48L262 74" /><Text x={334} y={34} lines={['how it works:', 'perhaps a patent']} tone={tone.private} /><Guide d="M296 142L262 118" /><Text x={330} y={150} lines={['private settings:', 'trade secret']} tone={tone.private} /><Mark x={84} y={164} color={c.muted}>one guide to one pump</Mark></>;
}

function WaysForward() {
  const paths = [[34, 'stay inside the terms'], [76, 'ask in writing'], [118, 'draw your own'], [160, 'explain it in words']];
  return <><Sheet x={14} y={66} w={58} h={62} tone={tone.private}><path d="M22 112v-24h16v24ZM44 112l9 -24l9 24Z" fill={tone.private} fillOpacity=".25" stroke={tone.private} strokeWidth="1.5" /></Sheet>{paths.map(([y, name]) => <g key={name}><path d={`M78 97C100 97 96 ${y} 118 ${y}H286C306 ${y} 304 97 318 97`} fill="none" stroke={tone.people} strokeWidth="2.4" /><Mark x={202} y={y - 8}>{name}</Mark></g>)}<Sheet x={322} y={62} w={64} h={70} tone={tone.people}><Scribble x={330} y={86} w={46} /></Sheet><Mark x={352} y={152}>guide</Mark></>;
}

export default {
  'information-has-a-purpose': [184, TwoUses], 'two-checks': [166, TwoChecks], 'three-versions': [170, ThreeVersions],
  'coordinate-a-disclosure': [288, TwoNotices], 'minimum-report': [168, MinimumReport], 'no-reply': [216, NoReply],
  'design-for-privacy': [186, PointsToCounts], 'still-recognisable': [166, StillRecognisable], 'how-long-each-lives': [172, HowLongEachLives],
  'check-rights-before-reuse': [186, LicenceFence], 'several-rights': [182, SeveralRights], 'ways-forward': [180, WaysForward],
};
