import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Link, Node, Note, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { constructionState, startingAssertions } from './construction-model.js';

const classes = ['CirculationPump', 'Pump', 'Component'];
const steps = [['circulationSubclass', 0], ['pumpSubclass', 1]];

function RuleDrawing({ facts, derived, pass }) {
  return <Drawing height={276} maxWidth={520} label={`Recorded type: ${facts.pumpType ? 'CirculationPump' : 'none'}. Derived types shown: ${derived.slice(0, pass).join(', ') || 'none'}.`}>
    {width => {
      const right = width - 74;
      const pump = { kind: 'pump', label: 'Pump17', x: 48, y: 34, strong: true };
      const kinds = classes.map((label, index) => ({ kind: 'class', label, x: right, y: 34 + index * 92, w: 140 }));
      return <>
        {facts.pumpType ? <Link from={pump} to={kinds[0]} label={width > 300 ? 'a' : undefined} tone={c.ink} /> : <Cross x={(48 + right) / 2 - 14} y={34} />}
        {steps.map(([key, index]) => facts[key]
          ? <Link key={key} from={kinds[index]} to={kinds[index + 1]} label={width > 400 ? 'subclass of' : undefined} anchor="end" at={[-16, 0]} tone={c.ink} />
          : <g key={key}><path d={`M${right} ${52 + index * 92}v18M${right} ${90 + index * 92}v18`} stroke={c.axis} strokeWidth="1.8" strokeDasharray="3 4" /><Cross x={right} y={80 + index * 92} /></g>)}
        {derived.map((type, index) => <Link key={type} from={pump} to={kinds[classes.indexOf(type)]} tone={index < pass ? tone.derived : c.axis} dash={index < pass ? '6 4' : '2 6'} width={index < pass ? 2.6 : 1.4} />)}
        {kinds.map((node, index) => <Node key={node.label} {...node} strong={index === 0 ? facts.pumpType : derived.indexOf(node.label) >= 0 && derived.indexOf(node.label) < pass} />)}
        <Node {...pump} />
        {width <= 400 && <Note x={width - 6} y={262} anchor="end">↓ subclass of</Note>}
        <path d="M6 240H32" stroke={c.ink} strokeWidth="2" /><Note x={40} y={245} anchor="start">recorded</Note>
        <path d="M6 262H32" stroke={tone.derived} strokeWidth="2.6" strokeDasharray="6 4" /><Label x={40} y={267} anchor="start" size={13} tone={tone.derived}>derived</Label>
      </>;
    }}
  </Drawing>;
}

export default function ConstructionLab() {
  const [facts, setFacts] = useState(startingAssertions);
  const [passes, setPasses] = useState(0);
  const model = constructionState(facts);
  const derived = model.derived.map(([, , type]) => type);
  const pass = Math.min(passes, derived.length);
  const change = key => checked => setFacts(previous => ({ ...previous, [key]: checked }));
  const component = Number(derived.slice(0, pass).includes('Component'));
  return <Bench>
    <PlotStage formula="which classes is Pump17 in?" status={`pass ${pass} of ${derived.length}`}>
      <RuleDrawing facts={facts} derived={derived} pass={pass} />
    </PlotStage>
    <ControlGroup title="Facts and rule">
      <ChipToggle label="Pump17 is a CirculationPump" checked={facts.pumpType} onChange={change('pumpType')} />
      <ChipToggle label="CirculationPump is a subclass of Pump" checked={facts.circulationSubclass} onChange={change('circulationSubclass')} />
      <ChipToggle label="Pump is a subclass of Component" checked={facts.pumpSubclass} onChange={change('pumpSubclass')} />
      {derived.length > 0 && <Slider name="Passes of the rule" min={0} max={derived.length} value={pass} onChange={setPasses} />}
    </ControlGroup>
    <Result items={[['Recorded types of Pump17', Number(facts.pumpType)], ['Derived types shown', pass], ['Search for Component finds', component]]}>
      {!facts.pumpType ? 'Without a first type there is nothing to start from. The subclass links alone say nothing about Pump17.'
        : !facts.circulationSubclass ? 'The chain breaks at its first link. Pump17 stays a CirculationPump and nothing more.'
          : pass === 0 ? 'Only the recorded type counts so far. The thin dotted lines show what the rule could add.'
            : pass < derived.length ? 'The first pass adds Pump. The next one can start from that new type.'
              : facts.pumpSubclass ? 'Two passes give two new types. Another pass would add nothing, so the closure is complete.'
                : 'Pump follows, but no link leads from Pump to Component. The search for Component stays empty.'}
    </Result>
  </Bench>;
}
