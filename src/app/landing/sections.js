export const landingSections = [
  ['curriculum', 'Curriculum'],
  ['interactive-labs', 'Interactive Labs'],
  ['workspace', 'Lesson preview'],
  ['methodology', 'Methodology'],
];

export function landingSection(hash) {
  return landingSections.find(([id]) => '#' + id === hash)?.[0];
}
