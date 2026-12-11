import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import { sources } from './content/sources.js';
import verification from './examples/verification.md?raw';
import heatExample from './examples/compare_heat.py?raw';
import operatorExample from './examples/operator_and_gradient.py?raw';

const lessonRoot = '#course/scientific-machine-learning-physics-informed-modeling/';
const link = (title, lesson) => '[' + title + '](' + lessonRoot + lesson + ')';
const coverage = [
  ['Physical models', 'TU Delft diffusion equation and explicit stencil stability', 'The station heat reference', 'heat-baselines'],
  ['Training, fitting and test splits', 'ETH approximation tutorials and MIT SciML notes', 'Choose training and test cases', 'compare-surrogates'],
  ['Reduced-order and proper orthogonal decomposition', 'Sirovich, covariance and snapshot modes', 'Compress a field', 'pod-surrogates'],
  ['Gaussian process regression and uncertainty', 'Rasmussen and Williams, §2.2, pp. 15–19', 'Predict with uncertainty', 'gp-surrogates'],
  ['Neural surrogate and supervised loss', 'ETH approximation tutorials and PyTorch', 'Fit to examples', 'neural-surrogates'],
  ['Automatic differentiation', 'MIT notes 08, 10 and 11, PyTorch and JAX', 'Trace a derivative', 'derivative-bridge'],
  ['Collocation, residual, weighted loss', 'Raissi and colleagues, Part I', 'Fit a curve to readings and equation', 'residual-fit'],
  ['Hard and soft initial and boundary conditions', 'DeepXDE geometry, hard boundary factor', 'Build in known conditions', 'enforce-constraints'],
  ['Inverse parameter fitting', 'Raissi and colleagues, Part II', 'Recover diffusivity', 'estimate-diffusivity'],
  ['Differentiable simulation', 'MIT note 11 and JAX transformations', 'Differentiate the solver', 'differentiate-the-solver'],
  ['Data assimilation', 'Welch and Bishop, Table 1-2, equations (1.11)–(1.13)', 'Revise a forecast', 'assimilate-readings'],
  ['Learned time evolution', 'Chen and colleagues, §§1–2', 'Learn a rate', 'neural-dynamics'],
  ['Whole-profile operator fit and whole-run split', 'TU Delft diffusion equation and the NumPy operator example', 'Fit and check a heat operator', 'heat-operator'],
  ['DeepONet and Fourier neural operators', 'Lu and colleagues and Li and colleagues, §§3–4', 'Choose a neural operator', 'operator-architectures'],
  ['Conservation-aware learning', 'Ketcheson, LeVeque and del Razo, finite volume flux balance', 'Keep transport in balance', 'conserve-transport'],
  ['Verification, distribution shift and generalisation', 'MIT and ETH, solver and model limitations', 'Verify a physical prediction', 'release-evidence'],
  ['Timing and reproducibility', 'MIT note 18 and course project', 'Measure the cost of reuse', 'compare-cost'],
].map(([topic, anchor, title, lesson]) => '| ' + topic + ' | ' + anchor + ' | ' + link(title, lesson) + ' |').join('\n');

const bibliographic = Object.values(sources).map(({ label, url }) => '- [' + label + '](' + url + ')').join('\n');

const asPython = code => '\x60\x60\x60python\n' + code.trimEnd() + '\n\x60\x60\x60';

export default function Sources() {
  return <SourceDocuments heading="Course sources" description="Trace the physical assumptions, fitting methods and examples to their sources and reproducible inputs." richMarkdown
    documents={[
      ['Lesson coverage', 'The independent curriculum anchors are MIT 18.337J/6.338J and ETH Zurich 401-4656-21L. The engineering strip, observations and all expected values are synthetic.\n\n| Topic | Primary source | Lesson |\n| --- | --- | --- |\n' + coverage],
      ['Bibliography', 'These references support methods. Their benchmark data and reported speedups apply to the authors’ workloads.\n\n' + bibliographic],
      ['Example setup and verification', verification],
      ['PyTorch heat comparison', asPython(heatExample)],
      ['NumPy operator and JAX derivative', asPython(operatorExample)],
    ]} />;
}
