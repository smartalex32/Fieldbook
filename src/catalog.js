const byTitle = new Intl.Collator('en', { sensitivity: 'base' });
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const componentTypes = new Set([
  Symbol.for('react.lazy'), Symbol.for('react.memo'), Symbol.for('react.forward_ref'),
]);

export const progressKey = 'fieldbook-course-progress';

export function normalizeSearch(value) {
  return value.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

export function courseHref(course, lesson) {
  return '#course/' + course.id + (lesson ? '/' + lesson.id : '');
}

function addId(ids, id, label) {
  if (typeof id !== 'string' || !slug.test(id)) {
    throw new TypeError(label + ' needs a lowercase, hyphenated ID. Received ' + String(id));
  }
  if (ids.has(id)) throw new TypeError('Duplicate ID "' + id + '" in ' + label);
  ids.add(id);
}

function requireEntries(entries, label) {
  if (!Array.isArray(entries) || entries.length === 0) {
    throw new TypeError(label + ' needs at least one entry.');
  }
}

function requireText(entry, fields, label) {
  for (const field of fields) {
    if (typeof entry?.[field] !== 'string' || !entry[field].trim()) {
      throw new TypeError(label + ' needs a nonempty "' + field + '" string.');
    }
  }
}

function indexCourse(course) {
  const navigationIds = new Set();
  const lessonIds = new Set();
  const context = 'course "' + course.id + '"';
  const labs = course.labs ?? {};
  requireText(course, ['title', 'summary'], 'Course "' + course.id + '"');
  requireEntries(course.curriculum, 'Curriculum for ' + context);
  for (const [id, lab] of Object.entries(labs)) {
    const label = 'Lab "' + id + '" in ' + context;
    requireText(lab, ['title'], label);
    const { Component } = lab;
    if (typeof Component !== 'function' && !componentTypes.has(Component?.$$typeof)) {
      throw new TypeError(label + ' needs a React Component.');
    }
  }

  const lessons = course.curriculum.flatMap(group => {
    addId(navigationIds, group.id, 'sidebar of ' + context);
    const groupLabel = 'Group "' + group.id + '" in ' + context;
    requireText(group, ['title'], groupLabel);
    requireEntries(group.units, 'Units in ' + groupLabel);
    return group.units.flatMap(unit => {
      addId(navigationIds, unit.id, 'sidebar of ' + context);
      const unitLabel = 'Unit "' + unit.id + '" in ' + context;
      requireText(unit, ['title'], unitLabel);
      requireEntries(unit.lessons, 'Lessons in ' + unitLabel);
      return unit.lessons.map((lesson, index) => {
        addId(lessonIds, lesson.id, 'lessons of ' + context);
        const label = 'Lesson "' + lesson.id + '" in ' + context;
        if (lesson.id === 'sources') {
          throw new TypeError('Lesson ID "sources" is reserved in ' + context);
        }
        if (lesson.lab !== undefined && !Object.hasOwn(labs, lesson.lab)) {
          throw new TypeError('Unknown lab "' + lesson.lab + '" in ' + context + ', lesson "' + lesson.id + '"');
        }
        requireText(lesson, ['title', 'summary'], label);
        if (!Array.isArray(lesson.concepts) || !Array.isArray(lesson.questions)) {
          throw new TypeError(label + ' needs concepts and questions arrays.');
        }
        lesson.concepts.forEach((concept, i) => requireText(concept, ['title', 'text'], label + ', concept ' + (i + 1)));
        lesson.questions.forEach((question, i) => requireText(question, ['prompt', 'answer'], label + ', question ' + (i + 1)));
        return {
          ...lesson, group, unit, position: index + 1,
          searchText: normalizeSearch([
            lesson.title, lesson.summary, ...lesson.concepts.flatMap(({ title, text }) => [title, text]),
          ].join(' ')),
        };
      });
    });
  });
  return { ...course, lessons, lessonsById: new Map(lessons.map(lesson => [lesson.id, lesson])) };
}

export function createCatalog(definitions, { legacyCourseId } = {}) {
  const courseIds = new Set();
  const courses = definitions.map(course => {
    addId(courseIds, course.id, 'course catalog');
    return indexCourse(course);
  }).sort((a, b) => byTitle.compare(a.title, b.title));

  const coursesById = new Map(courses.map(course => [course.id, course]));
  const legacy = coursesById.get(legacyCourseId);

  function resolveRoute(hash) {
    const id = hash.slice(1);
    if (id.startsWith('course/')) {
      const [, courseId, lessonId, extra] = id.split('/');
      const course = coursesById.get(courseId);
      if (course && extra === undefined) {
        if (lessonId === 'sources' && course.Sources) return { page: 'sources', course };
        const lesson = lessonId ? course.lessonsById.get(lessonId) : course.lessons[0];
        if (lesson) return { page: 'lesson', course, lesson };
      }
    }
    if (legacy) {
      // The unqualified routes predate the catalog. Keep them scoped to their original course.
      if (id === 'sources' && legacy.Sources) return { page: 'sources', course: legacy };
      if (id === 'labs' || id.startsWith('lab/')) {
        const labId = id === 'labs' ? 'pulse' : id.slice(4);
        const lesson = legacy.lessons.find(entry => entry.lab === labId);
        if (lesson) return { page: 'lesson', course: legacy, lesson, section: 'illustrations' };
      }
      const lesson = legacy.lessonsById.get(id);
      if (lesson) return { page: 'lesson', course: legacy, lesson };
    }
    return { page: 'catalog' };
  }

  function readProgress(storage) {
    const saved = storage.getItem(progressKey);
    const previous = saved === null && legacy
      ? { [legacy.id]: JSON.parse(storage.getItem('radar-fieldbook-progress')) }
      : JSON.parse(saved);

    return Object.fromEntries(courses.flatMap(course => {
      const completed = previous?.[course.id];
      return Array.isArray(completed)
        ? [[course.id, [...new Set(completed.filter(id => course.lessonsById.has(id)))]]]
        : [];
    }));
  }

  return { courses, resolveRoute, readProgress };
}
