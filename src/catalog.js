import { difficultyLevels, disciplines } from './learning.js';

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

export function courseOverviewHref(course) {
  return courseHref(course) + '/overview';
}

export function assessmentHref(course, assessment) {
  return courseHref(course) + '/assessment/' + assessment.id;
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
  const assessmentIds = new Set();
  const assessments = new Map();
  const context = 'course "' + course.id + '"';
  const labs = course.labs ?? {};
  requireText(course, ['title', 'summary'], 'Course "' + course.id + '"');
  if (course.overview) {
    const label = 'Overview for ' + context;
    requireText(course.overview, ['audience'], label);
    requireEntries(course.overview.objectives, label + ' objectives');
    course.overview.objectives.forEach(objective => requireText({ objective }, ['objective'], label));
    if (!Object.hasOwn(disciplines, course.overview.discipline)
      || !difficultyLevels.includes(course.overview.difficulty)
      || !Number.isInteger(course.overview.minutes) || course.overview.minutes <= 0) {
      throw new TypeError(label + ' needs a discipline, a difficulty, and positive study minutes.');
    }
    course.overview.prerequisites?.forEach(item => requireText(item, ['label'], label + ' prerequisite'));
  }
  requireEntries(course.curriculum, 'Curriculum for ' + context);
  for (const [id, lab] of Object.entries(labs)) {
    const label = 'Lab "' + id + '" in ' + context;
    requireText(lab, ['title'], label);
    const { Component } = lab;
    if (typeof Component !== 'function' && !componentTypes.has(Component?.$$typeof)) {
      throw new TypeError(label + ' needs a React Component.');
    }
  }

  function addAssessment(assessment, scope, owner) {
    addId(assessmentIds, assessment.id, 'assessments of ' + context);
    const label = 'Assessment "' + assessment.id + '" in ' + context;
    requireText(assessment, ['title'], label);
    if (assessment.revision !== undefined && (!Number.isInteger(assessment.revision) || assessment.revision < 1)) {
      throw new TypeError(label + ' needs a positive integer revision.');
    }
    if (assessment.task !== undefined) {
      requireText(assessment, ['task'], label);
      requireEntries(assessment.criteria, label + ' criteria');
      assessment.criteria.forEach(criterion => requireText({ criterion }, ['criterion'], label));
    }
    requireEntries(assessment.questions, label);
    const questionIds = new Set();
    for (const question of assessment.questions) {
      addId(questionIds, question.id, label);
      requireText(question, ['prompt', 'explanation'], label + ' question "' + question.id + '"');
      if (!Array.isArray(question.choices) || question.choices.length < 2
        || !question.choices.every(choice => typeof choice === 'string' && choice.trim())
        || new Set(question.choices).size !== question.choices.length
        || !Number.isInteger(question.correct) || !Object.hasOwn(question.choices, question.correct)) {
        throw new TypeError(label + ' needs choices and a valid correct choice index.');
      }
    }
    assessments.set(assessment.id, { ...assessment, scope, owner });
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
      if (unit.assessment) addAssessment(unit.assessment, 'Unit assessment', unit);
      return unit.lessons.map((lesson, index) => {
        addId(lessonIds, lesson.id, 'lessons of ' + context);
        const label = 'Lesson "' + lesson.id + '" in ' + context;
        if (lesson.id === 'sources') {
          throw new TypeError('Lesson ID "sources" is reserved in ' + context);
        }
        if (['overview', 'reference'].includes(lesson.id)) {
          throw new TypeError('Lesson ID "' + lesson.id + '" is reserved in ' + context);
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
        if (lesson.knowledgeCheck) addAssessment(lesson.knowledgeCheck, 'Knowledge check', lesson);
        if (lesson.figureAfter !== undefined && (!course.Illustration || lesson.illustration === false
          || !lesson.concepts.some(concept => concept.title === lesson.figureAfter))) {
          throw new TypeError(label + ' references an unknown concept for its figure.');
        }
        return {
          ...lesson, group, unit, position: index + 1,
          searchText: normalizeSearch([
            lesson.title, lesson.summary, lesson.intuition, lesson.applications, lesson.takeaways,
            ...lesson.concepts.flatMap(({ title, text, derivation, details }) => [title, text, derivation, details]),
          ].join(' ')),
        };
      });
    });
  });
  if (course.capstone) addAssessment(course.capstone, 'Capstone', course);
  const lessonsById = new Map(lessons.map(lesson => [lesson.id, lesson]));
  const earlier = new Set();
  if (course.defaultLessonId !== undefined && !lessonsById.has(course.defaultLessonId)) {
    throw new TypeError('Unknown default lesson in ' + context);
  }
  for (const lesson of lessons) {
    for (const id of lesson.prerequisites ?? []) {
      if (!earlier.has(id)) throw new TypeError('Expected earlier prerequisite "' + id + '" for "' + lesson.id + '".');
    }
    for (const id of lesson.related ?? []) {
      if (!lessonsById.has(id) || id === lesson.id) throw new TypeError('Invalid related lesson "' + id + '" for "' + lesson.id + '".');
    }
    earlier.add(lesson.id);
  }
  for (const entry of [...(course.reference?.sheet ?? []), ...(course.reference?.equations ?? [])]) {
    requireText(entry, ['title', 'text'], 'Reference entry in ' + context);
    if (entry.lessonId && !lessonsById.has(entry.lessonId)) {
      throw new TypeError('Unknown reference lesson "' + entry.lessonId + '" in ' + context);
    }
  }
  for (const assessment of assessments.values()) {
    for (const question of assessment.questions) {
      if (question.lessonId && !lessonsById.has(question.lessonId)) {
        throw new TypeError('Unknown review lesson "' + question.lessonId + '" in ' + context);
      }
    }
  }
  return { ...course, lessons, lessonsById, assessments };
}

