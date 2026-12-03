import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Menu, Moon, Sun, UserRound, X } from 'lucide-react';
import { courseHref, progressKey } from '../catalog.js';
import Catalog from './Catalog.jsx';
import CourseSidebar from './CourseSidebar.jsx';
import Lesson from './Lesson.jsx';
import { completedLessons } from './navigation.jsx';

function loadProgress(catalog) {
  try {
    return catalog.readProgress(localStorage);
  } catch {
    return {};
  }
}

export default function App({ catalog }) {
  const { courses, resolveRoute } = catalog;
  const [route, setRoute] = useState(() => resolveRoute(window.location.hash));
  const [activeLessons, setActiveLessons] = useState(
    () => new Map(route.lesson ? [[route.course.id, route.lesson]] : []),
  );
  const [progress, setProgress] = useState(() => loadProgress(catalog));
  const { course, lesson } = route;
  const completed = course ? completedLessons(progress, course.id) : [];
  const Sources = course?.Sources;
  const [menu, setMenu] = useState(false);
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme);
  const menuButton = useRef(null);

  useEffect(() => {
    if (!menu) return;
    function handleEscape(event) {
      if (event.key !== 'Escape') return;
      setMenu(false);
      menuButton.current?.focus();
    }
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [menu]);
  useEffect(() => {
    function navigate() {
      const next = resolveRoute(window.location.hash);
      setRoute(next);
      if (next.lesson) {
        setActiveLessons(previous => new Map(previous).set(next.course.id, next.lesson));
      }
      setMenu(false);
      window.scrollTo({ top: 0, behavior: 'instant' });
      document.getElementById('main-content')?.focus({ preventScroll: true });
    }
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, [resolveRoute]);
  useEffect(() => {
    try {
      localStorage.setItem(progressKey, JSON.stringify(progress));
    } catch {
      // The current session still tracks completion when storage is unavailable.
    }
  }, [progress]);
  useEffect(() => {
    const title = lesson?.title ?? (course && course.title + ' Sources');
    document.title = title ? title + ' | Fieldbook' : 'Fieldbook';
  }, [course, lesson]);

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
    if (!menu) return;
    setMenu(false);
    document.getElementById('main-content')?.focus({ preventScroll: true });
  }

  return (
    <>
      <a
        className="skip-link"
        href="#main-content"
        onClick={event => {
          event.preventDefault();
          document.getElementById('main-content')?.focus();
        }}
      >
        Skip to content
      </a>
      <div className={'layout' + (menu ? ' menu-open' : '')}>
        <button
          type="button"
          className="menu-toggle button"
          ref={menuButton}
          aria-label={menu ? 'Close navigation' : 'Open navigation'}
          aria-controls="course-sidebar"
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X size={19} /> : <Menu size={19} />}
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
            <span className="theme-thumb" aria-hidden="true">{theme === 'dark' ? <Moon size={14} /> : <Sun size={14} />}</span>
          </button>
          <button type="button" className="account-button button" aria-label="Account" aria-disabled="true"><UserRound size={19} /></button>
        </div>
        {menu && <button type="button" aria-label="Close navigation" className="sidebar-backdrop" onClick={() => setMenu(false)} />}
        {course
          ? <CourseSidebar
              key={course.id}
              route={route}
              activeLesson={activeLessons.get(course.id)}
              completed={completed}
              menu={menu}
              onSelect={closeMenuOnSelect}
            />
          : <Catalog sidebar courses={courses} progress={progress} menu={menu} onSelect={closeMenuOnSelect} />}
        <main id="main-content" className="main" tabIndex={-1}>
          {route.page === 'catalog' && <Catalog courses={courses} progress={progress} />}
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
            />
          )}
        </main>
      </div>
    </>
  );
}
