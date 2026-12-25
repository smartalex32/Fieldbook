import React from 'react';
import { Arrow, c, Ladder, ladderHeight, Label, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Curve, FigurePlot, samples } from '../../../components/lab/FigurePlot.jsx';
import { Button, Cell, Cursor, Field, Heading, Lines, Screen, Step, tone } from '../parts.jsx';
import { targetModel } from '../labs/models.js';

function PointerTravel() {
  const rows = [[40, 240, 24], [116, 240, 48], [192, 120, 24]];
  return <>
    {rows.map(([y, distance, width], index) => {
      const target = 34 + distance;
      const { movement } = targetModel(distance, width, 4);
      return <g key={y}>
        <Cursor x={30} y={y - 4} /><path d={`M46 ${y + 5}H${target - width / 2 - 4}`} stroke={tone.person} strokeWidth="2" strokeDasharray="5 4" />
        <rect x={target - width / 2} y={y - 12} width={width} height="34" rx="5" fill={tone.screen} fillOpacity=".25" stroke={tone.screen} strokeWidth="2" />
        <Label x={(46 + target) / 2 - width / 4} y={y - 6} size={13} mono weight={500}>{distance} px</Label><Label x={target} y={y + 39} size={13} mono weight={500}>{width} px wide</Label>
        <Label x={392} y={y + 9} anchor="end" size={14} weight={700} tone={index ? tone.good : tone.limit}>{movement.toFixed(0)} ms</Label>
      </g>;
    })}
  </>;
}

function DifficultyLine() {
  const points = [[240, 24], [240, 48]].map(([d, w]) => ({ w, ...targetModel(d, w, 4) }));
  return <FigurePlot x={56} y={34} w={322} h={150} xDomain={[0, 4]} yDomain={[0, 500]} xTicks={[0, 1, 2, 3, 4]} yTicks={[0, 250, 500]} yLabel="movement time (ms)" xLabel="index of difficulty (bits)">
    {(px, py) => <>
      <Curve points={samples(id => 70 + 100 * id, 0, 4, 2)} px={px} py={py} tone={tone.screen} />
      {points.map(point => <g key={point.w}><circle cx={px(point.difficulty)} cy={py(point.movement)} r="5.5" fill={tone.person} />
        <Label x={px(point.difficulty) + 8} y={py(point.movement) + 20} anchor="start" size={13}>{point.w} px</Label></g>)}
      <Label x={px(0) + 10} y={py(70) + 17} anchor="start" size={13} tone={c.muted}>a = 70 ms</Label>
      <Label x={px(1.05)} y={py(300)} size={13} tone={tone.screen}>b = 100 ms for each bit</Label>
    </>}
  </FigurePlot>;
}

function FairSplits() {
  const x = index => 50 + index * 100;
  return <>
    <Label x={200} y={20} size={13} weight={700}>Which of four equally likely alerts was it?</Label>
    <circle cx="200" cy="46" r="8" fill={tone.person} />
    <Wire d="M200 54L100 96M200 54L300 96" tone={tone.person} /><circle cx="100" cy="102" r="7" fill={tone.person} /><circle cx="300" cy="102" r="7" fill={tone.person} />
    <Wire d="M100 109L50 150M100 109L150 150M300 109L250 150M300 109L350 150" tone={tone.person} />
    {['wind', 'rain', 'clock', 'feed'].map((name, index) => <Cell key={name} x={x(index) - 40} y={152} w={80} strong={index === 3} tone={index === 3 ? tone.good : tone.screen}>{name}</Cell>)}
    <Label x={134} y={68} size={13} weight={500}>no</Label><Label x={266} y={68} size={13} weight={500}>yes</Label><Label x={200} y={92} size={13}>1st split</Label><Label x={200} y={132} size={13}>2nd split</Label>
    <Label x={200} y={204} size={13} tone={tone.good}>two yes-or-no answers: 2 bits</Label>
  </>;
}

