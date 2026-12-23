import React, { useState } from 'react';
import { ControlGroup, LabInstrument, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Cross, Drawing, exchangeTone, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Note, tone } from '../figures/parts.jsx';
import { uploadBlocks, uploadFates, uploadState } from './recovery-model.js';

const range = index => uploadBlocks[index].join('–');

function UploadDrawing({ state }) {
  const { last, next } = state;
  return <Drawing height={284} maxWidth={640} label={`The archive cursor is at ${state.cursor}. ${state.stored.size} of 10 blocks are stored and ${state.confirmed.size} are confirmed to the gateway.`}>
    {width => {
      const cell = (width - 28) / 10;
      const x = index => 14 + index * cell;
      const middle = index => x(index) + cell / 2 - 1.5;
      const cursorX = x((state.cursor - 800) / 10) - 1.5;
      return <>
        <Note x={14} y={18} anchor="start">Gateway: may I delete it?</Note>
        {uploadBlocks.map((_, index) => {
          const confirmed = state.confirmed.has(index);
          return <g key={index}><rect x={x(index)} y="28" width={cell - 3} height="32" rx="3" fill={confirmed ? tone.idle : tone.observation} fillOpacity={confirmed ? 0.08 : index < state.sent ? 0.5 : 0.18} stroke={index === next ? c.ink : confirmed ? tone.idle : tone.observation} strokeWidth={index === next ? 2.8 : 1.5} strokeDasharray={confirmed ? '3 3' : undefined} />
            {confirmed && <Tick x={middle(index)} y={44} size={5} />}</g>;
        })}
        {last && <g>
          {last.fate === 'lost' ? <><Arrow x1={middle(last.block)} y1={66} x2={middle(last.block)} y2={100} color={tone.fault} dashed="5 4" width={2.4} /><Cross x={middle(last.block)} y={112} /></>
            : <Arrow x1={middle(last.block) - 5} y1={66} x2={middle(last.block) - 5} y2={150} color={exchangeTone.request} width={2.8} />}
          {last.fate === 'arrives' && <Arrow x1={middle(last.block) + 6} y1={150} x2={middle(last.block) + 6} y2={66} color={exchangeTone.reply} width={2.4} />}
          {last.fate === 'silent' && <><Arrow x1={middle(last.block) + 6} y1={150} x2={middle(last.block) + 6} y2={118} color={tone.fault} dashed="5 4" width={2.4} /><Cross x={middle(last.block) + 6} y={106} size={5} /></>}
          <Note x={last.block < 5 ? middle(last.block) + 18 : middle(last.block) - 18} y={98} anchor={last.block < 5 ? 'start' : 'end'}>{range(last.block)}</Note>
          <Note x={last.block < 5 ? middle(last.block) + 18 : middle(last.block) - 18} y={115} anchor={last.block < 5 ? 'start' : 'end'} weight={500} tone={last.fate === 'arrives' ? tone.decision : tone.fault}>{last.repeated ? 'repeat ignored' : { arrives: 'stored, confirmed', lost: 'lost on the way', silent: 'stored, receipt lost' }[last.fate]}</Note>
        </g>}
        {uploadBlocks.map((_, index) => {
          const stored = state.stored.has(index);
          const gap = !stored && index < state.sent;
          return <rect key={index} x={x(index)} y="156" width={cell - 3} height="32" rx="3" fill={stored ? tone.observation : c.plot} fillOpacity={stored ? 0.5 : 1} stroke={stored ? tone.observation : gap ? tone.fault : tone.idle} strokeWidth={gap ? 2.4 : 1.4} strokeDasharray={stored ? undefined : '4 3'} />;
        })}
        <path d={`M${cursorX} 150V198`} stroke={c.ink} strokeWidth="3" /><path d={`M${cursorX - 6} 208h12l-6 -10Z`} fill={c.ink} />
        <Note x={Math.min(width - 48, Math.max(48, cursorX))} y={224}>{`cursor ${state.cursor}`}</Note>
        <Note x={14} y={250} anchor="start">Archive: what do I have?</Note><Note x={14} y={268} anchor="start" weight={500} tone={c.muted}>records 801 to 900, ten in each block</Note>
      </>;
    }}
  </Drawing>;
}

export default function BackfillLab({ start = ['arrives', 'arrives', 'arrives', 'arrives', 'arrives', 'lost', 'silent'] }) {
  const [fates, setFates] = useState(start);
  const [fate, setFate] = useState('arrives');
  const state = uploadState(fates);
  const missing = [...Array(state.sent).keys()].filter(index => !state.stored.has(index));
  const done = state.next === null;
  return (
    <LabInstrument className="system-lab edge-lab">
      <PlotStage formula="records of N07, epoch 4" status={done ? 'Complete' : missing.length ? `Missing ${range(missing[0])}` : 'No gap so far'} tone={done ? 'success' : missing.length ? 'danger' : 'primary'}>
        <UploadDrawing state={state} />
      </PlotStage>
      <Legend items={[['Record block', tone.observation, 'band'], ['Receipt', exchangeTone.reply], ['Lost or missing', tone.fault, 'dashed'], ['Next to send', c.ink]]} />
      <ControlGroup title="The next send">
        <Segmented label="What happens to it" value={fate} onChange={setFate} options={Object.entries(uploadFates)} />
        <div className="edge-actions">
          <button type="button" className="button" disabled={done || fates.length >= 40} onClick={() => setFates([...fates, fate])}>{done ? 'Nothing left to send' : `Next send: ${range(state.next)}`}</button>
          <button type="button" className="button" disabled={!fates.length} onClick={() => setFates(fates.slice(0, -1))}>Take back</button>
        </div>
      </ControlGroup>
      <div aria-live="polite">
        <p className="edge-event">{done ? 'Every block is stored once and confirmed. The gateway may delete all of them.' : missing.length ? `The cursor waits at ${state.cursor}, because ${range(missing[0])} is missing. Later blocks are kept.` : state.confirmed.size < state.stored.size ? 'The archive has more than the gateway knows. The gateway will send those blocks again.' : 'The cursor moves on with every block.'}</p>
        <Metrics items={[['Blocks in the archive', `${state.stored.size} of 10`], ['Confirmed to the gateway', `${state.confirmed.size} of 10`], ['Repeats ignored', state.repeats]]} />
      </div>
      <p className="lab-caption">The gateway first sends all new blocks. Then it goes back and repeats the blocks without a receipt.</p>
    </LabInstrument>
  );
}
