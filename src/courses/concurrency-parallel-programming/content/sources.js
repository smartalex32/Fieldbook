const ostep = 'https://pages.cs.wisc.edu/~remzi/OSTEP';
const java = 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent';
const python = 'https://docs.python.org/3.14';
const cpp = 'https://eel.is/c++draft';

export const sources = {
  processes: ['Arpaci-Dusseau and Arpaci-Dusseau, OSTEP §§4, 7, 26, processes, scheduling and threads', ostep + '/'],
  locks: ['Arpaci-Dusseau and Arpaci-Dusseau, OSTEP §§28–32, locks, condition variables, semaphores and concurrency bugs', ostep + '/'],
  amdahl: ['Amdahl (1967), Validity of the single processor approach, pp. 483–485', 'https://www.cs.cmu.edu/~18742/papers/Amdahl1967.pdf'],
  gustafson: ['Gustafson (1988), Reevaluating Amdahl’s Law, pp. 532–533', 'https://web2.qatar.cmu.edu/~mhhammou/15346-s13/resources/GB/Reevaluating%20Amdahl%27s%20law%20-gustafson.pdf'],
  little: ['Little (1961), A Proof for the Queuing Formula, pp. 383–387', 'https://doi.org/10.1287/opre.9.3.383'],
  virtual: ['Oracle Java SE 25, Virtual Threads, scheduling and pinned virtual threads', 'https://docs.oracle.com/en/java/javase/25/core/virtual-threads.html'],
  structured: ['Oracle Java SE 25, Structured Concurrency, preview scope and join policies', 'https://docs.oracle.com/en/java/javase/25/core/structured-concurrency.html'],
  jls: ['JLS SE 25 §§17.1–17.5, monitors, wait sets and memory model', 'https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html'],
  juc: ['Java SE 21, java.util.concurrent, queues, executors, synchronizers and memory effects', java + '/package-summary.html'],
  forkJoin: ['Java SE 21, ForkJoinPool class description', java + '/ForkJoinPool.html'],
  pep: ['PEP 703, specification and backwards compatibility', 'https://peps.python.org/pep-0703/'],
  free: ['CPython 3.14, Python support for free threading, runtime GIL and thread safety', python + '/howto/free-threading-python.html'],
  asyncio: ['CPython 3.14, Coroutines and tasks, cancellation, task groups and timeouts', python + '/library/asyncio-task.html'],
  futures: ['CPython 3.14, concurrent.futures, executor and process pool contracts', python + '/library/concurrent.futures.html'],
  loop: ['WHATWG HTML, Event loops, processing model and microtask checkpoints', 'https://html.spec.whatwg.org/multipage/webappapis.html#event-loops'],
  workers: ['WHATWG HTML, Web workers, dedicated worker communication and examples', 'https://html.spec.whatwg.org/multipage/workers.html'],
  abort: ['WHATWG DOM, Aborting ongoing activities', 'https://dom.spec.whatwg.org/#aborting-ongoing-activities'],
  promises: ['ECMAScript, Control Abstraction Objects, Promise objects', 'https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-promise-objects'],
  ecma: ['ECMAScript, Memory Model, shared memory and ordering', 'https://tc39.es/ecma262/multipage/memory-model.html'],
  actors: ['Erlang System Documentation, Processes, signals and receiving messages', 'https://www.erlang.org/doc/system/ref_man_processes.html'],
  caches: ['McKenney, Is Parallel Programming Hard?, Hardware and its Habits and Hardware View of Memory Ordering', 'https://mirrors.edge.kernel.org/pub/linux/kernel/people/paulmck/perfbook/perfbook.html'],
  races: ['C++ working draft [intro.races], data races and happens-before', cpp + '/intro.races'],
  order: ['C++ working draft [atomics.order], ordering and release sequences', cpp + '/atomics.order'],
  atomics: ['C++ working draft [atomics.types.operations], compare/exchange contract', cpp + '/atomics.types.operations'],
  progress: ['C++ working draft [intro.progress], forward progress', cpp + '/intro.progress'],
  align: ['C++ working draft [basic.align], alignment', cpp + '/basic.align'],
  workSpan: ['Blumofe and Leiserson (1999), Scheduling Multithreaded Computations by Work Stealing, pp. 720–748', 'https://cilk.mit.edu/publications/'],
  vector: ['LLVM, Auto-Vectorization in LLVM, loop vectorizer and diagnostics', 'https://llvm.org/docs/Vectorizers.html'],
  gpu: ['NVIDIA CUDA Programming Guide §1.2, programming model, SIMT and thread hierarchy', 'https://docs.nvidia.com/cuda/archive/13.3.0/cuda-programming-guide/01-introduction/programming-model.html'],
  memory: ['NVIDIA CUDA Programming Guide §2.3, writing SIMT kernels, global memory accesses', 'https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/writing-cuda-kernels.html'],
  tsan: ['Clang, ThreadSanitizer, usage and limitations', 'https://clang.llvm.org/docs/ThreadSanitizer.html'],
  systematic: ['Musuvathi et al. (2008), Finding and Reproducing Heisenbugs in Concurrent Programs, pp. 267–280', 'https://www.usenix.org/conference/osdi-08/finding-and-reproducing-heisenbugs-concurrent-programs'],
};
