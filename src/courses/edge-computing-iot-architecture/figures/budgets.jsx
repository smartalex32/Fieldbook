import React from 'react';
import { Arrow, c, Cross, Device, Label, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Axis, Bar, Battery, Camera, Kind, Note, plot, Sampler, tone } from './parts.jsx';

function Deadlines() {
  const x = seconds => 22 + Math.log10(seconds) * 60;
  const jobs = [['flood trigger', 5, 88, 'start', tone.decision], ['smoke classifier', 60, 60, 'middle', tone.compute], ['flood forecast', 900, 32, 'middle', tone.compute], ['summaries', 3600, 88, 'start', tone.compute], ['retraining', 604800, 60, 'end', tone.compute]];
  return <>
    {jobs.map(([name, seconds, y, anchor, color]) => <g key={name}>
      <line x1={x(seconds)} x2={x(seconds)} y1={y + 5} y2="124" stroke={color} strokeWidth="2" />
      <circle cx={x(seconds)} cy="124" r="6.5" fill={color} />
      <Note x={anchor === 'end' ? x(seconds) + 14 : anchor === 'start' ? x(seconds) - 14 : x(seconds)} y={y} anchor={anchor}>{name}</Note>
    </g>)}
    <Axis x={x} y={130} ticks={[1, 60, 3600, 86400, 604800]} to={1e6}
      format={value => ({ 1: '1 s', 60: '1 min', 3600: '1 h', 86400: '1 day', 604800: '1 week' })[value]} unit="longest useful wait for a result" />
  </>;
}

function FiveQuestions() {
  const pin = (x, y, number) => <g key={number}><circle cx={x} cy={y} r="11" fill={tone.wait} fillOpacity=".25" stroke={tone.wait} strokeWidth="2" /><Label x={x} y={y + 5} halo="none" weight={700}>{number}</Label></g>;
  return <>
    <Camera x={36} y={56} /><Note x={36} y={86}>camera</Note>
    <Arrow x1={58} y1={56} x2={130} y2={56} color={tone.link} width={2.4} />
    <Device kind="gateway" x={156} y={58} tone={tone.compute} label="Gateway" size={13} />
    <Battery x={130} y={104} w={48} h={18} level={0.6} />
    <Arrow x1={182} y1={56} x2={322} y2={56} color={tone.link} width={5} head={11} />
    <Device kind="cloud" x={354} y={56} tone={tone.compute} label="Cloud" size={13} />
    {pin(94, 30, 1)}{pin(226, 30, 2)}{pin(204, 113, 3)}{pin(284, 30, 4)}{pin(354, 113, 5)}
    {[['How soon is the result needed?', 'flood trigger 5 s, smoke warning 60 s'], ['How much data must move?', 'two cameras send 345.6 MB of images a day'], ['How much energy does it cost?', 'the solar panel gives about 135 Wh a day'], ['Must it work while the link is down?', 'a storm can cut the link for 18 hours'], ['May the data leave the site?', 'an image could show people']].map(([text, example], index) => <g key={text}>
      <Note x={20} y={156 + index * 40} weight={700} tone={tone.wait}>{index + 1}</Note><Note x={36} y={156 + index * 40} anchor="start">{text}</Note><Note x={36} y={173 + index * 40} anchor="start" weight={500} tone={c.muted}>{example}</Note>
    </g>)}
  </>;
}

