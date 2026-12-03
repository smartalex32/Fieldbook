const namePattern = /^[a-z][a-z0-9-]{0,15}$/;

// One filesystem with a flat directory and regular files or symlinks. Each open
// allocates one description. Dup shares it. No mappings, data writes or snapshots.
export function initialFiles() {
  return {
    names: { spool: 1 },
    inodes: { 1: { bytes: 4096 } },
    descriptions: {},
    descriptors: {},
    nextInode: 2,
    nextDescription: 1,
    message: 'The directory name spool points to inode 1.',
  };
}

export function linkCounts(files, inode) {
  return {
    names: Object.values(files.names).filter(id => id === inode).length,
    opens: Object.values(files.descriptions).filter(id => id === inode).length,
  };
}

function lowestFreeDescriptor(descriptors) {
  let fd = 3;
  while (Object.hasOwn(descriptors, fd)) fd++;
  return fd;
}

function resolve(files, name) {
  const seen = new Set();
  while (Object.hasOwn(files.names, name) && !seen.has(name)) {
    seen.add(name);
    const id = files.names[name];
    const inode = files.inodes[id];
    if (!inode.target) return id;
    name = inode.target;
  }
  return null;
}

export function fileStep(files, action, { name = '', target = '', fd } = {}) {
  const report = message => ({ ...files, message });
  if (['touch', 'hard', 'symbolic', 'open', 'unlink'].includes(action) && !namePattern.test(name)) {
    return report('Use a name of 1–16 lowercase letters, digits or hyphens that begins with a letter.');
  }
  const namedId = Object.hasOwn(files.names, name) ? files.names[name] : null;
  if (action === 'open') {
    const inode = resolve(files, name);
    if (inode === null) return report(`Cannot open ${name}. The name is absent, dangling or cyclic.`);
    const description = files.nextDescription;
    const fd = lowestFreeDescriptor(files.descriptors);
    return {
      ...files,
      nextDescription: description + 1,
      descriptions: { ...files.descriptions, [description]: inode },
      descriptors: { ...files.descriptors, [fd]: description },
      message: `FD ${fd} opens description ${description} for inode ${inode}.`,
    };
  }
  if (action === 'dup' || action === 'close') {
    const description = files.descriptors[fd];
    if (!Object.hasOwn(files.descriptors, fd)) return report('Select an open descriptor.');
    if (action === 'dup') {
      const newFd = lowestFreeDescriptor(files.descriptors);
      return { ...files, descriptors: { ...files.descriptors, [newFd]: description }, message: `FD ${newFd} shares description ${description} with FD ${fd}.` };
    }
    const descriptors = { ...files.descriptors };
    const descriptions = { ...files.descriptions };
    delete descriptors[fd];
    if (!Object.values(descriptors).includes(description)) delete descriptions[description];
    return reclaim({ ...files, descriptors, descriptions, message: `Closed FD ${fd}.` }, files.descriptions[description]);
  }
  if (action === 'unlink') {
    if (namedId === null) return report('Choose a directory entry that exists.');
    const names = { ...files.names };
    delete names[name];
    return reclaim({ ...files, names, message: `Removed the name ${name}.` }, namedId);
  }
  if (namedId !== null) return report(`${name} already exists. The model leaves its contents and metadata unchanged.`);
  if (action === 'hard') {
    const targetId = Object.hasOwn(files.names, target) ? files.names[target] : null;
    if (targetId === null || files.inodes[targetId].target) return report('Choose an existing regular file for this hard link.');
    return { ...files, names: { ...files.names, [name]: targetId }, message: `${name} and ${target} name inode ${targetId}.` };
  }
  if (action === 'symbolic' && !namePattern.test(target)) return report('Enter a target name using the same naming rules.');
  if (action !== 'touch' && action !== 'symbolic') return report('Choose an action.');
  const id = files.nextInode;
  return {
    ...files,
    nextInode: id + 1,
    names: { ...files.names, [name]: id },
    inodes: { ...files.inodes, [id]: action === 'symbolic' ? { target } : { bytes: 4096 } },
    message: action === 'symbolic' ? `${name} stores the path ${target} in inode ${id}.` : `Created model file ${name} at inode ${id} with 4 KiB of data.`,
  };
}

function reclaim(files, inode) {
  const counts = linkCounts(files, inode);
  if (counts.names > 0 || counts.opens > 0) return files;
  const inodes = { ...files.inodes };
  delete inodes[inode];
  return { ...files, inodes, message: files.message + ` Inode ${inode} is now reclaimed.` };
}
