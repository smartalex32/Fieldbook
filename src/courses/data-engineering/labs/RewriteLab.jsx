import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Cell, File, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { readDuringRewrite, rewriteFiles } from './models.js';

const names = { day3: ['3 Dec', '24 rows'], 'day4-old': ['4 Dec old', '24 rows'], 'day4-part1': ['4 Dec new', '1st · 12'], 'day4-part2': ['4 Dec new', '2nd · 12'] };
const moments = ['before', 'first part written', 'both parts written', 'version 42 published'];

function FolderDrawing({ step, version, written, read }) {
  return <Drawing height={250} maxWidth={560} label={`The reader opens ${read.length} files: ${read.map(id => names[id].join(' ')).join(', ')}.`}>
    {width => {
      const w = Math.min(118, (width - 26) / 4);
      const gap = (width - 4 * w) / 5;
      const x = index => gap + index * (w + gap);
      const narrow = w < 76;
      return <>
        <Cell x={width / 2 - 84} y={8} w={168} h={34} tone={version ? tone.lookup : tone.rest} strong={Boolean(version)} dash={version ? undefined : '4 3'}>{version ? `list of version ${version}` : 'no list, just look'}</Cell>
        {rewriteFiles.map(({ id }, index) => {
          const exists = written.some(file => file.id === id);
          const used = read.includes(id);
          const lines = narrow ? [names[id][0].slice(0, 5), names[id][0].slice(6) || 'kept', names[id][1].replace(' · 12', ': 12')] : names[id];
          return <g key={id}>
            {used && <path d={`M${width / 2} 44L${x(index) + w / 2} 100`} stroke={version ? tone.lookup : tone.stop} strokeWidth="2.2" />}
            <File x={x(index)} y={102} w={w} h={76} tone={!exists ? tone.rest : used ? index === 1 || index === 0 ? tone.reading : tone.good : tone.rest} dash={exists ? undefined : '4 3'} strong={used} lines={exists ? lines : ['later']} />
          </g>;
        })}
        <path d={`M${x(1) + 2} 190V198H${x(3) + w - 2}V190`} fill="none" stroke={c.axis} />
        <Label x={(x(1) + x(3) + w) / 2} y={218} size={13} tone={c.muted}>two copies of the same day</Label>
        <Label x={width / 2} y={242} size={13}>now: {moments[step]}</Label>
      </>;
    }}
  </Drawing>;
}

export default function RewriteLab() {
  const [step, setStep] = useState(1);
  const [reader, setReader] = useState('folder');
  const { written, version, read, rows } = readDuringRewrite(step, reader);
  return <Bench>
    <PlotStage formula="two days hold 48 rows" status={rows + ' rows read'} tone={rows === 48 ? 'success' : 'danger'}>
      <FolderDrawing step={step} version={version} written={written} read={read} />
    </PlotStage>
    <ControlGroup title="Writer and reader">
      <Slider name="Moment of the rewrite" min={0} max={3} value={step} format={value => moments[value]} onChange={setStep} />
      <Segmented label="Reader uses" value={reader} onChange={setReader} options={[['folder', 'Every file'], ['latest', 'Latest version'], ['pinned', 'Version 41']]} />
    </ControlGroup>
    <Result items={[['Files opened', read.length], ['Rows read', rows], ['Extra rows', rows - 48]]}>
      {rows > 48 ? 'The reader mixes the old copy of 4 December with new files, so some hours count twice.'
        : reader === 'folder' ? 'Reading every file happens to work, because nothing is being replaced yet.'
          : step === 0 ? 'Nothing has been rewritten yet. Version 41 lists both files in the folder.'
          : version === 42 ? 'The new version lists the corrected files and leaves the old one out.'
            : reader === 'pinned' && step === 3 ? 'Version 42 is out, but this reader still gets exactly what it saw before.'
              : 'Files that no version lists yet are invisible to this reader.'}
    </Result>
    <p className="lab-caption">Each day has 24 hourly rows. The old file stays in the folder after publishing, so that version 41 can still be read.</p>
  </Bench>;
}