function UnevenCues() {
  const bits = p => -Math.log2(p);
  const cue = (y, p, name) => <g>
    <Label x={8} y={y + 16} anchor="start" size={13}>{name}</Label>
    <rect x="96" y={y} width={p * 160} height="24" rx="3" fill={tone.data} fillOpacity=".3" stroke={tone.data} /><Label x={96 + p * 160 + 8} y={y + 17} anchor="start" size={13} mono>{p * 100}%</Label>
    <rect x="286" y={y} width={bits(p) * 40} height="24" rx="3" fill={tone.person} fillOpacity=".3" stroke={tone.person} />
    <Label x={286 + bits(p) * 40 / 2} y={y + 42} size={13} mono>{bits(p).toFixed(2)}</Label>
  </g>;
  return <>
    <Label x={96} y={20} anchor="start" size={13} weight={700} tone={tone.data}>how often</Label><Label x={286} y={20} anchor="start" size={13} weight={700} tone={tone.person}>bits</Label>
    {cue(32, 0.75, 'data late')}{cue(94, 0.25, 'clock wrong')}
    <path d="M8 148H392" stroke={c.line} />
    <Label x={200} y={172} size={13}>average 0.75 × 0.42 + 0.25 × 2.00 = 0.81 bits</Label><Label x={200} y={194} size={13} tone={c.muted}>two equally likely cues would need 1 bit</Label>
  </>;
}

function SlipOrMistake() {
  const list = (x, picked) => ['North 07', 'North 08', 'East 04'].map((name, index) => <Cell key={name} x={x} y={62 + index * 30} w={152} tone={index === picked ? tone.stop : tone.rest} strong={index === picked}>{name}</Cell>);
  return <>
    <Heading y={20}>Slip: right plan, wrong move</Heading><Heading x={212} y={20}>Mistake: wrong plan</Heading>
    <Label x={92} y={48} size={13} weight={500}>meant to choose North 07</Label>{list(16, 1)}<Cursor x={134} y={104} />
    <Screen x={212} y={34} w={176} h={118} title="North 07"><Lines x={226} y={82} anchor="start" gap={20} halo="none" weight={500} lines={['wind 2 m/s', 'last seen 09:01 UTC']} /><Button x={226} y={114} w={148} tone={tone.stop} strong>Report calm</Button></Screen>
    <Cursor x={350} y={130} />
    <Label x={92} y={178} size={13}>one row too low</Label><Label x={300} y={178} size={13}>took old data for new</Label>
  </>;
}

function ErrorPair() {
  return <>
    <Heading y={20} tone={tone.stop}>Leaves you guessing</Heading><Heading x={208} y={20} tone={tone.good}>Shows the way back</Heading>
    <Screen x={8} y={32} w={184} h={222} title="Handoff"><Cell x={20} y={66} w={160} h={30} tone={tone.stop} strong>Submission failed.</Cell>
      <Field x={20} y={126} w={160} name="Station" /><Field x={20} y={184} w={160} name="Note" /><Button x={20} y={220} w={78} h={26}>Submit</Button></Screen>
    <Screen x={208} y={32} w={184} h={222} title="Handoff"><Field x={220} y={82} w={160} name="Station" value="North 07" />
      <Field x={220} y={140} w={160} name="Note" value="|" tone={tone.stop} focus /><path d="M224 191l6 -11 6 11Z" fill={tone.stop} /><Label x={242} y={192} anchor="start" size={13} tone={tone.stop} halo="none">Enter a handoff note</Label>
      <Button x={220} y={212} w={78} h={30}>Submit</Button></Screen>
    <Label x={100} y={276} size={13}>what failed? where? all gone</Label><Label x={300} y={276} size={13}>station kept, cursor ready</Label>
  </>;
}

const saveSteps = [
  { from: 0, to: 1, label: 'save note, ID H-12', tone: tone.person },
  { from: 1, to: 0, label: 'saved', tone: tone.good, lost: true },
  { from: 0, to: 1, label: 'retry note, ID H-12', tone: tone.person, dash: '6 3' },
  { from: 1, to: 0, label: 'already saved at 09:05', tone: tone.good },
];

function LostReply() {
  return <>
    <Ladder actors={[{ x: 78, label: 'Form' }, { x: 290, label: 'Server' }]} messages={saveSteps} step={48} />
    <Cell x={306} y={62} w={86} h={26} tone={tone.good} strong>H-12</Cell><Label x={349} y={106} size={13} tone={tone.good}>1 note</Label>
    <Cell x={306} y={160} w={86} h={26} tone={tone.good} strong>H-12</Cell><Label x={349} y={204} size={13} tone={tone.good}>still 1 note</Label>
    <Label x={12} y={150} anchor="start" size={13} tone={tone.limit}>unknown</Label>
  </>;
}

