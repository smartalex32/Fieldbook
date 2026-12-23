// A 40 KiB checkpoint is ten 4 KiB pages. Each step lists what is in the program's
// buffer, the page cache and on disk once it has finished, and what a restart could find.
// `name` is the file the checkpoint name leads to: old, new, or either after a crash.
export const pages = 10;

export const methods = {
  replace: {
    label: 'New file, then rename',
    steps: [
      { action: 'Start with the old checkpoint', buffer: 0, cache: 0, old: pages, fresh: 0, cacheName: 'old', diskName: 'old', after: ['old'] },
      { action: 'Write the new version into the program’s buffer', buffer: pages, cache: 0, old: pages, fresh: 0, cacheName: 'old', diskName: 'old', after: ['old'] },
      { action: 'Flush: the kernel now holds a temporary file', buffer: 0, cache: pages, old: pages, fresh: 0, cacheName: 'old', diskName: 'old', after: ['old'] },
      { action: 'Sync the temporary file', buffer: 0, cache: pages, old: pages, fresh: pages, cacheName: 'old', diskName: 'old', after: ['old'] },
      { action: 'Rename it to checkpoint', buffer: 0, cache: pages, old: pages, fresh: pages, cacheName: 'new', diskName: 'either', after: ['old', 'new'] },
      { action: 'Sync the directory', buffer: 0, cache: pages, old: 0, fresh: pages, cacheName: 'new', diskName: 'new', after: ['new'] },
    ],
  },
  overwrite: {
    label: 'Overwrite in place',
    steps: [
      { action: 'Start with the old checkpoint', buffer: 0, cache: 0, old: pages, fresh: 0, cacheName: 'old', diskName: 'old', after: ['old'] },
      { action: 'Open the file and empty it', buffer: 0, cache: 0, old: pages, fresh: 0, cacheName: 'new', diskName: 'either', after: ['old', 'empty'] },
      { action: 'Write the new version into the program’s buffer', buffer: pages, cache: 0, old: pages, fresh: 0, cacheName: 'new', diskName: 'either', after: ['old', 'empty'] },
      { action: 'Flush: the kernel now holds the new bytes', buffer: 0, cache: pages, old: pages, fresh: 0, cacheName: 'new', diskName: 'either', after: ['old', 'empty', 'partial'] },
      { action: 'Sync the file', buffer: 0, cache: pages, old: 0, fresh: pages, cacheName: 'new', diskName: 'new', after: ['new'] },
    ],
  },
};

/** The checkpoint is safe while every possible restart finds a complete version. */
export const isSafe = step => step.after.every(result => result === 'old' || result === 'new');
