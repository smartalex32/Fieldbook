export function question(lessonId, id, [prompt, choices, correct, explanation]) {
  return { lessonId, id, prompt, choices, correct, explanation };
}

export function lesson({ concepts, practice, check, ...fields }) {
  return {
    markdown: true,
    illustration: Boolean(fields.figureAfter || fields.conceptFigures),
    ...fields,
    concepts: concepts.map(([title, text]) => ({ title, text })),
    questions: practice.map(([prompt, answer]) => ({ prompt, answer })),
    knowledgeCheck: {
      id: fields.id + '-check',
      title: 'Check your understanding',
      questions: [question(fields.id, 'apply', check)],
    },
  };
}

export function reference(label, url) {
  return { label, url };
}

export function rfc(number, section, topic) {
  return reference('RFC ' + number + ' ' + section + ' · ' + topic, 'https://www.rfc-editor.org/info/rfc' + number);
}
