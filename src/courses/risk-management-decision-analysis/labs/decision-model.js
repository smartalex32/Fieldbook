const failureLoss = 100;
const inspectionEffort = 8;
const setups = [
  { label: 'Standard', effort: 0, failureByLoad: [0.10, 0.60] },
  { label: 'Reinforced', effort: 18, failureByLoad: [0.05, 0.10] },
];
const loads = ['Ordinary load', 'High load'];

export function equalLoss(a, b) {
  return Math.abs(a - b) < 1e-9;
}

function choice(label, phase, children) {
  return { label, phase, kind: 'Decision', value: Math.min(...children.map(({ node }) => node.value)), children };
}

function chance(label, phase, children) {
  const value = children.reduce((sum, { probability, node }) => sum + probability * node.value, 0);
  return { label, phase, kind: 'Chance', value, children };
}

function terminal(value) {
  return { kind: 'Terminal', phase: 0, value };
}

// All losses are labour hours per shift. Inspection perfectly reveals load.
export function inspectionTree(highLoad, independent = false) {
  const loadProbabilities = [1 - highLoad, highLoad];
  function failureChance(setup, load, inspected) {
    const failure = independent
      ? setup.failureByLoad.reduce((sum, p, index) => sum + p * loadProbabilities[index], 0)
      : setup.failureByLoad[load];
    const fixedLoss = setup.effort + (inspected ? inspectionEffort : 0);
    return chance('Failure outcome', 1, [
      { label: 'No failure', probability: 1 - failure, node: terminal(fixedLoss) },
      { label: 'Failure', probability: failure, node: terminal(fixedLoss + failureLoss) },
    ]);
  }

  return choice('Choose the starting action', 4, [
    ...setups.map(setup => ({
      label: setup.label + ' now',
      node: chance('Unobserved load', 3, loads.map((label, load) => ({
        label, probability: loadProbabilities[load], node: failureChance(setup, load, false),
      }))),
    })),
    {
      label: 'Inspect first',
      node: chance('Observed load', 3, loads.map((label, load) => ({
        label, probability: loadProbabilities[load],
        node: choice('Choose setup after inspection', 2, setups.map(setup => ({
          label: setup.label, node: failureChance(setup, load, true),
        }))),
      }))),
    },
  ]);
}

// A decision edge adds no probability. Within each initial action, mark one
// deterministic minimum-loss policy (the first option in a tie).
export function leafLedger(tree) {
  const rows = [];
  function visit(node, labels, factors, onPolicy) {
    if (node.kind === 'Terminal') {
      rows.push({
        path: labels.join(' → '),
        factors,
        probability: factors.reduce((product, p) => product * p, 1),
        onPolicy,
        loss: node.value,
      });
      return;
    }
    const selected = node.children.findIndex(({ node: child }) => equalLoss(child.value, node.value));
    node.children.forEach(({ label, probability, node: child }, index) => {
      const allowed = node.kind !== 'Decision' || node === tree || index === selected;
      const nextFactors = probability === undefined ? factors : [...factors, probability];
      visit(child, [...labels, label], nextFactors, onPolicy && allowed);
    });
  }
  visit(tree, [], [], true);
  return rows;
}
