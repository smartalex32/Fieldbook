import { examDomains, objectives } from '../content/exam.js';

const key = 'fieldbook-security-plus-practice-sy0-801-v1';

export function saveExamReadiness(browser, result, timed) {
  try {
    browser.localStorage.setItem(key, JSON.stringify({
      date: new Date().toISOString().slice(0, 10),
      timed,
      unanswered: result.unanswered,
      byDomain: result.byDomain.map(({ number, score, total }) => ({ number, score, total })),
    }));
  } catch {
    // The practice results still appear in the current exam session.
  }
}

export function domainReadiness(browser, completed) {
  let attempt;
  try {
    attempt = JSON.parse(browser.localStorage.getItem(key));
  } catch {
    attempt = null;
  }
  const scores = Array.isArray(attempt?.byDomain) ? attempt.byDomain : [];
  const domains = examDomains.map(domain => {
    const lessons = objectives.filter(({ number }) => number.startsWith(domain.number + '.'));
    const remaining = lessons.filter(({ id }) => !completed.includes(id));
    const candidate = scores.find(score => score?.number === domain.number);
    const practice = Number.isInteger(candidate?.score) && Number.isInteger(candidate.total)
      && candidate.score >= 0 && candidate.total > 0 && candidate.score <= candidate.total ? candidate : null;
    return { ...domain, lessons: lessons.length, studied: lessons.length - remaining.length, next: remaining[0], practice };
  });
  const validAttempt = typeof attempt?.timed === 'boolean' && /^\d{4}-\d{2}-\d{2}$/.test(attempt.date)
    && Number.isInteger(attempt.unanswered) && attempt.unanswered >= 0;
  return { domains, attempt: validAttempt ? attempt : null };
}