function BitsAndBytes() {
  return <>
    <Note x={8} y={18} anchor="start">Eight bits make one byte</Note>
    {[0, 1, 1, 0, 0, 1, 0, 0].map((bit, index) => <g key={index}>
      <rect x={8 + index * 26} y="28" width="26" height="28" fill={tone.link} fillOpacity={bit ? 0.35 : 0.06} stroke={tone.link} strokeWidth="1.4" /><Label x={21 + index * 26} y={47} mono halo="none">{bit}</Label>
    </g>)}
    <Arrow x1={222} y1={42} x2={258} y2={42} color={tone.link} /><Bar x={264} y={28} w={128} h={28} color={tone.link} strong label="1 byte" />
    <Note x={8} y={92} anchor="start">The link in one second</Note>
    <Bar x={8} y={102} w={208} h={34} color={tone.link} label="1,000,000 bits" /><Note x={239} y={96}>÷ 8</Note>
    <Arrow x1={222} y1={119} x2={258} y2={119} color={tone.link} /><Bar x={264} y={102} w={128} h={34} color={tone.link} strong label="125,000 bytes" />
    <Note x={8} y={172} anchor="start">The link in one day</Note>
    <Arrow x1={328} y1={138} x2={328} y2={176} color={tone.link} /><Note x={318} y={162} anchor="end">× 86,400 seconds</Note>
    <Bar x={8} y={180} w={384} h={34} color={tone.link} strong label="10,800,000,000 bytes = 10,800 MB" />
  </>;
}

function ImageTrip() {
  const y = second => 34 + second * 168;
  const [g, w] = [104, 300];
  return <>
    <Note x={g} y={18}>Gateway</Note><Note x={w} y={18}>Cloud</Note>
    <path d={`M${g} 26V236M${w} 26V236`} stroke={c.axis} strokeWidth="2" />
    <path d={`M${g} ${y(0)}L${w} ${y(0.06)}V${y(1.02)}L${g} ${y(0.96)}Z`} fill={tone.link} fillOpacity=".2" stroke={tone.link} strokeWidth="1.8" />
    <Label x={202} y={y(0.5)} halo="none">the image, 120 kB</Label>
    <path d={`M${g - 10} ${y(0)}h-6V${y(0.96)}h6`} fill="none" stroke={tone.link} strokeWidth="1.6" />
    <Note x={g - 22} y={y(0.46)} anchor="end" tone={tone.link}>sending</Note><Note x={g - 22} y={y(0.46) + 17} anchor="end" tone={tone.link}>0.96 s</Note>
    <rect x={w - 6} y={y(1.02)} width="12" height={0.05 * 168} fill={tone.compute} />
    <Note x={w + 14} y={y(1.02) + 9} anchor="start" tone={tone.compute}>works, 0.05 s</Note>
    <Arrow x1={w} y1={y(1.07)} x2={g} y2={y(1.13)} color={tone.decision} width={2.6} />
    <Note x={202} y={y(1.1) + 20} tone={tone.decision}>the answer</Note>
    <Note x={w + 14} y={y(0.06) + 2} anchor="start">travels</Note><Note x={w + 14} y={y(0.06) + 19} anchor="start">0.06 s</Note>
    <Note x={g - 22} y={y(1.13)} anchor="end">travels</Note><Note x={g - 22} y={y(1.13) + 17} anchor="end">0.06 s</Note>
  </>;
}

function TwoPaths() {
  const x = second => 14 + second * 300;
  return <>
    <Note x={14} y={20} anchor="start">On the gateway</Note>
    <Bar x={x(0)} y={28} w={x(0.8) - x(0)} h={36} color={tone.compute} label="recognise smoke, 0.80 s" />
    <Note x={x(0.8) + 10} y={51} anchor="start" tone={tone.decision}>answer</Note>
    <Note x={14} y={96} anchor="start">In the cloud</Note>
    <Bar x={x(0)} y={104} w={36} h={36} color={tone.link} label=".12" />
    <Bar x={x(0.12)} y={104} w={288} h={36} color={tone.link} strong label="send the image, 0.96 s" />
    <Bar x={x(1.08)} y={104} w={15} h={36} color={tone.compute} />
    <Note x={x(1.13)} y={96} anchor="end" tone={tone.decision}>answer at 1.13 s</Note>
    <Note x={x(0)} y={158} anchor="start" tone={c.muted}>there and back</Note><Note x={x(1.13)} y={158} anchor="end" tone={tone.compute}>recognise, 0.05 s</Note>
    <Axis x={x} y={170} ticks={[0, 0.2, 0.4, 0.6, 0.8, 1, 1.2]} unit="time since the picture was taken (s)" />
  </>;
}

