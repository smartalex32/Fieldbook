import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import { curriculum } from './curriculum.js';
import coreGlossary from './content/glossary.js';

const glossary = [...coreGlossary];
const glossaryNames = new Set(coreGlossary.flatMap(([names]) => names.map(name => name.toLowerCase())));
for (const group of curriculum) {
  for (const unit of group.units) {
    for (const lesson of unit.lessons) {
      for (const { term, aliases = [], definition } of lesson.terms ?? []) {
        if (glossaryNames.has(term.toLowerCase())) continue;
        const names = [term, ...aliases].filter(name => {
          const key = name.toLowerCase();
          if (glossaryNames.has(key)) return false;
          glossaryNames.add(key);
          return true;
        });
        glossary.push([names, definition]);
      }
    }
  }
}

export default {
  id: 'security-plus',
  title: 'Security+',
  summary: 'Prepare for CompTIA Security+ V8 (SY0-801) with objective-aligned lessons, defensive casework, and a mixed-domain practice exam.',
  overview: {
    discipline: 'infrastructure',
    difficulty: 'Foundations',
    minutes: 690,
    audience: 'IT and software professionals preparing for Security+ or reviewing defensive security fundamentals.',
    objectives: [
      'Explain defensive controls and connect them to the SY0-801 objectives.',
      'Interpret evidence and choose a defensible response in representative scenarios.',
      'Use the practice exam and objective completion to identify domain study priorities.',
    ],
    prerequisites: [
      { label: 'Required preparation: trace one request from a name lookup to a login, read timestamped log lines in different time zones, and tell an event from an alert. The first lesson ends with a five-question check, and anyone who misses two or more goes to Networking and systems before security.' },
      { label: 'The Networking and Linux courses are optional further study. Exam vocabulary stays in the glossary and the reference page.' },
    ],
  },
  reference: {
    sheet: [
      { title: 'Build an objective-based study plan', text: 'Use the course outline to identify the objective behind each question. Revisit the linked lesson and repeat the reasoning with a new example.', lessonId: 'exam-orientation' },
      { title: 'Check whether you need the preparation lesson', text: 'Answer the five readiness questions without notes. Two or more unfamiliar answers means work the networking and systems primer before objective 1.1.', lessonId: 'exam-orientation' },
      { title: 'Trace one request from name to login', text: 'Name lookup, connection, service identity, request and login each leave a separate record. The first failed step explains why later records are missing.', lessonId: 'network-and-system-primer' },
      { title: 'Match a cryptographic goal to its evidence', text: 'Confidentiality needs encryption evidence, integrity a trusted digest, origin a verified signature and trust a policy decision about the signer. A valid signature does not decide trust.', lessonId: 'objective-1-3' },
      { title: 'Read a raw practice score', text: 'Check the number of questions attempted and the counts by domain. Use the explanations to decide which objective to review next.', lessonId: 'practice-exam' },
    ],
  },
  Readiness: lazy(() => import('./Readiness.jsx')),
  equationNotation,
  curriculum,
  glossary,
  labs: {
    'decision-case': {
      title: 'Defensive decision exercise',
      Component: lazy(() => import('./labs/CaseLab.jsx')),
    },
    'mock-exam': {
      title: 'Mixed-domain practice exam',
      Component: lazy(() => import('./labs/PracticeExam.jsx')),
    },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
