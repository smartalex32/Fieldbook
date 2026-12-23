import { difficultyLevels } from '../learning.js';
import { domainProfiles } from './domains.js';

const byTitle = new Intl.Collator('en', { sensitivity: 'base' });
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const componentTypes = new Set([
  Symbol.for('react.lazy'), Symbol.for('react.memo'), Symbol.for('react.forward_ref'),
]);

const reservedLessonIds = new Set(['sources', 'overview', 'reference']);
const optionalLessonText = ['outcome', 'relevance', 'intuition', 'applications', 'takeaways', 'labPrompt', 'labModelNote'];

export function normalizeSearch(value) {
  return value.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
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

function requireNotationObject(notation, label) {
  if (notation !== undefined && (!notation || Object.getPrototypeOf(notation) !== Object.prototype)) {
    throw new TypeError(label + ' needs an object for "equationNotation".');
  }
}

function indexCourse(course) {
  const navigationIds = new Set();
  const lessonIds = new Set();
  const assessmentIds = new Set();
  const assessments = new Map();
  const context = 'course "' + course.id + '"';
  const labs = course.labs ?? {};
  requireNotationObject(course.equationNotation, context);
  const notationByLesson = course.equationNotation ?? {};
  requireText(course, ['title', 'summary'], 'Course "' + course.id + '"');
  if (course.overview) {
    const label = 'Overview for ' + context;
    requireText(course.overview, ['audience'], label);
    requireEntries(course.overview.objectives, label + ' objectives');
    course.overview.objectives.forEach(objective => requireText({ objective }, ['objective'], label));
    if (!Object.hasOwn(domainProfiles, course.overview.discipline)
      || !difficultyLevels.includes(course.overview.difficulty)
      || !Number.isInteger(course.overview.minutes) || course.overview.minutes <= 0) {
      throw new TypeError(label + ' needs a discipline, a difficulty, and positive study minutes.');
    }
    for (const item of course.overview.prerequisites ?? []) {
      const prerequisite = label + ' prerequisite';
      requireText(item, ['label'], prerequisite);
      if (item.note !== undefined) requireText(item, ['note'], prerequisite);
      if (item.comingSoon !== undefined
        && (item.comingSoon !== true || item.courseId !== undefined || item.lessonId !== undefined)) {
        throw new TypeError(prerequisite + ' can mark an unpublished course as coming soon without a route.');
      }
    }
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
        if (reservedLessonIds.has(lesson.id)) {
          throw new TypeError('Lesson ID "' + lesson.id + '" is reserved in ' + context);
        }
        if (lesson.lab !== undefined && !Object.hasOwn(labs, lesson.lab)) {
          throw new TypeError('Unknown lab "' + lesson.lab + '" in ' + context + ', lesson "' + lesson.id + '"');
        }
        requireText(lesson, ['title', 'summary'], label);
        const courseNotation = notationByLesson[lesson.id];
        for (const notation of [courseNotation, lesson.equationNotation]) {
          requireNotationObject(notation, label);
          for (const [symbol, definition] of Object.entries(notation ?? {})) {
            requireText({ symbol, definition }, ['symbol', 'definition'], label + ' equation notation');
          }
        }
        const equationNotation = courseNotation && lesson.equationNotation
          ? { ...courseNotation, ...lesson.equationNotation }
          : lesson.equationNotation ?? courseNotation;
        for (const field of optionalLessonText) {
          if (lesson[field] != null && typeof lesson[field] !== 'string') {
            throw new TypeError(label + ' needs a string for "' + field + '".');
          }
        }
        if (!Array.isArray(lesson.concepts) || !Array.isArray(lesson.questions)) {
          throw new TypeError(label + ' needs concepts and questions arrays.');
        }
        lesson.concepts.forEach((concept, i) => requireText(concept, ['title', 'text'], label + ', concept ' + (i + 1)));
        lesson.questions.forEach((question, i) => requireText(question, ['prompt', 'answer'], label + ', question ' + (i + 1)));
        if (lesson.intro && (!lesson.concepts.length || lesson.questions.length || lesson.examples?.length
          || lesson.applications || lesson.knowledgeCheck || lesson.lab)) {
          throw new TypeError(label + ' needs an explanation-only introduction.');
        }
        if (lesson.knowledgeCheck) addAssessment(lesson.knowledgeCheck, 'Knowledge check', lesson);
        if (lesson.figureAfter !== undefined && (!course.Illustration || lesson.illustration === false
          || !lesson.concepts.some(concept => concept.title === lesson.figureAfter))) {
          throw new TypeError(label + ' references an unknown concept for its figure.');
        }
        for (const [title, figure] of Object.entries(lesson.conceptFigures ?? {}).flatMap(([title, figures]) => [figures].flat().map(figure => [title, figure]))) {
          if (!course.Illustration || lesson.illustration === false || typeof figure !== 'string' || !slug.test(figure)
            || !lesson.concepts.some(concept => concept.title === title)) {
            throw new TypeError(label + ' needs a known concept and a figure ID for "' + title + '".');
          }
        }
        let searchText;
        return {
          ...lesson, equationNotation, group, unit, position: index + 1,
          get searchText() {
            return searchText ??= normalizeSearch([
              lesson.title, lesson.summary, lesson.intuition, lesson.applications, lesson.takeaways,
              ...lesson.concepts.flatMap(({ title, text, derivation, details }) => [title, text, derivation, details]),
            ].join(' '));
          },
        };
      });
    });
  });
  for (const lessonId of Object.keys(notationByLesson)) {
    if (!lessonIds.has(lessonId)) throw new TypeError('Unknown equation notation lesson "' + lessonId + '" in ' + context);
  }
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

export function indexCatalog(definitions) {
  const courseIds = new Set();
  const courses = definitions.map(course => {
    addId(courseIds, course.id, 'course catalog');
    return indexCourse(course);
  }).sort((a, b) => byTitle.compare(a.title, b.title));

  const coursesById = new Map(courses.map(course => [course.id, course]));
  for (const course of courses) {
    for (const { courseId, lessonId } of course.overview?.prerequisites ?? []) {
      const prerequisite = coursesById.get(courseId);
      if ((courseId && (!prerequisite || courseId === course.id)) || (lessonId && !prerequisite?.lessonsById.has(lessonId))) {
        throw new TypeError('Invalid prerequisite "' + courseId + '" for course "' + course.id + '".');
      }
    }
  }
  return { courses, coursesById };
}