function Crossover() {
  const x = kbps => 46 + kbps * 0.082;
  const y = second => 170 - second * 62;
  const curve = Array.from({ length: 38 }, (_, index) => 480 + index * 95).filter(rate => rate <= 4000);
  return <>
    <Note x={8} y={16} anchor="start">Time to an answer (s)</Note>
    {[0, 1, 2].map(value => <g key={value}><line x1="46" x2="386" y1={y(value)} y2={y(value)} stroke={c.grid} /><Note x={38} y={y(value) + 5} anchor="end" mono weight={500} tone={c.muted}>{value}</Note></g>)}
    <path d={plot(curve.map(rate => [x(rate), y(0.17 + 960 / rate)]))} fill="none" stroke={tone.link} strokeWidth="3" />
    <line x1="46" x2="386" y1={y(0.8)} y2={y(0.8)} stroke={tone.compute} strokeWidth="3" />
    <line x1="46" x2="386" y1={y(0.17)} y2={y(0.17)} stroke={tone.wait} strokeWidth="2" strokeDasharray="6 4" />
    <line x1={x(1524)} x2={x(1524)} y1={y(0.8)} y2={y(0)} stroke={c.ink} strokeWidth="1.5" strokeDasharray="3 3" />
    <circle cx={x(1524)} cy={y(0.8)} r="6" fill={c.ink} />
    <Note x={x(1524) + 10} y={y(0.8) - 12} anchor="start">equal at 1,524 kbit/s</Note>
    <Note x={x(760)} y={y(1.6)} anchor="start" tone={tone.link}>cloud</Note><Note x={52} y={y(0.8) + 18} anchor="start" tone={tone.compute}>gateway, 0.80 s</Note>
    <Note x={52} y={y(0.17) - 6} anchor="start" tone={tone.wait}>never below 0.17 s</Note>
    <Axis x={x} y={170} ticks={[0, 1000, 2000, 3000, 4000]} unit="link rate (kbit/s)" />
  </>;
}

function DailyVolume() {
  return <>
    <rect x="14" y="30" width="150" height="150" fill={tone.link} fillOpacity=".22" stroke={tone.link} strokeWidth="2" />
    <Label x={89} y={98} halo="none">every image</Label><Label x={89} y={118} halo="none" weight={700}>345.6 MB</Label>
    <rect x="220" y="159.7" width="20.3" height="20.3" fill={tone.compute} fillOpacity=".35" stroke={tone.compute} strokeWidth="2" />
    <Note x={230} y={128}>results</Note><Note x={230} y={146} weight={700}>6.3 MB</Note>
    <rect x="334" y="169.6" width="10.4" height="10.4" fill={tone.observation} fillOpacity=".5" stroke={tone.observation} strokeWidth="2" />
    <Note x={339} y={128}>raw readings</Note><Note x={339} y={146} weight={700}>1.7 MB</Note>
    <path d="M8 180H392" stroke={c.axis} strokeWidth="1.5" />
    <Note x={89} y={200}>2 cameras</Note><Note x={230} y={200}>and hourly images</Note><Note x={350} y={200}>48 nodes</Note>
    <Note x={8} y={18} anchor="start" tone={c.muted}>The area shows the data sent in a day</Note>
  </>;
}

function LinkMinute() {
  const x = second => 14 + second * 6.2;
  const strip = (y, width, title, share) => <g>
    <Note x={14} y={y - 9} anchor="start">{title}</Note><Note x={x(60)} y={y - 9} anchor="end" tone={tone.link}>{share}</Note>
    <rect x={x(0)} y={y} width={x(60) - x(0)} height="34" fill={tone.idle} fillOpacity=".1" stroke={tone.idle} strokeWidth="1.4" />
    {[0, 30].map(at => <rect key={at} x={x(at)} y={y} width={width * 6.2} height="34" fill={tone.link} fillOpacity=".5" stroke={tone.link} strokeWidth="1.6" />)}
  </g>;
  return <>
    {strip(32, 0.96, 'Cellular, 1,000 kbit/s', 'busy 3.2 %')}
    {strip(104, 15, 'Satellite, 64 kbit/s', 'busy 50 %')}
    <Note x={x(7.5)} y={126} halo="none">image 1</Note><Note x={x(37.5)} y={126} halo="none">image 2</Note>
    <Axis x={x} y={146} ticks={[0, 10, 20, 30, 40, 50, 60]} unit="one minute (s)" />
  </>;
}

