import assert from 'node:assert/strict';
import test from 'node:test';
import { assessmentHref, courseHref, courseOverviewHref } from '../src/catalog.js';
import { catalog } from '../src/courses.js';

const disciplines = {
  'lidar-engineering-point-cloud-processing': 'signal-processing-sensing',
  'synthetic-aperture-radar-imaging': 'electromagnetics-photonics',
  'sonar-underwater-acoustics': 'signal-processing-sensing',
  'graph-theory-network-science': 'applied-mathematics',
  'messaging-protocols-event-driven-architecture': 'software-development',
};

test('Batch 15 courses take over their reserved listings in the published domains', () => {
  for (const [id, discipline] of Object.entries(disciplines)) {
    const course = catalog.coursesById.get(id);
    assert.ok(course, id);
    const domain = catalog.domainOf(course);
    assert.equal(domain.id, discipline);
    assert.equal(domain.courses.filter(item => item.id === id).length, 1);
    assert.equal(domain.planned.some(item => item.id === id), false);
    assert.equal(catalog.resolveRoute(courseOverviewHref(course)).course, course);
    assert.equal(catalog.resolveRoute(courseHref(course)).lesson, course.lessons[0]);
    for (const page of ['sources', 'reference']) {
      assert.equal(catalog.resolveRoute(courseHref(course) + '/' + page).page, page);
    }
  }
});

test('Batch 15 preparation links lead to distinct, previously published destinations', () => {
  for (const id of Object.keys(disciplines)) {
    const { overview } = catalog.coursesById.get(id);
    const external = overview.prerequisites.filter(item => item.courseId);
    assert.ok(external.length, id);
    const routes = [];
    for (const item of external) {
      assert.equal(Object.hasOwn(disciplines, item.courseId), false, id + ' prep requires another Batch 15 course');
      const target = catalog.coursesById.get(item.courseId);
      assert.ok(target, item.courseId);
      const lesson = item.lessonId && target.lessonsById.get(item.lessonId);
      if (item.lessonId) assert.ok(lesson, item.lessonId);
      const route = lesson ? courseHref(target, lesson) : courseOverviewHref(target);
      routes.push(route);
      assert.equal(catalog.resolveRoute(route).course, target);
    }
    assert.equal(new Set(routes).size, routes.length, id + ' repeats a preparation destination');
  }
});

test('Batch 15 media, practice and cumulative assessments have reachable indexed owners', () => {
  for (const id of Object.keys(disciplines)) {
    const course = catalog.coursesById.get(id);
    const lessonOrder = new Map(course.lessons.map((lesson, index) => [lesson.id, index]));
    for (const [index, lesson] of course.lessons.entries()) {
      for (const prerequisite of lesson.prerequisites ?? []) {
        assert.ok(lessonOrder.get(prerequisite) < index, lesson.id + ' requires ' + prerequisite);
      }
      if (!lesson.intro) {
        assert.ok(lesson.examples.length && lesson.questions.length && lesson.sources.length, lesson.id);
      }
    }
    for (const { units } of course.curriculum) {
      for (const { lessons, assessment } of units) {
        const [opening] = lessons;
        assert.equal(opening.intro, true, opening.id);
        assert.equal(opening.questions.length, 0, opening.id);
        const practice = lessons.find(lesson => !lesson.intro);
        assert.ok(practice?.prerequisites?.includes(opening.id), opening.id);
        assert.ok(assessment?.questions.length, opening.id);
        assert.equal(catalog.resolveRoute(assessmentHref(course, assessment)).assessment.id, assessment.id);
      }
    }
    assert.ok(course.lessons.some(lesson => lesson.knowledgeCheck), id);
    assert.ok(course.Illustration && course.lessons.some(lesson => lesson.illustration !== false), id);
    const placedLabs = new Set(course.lessons.flatMap(lesson => lesson.lab ? [lesson.lab] : []));
    assert.ok(placedLabs.size, id);
    assert.deepEqual(placedLabs, new Set(Object.keys(course.labs)), id);
    assert.ok(course.glossary.length && course.reference.sheet.length, id);
    assert.ok(course.capstone.task && course.capstone.criteria.length, id);
    assert.equal(catalog.resolveRoute(assessmentHref(course, course.capstone)).assessment.id, course.capstone.id);
  }
});