function Reflow() {
  const block = (x, y, w, h, n, name, colour = tone.screen) => <g><Cell x={x} y={y} w={w} h={h} tone={colour} /><Step x={x + 16} y={y + 17} n={n} /><Label x={x + 34} y={y + 22} anchor="start" size={13} halo="none">{name}</Label></g>;
  return <>
    <Label x={118} y={20} size={13} weight={700}>wide window</Label><Label x={328} y={20} size={13} weight={700}>narrow window</Label>
    <rect x="8" y="30" width="222" height="134" rx="6" fill="none" stroke={c.axis} />
    {block(16, 38, 116, 54, 1, 'Status', tone.limit)}{block(16, 100, 116, 56, 2, 'Hand off')}{block(140, 38, 82, 118, 3, 'Map', tone.data)}
    <rect x="264" y="30" width="128" height="206" rx="6" fill="none" stroke={c.axis} />
    {block(272, 38, 112, 54, 1, 'Status', tone.limit)}{block(272, 100, 112, 56, 2, 'Hand off')}{block(272, 164, 112, 64, 3, 'Map', tone.data)}
    <Arrow x1={234} y1={98} x2={260} y2={98} />
    <Lines x={12} y={194} anchor="start" weight={500} lines={['The numbers are the order in the', 'page source, for keyboard and', 'screen reader alike.']} />
  </>;
}

function FingerAndPointer() {
  return <>
    <Heading y={20}>Mouse: a sharp point</Heading><Heading x={212} y={20}>Finger: a wide patch</Heading>
    <Button x={24} y={54} w={30} h={24} tone={tone.screen}>+</Button><Button x={58} y={54} w={30} h={24}>−</Button><Cursor x={40} y={66} />
    <Cell x={98} y={48} w={92} h={36} tone={tone.rest}>help on hover</Cell>
    <Button x={236} y={54} w={30} h={24}>+</Button><Button x={270} y={54} w={30} h={24}>−</Button>
    <ellipse cx="268" cy="72" rx="26" ry="30" fill={tone.person} fillOpacity=".35" stroke={tone.person} strokeWidth="2" />
    <Label x={348} y={62} size={13} tone={tone.stop}>which one?</Label><Label x={348} y={82} size={13} tone={tone.stop}>no hover</Label>
    <path d="M8 120H392" stroke={c.line} />
    <Label x={8} y={142} anchor="start" size={13} weight={700}>Works for both</Label>
    <Button x={40} y={156} w={56} h={44} strong>+</Button><Button x={120} y={156} w={56} h={44} strong>−</Button><Button x={214} y={156} w={164} h={44} strong>Show help</Button>
    <ellipse cx="68" cy="190" rx="22" ry="25" fill="none" stroke={tone.person} strokeWidth="2" strokeDasharray="4 3" />
  </>;
}

function MotionTwoWays() {
  const frame = (x, y, shift, done) => <g>
    <rect x={x} y={y} width="84" height="66" rx="5" fill={c.surface} stroke={c.axis} />
    <rect x={x + 6} y={y + 8} width="34" height="50" fill={tone.screen} fillOpacity=".12" stroke={tone.screen} />
    {shift < 1 && <rect x={x + 44 + shift * 34} y={y + 8} width={34 - shift * 34} height="50" fill={tone.person} fillOpacity=".3" stroke={tone.person} />}
    {done && <Label x={x + 61} y={y + 38} size={13} halo="none">new</Label>}
  </g>;
  return <>
    <Heading y={20}>With motion: the panel slides in</Heading>
    {frame(8, 32, 1)}{frame(108, 32, 0.6)}{frame(208, 32, 0.25)}{frame(308, 32, 0, true)}
    {[92, 192, 292].map(x => <Arrow key={x} x1={x + 2} y1={65} x2={x + 15} y2={65} />)}
    <Heading y={132}>Reduced motion: it is simply there</Heading>
    {frame(8, 144, 1)}<Arrow x1={96} y1={177} x2={302} y2={177} />{frame(308, 144, 0, true)}
    <Label x={200} y={166} size={13} weight={500}>one step, same result</Label>
  </>;
}

export default {
  'ux-interaction-fitts-hick-laws': [244, PointerTravel],
  'difficulty-line': [232, DifficultyLine],
  'fair-splits': [214, FairSplits],
  'uneven-cues': [204, UnevenCues],
  'slip-or-mistake': [190, SlipOrMistake],
  'ux-form-errors-and-feedback': [286, ErrorPair],
  'lost-reply': [ladderHeight(4, { step: 48 }), LostReply],
  'ux-responsive-input-and-motion': [244, Reflow],
  'finger-and-pointer': [222, FingerAndPointer],
  'motion-two-ways': [218, MotionTwoWays],
};
