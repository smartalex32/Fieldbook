export const examCode = 'SY0-801';
export const objectiveDocument = 'https://assets.ctfassets.net/82ripq7fjls2/6TYWUym0Nudqa8nGEnegjG/efe4d00ab0b7980a594b83edf67db802/CompTIA_Security__SY0-801_Exam_Objectives__2.0_.pdf';

export const examDomains = [
  { number: 1, title: 'General Security Concepts', weight: 16, pages: [4, 4, 5] },
  { number: 2, title: 'Threats, Vulnerabilities, and Attacks', weight: 24, pages: [6, 6, 7, 8, 9, 10] },
  { number: 3, title: 'Security Architecture', weight: 19, pages: [11, 12, 13, 14] },
  { number: 4, title: 'Security Operations', weight: 27, pages: [15, 15, 16, 16, 17, 18, 18, 19] },
  { number: 5, title: 'Security Program Management and Oversight', weight: 14, pages: [20, 20, 21, 21, 22, 23] },
];

export const objectives = examDomains.flatMap(({ number, pages }) =>
  pages.map((page, index) => ({
    number: number + '.' + (index + 1),
    id: 'objective-' + number + '-' + (index + 1),
    page,
  })),
);

export function objectiveSource(objective, page) {
  return {
    label: 'CompTIA Security+ ' + examCode + ' objectives v2.0 · ' + objective,
    url: objectiveDocument + '#page=' + page,
  };
}
