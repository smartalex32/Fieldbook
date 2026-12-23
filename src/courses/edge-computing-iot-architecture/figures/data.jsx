import React from 'react';
import { Arrow, c, Cross, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { hydrograph } from '../labs/models.js';
import { Axis, Bar, Kind, Limit, Note, plot, tone } from './parts.jsx';

const day = hydrograph();
const Dot = ({ x, y, r = 5, color = tone.observation, hollow = false }) => <circle cx={x} cy={y} r={r} fill={hollow ? c.plot : color} stroke={color} strokeWidth="2" />;

function StormDay() {
  const x = minute => 46 + minute * 0.235;
  const y = mm => 168 - (mm - 400) * 0.32;
  return <>
    <Note x={8} y={16} anchor="start">Water level (mm)</Note>
    {[400, 600, 800].map(value => <g key={value}><line x1="46" x2="386" y1={y(value)} y2={y(value)} stroke={c.grid} /><Note x={40} y={y(value) + 5} anchor="end" mono weight={500} tone={c.muted}>{value}</Note></g>)}
    <rect x={x(720)} y="30" width={x(840) - x(720)} height="138" fill={tone.wait} fillOpacity=".18" stroke={tone.wait} strokeWidth="1.4" strokeDasharray="4 3" />
    <path d={plot(day.flatMap((mm, minute) => minute % 8 ? [] : [[x(minute), y(mm)]]))} fill="none" stroke={tone.observation} strokeWidth="2.4" />
    <Note x={x(360)} y={y(455)}>720 calm readings</Note><Note x={x(710)} y={48} anchor="end" tone={tone.wait}>two hours that matter</Note>
    <Axis x={x} y={168} ticks={[0, 360, 720, 1080, 1440]} format={minute => minute / 60} unit="hour of the day" />
  </>;
}

function SendOnChange() {
  const readings = [420, 421, 419, 422, 426, 427, 433, 440];
  const sent = [0, 4, 6, 7];
  return <>
    <Note x={8} y={18} anchor="start">Eight readings (mm)</Note>
    {readings.map((mm, index) => {
      const x = 32 + index * 48;
      const go = sent.includes(index);
      return <g key={index}>
        <Bar x={x - 20} y={28} w={40} h={30} color={go ? tone.observation : tone.idle} strong={go} label={mm} />
        {go ? <><Arrow x1={x} y1={62} x2={x} y2={102} color={tone.link} width={2.6} /><Bar x={x - 20} y={106} w={40} h={30} color={tone.observation} strong label={mm} /></> : <Note x={x} y={78} tone={c.muted}>–</Note>}
      </g>;
    })}
    <Note x={8} y={160} anchor="start">Each message differs from the last by 5 mm or more.</Note>
  </>;
}

function Windows() {
  const x = index => 30 + index * 31;
  return <>
    <Label x={8} y={22} anchor="start">Tumbling: back to back</Label>
    {Array.from({ length: 12 }, (_, index) => <Dot key={index} x={x(index)} y={56} />)}
    {[0, 4, 8].map(first => <rect key={first} x={x(first) - 13} y="39" width={x(3) - x(0) + 26} height="34" rx="5" fill={tone.compute} fillOpacity=".12" stroke={tone.compute} strokeWidth="2" />)}
    <Label x={8} y={112} anchor="start">Sliding: moves with each new reading</Label>
    {Array.from({ length: 12 }, (_, index) => <Dot key={index} x={x(index)} y={134} />)}
    {[0, 1, 2].map(step => <g key={step}><path d={`M${x(step) - 9} ${152 + step * 17}v7H${x(step + 3) + 9}v-7`} fill="none" stroke={tone.compute} strokeWidth="2.2" /></g>)}
    <Note x={x(6) + 4} y={164} anchor="start" tone={tone.compute}>1st</Note><Note x={x(6) + 4} y={181} anchor="start" tone={tone.compute}>2nd</Note><Note x={x(6) + 4} y={198} anchor="start" tone={tone.compute}>3rd</Note>
    <Arrow x1={300} y1={206} x2={386} y2={206} color={c.muted} width={1.6} /><Note x={292} y={211} anchor="end" tone={c.muted}>time</Note>
  </>;
}

function Provenance() {
  return <>
    {Array.from({ length: 15 }, (_, index) => <Dot key={index} x={22 + (index % 5) * 20} y={40 + Math.floor(index / 5) * 20} />)}
    <Note x={62} y={108}>15 readings</Note><Note x={62} y={125} tone={c.muted}>from N07</Note>
    <Arrow x1={118} y1={60} x2={146} y2={60} color={tone.compute} />
    <Bar x={150} y={38} w={88} h={44} color={tone.compute} label="average" />
    <Note x={194} y={108}>software 2.4</Note><Note x={194} y={125} tone={c.muted}>window 15 min</Note>
    <Arrow x1={242} y1={60} x2={270} y2={60} color={tone.compute} />
    <Kind kind="estimate" x={274} y={38} w={118} h={44} lines={['mean 424 mm']} />
    <path d="M333 86V152H62" fill="none" stroke={c.ink} strokeWidth="2" strokeDasharray="5 4" /><Arrow x1={62} y1={152} x2={62} y2={132} color={c.ink} />
    <Note x={196} y={172}>the trail back: sensor, steps, version</Note>
  </>;
}

function Deadband() {
  const readings = [500, 502, 503, 506, 509, 513, 516, 517, 515, 512, 507];
  const sent = [0, 3, 5, 10];
  const x = index => 50 + index * 32;
  const y = mm => 180 - (mm - 494) * 5.6;
  return <>
    <Note x={8} y={16} anchor="start">Water level (mm)</Note>
    {[500, 510, 520].map(value => <Note key={value} x={42} y={y(value) + 5} anchor="end" mono weight={500} tone={c.muted}>{value}</Note>)}
    <path d={`M46 30V180H384`} fill="none" stroke={c.axis} strokeWidth="1.5" />
    {sent.map((at, index) => {
      const to = sent[index + 1] ?? 10.6;
      return <g key={at}>
        <rect x={x(at)} y={y(readings[at] + 5)} width={x(to) - x(at)} height={56} fill={tone.wait} fillOpacity=".16" />
        <path d={`M${x(at)} ${y(readings[at])}H${x(to)}`} stroke={tone.link} strokeWidth="3" />
      </g>;
    })}
    {readings.map((mm, index) => <Dot key={index} x={x(index)} y={y(mm)} hollow={!sent.includes(index)} />)}
    <Note x={x(0) + 4} y={y(500) + 22} anchor="start" tone={tone.link}>last value sent</Note>
    <Note x={x(7)} y={y(518) - 7} tone={tone.wait}>5 mm band</Note>
    <Note x={215} y={200} tone={c.muted}>one reading a minute · filled dots are sent</Note>
  </>;
}

function Heartbeat() {
  const x = hour => 34 + hour * 56;
  const row = (y, title, dots, note, color) => <g>
    <Note x={8} y={y - 16} anchor="start">{title}</Note><path d={`M${x(0)} ${y}H${x(6)}`} stroke={c.axis} strokeWidth="1.4" />
    {dots.map(hour => <Dot key={hour} x={x(hour)} y={y} r={6} />)}<Note x={392} y={y - 16} anchor="end" tone={color}>{note}</Note>
  </g>;
  return <>
    {row(40, 'No heartbeat', [0], 'steady or dead?', tone.fault)}
    {row(94, 'Hourly heartbeat, calm stream', [0, 1, 2, 3, 4, 5, 6], 'alive', tone.decision)}
    {row(148, 'Hourly heartbeat, then nothing', [0, 1, 2], 'check node and link', tone.fault)}
    <Cross x={x(3)} y={148} />
    <Axis x={x} y={164} ticks={[0, 1, 2, 3, 4, 5, 6]} unit="time (h)" />
  </>;
}

function WindowPeak() {
  const x = minute => 50 + (minute - 825) * 7.1;
  const y = mm => 180 - (mm - 700) * 1.45;
  const means = [825, 840, 855].map(start => [start, day.slice(start, start + 15).reduce((sum, mm) => sum + mm, 0) / 15]);
  return <>
    <Note x={8} y={16} anchor="start">Water level (mm)</Note>
    {[700, 750, 800].map(value => <g key={value}><line x1="50" x2="384" y1={y(value)} y2={y(value)} stroke={c.grid} /><Note x={44} y={y(value) + 5} anchor="end" mono weight={500} tone={c.muted}>{value}</Note></g>)}
    {[840, 855].map(minute => <line key={minute} x1={x(minute)} x2={x(minute)} y1="30" y2="180" stroke={c.axis} strokeDasharray="4 4" />)}
    {means.map(([start, mean]) => <path key={start} d={`M${x(start)} ${y(mean)}H${x(start + 15)}`} stroke={tone.compute} strokeWidth="4" />)}
    <path d={plot(day.slice(825, 870).map((mm, index) => [x(825 + index), y(mm)]))} fill="none" stroke={tone.observation} strokeWidth="2.2" />
    <Dot x={x(840)} y={y(day[840])} r={6} />
    <Note x={x(841)} y={y(day[840]) - 6} anchor="start" tone={tone.observation}>highest: 800</Note>
    <Note x={x(841)} y={y(784) + 34} anchor="start" tone={tone.compute}>mean: 784</Note>
    <Axis x={x} y={180} ticks={[825, 840, 855, 870]} format={minute => '13:45,14:00,14:15,14:30'.split(',')[(minute - 825) / 15]} />
  </>;
}

function Operators() {
  return <>
    <path d="M8 86H392" stroke={c.axis} strokeWidth="2" />{Array.from({ length: 13 }, (_, index) => <circle key={index} cx={16 + index * 31} cy="93" r="5" fill="none" stroke={c.axis} strokeWidth="1.5" />)}
    {[14, 34, 74].map(x => <Dot key={x} x={x} y={74} r={7} />)}<Dot x={54} y={74} r={7} color={tone.fault} />
    <path d="M92 38H152L132 62V84H112V62Z" fill={tone.compute} fillOpacity=".18" stroke={tone.compute} strokeWidth="2" /><Label x={122} y={28}>filter</Label>
    <Arrow x1={122} y1={102} x2={122} y2={132} color={tone.fault} /><Dot x={122} y={146} r={7} color={tone.fault} /><Note x={136} y={151} anchor="start" tone={tone.fault}>bad unit, set aside</Note>
    {[172, 192, 212, 232].map(x => <Dot key={x} x={x} y={74} r={7} />)}
    <rect x="162" y="58" width="80" height="28" rx="5" fill={tone.compute} fillOpacity=".14" stroke={tone.compute} strokeWidth="2" /><Label x={202} y={28}>window</Label><Note x={202} y={46} weight={500} tone={c.muted}>last 10 min</Note>
    <Kind kind="estimate" x={282} y={52} w={106} h={32} lines={['8 mm/min']} /><Label x={335} y={28}>rate</Label><Arrow x1={248} y1={70} x2={278} y2={70} color={tone.compute} />
  </>;
}

function TwoClocks() {
  const x = minute => 26 + minute * 29;
  const arrive = [0.3, 1.3, 2.3, 3.3, 10.6, 10.75, 10.9, 11.05, 11.2, 11.35, 11.5];
  return <>
    <Note x={8} y={16} anchor="start">Measured by N07</Note>
    <path d={`M${x(0)} 34H${x(12)}M${x(0)} 140H${x(3.6)}M${x(10.4)} 140H${x(12)}`} stroke={c.axis} strokeWidth="1.6" />
    <rect x={x(3.6)} y="126" width={x(10.4) - x(3.6)} height="28" fill={tone.fault} fillOpacity=".12" stroke={tone.fault} strokeWidth="1.5" strokeDasharray="5 3" /><Note x={x(6)} y={145} tone={tone.fault} halo="none">link is down</Note>
    {arrive.map((at, minute) => <g key={minute}><path d={`M${x(minute)} 34L${x(at)} 140`} stroke={tone.link} strokeWidth="1.6" /><Dot x={x(minute)} y={34} /><Dot x={x(at)} y={140} r={4} /></g>)}
    <Note x={8} y={176} anchor="start">Arrived at the gateway</Note><Note x={x(12) + 6} y={176} anchor="end" tone={tone.fault}>seven at once</Note>
    <Axis x={x} y={186} ticks={[0, 5, 10]} to={12} format={minute => '13:' + (20 + minute)} />
  </>;
}

function LateReading() {
  const x = minute => 24 + minute * 25;
  return <>
    <rect x={x(1) - 11} y="34" width={x(10) - x(1) + 20} height="44" rx="5" fill={tone.compute} fillOpacity=".12" stroke={tone.compute} strokeWidth="2" />
    <Note x={x(1) - 11} y={24} anchor="start" tone={tone.compute}>window 13:21 to 13:30, closed</Note>
    {[0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(minute => <Dot key={minute} x={x(minute)} y={56} />)}
    <Dot x={x(4)} y={56} hollow /><Limit x={x(11)} top={36} bottom={84} label="watermark 13:31" anchor="start" />
    <Arrow x1={x(4)} y1={116} x2={x(4)} y2={66} color={tone.fault} width={2.6} /><Dot x={x(4)} y={126} r={7} color={tone.fault} />
    <Note x={x(4) + 14} y={131} anchor="start" tone={tone.fault}>13:24 arrives after 13:33</Note>
    {[['drop it', 'and count it', 8], ['correct', 'and mark as revised', 126], ['store it', 'somewhere else', 276]].map(([a, b, left], index) => {
      const w = [106, 138, 116][index];
      return <g key={a}><Bar x={left} y={160} w={w} h={44} color={tone.decision} /><Note x={left + w / 2} y={178} weight={700} halo="none">{a}</Note><Note x={left + w / 2} y={196} weight={500} halo="none">{b}</Note></g>;
    })}
    <Note x={8} y={151} anchor="start">Three honest choices</Note>
  </>;
}

function Drift() {
  const x = month => 50 + month * 27;
  const y = mm => 140 - mm * 14;
  return <>
    <Note x={8} y={16} anchor="start">Sensor minus staff gauge (mm)</Note>
    {[0, 3, 6].map(value => <g key={value}><line x1="50" x2="384" y1={y(value)} y2={y(value)} stroke={value ? c.grid : tone.decision} strokeWidth={value ? 1 : 2} /><Note x={42} y={y(value) + 5} anchor="end" mono weight={500} tone={c.muted}>{value}</Note></g>)}
    <path d={plot([[x(0), y(0)], [x(6), y(6)], [x(6), y(0)], [x(12), y(6)]])} fill="none" stroke={tone.observation} strokeWidth="3" />
    <Note x={x(6) - 8} y={y(0.8)} anchor="end" tone={tone.observation}>1 mm a month</Note>
    <Note x={x(6) + 10} y={y(5.4)} anchor="start" tone={tone.decision}>calibrated</Note>
    <Note x={x(9.8)} y={y(0) - 8} tone={tone.decision}>correct reading</Note>
    <Axis x={x} y={y(0)} ticks={[0, 3, 6, 9, 12]} unit="months in the stream" />
  </>;
}

function Metadata() {
  return <>
    <Label x={48} y={40} size={26} mono>612</Label><Note x={48} y={64} tone={tone.fault}>612 what?</Note>
    <path d="M104 16V194" stroke={c.line} strokeWidth="1.6" />
    <path d="M150 22V184" stroke={c.ink} strokeWidth="8" /><path d="M150 22V184" stroke={c.plot} strokeWidth="4" />
    {Array.from({ length: 9 }, (_, index) => <path key={index} d={`M154 ${184 - index * 19}h${index % 2 ? 6 : 11}`} stroke={c.ink} strokeWidth="1.6" />)}
    <path d="M118 68q8 -5 16 0t16 0 16 0 16 0V184H118Z" fill={tone.observation} fillOpacity=".18" stroke="none" /><path d="M118 68q8 -5 16 0t16 0 16 0 16 0" fill="none" stroke={tone.observation} strokeWidth="2" />
    <path d="M112 184H190" stroke={c.ink} strokeWidth="2.4" /><Note x={151} y={204}>agreed zero, the datum</Note>
    <Kind kind="observation" x={204} y={20} w={188} h={36} lines={['612 mm above the datum']} />
    {[['sensor', 'N07, pressure type'], ['place', 'left bank, bridge 2'], ['calibrated', '2 April, +0 mm'], ['software', 'firmware 2.4'], ['method', '1 sample a minute']].map(([key, value], index) => <g key={key}>
      <Note x={208} y={80 + index * 23} anchor="start" tone={c.muted} weight={500}>{key}</Note><Note x={278} y={80 + index * 23} anchor="start">{value}</Note></g>)}
  </>;
}

function Neighbours() {
  const x = d => 46 + d * 54;
  const y = ntu => 172 - ntu * 2.7;
  return <>
    <Note x={8} y={16} anchor="start">Turbidity (NTU)</Note>
    {[0, 20, 40].map(value => <g key={value}><line x1="46" x2="376" y1={y(value)} y2={y(value)} stroke={c.grid} /><Note x={40} y={y(value) + 5} anchor="end" mono weight={500} tone={c.muted}>{value}</Note></g>)}
    <rect x={x(3.84)} y="30" width={x(5) - x(3.84)} height="142" fill={tone.wait} fillOpacity=".18" stroke={tone.wait} strokeDasharray="4 3" /><Note x={(x(3.84) + x(5)) / 2} y={24} tone={tone.wait}>suspect</Note>
    <path d={plot([[x(0), y(8)], [x(5), y(45)], [x(5), y(9)], [x(6), y(9)]])} fill="none" stroke={tone.observation} strokeWidth="3" />
    <path d={plot([[x(0), y(9)], [x(6), y(9)]])} fill="none" stroke={tone.observation} strokeWidth="2.2" strokeDasharray="6 4" />
    <path d={`M${x(2.84)} ${y(9)}V${y(29)}`} stroke={tone.wait} strokeWidth="2.4" /><Note x={x(2.84) + 6} y={y(17)} anchor="start" tone={tone.wait}>20</Note>
    <Note x={x(1.6)} y={y(26)} anchor="end" tone={tone.observation}>N12</Note><Note x={x(1.2)} y={y(9) + 19} tone={tone.observation}>N11, the neighbour</Note>
    <Note x={x(5) + 8} y={y(38)} anchor="start" tone={tone.decision}>cleaned</Note>
    <Axis x={x} y={172} ticks={[0, 1, 2, 3, 4, 5, 6]} unit="dry days" />
  </>;
}

function Correction() {
  return <>
    <Kind kind="observation" x={14} y={34} w={164} h={50} lines={['612 mm', 'record 41, N07, 14:02']} />
    <Kind kind="observation" x={222} y={34} w={164} h={50} lines={['609 mm', 'record 57, corrects 41']} />
    <Arrow x1={222} y1={100} x2={104} y2={100} color={c.ink} /><path d="M304 88V100H222" fill="none" stroke={c.ink} strokeWidth="2" /><path d="M104 100V90" stroke={c.ink} strokeWidth="2" />
    <Note x={96} y={24}>original, kept</Note><Note x={304} y={24}>correction, added later</Note>
    <Note x={200} y={122}>points back to the original</Note>
  </>;
}

function ForecastLine() {
  const x = hour => 50 + (hour - 10) * 41;
  const y = mm => 176 - (mm - 500) * 0.45;
  const seen = [[10, 520], [11, 538], [12, 560], [13, 585], [14, 612]];
  return <>
    <Note x={8} y={16} anchor="start">Water level (mm)</Note>
    {[500, 600, 700, 800].map(value => <g key={value}><line x1="50" x2="384" y1={y(value)} y2={y(value)} stroke={c.grid} /><Note x={42} y={y(value) + 5} anchor="end" mono weight={500} tone={c.muted}>{value}</Note></g>)}
    <path d={plot([[x(14), y(612)], [x(18), y(830)], [x(18), y(730)]]) + 'Z'} fill={tone.compute} fillOpacity=".16" />
    <path d={plot([[x(14), y(612)], [x(18), y(780)]])} stroke={tone.compute} strokeWidth="2.6" strokeDasharray="7 5" />
    <path d={plot(seen.map(([h, mm]) => [x(h), y(mm)]))} fill="none" stroke={tone.observation} strokeWidth="2.6" />{seen.map(([h, mm]) => <Dot key={h} x={x(h)} y={y(mm)} />)}
    <rect x={x(18) - 6} y={y(780) - 6} width="12" height="12" transform={`rotate(45 ${x(18)} ${y(780)})`} fill={tone.compute} />
    <Limit x={x(14)} top={40} bottom={176} label="now" color={c.muted} />
    <Note x={x(12)} y={y(620)} tone={tone.observation}>measured</Note><Note x={x(16.2)} y={y(780)} anchor="end" tone={tone.compute}>forecast, 780</Note>
    <Axis x={x} y={176} ticks={[10, 12, 14, 16, 18]} format={hour => hour + ':00'} />
  </>;
}

function DecisionTrail() {
  return <>
    <Note x={200} y={16}>Model estimate</Note><Kind kind="estimate" x={116} y={24} w={168} h={50} lines={['8 mm/min', 'gateway, rule set v3']} />
    <Kind kind="observation" x={8} y={96} w={122} h={42} lines={['560 mm', 'N07 at 13:20']} /><Kind kind="observation" x={270} y={96} w={122} h={42} lines={['640 mm', 'N07 at 13:30']} />
    <Kind kind="decision" x={116} y={160} w={168} h={50} lines={['start the sampler', 'rule: above 6 mm/min']} /><Note x={200} y={228}>Decision by N07 at 13:30:02</Note>
    <Arrow x1={114} y1={60} x2={78} y2={92} color={tone.compute} /><Arrow x1={286} y1={60} x2={322} y2={92} color={tone.compute} />
    <Arrow x1={114} y1={174} x2={78} y2={142} color={tone.decision} width={2.6} /><Arrow x1={286} y1={174} x2={322} y2={142} color={tone.decision} width={2.6} />
    <Note x={200} y={112}>Observations</Note><Note x={200} y={130} tone={c.muted}>arrows: “based on”</Note>
  </>;
}

function SensorSiting() {
  const probe = (x, y, good) => <g><circle cx={x} cy={y} r="8" fill={c.plot} stroke={tone.observation} strokeWidth="3" />{good ? <Tick x={x + 20} y={y} size={6} /> : <Cross x={x + 20} y={y} size={6} />}</g>;
  return <>
    <Label x={98} y={16}>Stream, from above</Label><rect x="8" y="30" width="180" height="124" fill={tone.link} fillOpacity=".14" stroke={tone.link} strokeWidth="1.6" />
    {[46, 64].map(y => <Arrow key={y} x1={18} y1={y} x2={y === 46 ? 176 : 66} y2={y} color={tone.link} />)}
    <path d="M52 146Q42 104 66 98Q90 100 84 146Z" fill={tone.idle} fillOpacity=".5" stroke={tone.idle} strokeWidth="2" /><Note x={67} y={134} halo="none">rock</Note>
    <path d="M100 142C172 146 168 92 124 98C96 104 104 132 128 128" fill="none" stroke={tone.link} strokeWidth="2.2" />{probe(128, 113, false)}{probe(100, 72, true)}
    <Note x={98} y={174} tone={tone.fault}>slow, swirling water</Note><Note x={98} y={191} tone={tone.fault}>is not typical</Note>
    <path d="M200 8V194" stroke={c.line} strokeWidth="1.5" />
    <Label x={300} y={16}>Air temperature</Label><circle cx="300" cy="50" r="14" fill={tone.wait} fillOpacity=".4" stroke={tone.wait} strokeWidth="2.4" />
    <Arrow x1={286} y1={62} x2={256} y2={96} color={tone.wait} /><Arrow x1={314} y1={62} x2={340} y2={86} color={tone.wait} />
    {probe(246, 110, false)}{probe(350, 116, true)}<path d="M326 98Q350 84 374 98" fill="none" stroke={tone.idle} strokeWidth="5" />
    <path d="M246 119V152M350 125V152M222 152H376" stroke={tone.idle} strokeWidth="2.4" fill="none" />
    <Note x={258} y={174} tone={tone.fault}>in the sun:</Note><Note x={258} y={191} tone={tone.fault}>reads too warm</Note><Note x={352} y={174} tone={tone.decision}>shaded</Note>
  </>;
}

export default {
  'sensor-siting': [202, SensorSiting],
  'storm-day': [212, StormDay], 'send-on-change': [172, SendOnChange], 'edge-data-orientation': [220, Windows], 'provenance-trail': [182, Provenance],
  'filtering-and-aggregation': [210, Deadband], heartbeat: [208, Heartbeat], 'window-peak': [206, WindowPeak],
  'stream-operators': [164, Operators], 'local-stream-processing': [212, TwoClocks], 'late-reading': [212, LateReading],
  drift: [184, Drift], 'reading-with-metadata': [212, Metadata], 'environmental-sensor-networks': [214, Neighbours],
  'correction-record': [132, Correction], 'forecast-line': [202, ForecastLine], 'observations-estimates-decisions': [238, DecisionTrail],
};
