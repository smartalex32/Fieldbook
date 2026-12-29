import React from 'react';
import { Arrow, c, Code, Label, Mark, Note, Path, Slot, Tick, tone, Tree } from './parts.jsx';

function LanguagesAround() {
  const rows = [['a spreadsheet', '=SUM(B2:B9)'], ['a database', 'SELECT name FROM parts'], ['a text search', '[0-9]+ (kg|g)'], ['an alarm rule', 'cpu > 90 for 5m']];
  return <>{rows.map(([where, text], k) => <g key={where}><Label x={122} y={30 + k * 38} anchor="end" size={13}>{where}</Label><Slot x={134} y={10 + k * 38} w={206} h={31} tone={tone.a}>{text}</Slot></g>)}</>;
}

function WhatIsLeft() {
  const parts = [['reading the text', 1], ['checks', 1], ['optimiser', 0], ['code for processors', 0], ['links to editors', 0]];
  return <><Mark x={196} y={18}>all by yourself</Mark><Mark x={324} y={18}>on shared parts</Mark>{parts.map(([name, own], k) => <g key={name}><Label x={134} y={44 + k * 32} anchor="end" size={13}>{name}</Label><Slot x={150} y={26 + k * 32} w={92} h={27} tone={tone.hold} strong mono={false}>build</Slot><Slot x={278} y={26 + k * 32} w={92} h={27} tone={own ? tone.hold : tone.good} strong={Boolean(own)} mono={false}>{own ? 'build' : 'reuse'}</Slot></g>)}</>;
}

function RuleTree() {
  return <><Mark x={200} y={16} mono>cpu &gt; 90 and not maintenance for 5m</Mark><Tree root={{ v: 'rule', kids: [{ v: 'and', kids: [{ v: '>', kids: ['cpu', '90'] }, { v: 'not', kids: ['maintenance'] }] }, { v: '5m', note: 'how long', noteBelow: true }] }} x={8} y={46} w={376} level={48} /><Mark x={56} y={112} color={tone.good}>true or false</Mark></>;
}

function InsideOrOutside() {
  return <><Mark x={99} y={18}>internal: code in the host</Mark><Code x={8} y={28} w={182} lines={['alert(', '  cpu.above(90)', '     .forMinutes(5)', ')']} row={23} /><Note x={99} y={156}>the host’s tools work,</Note><Note x={99} y={173}>and so does any host code</Note>
    <Mark x={302} y={18}>external: its own text</Mark><Code x={212} y={28} w={180} lines={['cpu > 90 for 5m']} row={23} /><Arrow x1={302} y1={64} x2={302} y2={84} color={c.axis} /><Slot x={232} y={86} w={140} h={36} tone={tone.b} mono={false}>your parser, checker</Slot><Note x={302} y={156}>only what you allow,</Note><Note x={302} y={173}>and more to build</Note></>;
}

function OnlyWhatIsAllowed() {
  return <><Slot x={8} y={62} w={130} h={34} tone={tone.bad}>deleteFiles()</Slot><Note x={73} y={52}>typed into a rule</Note><Path points={[[138, 72], [160, 72], [160, 31], [184, 31]]} color={tone.bad} /><Path points={[[138, 86], [160, 86], [160, 127], [184, 127]]} color={tone.good} />
    <Slot x={186} y={14} w={86} h={34} tone={tone.b} mono={false}>eval</Slot><Arrow x1={274} y1={31} x2={300} y2={31} color={tone.bad} /><Mark x={306} y={36} anchor="start" color={tone.bad}>it runs</Mark><Slot x={186} y={110} w={86} h={34} tone={tone.b} mono={false}>your parser</Slot><Arrow x1={274} y1={127} x2={300} y2={127} color={tone.good} /><Mark x={306} y={124} anchor="start" color={tone.good}>not a rule:</Mark><Mark x={306} y={141} anchor="start" color={tone.good}>an error</Mark></>;
}

function ManyThroughOne() {
  const front = ['C', 'Rust', 'Swift', 'yours']; const back = ['x86-64', 'AArch64', 'RISC-V', 'Wasm'];
  return <>{front.map((v, k) => <g key={v}><path d={`M88 ${36 + k * 40}L150 96`} stroke={k === 3 ? tone.hold : c.axis} strokeWidth={k === 3 ? 2.8 : 1.8} /><Slot x={16} y={20 + k * 40} w={72} h={32} tone={k === 3 ? tone.hold : tone.a} strong={k === 3} mono={false}>{v}</Slot></g>)}<Slot x={150} y={56} w={100} h={80} tone={tone.b} strong mono={false}>LLVM</Slot>{back.map((v, k) => <g key={v}><path d={`M250 96L312 ${36 + k * 40}`} stroke={c.axis} strokeWidth="1.8" /><Slot x={312} y={20 + k * 40} w={74} h={32} tone={tone.good} mono={false}>{v}</Slot></g>)}<Note x={200} y={194}>one new front end reaches all four processors and formats</Note></>;
}