export function createCatalog(definitions, { legacyCourseId, learningPaths = [] } = {}) {
  const courseIds = new Set();
  const courses = definitions.map(course => {
    addId(courseIds, course.id, 'course catalog');
    return indexCourse(course);
  }).sort((a, b) => byTitle.compare(a.title, b.title));

  const coursesById = new Map(courses.map(course => [course.id, course]));
  const legacy = coursesById.get(legacyCourseId);
  for (const course of courses) {
    for (const { courseId, lessonId } of course.overview?.prerequisites ?? []) {
      const prerequisite = coursesById.get(courseId);
      if ((courseId && (!prerequisite || courseId === course.id)) || (lessonId && !prerequisite?.lessonsById.has(lessonId))) {
        throw new TypeError('Invalid prerequisite "' + courseId + '" for course "' + course.id + '".');
      }
    }
  }
  const pathIds = new Set();
  const paths = learningPaths.map(path => {
    addId(pathIds, path.id, 'learning paths');
    requireText(path, ['title', 'description'], 'Learning path "' + path.id + '"');
    requireEntries(path.courseIds, 'Learning path "' + path.id + '"');
    const courses = path.courseIds.map(id => {
      if (!coursesById.has(id)) throw new TypeError('Unknown course "' + id + '" in path "' + path.title + '".');
      return coursesById.get(id);
    });
    return { ...path, courses };
  });

  function resolveRoute(hash) {
    const id = hash.slice(1);
    if (id.startsWith('course/')) {
      const [, courseId, lessonId, extra, unexpected] = id.split('/');
      const course = coursesById.get(courseId);
      if (course && lessonId === 'assessment' && extra && unexpected === undefined) {
        const assessment = course.assessments.get(extra);
        if (assessment && assessment.scope !== 'Knowledge check') return { page: 'assessment', course, assessment };
      }
      if (course && extra === undefined) {
        if (lessonId === 'sources' && course.Sources) return { page: 'sources', course };
        if (lessonId === 'overview') return { page: 'overview', course };
        if (lessonId === 'reference' && (course.glossary?.length || course.reference)) return { page: 'reference', course };
        const lesson = lessonId ? course.lessonsById.get(lessonId) : course.lessonsById.get(course.defaultLessonId) ?? course.lessons[0];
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

  return { courses, coursesById, learningPaths: paths, resolveRoute, readProgress };
}