function QueueCurve() {
  const x = rho => 46 + rho * 316;
  const y = wait => 170 - wait * 14;
  const curve = Array.from({ length: 46 }, (_, index) => index / 50);
  return <>
    <Note x={8} y={16} anchor="start">Average wait, in service times</Note>
    {[0, 5, 10].map(value => <g key={value}><line x1="46" x2="376" y1={y(value)} y2={y(value)} stroke={c.grid} /><Note x={38} y={y(value) + 5} anchor="end" mono weight={500} tone={c.muted}>{value}</Note></g>)}
    <path d={plot(curve.map(rho => [x(rho), y(rho / (1 - rho))]))} fill="none" stroke={tone.wait} strokeWidth="3" />
    <line x1={x(1)} x2={x(1)} y1="30" y2="170" stroke={tone.fault} strokeWidth="2.2" strokeDasharray="6 4" /><Note x={x(1) + 6} y={100} anchor="start" tone={tone.fault}>full</Note>
    {[[0.5, 1, 'half busy: 1'], [0.8, 4, '80 % busy: 4'], [0.9, 9, '90 % busy: 9']].map(([rho, wait, text]) => <g key={rho}>
      <circle cx={x(rho)} cy={y(wait)} r="6" fill={tone.wait} /><Note x={x(rho) - 12} y={y(wait) - 6} anchor="end">{text}</Note></g>)}
    <Axis x={x} y={170} ticks={[0, 0.25, 0.5, 0.75, 1]} unit="share of the time the link is busy, ρ" />
  </>;
}

function EnergyArea() {
  const base = 166;
  const job = (x, seconds, watts, color, name, joules, dash) => <g>
    <rect x={x} y={base - watts * 860} width={seconds * 200} height={watts * 860} fill={color} fillOpacity=".25" stroke={color} strokeWidth="2" strokeDasharray={dash} />
    <Note x={x + seconds * 100} y={base + 18}>{name}</Note><Note x={x + seconds * 100} y={base + 35} weight={500} tone={c.muted}>{seconds + ' s'}</Note>
    <Label x={x + seconds * 100} y={base - watts * 860 - 8} weight={700}>{joules}</Label>
  </g>;
  return <>
    <Note x={8} y={16} anchor="start">Power (W)</Note>
    <path d={`M46 24V${base}H392`} fill="none" stroke={c.axis} strokeWidth="1.5" />
    {[0, 0.05, 0.1, 0.15].map(value => <Note key={value} x={40} y={base - value * 860 + 5} anchor="end" mono weight={500} tone={c.muted}>{value}</Note>)}
    {job(76, 0.4, 0.144, tone.link, 'send', '58 mJ')}
    {job(196, 0.5, 0.0288, tone.observation, 'measure', '14 mJ')}
    {job(330, 0.2, 0.0432, tone.link, 'listen', '8.6 mJ', '4 3')}
  </>;
}

function BatchUplinks() {
  return <>
    <Note x={8} y={18} anchor="start">One upload for every reading</Note>
    {Array.from({ length: 10 }, (_, index) => <g key={index}>
      <rect x={8 + index * 38.4} y="28" width="28" height="40" fill={tone.wait} fillOpacity=".35" stroke={tone.wait} strokeWidth="1.5" />
      <rect x={36 + index * 38.4} y="28" width="7" height="40" fill={tone.link} stroke={tone.link} />
    </g>)}
    <Note x={8} y={90} anchor="start" tone={c.muted}>wake up and join ten times</Note>
    <Note x={8} y={126} anchor="start">Ten readings in one upload</Note>
    <rect x="8" y="136" width="28" height="40" fill={tone.wait} fillOpacity=".35" stroke={tone.wait} strokeWidth="1.5" />
    {Array.from({ length: 10 }, (_, index) => <rect key={index} x={36 + index * 7} y="136" width="7" height="40" fill={tone.link} stroke={c.plot} />)}
    <Note x={8} y={198} anchor="start" tone={c.muted}>wake up and join once</Note>
    <rect x="236" y="138" width="14" height="14" fill={tone.wait} fillOpacity=".35" stroke={tone.wait} strokeWidth="1.5" /><Note x={258} y={150} anchor="start">fixed cost</Note>
    <rect x="236" y="162" width="14" height="14" fill={tone.link} /><Note x={258} y={174} anchor="start">one reading</Note>
  </>;
}

