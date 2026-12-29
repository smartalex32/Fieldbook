import React from 'react';
import { Arrow, Block, c, Cross, Guide, Line, Mark, Note, Span } from '../../../components/lab/ModelParts.jsx';
import { deliverMessages } from '../labs/models.js';
import { Envelope, Event, Screen, Signal, Tank, TimeAxis, tone, Tram } from './parts.jsx';

function SplitOwnership() {
  return <><Mark x={84} y={20} color={tone.tram}>tram model</Mark><Mark x={316} y={20} color={tone.signal}>cab controller</Mark><Screen x={34} y={30} w={100} h={40} color={tone.tram}><Mark x={84} y={55} mono>12 m</Mark></Screen><Screen x={266} y={30} w={100} h={40} color={tone.signal}><Mark x={316} y={55} mono>shut</Mark></Screen>
    <Tram x={200} y={150} s={1.5} /><path d="M233 138V105" stroke={tone.signal} strokeWidth="4" /><Line d="M20 152H380" /><Arrow x1={104} y1={84} x2={152} y2={122} color={tone.tram} /><Arrow x1={296} y1={84} x2={244} y2={122} color={tone.signal} /><Mark x={112} y={118} anchor="end" color={tone.tram}>writes position</Mark><Mark x={286} y={118} anchor="start" color={tone.signal}>writes door</Mark>
    <Mark x={200} y={172}>tram-07</Mark><Guide d="M200 180V204" /><Arrow x1={200} y1={200} x2={200} y2={210} color={c.muted} width={1.6} /><Screen x={140} y={212} w={120} h={32}><Mark x={200} y={233}>recorder reads</Mark></Screen></>;
}

function PlugMismatch() {
  const board = (x, title, subtitle, pins, color) => <g><Mark x={x + 66} y={20}>{title}</Mark><Mark x={x + 66} y={37}>{subtitle}</Mark><rect x={x} y="46" width="132" height="118" rx="8" fill={c.plot} stroke={color} strokeWidth="2.2" />{pins.map((pin, k) => <Mark key={pin} x={x + 66} y={71 + k * 36}>{pin}</Mark>)}</g>;
  return <>{board(12, 'New simulator', 'what it can send', ['position, m', 'door state', 'speed, km/h'], tone.tram)}{board(256, 'Federation model', 'what the run needs', ['position, m', 'door state', 'speed, m/s'], tone.hub)}
    {[66, 102, 138].map((y, k) => <g key={y}><Line d={`M144 ${y}H${k < 2 ? 256 : 186}`} color={k < 2 ? tone.signal : tone.fault} width={3} dash={k < 2 ? undefined : '5 4'} />{k === 2 && <Line d={`M214 ${y}H256`} color={tone.fault} width={3} dash="5 4" />}</g>)}<Cross x={200} y={138} /><Note x={200} y={186}>Position still needs a frame and origin check</Note></>;
}

function ObjectOrInteraction() {
  const at = time => 40 + time * 42;
  return <><Mark x={12} y={20} anchor="start" color={tone.tram}>Object tram-07: exists all through the run</Mark><Block x={at(0)} y={34} w={at(8) - at(0)} h={24} color={tone.tram} />{[[1, '0 m'], [3.6, '12 m'], [6.8, '30 m']].map(([time, text]) => <Mark key={time} x={at(time)} y={51} mono>{text}</Mark>)}
    <Mark x={12} y={92} anchor="start" color={tone.signal}>Interaction StationArrival: happens, then gone</Mark><Event x={at(2.5)} y={138} h={22} /><Event x={at(6)} y={138} h={22} /><Mark x={at(2.5) + 12} y={121} anchor="start">stop S1</Mark><Mark x={at(6) + 12} y={121} anchor="start">stop S2</Mark><TimeAxis at={at} y={140} from={0} to={8} ticks={[0, 2, 4, 6, 8]} /><Note x={200} y={180}>Simulation time (s)</Note></>;
}

function LateStart() {
  const at = time => 40 + time * 330;
  return <><TimeAxis at={at} y={160} from={0} to={1} ticks={[0]} /><Mark x={330} y={180} anchor="end" color={c.muted}>wall time</Mark><Signal x={92} y={152} state="go" /><Mark x={106} y={116} anchor="start">signal starts alone,</Mark><Mark x={106} y={133} anchor="start">assumes a clear track</Mark><Mark x={106} y={150} anchor="start" color={tone.fault}>and shows go</Mark>
    <Guide d="M286 30V158" color={tone.late} width={2.2} /><Tram x={334} y={152} s={0.95} /><Mark x={280} y={42} anchor="end" color={tone.tram}>tram state arrives:</Mark><Mark x={280} y={59} anchor="end" color={tone.tram}>it was there all along</Mark></>;
}