function StepDown() {
  const steps = [['multiply two tables', 'tensor level'], ['three nested loops', 'loop level'], ['mul, add, branch', 'LLVM level']];
  return <>{steps.map(([v, name], k) => <g key={v}><Slot x={24 + k * 62} y={12 + k * 54} w={168} h={34} tone={k === 2 ? tone.good : tone.b} mono={false}>{v}</Slot><Note x={200 + k * 62} y={34 + k * 54} anchor="start">{name}</Note>{k < 2 && <Arrow x1={110 + k * 62} y1={47 + k * 54} x2={130 + k * 62} y2={65 + k * 54} color={c.axis} />}</g>)}</>;
}

function OneServerManyEditors() {
  return <>{[0, 1, 2, 3].map(k => <g key={k}><Slot x={12} y={12 + k * 38} w={90} h={30} tone={tone.a} mono={false}>{`editor ${k + 1}`}</Slot><path d={`M104 ${27 + k * 38}L236 84`} stroke={c.axis} strokeWidth="1.8" /></g>)}<Slot x={236} y={54} w={152} h={60} tone={tone.good} strong mono={false}>one language server</Slot><Mark x={236} y={34} anchor="start">the same messages</Mark><Note x={312} y={134}>errors, definitions, hints</Note></>;
}

function CompareTwo() {
  return <><Slot x={8} y={64} w={104} h={36} tone={tone.a}>program, 5</Slot><Path points={[[112, 74], [134, 74], [134, 33], [156, 33]]} /><Path points={[[112, 90], [134, 90], [134, 131], [156, 131]]} /><Slot x={158} y={16} w={110} h={34} tone={tone.b} mono={false}>interpreter</Slot><Slot x={158} y={114} w={110} h={34} tone={tone.b} mono={false}>optimised code</Slot><Arrow x1={270} y1={33} x2={304} y2={33} color={c.axis} /><Arrow x1={270} y1={131} x2={304} y2={131} color={c.axis} /><Slot x={306} y={16} w={56} h={34} tone={tone.good} strong>15</Slot><Slot x={306} y={114} w={56} h={34} tone={tone.bad} strong>14</Slot><Mark x={334} y={86} color={tone.bad}>not equal</Mark><Note x={200} y={176}>one of them is wrong: now look for which</Note></>;
}

const sizes = [240, 120, 60, 38, 19, 12, 6];
function ShrinkCase() {
  return <><path d="M28 146H376" stroke={c.axis} strokeWidth="1.8" />{sizes.map((n, k) => <g key={k}><rect x={34 + k * 49} y={146 - n * 0.48} width="36" height={n * 0.48} fill={k === 6 ? tone.good : tone.a} fillOpacity=".35" stroke={k === 6 ? tone.good : tone.a} strokeWidth="1.8" /><Mark x={52 + k * 49} y={138 - n * 0.48}>{n}</Mark></g>)}<Note x={260} y={36}>lines left, still failing</Note><Note x={200} y={168}>each cut is kept only if the fault stays</Note></>;
}

function OneRunOrAll() {
  return <><Mark x={98} y={18}>validate each output</Mark>{[0, 1, 2].map(k => <g key={k}><Slot x={14} y={30 + k * 38} w={62} h={29} tone={tone.a} mono={false}>{`input ${k + 1}`}</Slot><Arrow x1={78} y1={44 + k * 38} x2={104} y2={44 + k * 38} color={c.axis} /><Slot x={106} y={30 + k * 38} w={48} h={29} tone={tone.b} mono={false}>code</Slot><Tick x={170} y={44 + k * 38} /></g>)}<Note x={98} y={164}>a proof for each compilation</Note><path d="M200 8V150" stroke={c.grid} strokeWidth="1.5" /><Mark x={302} y={18}>verify the compiler</Mark><Slot x={236} y={62} w={132} h={48} tone={tone.good} strong mono={false}>every input</Slot><Tick x={302} y={130} /><Note x={302} y={164}>one proof, once</Note></>;
}

export default {
  'languages-for-a-purpose': [168, LanguagesAround], 'what-is-left-to-build': [192, WhatIsLeft],
  'domain-specific-languages': [210, RuleTree], 'inside-or-outside': [182, InsideOrOutside], 'only-what-is-allowed': [156, OnlyWhatIsAllowed],
  'compiler-infrastructure': [204, ManyThroughOne], 'step-down': [164, StepDown], 'one-server-many-editors': [168, OneServerManyEditors],
  'testing-compilers': [186, CompareTwo], 'shrink-case': [178, ShrinkCase], 'one-run-or-all': [174, OneRunOrAll],
};