function StormMix() {
  const x = share => 50 + share * 1100;
  const y = ma => 170 - ma * 440;
  const current = share => 0.138 + share * 0.578;
  return <>
    <Note x={8} y={16} anchor="start">Average current (mA)</Note>
    {[0, 0.1, 0.2, 0.3].map(value => <g key={value}><line x1="50" x2="380" y1={y(value)} y2={y(value)} stroke={c.grid} /><Note x={42} y={y(value) + 5} anchor="end" mono weight={500} tone={c.muted}>{value}</Note></g>)}
    <rect x="50" y={y(0.237)} width={x(0.171) - 50} height={y(0) - y(0.237)} fill={tone.decision} fillOpacity=".12" />
    <path d={plot([[x(0), y(current(0))], [x(0.3), y(current(0.3))]])} stroke={tone.observation} strokeWidth="3" />
    <line x1="50" x2="380" y1={y(0.237)} y2={y(0.237)} stroke={tone.wait} strokeWidth="2.2" strokeDasharray="6 4" />
    <line x1={x(0.171)} x2={x(0.171)} y1={y(0.237)} y2={y(0)} stroke={c.ink} strokeDasharray="3 3" strokeWidth="1.5" /><circle cx={x(0.171)} cy={y(0.237)} r="6" fill={c.ink} />
    <Note x={56} y={y(0.237) - 8} anchor="start" tone={tone.wait}>five-year limit, 0.237</Note>
    <Note x={x(0.171) - 8} y={y(0) - 10} anchor="end" tone={tone.decision}>lasts five years</Note><Note x={x(0.171) + 8} y={y(0) - 10} anchor="start" tone={tone.fault}>flat too early</Note>
    <Axis x={x} y={170} ticks={[0, 0.1, 0.17, 0.3]} format={value => Math.round(value * 100) + ' %'} unit="share of the year in storm mode" />
  </>;
}

function ForecastInputs() {
  return <>
    {[0, 1, 2, 3].map(index => <g key={index}>
      <Device kind="gateway" x={52 + index * 74} y={150} tone={tone.compute} label={'Cluster ' + (index + 1)} size={13} />
      <Arrow x1={52 + index * 74} y1={130} x2={168 + index * 14} y2={74} color={tone.observation} width={2} />
    </g>)}
    <Device kind="cloud" x={190} y={44} tone={tone.compute} scale={1.3} />
    <Kind kind="estimate" x={248} y={26} w={144} h={36} lines={['basin forecast']} />
    <Note x={8} y={44} anchor="start">weather feed</Note><Arrow x1={98} y1={40} x2={160} y2={42} color={tone.observation} width={2} />
    <Note x={330} y={142} anchor="start" tone={tone.fault}>sees one</Note><Note x={330} y={159} anchor="start" tone={tone.fault}>cluster</Note>
    <Note x={392} y={82} anchor="end" tone={tone.decision}>only the cloud</Note><Note x={392} y={99} anchor="end" tone={tone.decision}>has all inputs</Note>
  </>;
}

