import React from 'react';
import { Arrow, c, Cross, Device, Label, Region, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { featureVersions } from '../labs/models.js';
import { Cell, File, Gear, Lines, Pointer, tone } from '../parts.jsx';

function PredictionCut() {
  return <>
    <rect x="204" y="34" width="188" height="110" fill={tone.stop} fillOpacity=".06" />
    <line x1="16" x2="388" y1="110" y2="110" stroke={c.axis} strokeWidth="2" />
    {[[40, 72], [84, 66], [128, 74], [172, 60]].map(([x, y]) => <g key={x}><line x1={x} x2={x} y1={y} y2="110" stroke={tone.reading} strokeWidth="1.4" /><circle cx={x} cy={y} r="6" fill={tone.reading} stroke={c.plot} strokeWidth="1.5" /></g>)}
    <line x1="204" x2="204" y1="28" y2="144" stroke={tone.limit} strokeWidth="2.8" />
    <Label x={204} y={18} size={13} weight={700} tone={tone.limit}>12:00 prediction</Label>
    <circle cx="256" cy="68" r="6" fill={tone.stop} stroke={c.plot} strokeWidth="1.5" /><Wire d="M248 68H214" tone={tone.stop} dash="4 3" /><Cross x={214} y={68} />
    <path d="M340 92l9 16h-18Z" fill={c.ink} /><Label x={340} y={82} size={13}>outage</Label>
    <Label x={108} y={134} size={13} tone={tone.reading}>may be used as input</Label>
    <Label x={300} y={134} size={13}>outcome to learn</Label>
    <Label x={256} y={52} size={13} tone={tone.stop}>from later</Label>
    <Label x={200} y={168} size={13} tone={c.muted}>time runs to the right, not to scale</Label>
  </>;
}

const clock = minutes => Math.floor(minutes / 60) + ':' + String(minutes % 60).padStart(2, '0');

function TwoDates() {
  const px = minute => 96 + (minute - 695) * 8;
  const py = minute => 200 - (minute - 695) * 4.6;
  return <>
    <rect x={px(695)} y={py(720)} width={px(720) - px(695)} height={py(695) - py(720)} fill={tone.good} fillOpacity=".12" stroke={tone.good} strokeDasharray="5 4" />
    {[700, 710, 720, 730].map(minute => <g key={minute}><Label x={86} y={py(minute) + 5} anchor="end" size={13} mono tone={c.muted}>{clock(minute)}</Label><Label x={px(minute)} y={220} size={13} mono tone={c.muted}>{clock(minute)}</Label></g>)}
    <path d={`M${px(695)} ${py(732)}V${py(695)}H${px(731)}`} fill="none" stroke={c.axis} />
    <Label x={8} y={16} anchor="start" size={13} tone={c.muted}>published at</Label><Label x={236} y={242} size={13} tone={c.muted}>measured at</Label>
    {featureVersions.map(({ eventAt, availableAt, kelvins }) => {
      const usable = availableAt <= 720;
      return <g key={kelvins}><circle cx={px(eventAt)} cy={py(availableAt)} r="8" fill={usable ? tone.reading : tone.stop} stroke={c.plot} strokeWidth="2" /><Label x={px(eventAt) + 14} y={py(availableAt) + 5} anchor="start" size={13} weight={700}>{kelvins} K</Label></g>;
    })}
    <Label x={px(717)} y={py(724) + 5} anchor="start" size={13} tone={tone.stop}>correction, too late</Label>
    <Label x={px(720) - 6} y={py(697)} anchor="end" size={13} tone={tone.good}>known at 12:00</Label>
  </>;
}

function SameRecipe() {
  const kitchen = (y, name, recipe, result, colour) => <g>
    <Label x={8} y={y} anchor="start" size={13} weight={700}>{name}</Label>
    {[292, 294, 296].map((value, index) => <Cell key={value} x={8 + index * 48} y={y + 12} w={44} h={30} mono tone={recipe === 'last' && index < 2 ? tone.rest : tone.reading}>{value}</Cell>)}
    <Arrow x1={156} y1={y + 27} x2={182} y2={y + 27} /><Gear x={202} y={y + 27} /><Label x={202} y={y + 60} size={13}>{recipe === 'last' ? 'takes the last' : 'takes the mean'}</Label>
    <Arrow x1={222} y1={y + 27} x2={250} y2={y + 27} color={colour} /><Cell x={254} y={y + 10} w={70} h={34} tone={colour} strong>{result} K</Cell>
  </g>;
  return <>
    {kitchen(22, 'Training, from the history table', 'mean', 294, tone.good)}
    <path d="M8 100H392" stroke={c.line} />
    {kitchen(124, 'Live, from the fast store', 'last', 296, tone.stop)}
    <Wire d="M332 49H356V151H332" tone={tone.stop} /><Label x={356} y={105} size={20} weight={700} tone={tone.stop}>≠</Label>
    <Label x={200} y={212} size={13} tone={tone.stop}>same name, same readings, two different numbers</Label>
  </>;
}

function HalfCell() {
  const map = (x, title, shift, colour) => <g>
    <Label x={x + 90} y={18} size={13} weight={700}>{title}</Label>
    {[0, 1].map(index => <rect key={index} x={x + 10 + shift + index * 72} y={46} width="72" height="72" fill={tone.reading} fillOpacity={index ? 0.1 : 0.3} stroke={tone.reading} strokeWidth="1.6" />)}
    {[0, 1].map(index => <circle key={index} cx={x + 46 + index * 72} cy="82" r="4" fill={tone.lookup} />)}
    <path d={`M${x + 28} 94l8 14h-16Z`} fill={colour} stroke={c.plot} strokeWidth="1" />
    {['122.0°', '121.5°'].map((name, index) => <Label key={name} x={x + 46 + index * 72} y={150} size={13} mono tone={tone.lookup}>{name}</Label>)}
    {[0, 1].map(index => <line key={index} x1={x + 46 + index * 72} x2={x + 46 + index * 72} y1="88" y2="136" stroke={tone.lookup} strokeDasharray="2 3" />)}
  </g>;
  return <>
    {map(4, 'Numbers mark the centres', 0, tone.good)}{map(204, 'Read as left edges', 36, tone.stop)}
    <path d="M200 8V158" stroke={c.line} />
    <Label x={98} y={188} size={13} tone={tone.good}>station is in the first cell</Label><Label x={300} y={188} size={13} tone={tone.stop}>station falls outside</Label>
    <Label x={200} y={210} size={13} tone={c.muted}>▲ station, ● stated longitude west</Label>
  </>;
}

function TwoCalendars() {
  const strip = (y, name, lengths, date) => {
    let start = 0;
    const px = day => 14 + day * 3.7;
    return <g>
      <Label x={8} y={y - 10} anchor="start" size={13} weight={700}>{name}</Label>
      {['Jan', 'Feb', 'Mar', 'Apr'].map((month, index) => {
        const left = start;
        const end = Math.min(100, start + lengths[index]);
        start += lengths[index];
        return <Cell key={month} x={px(left)} y={y} w={px(end) - px(left)} h={32} tone={index % 2 ? tone.lookup : tone.reading}>{index < 3 ? month + ' ' + lengths[index] : ''}</Cell>;
      })}
      <Pointer x={px(90.5)} y={y + 36} tone={tone.limit} /><Label x={px(90.5)} y={y + 64} size={13} weight={700}>{date}</Label>
    </g>;
  };
  return <>
    <Label x={349} y={18} size={13} tone={tone.limit}>day 90</Label>
    {strip(38, 'Model year: 360 days', [30, 30, 30, 30], '1 April')}
    {strip(138, 'Standard calendar, 2000 (leap year)', [31, 29, 31, 30], '31 March')}
    <Label x={180} y={224} size={13} tone={c.muted}>“days since 1 January 2000”, counted from 0</Label>
  </>;
}

function ChunkShape() {
  const size = 18;
  const grid = (x, title, chunkTimes, chunkPlaces, words, colour) => <g>
    <Label x={x + 72} y={18} size={13} weight={700}>{title}</Label>
    {Array.from({ length: 64 }, (_, index) => {
      const time = Math.floor(index / 8);
      const place = index % 8;
      const loaded = Math.floor(place / chunkPlaces) === Math.floor(2 / chunkPlaces);
      return <rect key={index} x={x + place * size} y={32 + time * size} width={size} height={size} fill={place === 2 ? tone.reading : tone.limit} fillOpacity={place === 2 ? 0.7 : loaded ? 0.25 : 0.03} stroke={c.grid} />;
    })}
    {Array.from({ length: 64 / chunkTimes / chunkPlaces }, (_, index) => {
      const columns = 8 / chunkPlaces;
      return <rect key={index} x={x + index % columns * chunkPlaces * size} y={32 + Math.floor(index / columns) * chunkTimes * size} width={chunkPlaces * size} height={chunkTimes * size} fill="none" stroke={c.ink} strokeWidth="1.8" />;
    })}
    <Lines x={x + 72} y={198} lines={words} tone={colour} />
  </g>;
  return <>
    {grid(38, 'One hour per chunk', 1, 8, ['8 chunks, 64 values', 'to get 8'], tone.stop)}{grid(234, '4 hours × 2 places', 4, 2, ['2 chunks, 16 values', 'to get 8'], tone.good)}
    <Label x={24} y={46} size={13} tone={c.muted}>h</Label><Arrow x1={24} y1={54} x2={24} y2={172} color={c.axis} width={1.5} />
    <Label x={200} y={238} size={13}>wanted: every hour at one place (blue column)</Label>
  </>;
}

function CapacityAndDemand() {
  const demand = [30, 34, 32, 60, 96, 70, 38, 32];
  const chart = (x, title, capacity, words) => <g>
    <Label x={x + 88} y={18} size={13} weight={700}>{title}</Label>
    {demand.map((value, index) => <g key={index}>
      <rect x={x + 8 + index * 21} y={150 - capacity(value)} width="18" height={capacity(value)} fill={tone.lookup} fillOpacity=".12" stroke={tone.lookup} strokeDasharray="3 2" />
      <rect x={x + 8 + index * 21} y={150 - Math.min(value, capacity(value))} width="18" height={Math.min(value, capacity(value))} fill={tone.reading} fillOpacity=".45" />
      {value > capacity(value) && <rect x={x + 8 + index * 21} y={150 - value} width="18" height={value - capacity(value)} fill={tone.stop} fillOpacity=".4" stroke={tone.stop} />}
    </g>)}
    <line x1={x + 4} x2={x + 176} y1="150" y2="150" stroke={c.axis} />
    <Lines x={x + 90} y={172} lines={words} tone={c.muted} />
  </g>;
  return <>
    {chart(10, 'Rented by the hour', value => value + 8, ['follows the demand,', 'paid as it is used'])}<path d="M200 8V190" stroke={c.line} />{chart(212, 'Your own machines', () => 76, ['spare most hours,', 'short at the peak'])}
    {[[14, tone.reading, 'work done'], [128, tone.lookup, 'capacity'], [232, tone.stop, 'work that has to wait']].map(([x, colour, name]) => <g key={name}><rect x={x} y="208" width="14" height="14" fill={colour} fillOpacity=".35" stroke={colour} /><Label x={x + 20} y={220} anchor="start" size={13}>{name}</Label></g>)}
  </>;
}

function SiteBoundary() {
  return <>
    <Region x={8} y={24} w={236} h={140} tone={tone.lookup} label="inside the site" />
    <File x={20} y={52} w={78} h={82} tone={tone.source} lines={['readings', 'contacts', 'notes']} />
    <Arrow x1={102} y1={93} x2={128} y2={93} color={tone.source} /><Gear x={146} y={93} /><Label x={146} y={128} size={13}>filter</Label>
    <Arrow x1={164} y1={93} x2={186} y2={93} /><Cell x={188} y={78} w={48} h={30} strong>K only</Cell>
    <Arrow x1={248} y1={93} x2={290} y2={93} color={tone.good} />
    <Device kind="server" x={320} y={93} tone={tone.good} label="shared computer" size={13} />
    <Label x={320} y={60} size={13} tone={tone.good}>approved export</Label>
    <Wire d="M58 138V190H282" tone={tone.stop} dash="5 4" /><Cross x={292} y={190} size={7} /><Label x={308} y={195} anchor="start" size={13} tone={tone.stop}>raw stays</Label>
  </>;
}

function LatencyBudget() {
  const px = minutes => 14 + minutes * 4;
  const phases = [['queue', 40, tone.limit], ['copy', 15, tone.source], ['compute', 30, tone.reading], ['5', 5, tone.good]];
  let start = 0;
  return <>
    <Label x={14} y={20} anchor="start" size={13} weight={700}>Nightly archive on the shared computer</Label>
    {phases.map(([name, minutes, colour]) => {
      const left = start;
      start += minutes;
      return <Cell key={name} x={px(left)} y={32} w={minutes * 4} h={36} tone={colour} strong={name === 'compute'}>{name === '5' ? '' : `${name} ${minutes}`}</Cell>;
    })}
    <Label x={px(90)} y={88} anchor="end" size={13} tone={tone.good}>publish 5</Label>
    {[0, 30, 60, 90].map(minute => <g key={minute}><line x1={px(minute)} x2={px(minute)} y1="98" y2="106" stroke={c.axis} /><Label x={px(minute) - (minute === 90 ? 4 : 0)} y={122} size={13} mono tone={c.muted}>{minute}</Label></g>)}
    <line x1={px(0)} x2={px(90)} y1="102" y2="102" stroke={c.axis} strokeWidth="1.6" /><Label x={px(45)} y={140} size={13} tone={c.muted}>minutes until readers can use it</Label>
    <Tick x={22} y={166} /><Label x={38} y={171} anchor="start" size={13}>hourly station table: made on site, own deadline</Label>
  </>;
}

export default {
  'de-features': [178, PredictionCut],
  'two-dates': [252, TwoDates],
  'same-recipe': [222, SameRecipe],
  'de-scientific': [220, HalfCell],
  'two-calendars': [234, TwoCalendars],
  'chunk-shape': [250, ChunkShape],
  'capacity-and-demand': [230, CapacityAndDemand],
  'de-platforms': [206, SiteBoundary],
  'latency-budget': [184, LatencyBudget],
};
