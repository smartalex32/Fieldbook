// Single-threaded process tree with one init and ordinary waitable children.
// The terminating process's children are reparented before its status is collected.
export function initialTree() {
  return {
    nextPid: 4,
    processes: [
      { pid: 1, parent: null, image: 'init', state: 'S' },
      { pid: 2, parent: 1, image: 'gateway', state: 'R' },
      { pid: 3, parent: 2, image: 'decoder', state: 'S' },
    ],
    message: 'PID 2 supervises the sleeping decoder at PID 3.',
  };
}

export function processStep(tree, pid, action) {
  const { processes } = tree;
  const selected = processes.find(process => process.pid === pid);
  const report = message => ({ ...tree, message });
  if (!selected) return report('Choose a process present in the tree.');
  if (selected.state === 'Z') return report('A zombie cannot execute. Select its parent and wait.');

  switch (action) {
    case 'fork':
      return {
        nextPid: tree.nextPid + 1,
        processes: [...processes, { ...selected, pid: tree.nextPid, parent: pid, state: 'R' }],
        message: `PID ${pid} forked child PID ${tree.nextPid} with the same program image.`,
      };
    case 'exec':
      return {
        ...tree,
        processes: processes.map(process => process.pid === pid ? { ...process, image: 'spool-check', state: 'R' } : process),
        message: `PID ${pid} now runs spool-check and retains its PID.`,
      };
    case 'sleep':
    case 'wake':
      return {
        ...tree,
        processes: processes.map(process => process.pid === pid ? { ...process, state: action === 'sleep' ? 'S' : 'R' } : process),
        message: `PID ${pid} is ${action === 'sleep' ? 'sleeping' : 'runnable'}.`,
      };
    case 'exit':
    case 'terminate':
      if (pid === 1) return report('PID 1 remains in the model to adopt and reap children.');
      return {
        ...tree,
        processes: processes.map(process => {
          if (process.pid === pid) return { ...process, state: 'Z' };
          if (process.parent === pid) return { ...process, parent: 1 };
          return process;
        }),
        message: `PID ${pid} ${action === 'exit' ? 'exited' : 'was terminated'} and is a zombie until collected. Any children now belong to PID 1.`,
      };
    case 'wait': {
      const child = processes.find(process => process.parent === pid && process.state === 'Z');
      if (!child) return report(`PID ${pid} has no exited child ready to collect. This wait checks without blocking.`);
      return {
        ...tree,
        processes: processes.filter(process => process.pid !== child.pid),
        message: `PID ${pid} collected the exit status of PID ${child.pid}.`,
      };
    }
    default:
      return report('Choose an action.');
  }
}
