import test from 'node:test';
import assert from 'node:assert/strict';
import { catalog } from '../src/courses.js';
import { lessonTextParts } from '../src/components/lesson/lesson-text-parts.js';

const shape = text => lessonTextParts(text).map(({ type, value, parts }) => [type, value ?? parts.map(part => part.value).join('')]);

test('reads bold, code and maths in plain course text', () => {
  assert.deepEqual(shape('A **codec** turns `a || b` into $t_c = 2$ or \\(x\\).'), [
    ['text', 'A '], ['strong', 'codec'], ['text', ' turns '], ['code', 'a || b'], ['text', ' into '],
    ['math', 't_c = 2'], ['text', ' or '], ['math', 'x'], ['text', '.'],
  ]);
  assert.deepEqual(lessonTextParts('**if \\(x\\)** then')[0].parts.map(part => [part.type, part.offset]), [['text', 2], ['math', 5]]);
  assert.equal(lessonTextParts('\\[y\\]')[0].displayMode, true);
});

test('leaves prices, powers and single marks as text', () => {
  for (const text of ['from $21,600 to $8,400', '$5–$6', '2 ** 3 ** 4', '3 * 4', 'one ` mark', 'a ** b']) {
    assert.deepEqual(shape(text), [['text', text]]);
  }
});

test('no course shows bold or code marks as characters', () => {
  const stray = [];
  function inspect(where, value) {
    if (typeof value === 'string') {
      const plain = parts => parts.flatMap(part => part.type === 'strong' ? plain(part.parts) : part.type === 'text' ? part.value : []);
      if (plain(lessonTextParts(value)).some(text => /\*\*\S|`/.test(text))) stray.push(where + ': ' + value.slice(0, 80));
    } else if (value && typeof value === 'object') for (const item of Object.values(value)) inspect(where, item);
  }
  for (const course of catalog.courses ?? catalog.domains.flatMap(domain => domain.courses)) {
    inspect(course.id, [course.summary, course.overview]);
    for (const lesson of course.lessons ?? []) {
      const where = course.id + '/' + lesson.id;
      inspect(where, [lesson.title, lesson.summary, lesson.labPrompt, lesson.labModelNote, lesson.questions?.map(question => question.prompt)]);
      if (!lesson.markdown) inspect(where, [lesson.intuition, lesson.outcome, lesson.applications, lesson.takeaways,
        lesson.concepts?.map(concept => [concept.text, concept.derivation, concept.details]),
        lesson.examples?.map(example => example.text), lesson.questions?.map(question => question.answer)]);
    }
  }
  assert.deepEqual(stray, []);
});
