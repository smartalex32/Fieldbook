import domain1 from './content/domain-1.js';
import domain2 from './content/domain-2.js';
import domain3 from './content/domain-3.js';
import domain4 from './content/domain-4.js';
import domain5 from './content/domain-5.js';
import { examDomains, objectives, objectiveSource } from './content/exam.js';
import { casework, orientation, practiceExam, primer } from './content/preparation.js';
import { cases } from './content/cases.js';
import { caseModelNote, casePrompts } from './content/case-prompts.js';

const units = [
  [
    ['security-foundations', 'The exam and security fundamentals', [orientation, primer, '1.1']],
    ['changes-and-trust', 'Change and cryptographic trust', ['1.2', '1.3']],
  ],
  [
    ['threat-context', 'Threat intelligence, actors, and vectors', ['2.1', '2.2', '2.3']],
    ['recognition-and-defense', 'Weaknesses, evidence, and AI security', ['2.4', '2.5', '2.6']],
  ],
  [
    ['architecture-and-boundaries', 'Architecture and access boundaries', ['3.1', '3.2']],
    ['data-and-resilience', 'Data protection and resilience', ['3.3', '3.4']],
  ],
  [
    ['operational-controls', 'Environmental controls and asset management', ['4.1', '4.2', '4.3']],
    ['monitoring-identity-automation', 'Monitoring, identity, and automation', ['4.4', '4.5', '4.6']],
    ['response-investigation', 'Response and investigation', ['4.7', '4.8']],
  ],
  [
    ['governance-and-risk', 'Governance, risk, and third parties', ['5.1', '5.2', '5.3']],
    ['compliance-and-awareness', 'Compliance, assurance, and awareness', ['5.4', '5.5', '5.6']],
  ],
];

const authored = new Map([domain1, domain2, domain3, domain4, domain5].flat().map(lesson => [lesson.id, lesson]));
const numbered = new Map(objectives.map(({ id, number, page }) => {
  const lesson = authored.get(id);
  if (!lesson) throw new Error('Missing Security+ objective ' + number);
  return [number, {
    ...lesson,
    objective: number,
    sources: [
      objectiveSource(number, page),
      ...lesson.sources.filter(source => !source.url?.includes('CompTIA_Security__SY0-801_Exam_Objectives')),
    ],
  }];
}));

function withCase(lesson) {
  if (!Object.hasOwn(cases, lesson.id)) throw new Error('Missing Security+ exercise for ' + lesson.id);
  return {
    ...lesson,
    lab: 'decision-case',
    labOptions: { caseId: lesson.id },
    labPrompt: casePrompts[lesson.id] + ' After that, decide the case below the model.',
    labModelNote: caseModelNote,
  };
}

export const curriculum = [
  ...examDomains.map(({ number, title, weight }, index) => ({
    id: 'security-domain-' + number,
    title,
    description: weight + '% of the SY0-801 blueprint',
    units: units[index].map(([id, title, entries]) => ({
      id,
      title,
      lessons: entries.map(entry => withCase(typeof entry === 'string' ? numbered.get(entry) : entry)),
    })),
  })),
  {
    id: 'security-exam-practice',
    title: 'Exam practice',
    description: 'Apply the objectives together and identify what to revisit',
    units: [{
      id: 'security-readiness',
      title: 'Performance practice and mixed-domain assessment',
      lessons: [withCase(casework), {
        ...practiceExam,
        lab: 'mock-exam',
        labPrompt: 'Choose a timed or untimed form. Review the objective links with each scored explanation.',
      }],
    }],
  },
];
