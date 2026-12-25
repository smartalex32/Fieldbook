import React, { useState } from 'react';
import { Arrow, c, ChipToggle, Colleague, ControlGroup, Drawing, Key, Lab, Legend, Mark, Metrics, PlotStage, Scribble, Select, Sheet, Strip, tone } from './LabParts.jsx';
import { applicableSources, influenceChain, procurementSteps } from './models.js';

export function AuthorityLab() {
  const [agreement, setAgreement] = useState(false);
  const [member, setMember] = useState(false);
  const [registrant, setRegistrant] = useState(false);
  const applies = applicableSources({ agreement, member, registrant });
  const sources = [['reason', 'reason', 'owed to people'], ['code', 'code', agreement ? 'by contract' : member ? 'by membership' : 'guidance only'], ['law', 'Ohio rule', registrant ? 'by registration' : 'not this person']];
  const count = Number(applies.code) + Number(applies.law);
  return <Lab caption="A solid arrow means the source places a duty on this engineer. A dashed arrow means it is only guidance, or was written for someone else. The arrow from the reason stays solid whatever you choose, because people can be harmed whether or not a rule covers the engineer.">
    <PlotStage formula="What reaches this engineer?" status={count ? `${count} binding ${count === 1 ? 'requirement' : 'requirements'}` : 'no binding requirement'}><Drawing height={236} maxWidth={560} label={sources.map(([key, name, how]) => `${name}: ${applies[key] ? 'applies' : 'does not bind'}, ${how}`).join('; ')}>{width => { const x = k => width * (k * 2 + 1) / 6; return <>
      {sources.map(([key, name, how], k) => { const on = applies[key]; const color = on ? (k ? tone.decide : tone.people) : c.muted; return <g key={key}><Sheet x={x(k) - 38} y={12} w={76} h={58} title={name} tone={color} dash={on ? undefined : '5 3'}><Scribble x={x(k) - 30} y={46} w={60} widths={[1, 0.7]} /></Sheet><Mark x={x(k)} y={92} color={color}>{how.split(' ')[0]}</Mark><Mark x={x(k)} y={108} color={color}>{how.split(' ').slice(1).join(' ')}</Mark><Arrow x1={x(k)} y1={118} x2={width / 2 + (k - 1) * 22} y2={158} color={color} width={on ? 3 : 1.6} dashed={on ? undefined : '5 5'} /></g>; })}
      <Colleague x={width / 2} y={188} name="the engineer" s={1.1} /></>; }}</Drawing></PlotStage>
    <ControlGroup title="About this engineer"><ChipToggle label="The agreement names the code" checked={agreement} onChange={setAgreement} /><ChipToggle label="Belongs to the society that wrote it" checked={member} onChange={setMember} /><ChipToggle label="Registered with the Ohio board" checked={registrant} onChange={setRegistrant} /></ControlGroup>
    <Metrics items={[['Reason to the public', 'Always owed'], ['Professional code', applies.code ? 'Applies' : 'Guidance'], ['Ohio rule', applies.law ? 'Applies' : 'Does not cover them']]} />
  </Lab>;
}

export function InfluenceLab() {
  const [start, setStart] = useState('3');
  const [redo, setRedo] = useState(false);
  const from = Number(start);
  const steps = influenceChain(from, redo);
  const influenced = steps.some(step => step.influenced);
  return <Lab caption="The person with the private interest does the first steps, and the independent person does the rest. A step stays marked as influenced when it was built on earlier work that nobody has checked. Handing over the last signature changes who signs. It does not change who could win.">
    <PlotStage formula="Four steps to an award" status={influenced ? 'the interest still shapes the result' : 'every step is independent'} tone={influenced ? 'danger' : 'primary'}><Drawing height={210} maxWidth={620} label={steps.map(step => `${step.name}: done by the ${step.by} person${step.influenced ? ', influenced' : ''}`).join('; ')}>{width => { const w = (width - 16) / 4; return <>{steps.map(({ name, by, influenced: marked }, k) => { const x = 8 + k * w; const color = by === 'conflicted' ? tone.private : tone.decide; return <g key={name}>
      <Colleague x={x + w / 2} y={52} tone={color} s={1.05} /><Mark x={x + w / 2} y={24} color={color}>{by === 'conflicted' ? 'you' : 'other'}</Mark><Strip x={x + 1} y={96} w={w - 6} h={46} tone={marked ? tone.private : tone.decide} dash={marked && by === 'independent' ? '5 3' : undefined} opacity={marked ? 0.4 : 0.18} text={name} />{k < 3 && <path d={`M${x + w - 5} 119h6`} stroke={marked ? tone.private : tone.decide} strokeWidth="3" />}</g>; })}
      <path d={`M10 164H${width - 10}`} stroke={influenced ? tone.private : tone.decide} strokeWidth="5" strokeOpacity=".5" /><Mark x={width / 2} y={192}>{influenced ? 'the first criteria run through to the award' : 'nothing rests on unchecked work'}</Mark></>; }}</Drawing><Key><Legend items={[['influenced by the interest', tone.private], ['independent', tone.decide]]} /></Key></PlotStage>
    <ControlGroup title="Control"><Select name="Independent person starts at" value={start} options={procurementSteps.map((name, k) => [String(k), 'the ' + name])} onChange={setStart} />{from > 0 && <ChipToggle label="They redo the earlier steps" checked={redo} onChange={setRedo} />}</ControlGroup>
  </Lab>;
}
