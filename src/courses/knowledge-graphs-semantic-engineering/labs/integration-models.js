import { applyRules } from './rule-models.js';
import { candidateScore, identityView, reportLedger } from './revision-model.js';

/** Suggests a next step for two records with one name. Reaching the threshold is not enough: without a verified key a person decides. */
export function reviewPair({ station = true, model = true, threshold = 0.8, inventory = 'missing', confirm = false } = {}) {
  const score = candidateScore({ name: true, station, model });
  const view = identityView(inventory, confirm);
  const outcome = view.confirmed ? 'one pump' : inventory === 'conflicting' ? 'conflict' : view.canConfirm ? 'may be confirmed' : score >= threshold ? 'to review' : 'unresolved';
  return { ...view, score, outcome };
}

/** The report of each test on one valid day, using only the entries the ledger held at the end of another day. */
export function reportKnown({ day, known }) {
  const held = reportLedger.filter(entry => entry.logged <= known && !(entry.replaced <= known) && entry.from <= day && day < entry.until);
  return Object.fromEntries(held.map(({ subject, object }) => [subject, object]));
}

export const oldEvidence = [
  { id: 'Test17', method: 'measured' }, { id: 'Sim17', method: 'simulated' }, { id: 'Run9', method: 'not recorded' },
];

/** New link of each old evidence link, the two views built from them and the checks on those views. */
export function migrateEvidence({ unclear = 'broad', swapped = false } = {}) {
  const linkFor = {
    Test17: swapped ? 'hasSimulation' : 'hasTest', Sim17: swapped ? 'hasTest' : 'hasSimulation',
    Run9: { broad: 'hasEvidence', measured: 'hasTest', drop: null }[unclear],
  };
  const facts = Object.entries(linkFor).filter(([, link]) => link).map(([id, link]) => ['Pump17', link, id]);
  const all = [...facts, ...applyRules([...facts, ['hasTest', 'subPropertyOf', 'hasEvidence'], ['hasSimulation', 'subPropertyOf', 'hasEvidence']]).flat()];
  const view = link => oldEvidence.map(({ id }) => id).filter(id => all.some(([, relation, object]) => relation === link && object === id));
  const broad = view('hasEvidence');
  const measured = view('hasTest');
  return {
    linkFor, broad, measured,
    checks: { broad: broad.length === oldEvidence.length, count: measured.length === 1, names: measured.join() === 'Test17' },
  };
}