function OfflinePaths() {
  const row = (y, name, points, note, good) => <g>
    <Note x={8} y={y - 26} anchor="start">{name}</Note>
    {points}<Note x={392} y={y - 26} anchor="end" tone={good}>{note}</Note>
  </g>;
  const [n, g, w] = [70, 190, 340];
  return <>
    <Label x={n} y={16}>Node</Label><Label x={g} y={16}>Gateway</Label><Label x={w} y={16}>Cloud</Label>
    <line x1="266" x2="266" y1="8" y2="222" stroke={tone.fault} strokeWidth="2.4" strokeDasharray="7 5" /><Note x={266} y={240} tone={tone.fault}>backhaul is down</Note>
    {row(76, 'Flood trigger', <><circle cx={n} cy="76" r="8" fill={tone.compute} /><Arrow x1={n + 12} y1={76} x2={n + 44} y2={76} color={tone.decision} width={2.6} /><Sampler x={n + 60} y={76} /></>, 'continues', tone.decision)}
    {row(144, 'Summaries', <><circle cx={n} cy="144" r="6" fill={tone.observation} /><Arrow x1={n + 10} y1={144} x2={g - 12} y2={144} color={tone.link} /><circle cx={g} cy="144" r="8" fill={tone.compute} />
      {[0, 1, 2].map(index => <rect key={index} x={g + 18 + index * 15} y="135" width="12" height="18" fill={tone.wait} fillOpacity=".35" stroke={tone.wait} />)}<Wire d={`M274 144H${w}`} tone={tone.idle} dash="4 5" /></>, 'delivers later', tone.wait)}
    {row(208, 'Smoke, if in the cloud', <><Camera x={g} y={208} /><Wire d={`M${g + 24} 208H252`} tone={tone.link} /><Cross x={266} y={208} /><circle cx={w} cy="208" r="8" fill="none" stroke={tone.idle} strokeWidth="2" strokeDasharray="3 3" /></>, 'waits', tone.fault)}
  </>;
}

function BoundaryContract() {
  const slip = (x, title, lines) => <g>
    <rect x={x} y="86" width="130" height="118" rx="3" fill={c.plot} stroke={c.ink} strokeWidth="1.6" /><path d={`M${x} 108H${x + 130}`} stroke={c.ink} strokeWidth="1.2" />
    <Note x={x + 65} y={102} weight={700} halo="none">{title}</Note>
    {lines.map(([line, color], index) => <Note key={line} x={x + 8} y={127 + index * 18} anchor="start" weight={550} tone={color} halo="none">{line}</Note>)}
  </g>;
  return <>
    <Device kind="sensor" x={34} y={38} tone={tone.observation} label="Node" size={13} /><Device kind="gateway" x={200} y={38} tone={tone.compute} label="Gateway" size={13} /><Device kind="cloud" x={366} y={38} tone={tone.compute} label="Cloud" size={13} />
    {[[58, 172], [226, 340]].map(([from, to]) => <g key={from}><Arrow x1={from} y1={38} x2={to} y2={38} color={tone.link} width={2.4} /><line x1={(from + to) / 2} x2={(from + to) / 2} y1="14" y2="86" stroke={c.ink} strokeWidth="1.8" strokeDasharray="5 4" /></g>)}
    {slip(50, 'at the radio', [['stage in mm, 24 B', tone.observation], ['every 60 s', c.ink], ['from known nodes', c.ink], ['if down: node log', tone.wait]])}
    {slip(218, 'at the backhaul', [['readings', tone.observation], ['smoke + version', tone.compute], ['alerts sent', tone.decision], ['if down: on disk', tone.wait]])}
  </>;
}

export default {
  'placement-orientation': [172, Deadlines], 'five-questions': [344, FiveQuestions], 'bits-and-bytes': [222, BitsAndBytes],
  'image-trip': [246, ImageTrip], 'latency-budgets': [214, TwoPaths], crossover: [212, Crossover],
  'daily-volume': [210, DailyVolume], 'bandwidth-budgets': [190, LinkMinute], 'queue-curve': [212, QueueCurve],
  'energy-trade-offs': [208, EnergyArea], 'batch-uplinks': [206, BatchUplinks], 'storm-mix': [212, StormMix],
  'forecast-inputs': [194, ForecastInputs], 'workload-placement': [248, OfflinePaths], 'boundary-contract': [212, BoundaryContract],
};
