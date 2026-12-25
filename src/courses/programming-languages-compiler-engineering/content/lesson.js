// Lesson builders and source references shared by the course content files.

export const stanford = (lecture) => ({
  label: `Stanford CS143 Compilers, lecture material on ${lecture}`,
  url: 'https://web.stanford.edu/class/cs143/',
});

export const mit = (session) => ({
  label: `MIT 6.035 Computer Language Engineering, Spring 2010, lecture notes: ${session}`,
  url: 'https://ocw.mit.edu/courses/6-035-computer-language-engineering-spring-2010/pages/lecture-notes/',
});

export const cmu = (topic) => ({
  label: `CMU 15-411/611 Compiler Design, Spring 2023 schedule: ${topic}`,
  url: 'https://www.cs.cmu.edu/~janh/courses/411/23/schedule.html',
});

export const cornell = (lesson) => ({
  label: `Adrian Sampson, Cornell CS 6120 Advanced Compilers, Fall 2023, lesson “${lesson}”`,
  url: 'https://www.cs.cornell.edu/courses/cs6120/2023fa/lesson/',
});

export const crafting = (chapter, slug) => ({
  label: `Robert Nystrom, Crafting Interpreters, chapter ${chapter}`,
  url: `https://craftinginterpreters.com/${slug}.html`,
});

export const plai = {
  label: 'Shriram Krishnamurthi, Programming Languages: Application and Interpretation, 3rd ed., v3.2.5',
  url: 'https://www.plai.org/',
};

export const wasmSpec = (section, path) => ({
  label: `WebAssembly Core Specification 3.0, ${section}`,
  url: `https://webassembly.github.io/spec/core/${path}`,
});

export const llvmLangRef = (section, anchor = '') => ({
  label: `LLVM Language Reference Manual, ${section}`,
  url: `https://llvm.org/docs/LangRef.html${anchor}`,
});

export const doi = (label, id) => ({ label, url: `https://doi.org/${id}` });

export const papers = {
  cytron: doi('Cytron, Ferrante, Rosen, Wegman and Zadeck, Efficiently Computing Static Single Assignment Form and the Control Dependence Graph, ACM TOPLAS 13(4), 1991', '10.1145/115372.115320'),
  dominance: { label: 'Cooper, Harvey and Kennedy, A Simple, Fast Dominance Algorithm, Rice University (author copy)', url: 'https://www.cs.tufts.edu/comp/150FP/archive/keith-cooper/dom14.pdf' },
  linearScan: doi('Poletto and Sarkar, Linear Scan Register Allocation, ACM TOPLAS 21(5), 1999', '10.1145/330249.330250'),
  chaitin: doi('Chaitin, Register Allocation and Spilling via Graph Coloring, SIGPLAN Symposium on Compiler Construction, 1982', '10.1145/800230.806984'),
  damasMilner: doi('Damas and Milner, Principal Type-Schemes for Functional Programs, POPL 1982', '10.1145/582153.582176'),
  pratt: doi('Pratt, Top Down Operator Precedence, POPL 1973', '10.1145/512927.512931'),
  knuthLR: doi('Knuth, On the Translation of Languages from Left to Right, Information and Control 8(6), 1965', '10.1016/S0019-9958(65)90426-2'),
  deremer: doi('DeRemer, Simple LR(k) Grammars, Communications of the ACM 14(7), 1971', '10.1145/362619.362625'),
  kildall: doi('Kildall, A Unified Approach to Global Program Optimization, POPL 1973', '10.1145/512927.512945'),
  sccp: doi('Wegman and Zadeck, Constant Propagation with Conditional Branches, ACM TOPLAS 13(2), 1991', '10.1145/103135.103136'),
  mccarthy: doi('McCarthy, Recursive Functions of Symbolic Expressions and Their Computation by Machine, Part I, Communications of the ACM 3(4), 1960', '10.1145/367177.367199'),
  cheney: doi('Cheney, A Nonrecursive List Compacting Algorithm, Communications of the ACM 13(11), 1970', '10.1145/362790.362798'),
  dijkstra: doi('Dijkstra, Lamport, Martin, Scholten and Steffens, On-the-Fly Garbage Collection: An Exercise in Cooperation, Communications of the ACM 21(11), 1978', '10.1145/359642.359655'),
  lieberman: doi('Lieberman and Hewitt, A Real-Time Garbage Collector Based on the Lifetimes of Objects, Communications of the ACM 26(6), 1983', '10.1145/358141.358147'),
  ungar: doi('Ungar, Generation Scavenging: A Non-Disruptive High Performance Storage Reclamation Algorithm, 1984', '10.1145/800020.808261'),
  csmith: doi('Yang, Chen, Eide and Regehr, Finding and Understanding Bugs in C Compilers, PLDI 2011', '10.1145/1993498.1993532'),
  compcert: doi('Leroy, Formal Verification of a Realistic Compiler, Communications of the ACM 52(7), 2009', '10.1145/1538788.1538814'),
  wasm: doi('Haas et al., Bringing the Web up to Speed with WebAssembly, PLDI 2017', '10.1145/3062341.3062363'),
  llvm: doi('Lattner and Adve, LLVM: A Compilation Framework for Lifelong Program Analysis and Transformation, CGO 2004', '10.1109/CGO.2004.1281665'),
};

export const web = {
  ignition: { label: 'V8 documentation, Ignition', url: 'https://v8.dev/docs/ignition' },
  sparkplug: { label: 'V8 blog, Sparkplug — a non-optimizing JavaScript compiler', url: 'https://v8.dev/blog/sparkplug' },
  hotspot: { label: 'Oracle, Java Virtual Machine Technology Overview, Java SE 21', url: 'https://docs.oracle.com/en/java/javase/21/vm/java-virtual-machine-technology-overview.html' },
  lsp: { label: 'Microsoft, Language Server Protocol', url: 'https://microsoft.github.io/language-server-protocol/' },
  sourceMaps: { label: 'Ecma TC39, ECMA-426 Source Map Format Specification', url: 'https://tc39.es/ecma426/' },
  mlir: { label: 'LLVM Project, MLIR', url: 'https://mlir.llvm.org/' },
  passes: { label: 'LLVM documentation, LLVM’s Analysis and Transform Passes', url: 'https://llvm.org/docs/Passes.html' },
  rustOwnership: { label: 'The Rust Programming Language, §4.1 What Is Ownership?', url: 'https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html' },
  pythonGc: { label: 'Python documentation, gc — Garbage Collector interface', url: 'https://docs.python.org/3/library/gc.html' },
  compcert: { label: 'CompCert project', url: 'https://compcert.org/' },
};

export function reading({ concepts, minutes = 6, ...fields }) {
  return {
    illustration: Boolean(fields.figureAfter),
    ...fields,
    intro: true,
    minutes,
    outcome: fields.outcome ?? fields.summary,
    markdown: true,
    concepts: concepts.map(([title, text, details]) => ({ title, text, details })),
    questions: [],
  };
}

export function practice({ concepts, example, examples, questions = [], minutes = 18, ...fields }) {
  return {
    illustration: Boolean(fields.figureAfter),
    ...fields,
    minutes,
    outcome: fields.outcome ?? fields.summary,
    markdown: true,
    concepts: concepts.map(([title, text, details]) => ({ title, text, details })),
    examples: (examples ?? [example]).map(([title, text]) => ({ title, text })),
    questions: questions.map(([prompt, answer]) => ({ prompt, answer })),
  };
}
