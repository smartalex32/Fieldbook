import React, { useState } from 'react';
import { fileStep, initialFiles, linkCounts } from './inodeModel.js';
import './labs.css';

const nameActions = [
  ['touch', 'Create model file'], ['hard', 'Make hard link'], ['symbolic', 'Make symlink'],
  ['open', 'Open name'], ['unlink', 'Unlink name'],
];

export default function InodeLab() {
  const [files, setFiles] = useState(initialFiles);
  const [name, setName] = useState('spool');
  const [target, setTarget] = useState('spool');
  const [chosenFd, setChosenFd] = useState('');
  const descriptorIds = Object.keys(files.descriptors);
  const fd = descriptorIds.includes(chosenFd) ? chosenFd : (descriptorIds[0] ?? '');
  const run = action => setFiles(previous => fileStep(previous, action, { name, target, fd }));

  return (
    <div className="os-lab">
      <p>For a link, enter the new name under Directory name and the source under Link target. For unlink or open, enter the existing directory name.</p>
      <div className="os-grid">
        <label className="os-field">Directory name<input spellCheck={false} value={name} onChange={event => setName(event.target.value)} /></label>
        <label className="os-field">Link target<input spellCheck={false} value={target} onChange={event => setTarget(event.target.value)} /></label>
      </div>
      <div className="os-actions">{nameActions.map(([action, label]) => (
        <button className="button" type="button" key={action} onClick={() => run(action)}>{label}</button>
      ))}</div>
      <fieldset className="os-descriptors">
        <legend>Selected descriptor</legend>
        {descriptorIds.length === 0 && <p>No open descriptors</p>}
        {descriptorIds.map(id => (
          <label className="os-toggle" key={id}>
            <input type="radio" name="selected-fd" checked={fd === id} onChange={() => setChosenFd(id)} />
            FD {id}
          </label>
        ))}
      </fieldset>
      <div className="os-actions">
        <button className="button" type="button" disabled={!fd} onClick={() => run('dup')}>Duplicate descriptor</button>
        <button className="button" type="button" disabled={!fd} onClick={() => run('close')}>Close descriptor</button>
      </div>
      <p role="status">{files.message}</p>
      <div className="os-file-views">
        <FileView title="Directory entries" entries={Object.entries(files.names).map(([path, inode]) => [path, `→ inode ${inode}`])} />
        <FileView title="Descriptor table" entries={Object.entries(files.descriptors).map(([id, description]) => [`FD ${id}`, `→ description ${description}`])} />
        <FileView title="Open file descriptions" entries={Object.entries(files.descriptions).map(([id, inode]) => [`Description ${id}`, `→ inode ${inode}`])} />
        <FileView title="Inode table" entries={Object.entries(files.inodes).map(([id, inode]) => {
          const counts = linkCounts(files, Number(id));
          return [`Inode ${id}`, `${counts.names} hard links · ${counts.opens} open descriptions · ${inode.target ? `path ${inode.target}` : `${inode.bytes / 1024} KiB`}`];
        })} />
      </div>
      <p>Each arrow names the object it connects to. The model has one directory and one mount, with 4 KiB allocated per sample regular file. It omits live mappings, filesystem snapshots and metadata overhead.</p>
    </div>
  );
}

function FileView({ title, entries }) {
  return (
    <section>
      <h3>{title}</h3>
      {entries.length > 0 ? <dl>{entries.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl> : <p>Empty</p>}
    </section>
  );
}
