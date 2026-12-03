import React, { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Menu, Moon, Sun, UserRound, X } from 'lucide-react';
import { courseHref, progressKey } from '../catalog.js';
import { learningRecordKey, readLearningRecords } from '../learning.js';
import Assessment from './Assessment.jsx';
import { DomainPage, DomainSidebar, Home } from './Catalog.jsx';
import CourseOverview from './CourseOverview.jsx';
import CourseReference from './CourseReference.jsx';
import CourseSidebar from './CourseSidebar.jsx';
import Lesson from './Lesson.jsx';
import { completedLessons } from './navigation.jsx';

const compactLayout = '(max-width: 800px)';
const drawerControls = 'a[href], button:not(:disabled), input:not(:disabled)';

function loadProgress(catalog) {
  try {
    return catalog.readProgress(localStorage);
  } catch {
    return {};
  }
}

export default function App({ catalog }) {
  const { courses, coursesById, domains, domainOf, resolveRoute } = catalog;
  const routeHash = useRef(window.location.hash);
  const [route, setRoute] = useState(() => resolveRoute(routeHash.current));
  const [records, setRecords] = useState(() => {
    try {
      return readLearningRecords(localStorage, courses);
    } catch {
      return {};
    }
  });
  const [progress, setProgress] = useState(() => loadProgress(catalog));
  const { course, lesson, assessment } = route;
  const domain = course ? domainOf(course) : route.domain;
  const completed = course ? completedLessons(progress, course.id) : [];
  const record = course ? records[course.id] : undefined;
  const Sources = course?.Sources;
  const [menu, setMenu] = useState(false);
  const [compact, setCompact] = useState(() => window.matchMedia(compactLayout).matches);
  const drawerOpen = compact && menu;
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme);
  const menuButton = useRef(null);
  const closeButton = useRef(null);
  const drawer = useRef(null);

  useEffect(() => {
    const media = window.matchMedia(compactLayout);
    function handleLayout() {
      setCompact(media.matches);
      if (!media.matches) setMenu(false);
    }
    media.addEventListener('change', handleLayout);
    return () => media.removeEventListener('change', handleLayout);
  }, []);

  function dismissMenu() {
    setMenu(false);
    requestAnimationFrame(() => menuButton.current?.focus({ preventScroll: true }));
  }

  useLayoutEffect(() => {
    if (!drawerOpen) return;
    const panel = drawer.current;
    const viewport = window.visualViewport;

    function fitDrawer() {
      if (!viewport) return;
      panel.style.setProperty('--drawer-height', viewport.height + 'px');
      panel.style.setProperty('--drawer-top', viewport.offsetTop + 'px');
    }

    function handleKey(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        dismissMenu();
        return;
      }
      if (event.key !== 'Tab') return;
      const controls = [...panel.querySelectorAll(drawerControls)]
        .filter(control => control.getClientRects().length > 0);
      const first = controls[0];
      const last = controls.at(-1);
      if (event.shiftKey ? document.activeElement === first : document.activeElement === last) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    }

    fitDrawer();
    closeButton.current?.focus({ preventScroll: true });
    viewport?.addEventListener('resize', fitDrawer);
    viewport?.addEventListener('scroll', fitDrawer);
    panel.addEventListener('keydown', handleKey);
    return () => {
      viewport?.removeEventListener('resize', fitDrawer);
      viewport?.removeEventListener('scroll', fitDrawer);
      panel.removeEventListener('keydown', handleKey);
    };
  }, [drawerOpen]);

  useEffect(() => {
    const color = getComputedStyle(document.documentElement).getPropertyValue('--canvas').trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
  }, [theme]);

  function focusMain() {
    const previousFocus = document.activeElement;
    requestAnimationFrame(() => {
      const main = document.getElementById('main-content');
      const currentFocus = document.activeElement;
      if (currentFocus === previousFocus || !main?.contains(currentFocus)) {
        main?.focus({ preventScroll: true });
      }
    });
  }

  useEffect(() => {
    function navigate() {
      const hash = window.location.hash;
      if (routeHash.current === hash) return;
      routeHash.current = hash;
      setRoute(resolveRoute(hash));
      setMenu(false);
      window.scrollTo({ top: 0, behavior: 'instant' });
      focusMain();
    }
    window.addEventListener('hashchange', navigate);
    // A bookmark can change after the first render and before the listener is ready.
    navigate();
    return () => window.removeEventListener('hashchange', navigate);
  }, [resolveRoute]);
  useEffect(() => {
    if (!lesson) return;
    setRecords(previous => previous[course.id]?.lastLesson === lesson.id ? previous : {
      ...previous,
      [course.id]: { ...previous[course.id], lastLesson: lesson.id },
    });
  }, [course, lesson]);
  useEffect(() => {
    try {
      localStorage.setItem(learningRecordKey, JSON.stringify(records));
    } catch {
      // Learning records remain available during the session.
    }
  }, [records]);
  useEffect(() => {
    try {
      localStorage.setItem(progressKey, JSON.stringify(progress));
    } catch {
      // The current session still tracks completion when storage is unavailable.
    }
  }, [progress]);
  useEffect(() => {
    const suffix = { sources: ' Sources', reference: ' Reference' }[route.page] ?? '';
    const title = lesson?.title ?? assessment?.title ?? (course ? course.title + suffix : route.domain?.title);
    document.title = title ? title + ' | Fieldbook' : 'Fieldbook';
  }, [course, lesson, assessment, route.page, route.domain]);

  function saveScore(item, score) {
    setRecords(previous => {
      const entry = previous[course.id];
      return {
        ...previous,
        [course.id]: {
          ...entry,
          scores: { ...entry?.scores, [item.id]: { ...score, revision: item.revision ?? 1 } },
        },
      };
    });
  }

  function toggleTheme() {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('radar-fieldbook-theme', next);
    } catch {
      // The theme still applies for the current page.
    }
  }
  function toggleComplete() {
    setProgress(previous => {
      const entries = completedLessons(previous, course.id);
      return {
        ...previous,
        [course.id]: entries.includes(lesson.id) ? entries.filter(id => id !== lesson.id) : [...entries, lesson.id],
      };
    });
  }
  function closeMenuOnSelect() {
    if (!drawerOpen) return;
    setMenu(false);
    focusMain();
  }

  return (
    <>
      <a
        className="skip-link"
        inert={drawerOpen}
        href="#main-content"
        onClick={event => {
          event.preventDefault();
          document.getElementById('main-content')?.focus();
        }}
      >
        Skip to content
      </a>
      <div className={'layout' + (drawerOpen ? ' menu-open' : '')}>
        <div className="workspace-bar" inert={drawerOpen}>
          <button
            type="button"
            className="menu-toggle"
            ref={menuButton}
            aria-label="Open navigation"
            aria-controls="course-sidebar"
            aria-expanded={drawerOpen}
            onClick={() => setMenu(true)}
          >
            <Menu size={22} aria-hidden="true" />
          </button>
          <div className="workspace-controls">
            <button
              type="button"
              className="theme-toggle"
              role="switch"
              aria-label="Dark mode"
              aria-checked={theme === 'dark'}
              onClick={toggleTheme}
            >
              <span className="theme-track" aria-hidden="true">
                <span className="theme-thumb">{theme === 'dark' ? <Moon size={14} /> : <Sun size={14} />}</span>
              </span>
            </button>
            <button type="button" className="account-button" aria-label="Account" aria-disabled="true">
              <span className="account-icon" aria-hidden="true"><UserRound size={16} /></span>
            </button>
          </div>
        </div>
        <div className="sidebar-backdrop" aria-hidden="true" onClick={dismissMenu} />
        <div className="sidebar-drawer" ref={drawer}
          role={drawerOpen ? 'dialog' : undefined} aria-modal={drawerOpen || undefined}
          aria-label={drawerOpen ? (course ? 'Course navigation' : 'Domain navigation') : undefined}
          inert={compact && !drawerOpen}>
          <button type="button" className="drawer-close button" aria-label="Close navigation"
            ref={closeButton} onClick={dismissMenu}><X size={19} aria-hidden="true" /></button>
          {course
            ? <CourseSidebar
                key={course.id}
                route={route}
                domain={domain}
                activeLesson={course.lessonsById.get(record?.lastLesson)}
                completed={completed}
                menu={drawerOpen}
                onSelect={closeMenuOnSelect}
              />
            : <DomainSidebar domains={domains} activeDomain={domain} progress={progress} onSelect={closeMenuOnSelect} />}
        </div>
        <main id="main-content" className="main" tabIndex={-1} inert={drawerOpen}>
          {route.page === 'catalog' && <Home domains={domains} courses={courses} progress={progress} records={records} />}
          {route.page === 'domain' && <DomainPage key={domain.id} domain={domain} progress={progress} records={records} />}
          {route.page === 'overview' && <CourseOverview key={course.id} course={course} domain={domain} coursesById={coursesById}
            completed={completed} record={record} />}
          {route.page === 'reference' && <CourseReference key={course.id} course={course} />}
          {assessment && <Assessment key={course.id + '/' + assessment.id} course={course} assessment={assessment}
            score={record?.scores?.[assessment.id]} onScore={saveScore} />}
          {route.page === 'sources' && (
            <Suspense fallback={<p role="status">Loading sources…</p>}>
              <Sources />
            </Suspense>
          )}
          {lesson && (
            <Lesson
              key={courseHref(course, lesson)}
              course={course}
              lesson={lesson}
              initialSection={route.section}
              completed={completed.includes(lesson.id)}
              toggleComplete={toggleComplete}
              theme={theme}
              scores={record?.scores}
              onScore={saveScore}
            />
          )}
        </main>
      </div>
    </>
  );
}
