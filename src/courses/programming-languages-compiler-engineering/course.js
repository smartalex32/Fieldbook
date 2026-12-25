import { lazy } from 'react';
import { languages, scanning, trees } from './content/foundations.js';
import { names, execution, representations } from './content/applied.js';
import { optimisation, backEnds, runtime, engineering } from './content/advanced.js';
import { capstone, reviews } from './content/assessments.js';
import equationNotation from './content/equation-notation.js';
import { glossary, reference } from './content/reference.js';

const unit = (id, title, lessons, assessment) => ({ id, title, lessons, assessment });

const curriculum = [
  {
    id: 'foundations',
    title: 'Foundations',
    description: 'Turn language rules and characters into a syntax tree with source positions.',
    units: [
      unit('languages', 'Languages and their implementations', languages, reviews.languages),
      unit('scanning', 'Tokens and grammars', scanning, reviews.scanning),
      unit('trees', 'Parsers, trees and diagnostics', trees, reviews.trees),
    ],
  },
  {
    id: 'applied',
    title: 'Applied',
    description: 'Resolve meaning, execute the tree and lower the program to a representation for analysis.',
    units: [
      unit('names', 'Names, scopes and types', names, reviews.names),
      unit('execution', 'Interpreters and call frames', execution, reviews.execution),
      unit('representations', 'Intermediate representations', representations, reviews.representations),
    ],
  },
  {
    id: 'advanced',
    title: 'Advanced',
    description: 'Preserve behaviour across optimisation, targets and runtimes, then verify a language extension.',
    units: [
      unit('optimisation', 'Analysis and optimisation', optimisation, reviews.optimisation),
      unit('back-ends', 'Virtual machines and code generation', backEnds, reviews.backEnds),
      unit('runtime', 'Runtime memory and collection', runtime, reviews.runtime),
      unit('engineering', 'Language engineering', engineering, reviews.engineering),
    ],
  },
];

export default {
  id: 'programming-languages-compiler-engineering',
  title: 'Programming Languages & Compiler Engineering',
  summary: 'Learn how languages define program behaviour and how compilers, interpreters and runtimes put those rules into practice.',
  overview: {
    discipline: 'software-development',
    difficulty: 'Foundations',
    minutes: curriculum.flatMap(group => group.units).flatMap(({ lessons }) => lessons)
      .reduce((total, lesson) => total + lesson.minutes, 90),
    audience: 'STEM professionals and software developers who can write small programs and want to understand how language implementations work.',
    prerequisites: [
      { label: 'Start with variables, arithmetic, conditionals, loops and functions in any one language. Be comfortable reading lists and key–value maps.' },
      { label: 'The course introduces grammars and trees, then call frames, graph dominance and dataflow before you use them in the compiler labs.' },
    ],
    objectives: [
      'Trace a program from source characters through parsing, binding and type checks.',
      'Execute the same program through a tree interpreter and a stack virtual machine.',
      'Use control-flow graphs and static single assignment to explain when an optimisation preserves behaviour.',
      'Compare code generation and runtime choices, and verify an extension against a reference interpreter.',
    ],
  },
  curriculum,
  glossary,
  reference,
  equationNotation,
  capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    arithmetic: { title: 'Follow a result past the largest int', Component: lazy(() => import('./labs/MeaningLabs.jsx').then(m => ({ default: m.ArithmeticLab }))) },
    stages: { title: 'Follow one program through every stage', Component: lazy(() => import('./labs/MeaningLabs.jsx').then(m => ({ default: m.StagesLab }))) },
    syntax: { title: 'Trace Calx tokens, parsing and syntax trees', Component: lazy(() => import('./labs/FrontEndLabs.jsx').then(m => ({ default: m.LexerParserLab }))) },
    parsing: { title: 'Compare predictive and shift–reduce parsing', Component: lazy(() => import('./labs/FrontEndLabs.jsx').then(m => ({ default: m.GrammarLab }))) },
    types: { title: 'Inspect Calx types and lexical scopes', Component: lazy(() => import('./labs/FrontEndLabs.jsx').then(m => ({ default: m.TypeScopeLab }))) },
    inference: { title: 'Solve the type equations of a program', Component: lazy(() => import('./labs/MeaningLabs.jsx').then(m => ({ default: m.InferenceLab }))) },
    interpreter: { title: 'Step through the Calx interpreter', Component: lazy(() => import('./labs/ExecutionLabs.jsx').then(m => ({ default: m.EvaluateLab }))) },
    ir: { title: 'Inspect and optimise Calx intermediate code', Component: lazy(() => import('./labs/IrLab.jsx')) },
    liveness: { title: 'Find which values are still needed', Component: lazy(() => import('./labs/IrLab.jsx').then(m => ({ default: m.LivenessLab }))) },
    vm: { title: 'Step through the Calx bytecode machine', Component: lazy(() => import('./labs/ExecutionLabs.jsx').then(m => ({ default: m.BytecodeVmLab }))) },
    tiers: { title: 'Decide when compiling pays off', Component: lazy(() => import('./labs/ExecutionLabs.jsx').then(m => ({ default: m.TiersLab }))) },
    registers: { title: 'Allocate registers and inspect spills', Component: lazy(() => import('./labs/BackEndLabs.jsx').then(m => ({ default: m.RegisterLab }))) },
    targets: { title: 'Compare generated target code', Component: lazy(() => import('./labs/BackEndLabs.jsx').then(m => ({ default: m.TargetsLab }))) },
    gc: { title: 'Compare heap collection policies', Component: lazy(() => import('./labs/HeapLab.jsx')) },
    alert: { title: 'Evaluate a rule in a small alert language', Component: lazy(() => import('./labs/EngineeringLabs.jsx').then(m => ({ default: m.AlertLab }))) },
    parts: { title: 'Count translators with and without a shared form', Component: lazy(() => import('./labs/EngineeringLabs.jsx').then(m => ({ default: m.PartsLab }))) },
    differential: { title: 'Find a fault by comparing two engines', Component: lazy(() => import('./labs/EngineeringLabs.jsx').then(m => ({ default: m.DifferentialLab }))) },
  },
};
