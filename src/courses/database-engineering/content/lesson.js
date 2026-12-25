const book = 'https://www.db-book.com/slides-dir/index.html';
const cmu = 'https://15445.courses.cs.cmu.edu/fall2025/schedule.html';
const pg = 'https://www.postgresql.org/docs/17/';
const sqlite = 'https://www.sqlite.org/';
const mongo = 'https://www.mongodb.com/docs/v8.0/';

export function reference(sourceId, section, path) {
  const sources = {
    'DB-01': ['Database System Concepts, 7th ed.', book],
    'DB-04': ['CMU 15-445/645, Fall 2025', cmu],
    'DB-06': ['PostgreSQL 17 manual', pg],
    'DB-07': ['SQLite documentation', sqlite],
    'DB-08': ['MongoDB 8.0 manual', mongo],
    'DB-09': ['Berenson et al., SIGMOD 1995', 'https://www.microsoft.com/en-us/research/publication/a-critique-of-ansi-sql-isolation-levels/'],
    'DB-10': ['PostGIS Reference', 'https://postgis.net/docs/ST_DWithin.html'],
    'DB-11': ['pgvector documentation', 'https://github.com/pgvector/pgvector#indexing'],
    'DB-12': ['node-postgres documentation', 'https://node-postgres.com/features/'],
  };
  const [name, base] = sources[sourceId];
  return { label: `${sourceId} · ${name} · ${section}`, url: path ? base + path : base };
}

export function code(language, body) {
  return `\n\n\`\`\`${language}\n${body.trim()}\n\`\`\``;
}

export function lesson({
  concepts, example, practice, questions = [practice], check, figureAfter, prerequisites = [], ...fields
}) {
  const [prompt, choices, correct, explanation] = check;
  return {
    ...fields,
    prerequisites,
    markdown: true,
    illustration: Boolean(figureAfter || fields.conceptFigures),
    figureAfter,
    concepts: concepts.map(([title, text]) => ({ title, text })),
    examples: [{ title: example[0], text: example[1] }],
    questions: questions.map(([prompt, answer]) => ({ prompt, answer })),
    knowledgeCheck: {
      id: `${fields.id}-check`,
      title: 'Check your understanding',
      questions: [{ id: 'decision', lessonId: fields.id, prompt, choices, correct, explanation }],
    },
  };
}
