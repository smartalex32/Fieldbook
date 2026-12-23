import React, { useState } from 'react';
import { ControlGroup, LabInstrument, PlaybackBar, PlotStage, usePlayhead } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Signal, tone } from '../figures/parts.jsx';
import { arbitrate } from './can-model.js';
import './emb-labs.css';

const hex = value => '0x' + value.toString(16).toUpperCase().padStart(3, '0');
const nodes = [['River', tone.signal], ['Pump', tone.cpu]];

function BusDrawing({ bits, reached, ids }) {
  const rows = [
    ...nodes.map(([name, color], node) => ({ name, color, id: ids[node], levels: bits.map(({ sent }) => sent[node]) })),
    { name: 'Bus', color: c.ink, levels: bits.map(({ bus }) => bus) },
  ];
  const now = bits[reached - 1];
  return <Drawing height={260} label={`${reached} of 11 bits sent. The bus has carried ${bits.slice(0, reached).map(({ bus }) => bus).join('') || 'nothing yet'}.`}>
    {width => {
      const cell = (width - 64) / 11;
      const x = index => 56 + index * cell;
      return <>
        {bits.map(({ bit }, index) => <Label key={bit} x={x(index + 0.5)} y={16} size={13} mono weight={500} tone={c.muted}>{bit}</Label>)}
        {now && <rect x={x(reached - 1)} y="24" width={cell} height="224" fill={tone.wait} fillOpacity=".16" stroke={tone.wait} strokeWidth="1.6" />}
        {rows.map(({ name, color, id, levels }, row) => {
          const top = 38 + row * 76;
          const lost = levels.findIndex(level => level === null);
          const stop = lost < 0 ? 11 : lost;
          const edges = levels.slice(0, stop).map((level, index) => [index, level]);
          const done = Math.min(stop, reached);
          const px = index => x(index);
          return <g key={name}>
            <Label x={48} y={top + 13} anchor="end" size={13} tone={color}>{name}</Label>
            {id !== undefined && <Label x={48} y={top + 29} anchor="end" size={13} mono weight={500} tone={c.muted}>{hex(id)}</Label>}
            <Signal edges={edges} end={stop} x={px} high={top} low={top + 26} color={color} width={1.3} dash="2 3" />
            {done > 0 && <Signal edges={edges.slice(0, done)} end={done} x={px} high={top} low={top + 26} color={color} width={2.8} />}
            {levels.slice(0, done).map((level, index) => <Label key={index} x={x(index + 0.5)} y={top + 45} size={13} mono tone={color}>{level}</Label>)}
            {lost >= 0 && reached >= lost && <>
              <Cross x={x(lost - 0.5)} y={top} size={6} />
              {lost < 11 && <line x1={x(lost)} x2={x(11)} y1={top} y2={top} stroke={c.axis} strokeWidth="2" strokeDasharray="6 5" />}
              {lost < 8 && <Label x={(x(lost) + x(11)) / 2} y={top + 20} size={13} tone={tone.fault}>silent</Label>}
            </>}
          </g>;
        })}
      </>;
    }}
  </Drawing>;
}

export default function ArbitrationLab() {
  const [ids, setIds] = useState([0x120, 0x160]);
  const { bits, decidedAt, winner } = arbitrate(ids);
  const clock = usePlayhead({ duration: 11, rate: 1.2, step: 1, initial: 3 });
  const reached = Math.floor(clock.time + 1e-6);
  const now = bits[reached - 1];
  const decided = decidedAt !== null && reached >= 11 - decidedAt;
  const setId = node => value => setIds(ids.map((id, index) => index === node ? value : id));
  const loser = decidedAt === null ? null : nodes[1 - winner][0];
  const message = !now ? 'Both nodes are about to send bit 10, the highest bit.'
    : decided && now.bit === decidedAt ? `At bit ${now.bit} the ${loser.toLowerCase()} node sends 1 but hears 0. It has lost and stops at once.`
      : decided ? `The ${nodes[winner][0].toLowerCase()} node carries on alone. Its message is undamaged.`
        : reached === 11 ? 'The IDs are identical, so nobody stops. Two nodes must never send the same ID.'
          : `Both nodes sent ${now.bus} for bit ${now.bit}, so neither can tell that the other is there.`;
  return (
    <LabInstrument className="system-lab emb-lab">
      <PlotStage formula="a 0 beats a 1" status={decided ? `${nodes[winner][0]} wins` : reached === 11 ? 'Same ID' : 'Both sending'} tone={decided ? 'success' : reached === 11 ? 'danger' : 'signal'}>
        <BusDrawing bits={bits} reached={reached} ids={ids} />
      </PlotStage>
      <Legend items={[['River node', tone.signal], ['Pump node', tone.cpu], ['What everyone hears', c.ink], ['Loses here (✕)', tone.fault, 'band']]} />
      <PlaybackBar playing={clock.playing} onTogglePlay={clock.toggle} onStep={clock.step} onReset={clock.reset} stepLabel="Next bit" readout={`${reached} of 11 bits sent`} />
      <ControlGroup title="Message IDs">
        <Slider name="River node ID" value={ids[0]} min={0} max={0x7F0} step={0x10} format={hex} onChange={setId(0)} />
        <Slider name="Pump node ID" value={ids[1]} min={0} max={0x7F0} step={0x10} format={hex} onChange={setId(1)} />
      </ControlGroup>
      <div aria-live={clock.playing ? 'off' : 'polite'}>
        <p className="emb-event">{message}</p>
        <Metrics items={[['Heard on the bus', bits.slice(0, reached).map(({ bus }) => bus).join('') || 'Nothing yet'], ['Decided at', decided ? 'Bit ' + decidedAt : 'Not decided']]} />
      </div>
      <p className="lab-caption">A raised line is a 1 and a lowered line is a 0. The numbers along the top are the bit positions, sent from 10 down to 0. The sliders move in steps of 0x10, so the last four bits stay 0.</p>
    </LabInstrument>
  );
}
