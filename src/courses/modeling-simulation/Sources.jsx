import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';

const documents = [
  ['Foundations and simulation methods', [
    '- Johns Hopkins Engineering for Professionals, [Foundations of Modeling and Simulation in Systems Engineering](https://apps.ep.jhu.edu/syllabus/spring-2025/645.757.81), Spring 2025 modules 1–14. A curriculum cross-check from model development through decision support.',
    '- Allen B. Downey, [Modeling and Simulation in Python](https://allendowney.github.io/ModSimPy/), online edition, chapters 1–4, 14–16 and 27 and the queue example. Supports model state, iteration, parameter sweeps, rate equations and numerical integration.',
    '- SimPy 4.1.0, [Time and Scheduling](https://simpy.readthedocs.io/en/4.1.0/topical_guides/time_and_scheduling.html). Next-event execution and the need for stable ordering at the same timestamp.',
    '- Massachusetts Institute of Technology, [Forward and Backward Euler Methods](https://web.mit.edu/10.001/Web/Course_Notes/Differential_Equations_Notes/node3.html), 10.001 notes. Forward Euler convergence and the scalar stability example.',
  ].join('\n')],
  ['Experiments and credibility', [
    '- Park and Miller, [Random Number Generators: Good Ones Are Hard to Find](https://materias.df.uba.ar/compua2017c1/files/2012/07/Park_miller.pdf), Communications of the ACM 31(10), 1988, pp. 1192–1201. Source of the lab’s compact teaching generator.',
    '- L’Ecuyer, Simard, Chen and Kelton, [An Object-Oriented Random-Number Package with Many Long Streams and Substreams](https://www.iro.umontreal.ca/~lecuyer/myftp/streams00/opres-streams-2002.pdf), Operations Research 50(6), 2002, pp. 1073–1075. Replication streams and common random numbers.',
    '- NIST Dataplot Reference Manual, [Standard Deviation of the Mean](https://www.itl.nist.gov/div898/software/dataplot/refman2/ch2/sd_mean.pdf). Estimated standard error for a sample mean, used here for paired outcomes.',
    '- NASA Office of the Chief Engineer, [Standard for Models and Simulations](https://standards.nasa.gov/sites/default/files/standards/NASA/B/1/NASA-STD-7009B-Final-3-5-2024.pdf), NASA-STD-7009B, 2024, §§3.2, 4.2 and 4.3. Terminology and practices for intended use, verification, validation, uncertainty, sensitivity and reporting.',
  ].join('\n')],
  ['Course cases', 'The depot arrivals, service times, operating rules, staffing threshold and tank parameters are original synthetic examples. The analytical tank solution and the queue’s fully specified deterministic cases are benchmarks for the model implementations.'],
];

export default function Sources() {
  return <SourceDocuments heading="Modeling & Simulation sources"
    description="Find the source material for the model rules, experimental methods and credibility checks."
    documents={documents} />;
}
