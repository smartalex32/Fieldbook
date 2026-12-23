import React, { useState } from 'react';
import { ControlGroup, LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { Arrow, Box, c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../tones.js';
import { fileStep, initialFiles, linkCounts } from './inodeModel.js';
import './labs.css';

const actions = [
  ['open', 'Open name'], ['unlink', 'Unlink name'], ['touch', 'Create model file'],
];
const linkActions = [['hard', 'Make hard link'], ['symbolic', 'Make symlink']];

function group(files) {
  return Object.entries(files.inodes).map(([id, inode]) => ({
    id: Number(id),
    inode,
    names: Object.keys(files.names).filter(name => files.names[name] === Number(id)),
    opens: Object.entries(files.descriptions).filter(([, target]) => target === Number(id))
      .map(([description]) => ({ description, fds: Object.keys(files.descriptors).filter(fd => files.descriptors[fd] === Number(description)) })),
  }));
}

function FileDrawing({ files, fd }) {
  const groups = group(files);
  const freed = Array.from({ length: files.nextInode - 1 }, (_, index) => index + 1).filter(id => !files.inodes[id]);
  const openHeight = open => 30 + Math.ceil(open.fds.length / 2) * 24;
  const bandHeight = band => Math.max(62, band.names.length * 34, band.opens.reduce((sum, open) => sum + openHeight(open) + 6, 0)) + 16;
  const height = 34 + groups.reduce((sum, band) => sum + bandHeight(band), 0) + (freed.length ? 30 : 0) + (groups.length ? 0 : 40);
  const label = groups.map(({ id, inode, names, opens }) => `Inode ${id}${inode.target ? `, a link to the path ${inode.target}` : ''}: `
    + `${names.length ? 'named ' + names.join(', ') : 'no names'}, ${opens.length ? 'held open by ' + opens.map(open => open.fds.map(entry => 'FD ' + entry).join(' and ')).join(', ') : 'not open'}.`).join(' ')
    + (freed.length ? ` Freed: inode ${freed.join(', ')}.` : '');
  return <Drawing height={height} maxWidth={620} label={label}>
    {width => {
      const side = Math.round((width - 44 - 74) / 2);
      const inodeX = side + 22;
      const openX = width - side - 2;
      const fit = name => name.length * 7.9 > side - 6 ? name.slice(0, Math.floor((side - 6) / 7.9) - 1) + '…' : name;
      let y = 28;
      return <>
        <Label x={2 + side / 2} y={16} size={13} tone={c.muted}>Names</Label>
        <Label x={inodeX + 37} y={16} size={13} tone={c.muted}>File</Label>
        <Label x={openX + side / 2} y={16} size={13} tone={c.muted}>Opened as</Label>
        {groups.map(band => {
          const top = y;
          const h = bandHeight(band) - 16;
          const middle = top + h / 2;
          y += h + 16;
          const targetInode = band.inode.target && Object.hasOwn(files.names, band.inode.target);
          let openY = top + (h - band.opens.reduce((sum, open) => sum + openHeight(open) + 6, -6)) / 2;
          return <g key={band.id}>
            <Box x={inodeX} y={middle - 26} w={74} h={52} tone={tone.hardware} strong={band.names.length + band.opens.length > 0} size={13}
              lines={[`inode ${band.id}`, band.inode.target ? 'a path' : `${band.inode.bytes / 1024} KiB`]} />
            {band.names.map((name, index) => {
              const nameY = middle + (index - (band.names.length - 1) / 2) * 34;
              return <g key={name}>
                <Box x={2} y={nameY - 14} w={side} h={28} tone={tone.hardware} />
                <Label x={2 + side / 2} y={nameY + 5} size={13} mono halo="none">{fit(name)}</Label>
                <Arrow x1={side + 4} y1={nameY} x2={inodeX - 2} y2={middle + (nameY - middle) * 0.3} color={tone.hardware} />
              </g>;
            })}
            {!band.names.length && <Label x={2 + side / 2} y={middle + 5} size={13} tone={tone.wait}>no name</Label>}
            {band.inode.target ? <>
              <Label x={openX + side / 2} y={middle - 3} size={13} mono>{fit('→ ' + band.inode.target)}</Label>
              <Label x={openX + side / 2} y={middle + 15} size={13} tone={targetInode ? tone.good : tone.bad}>{targetInode ? 'name found' : 'dangling'}</Label>
            </> : band.opens.map(open => {
              const boxHeight = openHeight(open);
              const at = openY;
              openY += boxHeight + 6;
              const chip = (side - 12) / 2;
              return <g key={open.description}>
                <Box x={openX} y={at} w={side} h={boxHeight} tone={tone.kernel} />
                <Label x={openX + side / 2} y={at + 17} size={13} halo="none">{'open ' + open.description}</Label>
                {open.fds.map((entry, index) => <g key={entry}>
                  <rect x={openX + 5 + (index % 2) * (chip + 2)} y={at + 24 + Math.floor(index / 2) * 24} width={chip} height="21" rx="4" fill={tone.program}
                    fillOpacity={entry === fd ? 0.4 : 0.12} stroke={tone.program} strokeWidth={entry === fd ? 2.4 : 1.3} />
                  <Label x={openX + 5 + (index % 2) * (chip + 2) + chip / 2} y={at + 39 + Math.floor(index / 2) * 24} size={13} halo="none">{(chip > 40 ? 'FD ' : '') + entry}</Label>
                </g>)}
                <Arrow x1={openX - 2} y1={at + boxHeight / 2} x2={inodeX + 77} y2={middle + (at + boxHeight / 2 - middle) * 0.3} color={tone.kernel} />
              </g>;
            })}
            {!band.inode.target && !band.opens.length && <Label x={openX + side / 2} y={middle + 5} size={13} tone={c.muted}>not open</Label>}
          </g>;
        })}
        {!groups.length && <Label x={width / 2} y={52} tone={c.muted}>No files left</Label>}
        {freed.length > 0 && <Label x={width / 2} y={height - 10} size={13} tone={tone.good}>{`space released: inode ${freed.length > 4 ? '… ' : ''}${freed.slice(-4).join(', ')}`}</Label>}
      </>;
    }}
  </Drawing>;
}

export default function InodeLab() {
  const [files, setFiles] = useState(initialFiles);
  const [name, setName] = useState('spool');
  const [linkName, setLinkName] = useState('copy');
  const [chosenFd, setChosenFd] = useState('');
  const descriptorIds = Object.keys(files.descriptors);
  const fd = descriptorIds.includes(chosenFd) ? chosenFd : (descriptorIds[0] ?? '');
  const run = (action, options) => setFiles(previous => fileStep(previous, action, options));
  const hidden = Object.keys(files.inodes).filter(id => linkCounts(files, Number(id)).names === 0).length;

  return (
    <LabInstrument className="os-lab">
      <PlotStage formula="a file stays while anything points to it" tone={hidden ? 'signal' : 'success'}
        status={hidden ? `${hidden} unnamed, still open` : 'Nothing hidden'}>
        <FileDrawing files={files} fd={fd} />
      </PlotStage>
      <p role="status" className="os-event">{files.message}</p>
      <ControlGroup title="Names">
        <label className="os-field">Directory name<input spellCheck={false} autoCapitalize="none" value={name} onChange={event => setName(event.target.value)} /></label>
        <div className="os-buttons">{actions.map(([action, label]) => (
          <button className="button" type="button" key={action} onClick={() => run(action, { name })}>{label}</button>
        ))}</div>
      </ControlGroup>
      <ControlGroup title="Links">
        <label className="os-field">New link to that name<input spellCheck={false} autoCapitalize="none" value={linkName} onChange={event => setLinkName(event.target.value)} /></label>
        <div className="os-buttons">{linkActions.map(([action, label]) => (
          <button className="button" type="button" key={action} onClick={() => run(action, { name: linkName, target: name })}>{label}</button>
        ))}</div>
      </ControlGroup>
      {descriptorIds.length > 0 && <ControlGroup title="Open handles">
        <div className="os-choices" role="radiogroup" aria-label="Selected descriptor">
          {descriptorIds.map(id => (
            <label key={id}><input type="radio" name="selected-fd" checked={fd === id} onChange={() => setChosenFd(id)} />FD {id}</label>
          ))}
        </div>
        <div className="os-buttons">
          <button className="button" type="button" onClick={() => run('dup', { fd })}>Duplicate descriptor</button>
          <button className="button" type="button" onClick={() => run('close', { fd })}>Close descriptor</button>
        </div>
      </ControlGroup>}
      <Metrics items={[
        ['Names in the directory', Object.keys(files.names).length],
        ['Space still in use', `${Object.values(files.inodes).reduce((sum, inode) => sum + (inode.bytes ?? 0), 0) / 1024} KiB`],
      ]} />
      <p className="lab-caption">“Open 1” is an open file description. The descriptors (FD) inside it share one position in the file. Each sample file takes 4 KiB, and the small space used by a symbolic link is left out.</p>
    </LabInstrument>
  );
}
