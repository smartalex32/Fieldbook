// One pipe, one writer, one reader and a spare write end the gateway inherited.
export const pipeCapacity = 4;

export function initialPipe() {
  return {
    held: [], sent: 0, received: 0, writerOpen: true, spareOpen: true,
    writerWaiting: false, readerWaiting: false, ended: false,
    message: 'Two write ends are open: the writer’s own and a spare copy in the gateway.',
  };
}

function settle(pipe) {
  if (!pipe.readerWaiting || pipe.writerOpen || pipe.spareOpen) return pipe;
  return { ...pipe, readerWaiting: false, ended: true, message: pipe.message + ' That was the last write end, so the reader reaches end of file.' };
}

export function pipeStep(pipe, action) {
  if (action === 'write') {
    if (!pipe.writerOpen || pipe.writerWaiting) return pipe;
    const chunk = pipe.sent + 1;
    if (pipe.readerWaiting) {
      return { ...pipe, sent: chunk, received: pipe.received + 1, readerWaiting: false, message: `The waiting reader wakes and takes chunk ${chunk}.` };
    }
    if (pipe.held.length === pipeCapacity) {
      return { ...pipe, writerWaiting: true, message: `The pipe is full. The writer sleeps with chunk ${chunk} until the reader makes room.` };
    }
    return { ...pipe, sent: chunk, held: [...pipe.held, chunk], message: `Chunk ${chunk} is waiting in the pipe.` };
  }
  if (action === 'read') {
    if (pipe.ended || pipe.readerWaiting) return pipe;
    if (pipe.held.length) {
      const [first, ...rest] = pipe.held;
      const next = { ...pipe, held: rest, received: pipe.received + 1, message: `The reader took chunk ${first}.` };
      if (!pipe.writerWaiting) return next;
      const chunk = pipe.sent + 1;
      return { ...next, sent: chunk, held: [...rest, chunk], writerWaiting: false, message: `The reader took chunk ${first}. That made room, so the writer wakes and adds chunk ${chunk}.` };
    }
    if (!pipe.writerOpen && !pipe.spareOpen) return { ...pipe, ended: true, message: 'The pipe is empty and no write end is open. The reader reaches end of file.' };
    return { ...pipe, readerWaiting: true, message: pipe.writerOpen
      ? 'The pipe is empty. The reader sleeps, because more data could still come.'
      : 'The writer has gone, but the gateway’s spare write end is still open. The reader keeps waiting.' };
  }
  if (action === 'exit' && pipe.writerOpen && !pipe.writerWaiting) {
    return settle({ ...pipe, writerOpen: false, message: 'The writer exited, which closed its write end.' });
  }
  if (action === 'closeSpare' && pipe.spareOpen) {
    return settle({ ...pipe, spareOpen: false, message: 'The gateway closed its spare write end.' });
  }
  return pipe;
}
