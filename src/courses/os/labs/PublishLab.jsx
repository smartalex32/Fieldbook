import React, { useState } from 'react';
import { ChipToggle, LabInstrument, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Cross, Drawing, Label, Region } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../tones.js';
import { isSafe, methods, pages } from './publishModel.js';
import './labs.css';

const results = {
  old: 'the whole old checkpoint',
  new: 'the whole new checkpoint',
  empty: 'an empty file',
  partial: 'part of the new file',
};

function Pages({ x, y, w, count, fill, dash, faded }) {
  const cell = w / pages;
  return <g>{Array.from({ length: pages }, (_, index) => <rect key={index} x={x + index * cell + 1} y={y} width={cell - 2} height="20" rx="2"
    fill={fill} fillOpacity={index < count && !faded ? 0.45 : 0.03} stroke={index < count ? fill : tone.idle} strokeWidth={index < count ? 1.4 : 0.8}
    strokeDasharray={faded && index < count ? '3 2' : dash} />)}</g>;
}

function PublishDrawing({ step, crashed, method }) {
  const replacing = method === 'replace';
  const label = `${step.action}. Program buffer ${step.buffer} pages. Page cache ${step.cache} new pages. Disk ${step.fresh} new pages and ${step.old} old pages. `
    + (crashed ? 'After a restart the checkpoint could be ' + step.after.map(result => results[result]).join(' or ') + '.' : '');
  return <Drawing height={330} maxWidth={560} label={label}>
    {width => {
      const strip = Math.min(250, width - 118);
      const x = width - strip - 16;
      const row = (y, name, count, fill, options) => <g>
        <Label x={x - 8} y={y + 15} anchor="end" size={13}>{name}</Label>
        <Pages x={x} y={y} w={strip} count={count} fill={fill} {...options} />
      </g>;
      const dirty = step.cache > 0 && step.fresh === 0;
      const nameAt = crashed || step.diskName !== 'either' ? step.diskName : step.cacheName;
      return <>
        <Region x={4} y={14} w={width - 8} h={50} label="Program’s memory" tone={tone.program} dash={null} />
        {row(30, 'buffer', step.buffer, tone.program, { faded: crashed })}
        {step.buffer > 0 && !crashed && <Arrow x1={x + strip / 2} y1={66} x2={x + strip / 2} y2={82} color={tone.idle} />}
        <Region x={4} y={88} w={width - 8} h={50} label="Kernel’s page cache" tone={tone.kernel} dash={null} />
        {row(104, !step.cache ? 'empty' : dirty ? 'unsaved' : 'saved', step.cache, dirty ? tone.wait : tone.kernel, { faded: crashed })}
        {dirty && !crashed && <Arrow x1={x + strip / 2} y1={140} x2={x + strip / 2} y2={158} color={tone.idle} dashed="4 3" />}
        <Region x={4} y={164} w={width - 8} h={86} label="Disk" tone={tone.hardware} dash={null} />
        {row(182, replacing ? 'old file' : 'old data', step.old, tone.hardware)}
        {row(214, replacing ? 'new file' : 'new data', step.fresh, tone.good)}
        {crashed && step.buffer > 0 && <Cross x={18} y={40} />}{crashed && step.cache > 0 && <Cross x={18} y={114} />}
        <Label x={8} y={272} anchor="start" size={13}>{crashed ? 'After a restart, “checkpoint” is' : 'Opening “checkpoint” now gives'}</Label>
        {(crashed ? step.after : [nameAt === 'old' ? 'old' : step.cache ? 'new' : 'empty']).map((result, index, list) => (
          <Label key={result} x={8} y={291 + index * 17} anchor="start" size={13} weight={700}
            tone={result === 'old' ? tone.hardware : result === 'new' ? tone.good : tone.bad}>{results[result] + (index < list.length - 1 ? ', or' : '')}</Label>
        ))}
        {!crashed && replacing && step.diskName === 'either' && <Label x={8} y={308} anchor="start" size={13} tone={tone.wait}>the new name is not on disk yet</Label>}
      </>;
    }}
  </Drawing>;
}

export default function PublishLab() {
  const [method, setMethod] = useState('replace');
  const [index, setIndex] = useState(1);
  const [crashed, setCrashed] = useState(false);
  const { steps } = methods[method];
  const step = steps[index];
  const safe = isSafe(step);
  return (
    <LabInstrument className="os-lab">
      <Segmented label="Method" value={method} onChange={next => { setMethod(next); setIndex(1); }}
        options={Object.entries(methods).map(([id, entry]) => [id, entry.label])} />
      <PlotStage formula={`step ${index + 1} of ${steps.length}`} tone={!crashed ? 'primary' : safe ? 'success' : 'danger'}
        status={!crashed ? 'Power on' : safe ? 'A whole version survives' : 'Checkpoint may be damaged'}>
        <PublishDrawing step={step} crashed={crashed} method={method} />
      </PlotStage>
      <Legend items={[['In the program', tone.program, 'band'], ['Unsaved in memory', tone.wait, 'band'], ['Saved, still in memory', tone.kernel, 'band'], ['Old, on disk', tone.hardware, 'band'], ['New, on disk', tone.good, 'band']]} />
      <p role="status" className="os-event">{step.action}.</p>
      <div className="os-buttons">
        <button type="button" className="button" disabled={index === 0} onClick={() => setIndex(index - 1)}>Previous step</button>
        <button type="button" className="button button-primary" disabled={index === steps.length - 1} onClick={() => setIndex(index + 1)}>Next step</button>
        <ChipToggle label="Cut the power here" checked={crashed} onChange={setCrashed} />
      </div>
      <p className="lab-caption">Each square is one 4 KiB page of a 40 KiB checkpoint. The drawing shows the disk before the kernel has chosen to write anything early. It may do so at any time, which is why some steps list several results.</p>
    </LabInstrument>
  );
}
