import { examDomains } from '../content/exam.js';

// Interleave domains so a learner cannot infer the topic from question order.
export function assembleForm(bank) {
  const groups = examDomains.map(({ number }) => bank.filter(question => question.objective.startsWith(number + '.')));
  const largest = Math.max(...groups.map(group => group.length));
  return Array.from({ length: largest }, (_, index) =>
    groups.map(group => group[index]).filter(Boolean)).flat();
}

export function scoreForm(form, answers) {
  const byDomain = examDomains.map(domain => ({ ...domain, score: 0, total: 0 }));
  let unanswered = 0;

  for (const question of form) {
    const domain = byDomain[Number(question.objective.split('.')[0]) - 1];
    domain.total++;
    if (answers[question.id] === question.correct) domain.score++;
    if (!Object.hasOwn(answers, question.id)) unanswered++;
  }

  return {
    byDomain,
    correct: byDomain.reduce((total, domain) => total + domain.score, 0),
    unanswered,
  };
}
