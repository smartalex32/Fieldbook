// Source constructors, lesson builders and the shared link targets for Computer Architecture.

export const cs61c = (lectures) => ({ label: `Dan Garcia, UC Berkeley CS 61C, Great Ideas in Computer Architecture, Fall 2026, ${lectures}`, url: 'https://cs61c.org/fa26/' });
export const cs61cLoadStore = {
  label: 'UC Berkeley CS 61C course notes, Supporting Loads and Stores',
  url: 'https://notes.cs61c.org/content/datapath/load-store/',
};
export const cs61cDataHazards = {
  label: 'UC Berkeley CS 61C course notes, Data Hazards and Forwarding Paths',
  url: 'https://notes.cs61c.org/content/pipeline-hazards/data-hazards/#43-forwarding-paths',
};
export const mit6004 = (chapters) => ({
  label: `Chris Terman, MIT 6.004 Computation Structures, Spring 2017, ${chapters}`,
  url: 'https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/',
});
export const mit6823 = (sessions) => ({
  label: `Arvind and Joel Emer, MIT 6.823 Computer System Architecture, Fall 2005, ${sessions}`,
  url: 'https://ocw.mit.edu/courses/6-823-computer-system-architecture-fall-2005/pages/calendar/',
});
export const ph = (chapter) => ({
  label: `Patterson and Hennessy, Computer Organization and Design: RISC-V Edition, 2nd ed., ${chapter}`,
  url: 'https://www.elsevier.com/books/computer-organization-and-design-risc-v-edition/patterson/978-0-12-820331-6',
});
export const hp = (chapter) => ({
  label: `Hennessy and Patterson, Computer Architecture: A Quantitative Approach, 6th ed., ${chapter}`,
  url: 'https://www.elsevier.com/books/computer-architecture/hennessy/978-0-12-811905-1',
});
export const riscv = (section) => ({
  label: `RISC-V International, Unprivileged ISA Manual, ${section}`,
  url: 'https://docs.riscv.org/reference/isa/v20260120/unpriv/rv32.html',
});
export const riscvListing = {
  label: 'RISC-V International, Unprivileged ISA Manual, RV32/64G instruction set listings',
  url: 'https://docs.riscv.org/reference/isa/v20260120/unpriv/rv-32-64g.html',
};
export const riscvAtomics = {
  label: 'RISC-V International, Unprivileged ISA Manual, A extension for atomic instructions',
  url: 'https://docs.riscv.org/reference/isa/unpriv/a-st-ext.html',
};
export const riscvOrdering = {
  label: 'RISC-V International, Unprivileged ISA Manual, RVWMO memory consistency model',
  url: 'https://docs.riscv.org/reference/isa/unpriv/rvwmo.html',
};
export const riscvVectors = {
  label: 'RISC-V International, Unprivileged ISA Manual, V extension for vector operations',
  url: 'https://docs.riscv.org/reference/isa/unpriv/v-st-ext',
};
export const riscvPrivileged = {
  label: 'RISC-V International, Privileged Architecture Manual, Sv32 page-based virtual memory',
  url: 'https://docs.riscv.org/reference/isa/v20260120/priv/supervisor.html',
};
export const riscvAbi = {
  label: 'RISC-V International, RISC-V ABIs Specification, register convention',
  url: 'https://docs.riscv.org/reference/abi/v1.0/riscv-cc-register-convention.html',
};
export const armA64 = {
  label: 'Arm, The A64 ISA and compilers, A64 instruction-set highlights',
  url: 'https://developer.arm.com/community/arm-community-blogs/b/architectures-and-processors-blog/posts/the-a64-isa-and-compilers',
};
export const intelSdm = {
  label: 'Intel, Intel 64 and IA-32 Architectures Software Developer’s Manual, Vol. 1 §3.4.1.1, Vol. 2A §2.2.1 and Vol. 3A §4.5',
  url: 'https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html',
};
export const roofline = {
  label: 'Williams, Waterman and Patterson, Roofline: An Insightful Visual Performance Model for Multicore Architectures, UC Berkeley EECS-2008-134',
  url: 'https://www2.eecs.berkeley.edu/Pubs/TechRpts/2008/Archive/EECS-2008-134.pdf',
};
export const drepper = {
  label: 'Ulrich Drepper, What Every Programmer Should Know About Memory, 2007',
  url: 'https://www.akkadia.org/drepper/cpumemory.pdf',
};
export const primer = {
  label: 'Sorin, Hill and Wood, A Primer on Memory Consistency and Cache Coherence, Morgan & Claypool, 2011',
  url: 'https://doi.org/10.2200/S00346ED1V01Y201104CAC016',
};
export const cuda = {
  label: 'NVIDIA, CUDA Programming Guide, Programming model: warps and SIMT',
  url: 'https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/programming-model.html',
};
export const cudaUnified = {
  label: 'NVIDIA, CUDA Programming Guide, Unified Memory',
  url: 'https://docs.nvidia.com/cuda/cuda-programming-guide/04-special-topics/unified-memory.html',
};
export const metal = {
  label: 'Apple, Choosing a resource storage mode for Apple GPUs',
  url: 'https://developer.apple.com/documentation/metal/choosing-a-resource-storage-mode-for-apple-gpus',
};
export const tpu = {
  label: 'Jouppi and others, In-Datacenter Performance Analysis of a Tensor Processing Unit, ISCA 2017',
  url: 'https://arxiv.org/abs/1704.04760',
};
export const spec = {
  label: 'Standard Performance Evaluation Corporation, SPEC CPU 2017 overview',
  url: 'https://www.spec.org/cpu2017/Docs/overview.html',
};
export const stream = {
  label: 'John D. McCalpin, STREAM: sustainable memory bandwidth in high performance computers',
  url: 'https://www.cs.virginia.edu/stream/',
};
export const speculationAdvisory = {
  label: 'Intel, Security Advisory INTEL-SA-00088, description and recommendations',
  url: 'https://www.intel.com/content/www/us/en/security-center/advisory/intel-sa-00088.html',
};
export const dennard = {
  label: 'Dennard and others, Design of ion-implanted MOSFET’s with very small physical dimensions, IEEE JSSC 9(5), 1974',
  url: 'https://doi.org/10.1109/JSSC.1974.1050511',
};

// Lessons in this course use Markdown so they can carry links, lists and tables.
function build({ concepts, example, examples, question, questions, ...fields }) {
  const lesson = {
    illustration: Boolean(fields.figureAfter || fields.conceptFigures),
    ...fields,
    outcome: fields.outcome ?? fields.summary,
    markdown: true,
    concepts: concepts.map(([title, text, details]) => ({ title, text, ...(details ? { details } : {}) })),
  };
  const exampleList = examples ?? (example ? [example] : []);
  if (exampleList.length) lesson.examples = exampleList.map(([title, text]) => ({ title, text }));
  const questionList = questions ?? (question ? [question] : []);
  lesson.questions = questionList.map(([prompt, answer]) => ({ prompt, answer }));
  return lesson;
}

/** An explanation-only unit opening or bridge. */
export function reading(fields) {
  return { ...build(fields), intro: true, minutes: 6 };
}

/** A practice lesson with worked example and revealable exercises. Lessons with labs take 18 minutes. */
export function practice(fields) {
  return { ...build(fields), minutes: fields.lab ? 18 : 16 };
}
