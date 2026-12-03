export const nasa = (label, page) => ({
  label: 'NASA-STD-7009B (2024), ' + label,
  url: 'https://standards.nasa.gov/sites/default/files/standards/NASA/B/1/NASA-STD-7009B-Final-3-5-2024.pdf#page=' + page,
});

export const downey = (chapter, title) => ({
  label: 'Allen B. Downey, Modeling and Simulation in Python, Ch. ' + Number(chapter) + ', ' + title,
  url: 'https://allendowney.github.io/ModSimPy/chap' + chapter + '.html',
});

export const euler = {
  label: 'MIT 10.001 course notes, Forward and Backward Euler Methods',
  url: 'https://web.mit.edu/10.001/Web/Course_Notes/Differential_Equations_Notes/node3.html',
};

export const scheduling = {
  label: 'SimPy 4.1.0 documentation, Time and Scheduling',
  url: 'https://simpy.readthedocs.io/en/4.1.0/topical_guides/time_and_scheduling.html',
};

export const parkMiller = {
  label: 'Park and Miller (1988), Random Number Generators: Good Ones Are Hard to Find, pp. 1194–1196',
  url: 'https://materias.df.uba.ar/compua2017c1/files/2012/07/Park_miller.pdf',
};

export const randomStreams = {
  label: 'L’Ecuyer et al. (2002), An Object-Oriented Random-Number Package with Many Long Streams and Substreams, §§1–2',
  url: 'https://www.iro.umontreal.ca/~lecuyer/myftp/streams00/opres-streams-2002.pdf',
};

export const standardError = {
  label: 'NIST Dataplot Reference Manual, Standard Deviation of the Mean',
  url: 'https://www.itl.nist.gov/div898/software/dataplot/refman2/ch2/sd_mean.pdf',
};