const { log } = deliverMessages(150, false);
function TwoOrders() {
  const row = (y, title, stamps, color) => <g><Mark x={12} y={y} anchor="start" color={color}>{title}</Mark>{stamps.map((stamp, k) => { const wrong = k > 0 && stamp < stamps[k - 1]; return <g key={stamp}><Envelope x={58 + 94 * k} y={y + 28} color={wrong ? tone.fault : color} dash={wrong ? '4 3' : undefined} /><Mark x={58 + 94 * k} y={y + 58} color={wrong ? tone.fault : c.ink}>{`${stamp} s`}</Mark>{k < 3 && <Arrow x1={76 + 94 * k} y1={y + 28} x2={132 + 94 * k} y2={y + 28} color={c.muted} width={1.5} />}</g>; })}</g>;
  return <>{row(20, 'Receive order: as they turn up', log, tone.tram)}{row(114, 'Time-stamp order: sorted by stamp', [3, 4, 5, 6], tone.signal)}</>;
}

function Handover() {
  const at = time => 60 + (time - 30) * 14;
  return <><Mark x={84} y={20} color={tone.tram}>old owner sends</Mark><Block x={at(30)} y={32} w={at(40) - at(30)} h={26} color={tone.tram} /><Mark x={at(47.5)} y={72} color={tone.signal}>new owner sends</Mark><Block x={at(43)} y={82} w={at(52) - at(43)} h={26} color={tone.signal} /><Guide d={`M${at(40)} 28V130M${at(43)} 28V130`} color={tone.late} width={2} /><Mark x={at(41.5)} y={126} color={tone.late}>gap</Mark><Mark x={at(43) + 8} y={49} anchor="start" color={tone.late}>transfer confirmed</Mark><TimeAxis at={at} y={138} from={30} to={53} ticks={[30, 40, 50]} unit=" s" /><Note x={200} y={180}>In the gap the last value stays, and nobody writes</Note></>;
}

function BrokerTree() {
  const node = (x, y, text, color, w = 104) => <g><rect x={x - w / 2} y={y - 17} width={w} height="34" rx="8" fill={c.plot} stroke={color} strokeWidth="2.2" /><Mark x={x} y={y + 5}>{text}</Mark></g>;
  return <><Line d="M200 48L90 98M200 48L310 98M90 98V172M310 98V172" />{node(200, 36, 'broker', tone.hub)}{node(90, 104, 'core', tone.frame, 80)}{node(310, 104, 'core', tone.frame, 80)}{node(90, 184, 'feeder model', tone.signal, 120)}{node(310, 184, 'charger model', tone.tram, 120)}
    <path d="M292 164V130Q292 126 288 124L206 80Q200 77 194 80L112 124Q108 126 108 130V158" fill="none" stroke={tone.tram} strokeWidth="2.2" strokeDasharray="6 4" /><Arrow x1={108} y1={148} x2={108} y2={164} color={tone.tram} /><Mark x={200} y={108} color={tone.tram}>power</Mark><Mark x={200} y={125} color={tone.tram}>9 kW</Mark></>;
}

function EarlyGrant() {
  const at = time => 40 + time * 40;
  return <><Mark x={12} y={20} anchor="start" color={tone.signal}>Feeder at 0 s asks for 8 s</Mark><path d={`M${at(0)} 82C${at(2)} 30 ${at(6)} 30 ${at(8)} 82`} fill="none" stroke={tone.signal} strokeWidth="2" strokeDasharray="6 4" /><Mark x={at(4)} y={60} color={tone.signal}>asked for</Mark><Line d={`M${at(0)} 86H${at(4)}`} color={tone.hub} width={7} /><Event x={at(4)} y={88} h={0} color={tone.tram} /><Mark x={at(4) + 14} y={80} anchor="start" color={tone.hub}>granted 4 s</Mark><TimeAxis at={at} y={92} from={0} to={8} ticks={[0, 4, 8]} unit=" s" />
    <Arrow x1={at(4)} y1={150} x2={at(4)} y2={120} color={tone.tram} /><Mark x={at(4)} y={168} color={tone.tram}>charger switches on: 9 kW</Mark></>;
}

