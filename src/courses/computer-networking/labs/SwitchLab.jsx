import React, { useState } from 'react';
import { ControlGroup, LabInstrument, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Device, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { switchFrame, switchHosts } from './models.js';
import './network-labs.css';

const kinds = { S: 'sensor', G: 'router', D: 'laptop', C: 'chip' };
const options = Object.entries(switchHosts).map(([id, host]) => [id, host.name]);

function SwitchDrawing({ from, to, last, table }) {
  const receiving = last ? Object.entries(switchHosts).filter(([, host]) => last.outputs.includes(host.port)).map(([id]) => id) : [];
  const text = last
    ? `${switchHosts[last.from].name} sent to ${switchHosts[last.to].name}. Copies left on port ${last.outputs.join(', ') || 'none'}.`
    : `No frame sent yet. Next: ${switchHosts[from].name} to ${switchHosts[to].name}.`;
  return <Drawing height={294} maxWidth={560} label={text}>
    {width => {
      const gap = (width - 72) / 3;
      const x = port => 36 + (port - 1) * gap;
      return <>
        <Label x={width / 2} y={20} size={13} tone={c.violet} weight={700}>Address table</Label>
        <rect x="2" y="28" width={width - 4} height="62" rx="6" fill={c.violet} fillOpacity=".07" stroke={c.violet} strokeWidth="1.6" />
        {Object.entries(switchHosts).map(([id, host]) => {
          const known = table[id] !== undefined;
          return <g key={id}>
            <Label x={x(host.port)} y={53} size={13} tone={known ? c.ink : c.muted}>{host.name}</Label>
            <Label x={x(host.port)} y={76} size={13} mono weight={known ? 750 : 500} tone={known ? c.violet : c.muted}>{known ? 'port ' + table[id] : '?'}</Label>
          </g>;
        })}
        <rect x="8" y="112" width={width - 16} height="40" rx="6" fill={c.surfaceMuted} stroke={c.violet} strokeWidth="2" />
        {Object.entries(switchHosts).map(([id, host]) => {
          const px = x(host.port);
          const sender = last?.from === id;
          const copy = receiving.includes(id);
          const wanted = last?.to === id;
          const tone = sender ? c.accent : copy ? wanted ? c.secondary : c.warning : c.axis;
          return <g key={id}>
            <rect x={px - 12} y="122" width="24" height="20" rx="3" fill={tone} fillOpacity=".35" stroke={tone} />
            <Label x={px} y={137} size={13} mono halo="none">{host.port}</Label>
            {sender ? <Arrow x1={px} y1={210} x2={px} y2={156} color={c.accent} width={3} />
              : copy ? <Arrow x1={px} y1={156} x2={px} y2={210} color={wanted ? c.secondary : c.warning} width={3} dashed={wanted ? undefined : '5 3'} />
                : <line x1={px} x2={px} y1={156} y2={210} stroke={c.axis} strokeDasharray="3 5" />}
            <Device kind={kinds[id]} x={px} y={232} label={host.name} size={13} tone={tone} labelY={36} />
            {copy && <Label x={px} y={284} size={13} tone={wanted ? c.secondary : c.warning}>{wanted ? 'keeps it' : 'ignores it'}</Label>}
          </g>;
        })}
      </>;
    }}
  </Drawing>;
}

export default function SwitchLab() {
  const [table, setTable] = useState({});
  const [from, setFrom] = useState('S');
  const [to, setTo] = useState('G');
  const [last, setLast] = useState(null);
  const [sent, setSent] = useState(0);
  const [wasted, setWasted] = useState(0);

  function send() {
    const result = switchFrame(table, from, to);
    setTable(result.table);
    setLast({ ...result, from, to });
    setSent(sent + 1);
    setWasted(wasted + result.outputs.filter(port => port !== switchHosts[to].port).length);
  }

  function reply() {
    setFrom(to);
    setTo(from);
  }

  const outcome = !last ? 'The table is empty. Predict which ports will send a copy, then send the frame.'
    : last.flooded ? `The switch did not know where the ${switchHosts[last.to].name.toLowerCase()} was, so it sent a copy out of every other port.${last.learned ? ` It did learn the ${switchHosts[last.from].name.toLowerCase()} from the incoming frame.` : ''}`
      : `The table already had the ${switchHosts[last.to].name.toLowerCase()}, so only port ${last.outputs[0]} sent the frame.${last.learned ? ` The switch also learned the ${switchHosts[last.from].name.toLowerCase()}.` : ''}`;

  return (
    <LabInstrument className="network-lab">
      <PlotStage formula="learn from the sender, look up the receiver" status={!last ? 'Nothing sent yet' : last.flooded ? 'Flooded' : 'One port'}
        tone={!last ? 'primary' : last.flooded ? 'signal' : 'success'}>
        <SwitchDrawing from={from} to={to} last={last} table={table} />
      </PlotStage>
      <ControlGroup title="Next frame">
        <Segmented label="From" value={from} options={options} onChange={next => { setFrom(next); if (next === to) setTo(from); }} />
        <Segmented label="To" value={to} options={options} onChange={next => { setTo(next); if (next === from) setFrom(to); }} />
      </ControlGroup>
      <div className="network-buttons">
        <button type="button" className="button button-primary" onClick={send}>Send frame</button>
        <button type="button" className="button" onClick={reply}>Swap sender and receiver</button>
        <button type="button" className="button" onClick={() => { setTable({}); setLast(null); }}>Forget the table</button>
      </div>
      <div aria-live="polite">
        <p className="network-event">{outcome}</p>
        <Metrics items={[['Frames sent', sent], ['Addresses known', Object.keys(table).length + ' of 4'], ['Copies nobody needed', wasted]]} />
      </div>
      <p className="lab-caption">One switch and one forwarding domain, with all four ports active. Entries stay until you clear them. Real switches also remove entries that have not been seen for a while.</p>
    </LabInstrument>
  );
}
