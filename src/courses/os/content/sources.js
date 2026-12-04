const ostep = 'https://pages.cs.wisc.edu/~remzi/OSTEP/';
const kernel = 'https://docs.kernel.org/';
const systemd = 'https://www.freedesktop.org/software/systemd/man/latest/';

export const chapter = (title, file) => ({
  label: 'OS-01 · Operating Systems: Three Easy Pieces · ' + title,
  url: ostep + file + '.pdf',
});

export const manual = (name, section) => ({
  label: 'OS-02 · Linux documentation · ' + name + '(' + section + ')',
  url: 'https://man7.org/linux/man-pages/man' + section + '/' + name + '.' + section + '.html',
});

export const upstream = (title, path) => ({
  label: 'OS-04 · Linux kernel documentation · ' + title,
  url: kernel + path + '.html',
});

export const unitManual = (name) => ({
  label: 'OS-05 · systemd project · ' + name,
  url: systemd + name + '.html',
});

export const useMethod = {
  label: 'OS-03 · Brendan Gregg · The USE Method',
  url: 'https://www.brendangregg.com/usemethod.html',
};

export const flameGraphs = {
  label: 'OS-03 · Brendan Gregg · CPU Flame Graphs',
  url: 'https://www.brendangregg.com/FlameGraphs/cpuflamegraphs.html',
};