function PeriodOffset() {
  const at = time => 90 + time * 36;
  const row = (y, title, start, step) => <g><Mark x={78} y={y - 6} anchor="end">{title}</Mark><Line d={`M${at(0)} ${y}H${at(8)}`} width={2} />{[0, 1, 2, 3, 4, 5, 6, 7, 8].map(time => <Line key={time} d={`M${at(time)} ${y - 3}v6`} width={1.4} />)}{[0, 1, 2, 3, 4].map(k => start + k * step).filter(time => time <= 8 && time > 0).map(time => <Event key={time} x={at(time)} y={y} h={14} color={tone.hub} />)}</g>;
  return <>{row(46, 'period 2', 0, 2)}{row(106, 'offset 1', 1, 2)}{[0, 2, 4, 6, 8].map(time => <Mark key={time} x={at(time)} y={132} color={c.muted} mono>{time}</Mark>)}<Note x={234} y={154}>Simulation time (s). Dots: possible grant times.</Note></>;
}

function LitresOrCubic() {
  return <><Mark x={96} y={20}>runoff sends 4 L/s</Mark><Arrow x1={96} y1={30} x2={96} y2={58} color={tone.tram} width={3} /><Tank x={46} y={150} w={100} h={84} level={2} color={tone.signal} /><Mark x={96} y={174}>read as litres</Mark><Mark x={96} y={192} color={tone.signal}>0.008 m³ in 2 s</Mark>
    <Mark x={304} y={20}>the same number</Mark>{[280, 304, 328].map(x => <Arrow key={x} x1={x} y1={30} x2={x} y2={58} color={tone.fault} width={3} />)}<Tank x={254} y={150} w={100} h={84} level={4} color={tone.fault} /><path d="M250 70q-16 10 -14 78M358 70q16 10 14 78" fill="none" stroke={tone.fault} strokeWidth="2.4" strokeDasharray="5 4" /><Mark x={304} y={174}>read as cubic metres</Mark><Mark x={304} y={192} color={tone.fault}>8 m³ in 2 s</Mark><Note x={200} y={214}>Tanks are not to scale: the error is 1000 times</Note></>;
}

function OldOrNew() {
  const panel = (x, title, seidel) => <g><Mark x={x} y={20}>{title}</Mark>{[['A', 58, tone.tram], ['B', 122, tone.signal]].map(([name, y, color]) => <g key={name}>{[x - 62, x + 56].map((at, k) => <g key={k}><circle cx={at} cy={y} r="16" fill={c.plot} stroke={color} strokeWidth="2.2" strokeDasharray={k ? undefined : '4 3'} /><Mark x={at} y={y + 5}>{name}</Mark></g>)}</g>)}
    {seidel ? <Arrow x1={x + 56} y1={76} x2={x + 56} y2={104} color={tone.tram} width={2.6} /> : <Arrow x1={x - 46} y1={64} x2={x + 38} y2={114} color={tone.tram} />}<Arrow x1={x - 46} y1={116} x2={x + 38} y2={66} color={tone.signal} /><Mark x={x - 62} y={158}>old</Mark><Mark x={x + 56} y={158}>new</Mark></g>;
  return <>{panel(100, 'Both use old values', false)}{panel(300, 'B uses the new A', true)}<Guide d="M200 30V160" /></>;
}

function LevelAndDatum() {
  return <><rect x="120" y="66" width="190" height="84" fill={tone.signal} fillOpacity=".25" /><Line d="M120 66H310" color={tone.signal} /><Line d="M120 36V150H310V36" color={c.ink} /><Guide d="M40 150H380" color={tone.hub} width={2} /><Mark x={12} y={170} anchor="start" color={tone.hub}>datum: 100.0 m on the survey</Mark><Span x1={215} y1={70} x2={215} y2={146} /><Mark x={225} y={114} anchor="start">1.2 m</Mark><Guide d="M40 66H118" color={tone.signal} /><Mark x={12} y={52} anchor="start" color={tone.signal}>101.2 m</Mark><Note x={200} y={194}>101.2 m is a height on the survey, not a depth</Note></>;
}

export default {
  'hla-object-models': [264, SplitOwnership],
  'plug-mismatch': [194, PlugMismatch],
  'object-or-interaction': [188, ObjectOrInteraction],
  'late-start': [188, LateStart],
  'two-orders': [184, TwoOrders],
  'ownership-handover': [188, Handover],
  'broker-tree': [212, BrokerTree],
  'early-grant': [180, EarlyGrant],
  'period-offset': [162, PeriodOffset],
  'litres-or-cubic': [222, LitresOrCubic],
  'old-or-new': [170, OldOrNew],
  'level-and-datum': [202, LevelAndDatum],
};
