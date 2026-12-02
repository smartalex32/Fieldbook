import React, { Suspense, useEffect, useId, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Activity, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen,
  Check, ChevronDown, CircleHelp, FileText, Layers3, Menu, Moon,
  RotateCcw, Search, Sun, UserRound, X,
} from 'lucide-react';
import '@fontsource-variable/manrope';
import '@fontsource/ibm-plex-mono/400.css';
import './styles.css';
import { courses, courseHref, normalizeSearch, progressKey, readProgress, resolveRoute } from './courses.js';
import fieldbookIcon from './assets/fieldbook.svg';
import { labs, labTitles } from './labs/registry.js';

function getLocation() {
  return resolveRoute(window.location.hash);
}

function loadProgress() {
  try {
    return readProgress(localStorage);
  } catch {
    return {};
  }
}

function CourseProgress({ course, completed, context }) {
  const count = completed.length;
  const counter = <strong>{count} / {course.lessons.length}</strong>;
  const bar = <progress aria-label={course.title + ' progress'} value={count} max={course.lessons.length} />;
  if (context === 'compact') return <span className="compact-progress">{bar}{counter}</span>;

  return (
    <>
      <div className="course-progress-label">
        <span>{context === 'course' ? 'Course progress' : 'Lessons completed'}</span>
        {counter}
      </div>
      {bar}
    </>
  );
}

function SidebarBrand({ onSelect }) {
  return (
    <a className="brand" href="#courses" onClick={onSelect}>
      <img className="brand-icon" src={fieldbookIcon} alt="" width="34" height="34" />
      <span>Fieldbook</span>
    </a>
  );
}

function CourseEntry({ course, completed, onSelect, showSummary = false }) {
  const id = useId();
  return (
    <a href={courseHref(course)} className={showSummary ? 'course-entry' : 'course-entry course-entry-compact'} aria-labelledby={id} onClick={onSelect}>
      <span className="course-entry-heading">
        <span id={id}>{course.title}</span>{showSummary && <ArrowRight size={16} aria-hidden="true" />}
      </span>
      {showSummary && <p>{course.summary}</p>}
      <CourseProgress course={course} completed={completed} context={showSummary ? undefined : 'compact'} />
    </a>
  );
}

function Catalog({ progress, sidebar = false, menu, onSelect }) {
  const firstLink = useRef(null);
  useEffect(() => {
    if (sidebar && menu) firstLink.current?.querySelector('a')?.focus();
  }, [sidebar, menu]);
  const entries = courses.map((course, index) => (
    <li key={course.id} ref={index === 0 ? firstLink : undefined}>
      <CourseEntry course={course} completed={progress[course.id] ?? []} showSummary={!sidebar} onSelect={onSelect} />
    </li>
  ));
  return sidebar ? (
    <aside className="sidebar" id="course-sidebar">
      <SidebarBrand onSelect={onSelect} />
      <div className="sidebar-top"><h2>Courses</h2></div>
      <nav className="sidebar-scroll" aria-label="Courses"><ul className="course-list">{entries}</ul></nav>
    </aside>
  ) : (
    <>
      <header className="page-heading">
        <h1>Courses</h1>
        <p>Explore illustrated lessons with interactive labs and practice.</p>
      </header>
      <ul className="course-list catalog-grid">{entries}</ul>
    </>
  );
}

function LinkToLesson({ course, lesson, active, completed, onSelect, linkRef }) {
  return (
    <a className={['lesson-link', active && 'selected'].filter(Boolean).join(' ')}
       ref={linkRef} aria-current={active ? 'page' : undefined} href={courseHref(course, lesson)} onClick={onSelect}>
      <span className="lesson-marker" aria-hidden="true">
        {completed ? <Check size={12} /> : <span />}
      </span>
      <span>{lesson.title}</span>
    </a>
  );
}

function CourseSidebar({ route, activeLesson, completed, onSelect, menu }) {
  const [query, setQuery] = useState('');
  const { course } = route;
  const current = route.lesson ?? activeLesson ?? course.lessons[0];
  const [opened, setOpened] = useState({ [current.group.id]: true, [current.unit.id]: true });
  const term = normalizeSearch(query);
  const terms = term.split(' ');
  const input = useRef(null);
  const sourcesLink = useRef(null);
  const activeLink = useRef(null);
  const matchesQuery = lesson => terms.every(word => course.lessonsById.get(lesson.id).searchText.includes(word));

  useEffect(() => {
    if (menu) (route.page === 'sources' ? sourcesLink : input).current?.focus();
  }, [menu, route.page]);
  useEffect(() => {
    setOpened(previous => ({ ...previous, [current.group.id]: true, [current.unit.id]: true }));
  }, [current.group.id, current.unit.id]);
  useEffect(() => {
    const active = activeLink.current;
    const scroll = active?.closest('.sidebar-scroll');
    if (!scroll?.clientHeight) return;
    const target = active.getBoundingClientRect();
    const viewport = scroll.getBoundingClientRect();
    if (target.top < viewport.top || target.bottom > viewport.bottom) {
      scroll.scrollTop += target.top - viewport.top - 16;
    }
  }, [current.id, opened, menu]);

  function toggle(id) {
    setOpened(previous => ({ ...previous, [id]: !previous[id] }));
  }

  function selectLesson() {
    setQuery('');
    onSelect();
  }

  return (
    <aside className="sidebar" id="course-sidebar">
      <SidebarBrand onSelect={onSelect} />
      <div className="sidebar-top course-sidebar-header">
        <a className="course-back" href="#courses" onClick={onSelect}><ArrowLeft size={16} />Back to Courses</a>
        <h2>{course.title}</h2>
      </div>
      <div className="sidebar-top">
        <label className="search-box">
          <Search size={16} aria-hidden="true" />
          <input ref={input} aria-label="Search curriculum" type="search" placeholder="Find a concept…" value={query}
                 onChange={event => setQuery(event.target.value)} />
        </label>
      </div>
      <nav className="sidebar-scroll" aria-label="Course units">
        {course.curriculum.map(group => {
          const units = group.units.map(unit => ({ ...unit, matches: unit.lessons.filter(matchesQuery) }))
            .filter(unit => unit.matches.length);
          if (!units.length) return null;
          const expanded = Boolean(term || opened[group.id]);
          return (
            <section className="side-group" key={group.id}>
              <button type="button" aria-expanded={expanded} aria-controls={'group-' + group.id}
                      className="group-button" disabled={Boolean(term)} onClick={() => toggle(group.id)}>
                <span>{group.title}<small>{group.description}</small></span>
                <ChevronDown size={16} aria-hidden="true" />
              </button>
              <div className="unit-list" id={'group-' + group.id} hidden={!expanded}>
                {units.map(unit => {
                  const unitExpanded = Boolean(term || opened[unit.id]);
                  return (
                    <div className="side-unit" key={unit.id}>
                      <button type="button" className="unit-button" aria-controls={'unit-' + unit.id}
                              aria-expanded={unitExpanded} disabled={Boolean(term)} onClick={() => toggle(unit.id)}>
                        <span>{unit.title}</span><ChevronDown size={14} aria-hidden="true" />
                      </button>
                      <div className="unit-lessons" id={'unit-' + unit.id} hidden={!unitExpanded}>
                        {unit.matches.map(lesson => (
                          <LinkToLesson course={course} lesson={lesson} key={lesson.id} active={route.lesson?.id === lesson.id}
                                        linkRef={route.lesson?.id === lesson.id ? activeLink : undefined}
                                        completed={completed.includes(lesson.id)} onSelect={selectLesson} />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
        {term && !course.lessons.some(matchesQuery) && <p className="no-results">No matching concepts.</p>}
      </nav>
      <div className="sidebar-footer">
        {course.Sources && (
          <a className="sidebar-sources" href={courseHref(course) + '/sources'} ref={sourcesLink}
             aria-current={route.page === 'sources' ? 'page' : undefined} onClick={onSelect}>
            <FileText size={17} />Sources
          </a>
        )}
        <div className="sidebar-progress">
          <CourseProgress course={course} completed={completed} context="course" />
        </div>
      </div>
    </aside>
  );
}

function LabCard({ id, theme, prompt, options }) {
  const Lab = labs[id];
  const [revision, setRevision] = useState(0);
  return (
    <section className="experiment" aria-label={labTitles[id]}>
      <div className="experiment-heading">
        <div className="experiment-icon"><Activity size={19} /></div>
        <div><p className="eyebrow">Interactive lab</p><h2>{labTitles[id]}</h2></div>
        <button type="button" className="button lab-reset" aria-label="Reset lab parameters"
                onClick={() => setRevision(value => value + 1)}><RotateCcw size={15} /> Reset</button>
      </div>
      <div className="experiment-body">
        {prompt && <p className="lab-prompt">{prompt}</p>}
        <Suspense fallback={<p className="lab-loading" role="status">Loading lab…</p>}>
          <Lab key={revision} {...options} theme={theme} />
        </Suspense>
      </div>
    </section>
  );
}

function Lesson({ course, lesson, initialSection, completed, toggleComplete, theme }) {
  const { Illustration, lessons } = course;
  const hasIllustrations = Boolean(Illustration || lesson.lab);
  const allIndex = lessons.findIndex(item => item.id === lesson.id);
  const previous = lessons[allIndex - 1];
  const next = lessons[allIndex + 1];
  const [section, setSection] = useState(initialSection ?? 'concepts');
  const sections = [
    { id: 'concepts', name: 'Concepts', icon: Layers3 },
    ...(hasIllustrations ? [{ id: 'illustrations', name: 'Illustrations', icon: Activity }] : []),
    { id: 'practice', name: 'Practice', icon: CircleHelp },
  ];
  useEffect(() => {
    setSection(initialSection ?? 'concepts');
    if (initialSection) document.getElementById(initialSection)?.scrollIntoView();
  }, [initialSection]);
  function scrollToSection(id) {
    setSection(id);
    const target = document.getElementById(id);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
  return (
    <>
      <div className="lesson-breadcrumb"><BookOpen size={15} /> {course.title}
        <span aria-hidden="true">/</span> {lesson.group.title}
        <span aria-hidden="true">/</span> {lesson.unit.title}
        <span aria-hidden="true">/</span> Lesson {lesson.position} of {lesson.unit.lessons.length}
      </div>
      <header className="page-heading">
        <h1>{lesson.title}</h1>
        <p>{lesson.summary}</p>
      </header>
      <nav className="lesson-tabs" aria-label="Lesson sections">
        {sections.map(({ id, name, icon: Icon }) => (
          <button type="button" className={section === id ? 'current' : ''} aria-current={section === id ? 'location' : undefined} key={id}
                  onClick={() => scrollToSection(id)}><Icon size={16} />{name}</button>
        ))}
      </nav>
      <section id="concepts" tabIndex={-1} className="content-section section-anchor">
        <h2>Concepts &amp; definitions</h2>
        <div className="concept-list">
          {lesson.concepts.map(concept => (
            <article key={concept.title}><h3>{concept.title}</h3><p>{concept.text}</p></article>
          ))}
        </div>
      </section>
      {hasIllustrations && <section id="illustrations" tabIndex={-1} className="content-section section-anchor">
        <h2>Illustrations</h2>
        <div className="illustration-list">
          {Illustration && <Suspense fallback={null}><Illustration lesson={lesson} /></Suspense>}
          {lesson.lab && <LabCard id={lesson.lab} theme={theme} prompt={lesson.labPrompt} options={lesson.labOptions} />}
        </div>
      </section>}
      <section id="practice" tabIndex={-1} className="content-section section-anchor">
        <h2>Practice</h2>
        {lesson.questions.map(question => (
          <details className="practice-question" key={question.prompt}>
            <summary>
              <CircleHelp size={19} /><span>{question.prompt}</span>
              <span className="reveal"><span className="show-answer">Reveal answer</span><span className="hide-answer">Hide answer</span><ChevronDown size={16} /></span>
            </summary>
            <p>{question.answer}</p>
          </details>
        ))}
      </section>
      <section className="lesson-references" aria-label="Lesson references">
        <h2>References</h2>
        <ul>{lesson.sources.map(({ label, url }) => <li key={label}>{url ? <a href={url}>{label} <ArrowUpRight size={13} /></a> : label}</li>)}</ul>
      </section>
      <footer className="lesson-navigation">
        {previous ? <a className="button" href={courseHref(course, previous)}><ArrowLeft size={16} />Previous</a> : <span />}
        <button type="button" className="button complete-button" aria-pressed={completed} onClick={toggleComplete}>
          <Check size={17} />{completed ? 'Completed' : 'Mark complete'}
        </button>
        {next && <a className="button button-primary" href={courseHref(course, next)}>Next lesson <ArrowRight size={16} /></a>}
      </footer>
    </>
  );
}

function App() {
  const [route, setRoute] = useState(getLocation);
  const [activeLessons, setActiveLessons] = useState(() => route.lesson ? { [route.course.id]: route.lesson } : {});
  const [progress, setProgress] = useState(loadProgress);
  const { course, lesson } = route;
  const completed = progress[course?.id] ?? [];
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
      const next = getLocation();
      setRoute(next);
      if (next.lesson) setActiveLessons(previous => ({ ...previous, [next.course.id]: next.lesson }));
      setMenu(false);
      window.scrollTo({ top: 0, behavior: 'instant' });
      document.getElementById('main-content')?.focus({ preventScroll: true });
    }
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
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
      const entries = previous[course.id] ?? [];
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
      <a className="skip-link" href="#main-content" onClick={event => {
        event.preventDefault();
        document.getElementById('main-content')?.focus();
      }}>Skip to content</a>
      <div className={'layout' + (menu ? ' menu-open' : '')}>
        <button type="button" className="menu-toggle button" ref={menuButton} aria-label={menu ? 'Close navigation' : 'Open navigation'}
                aria-controls="course-sidebar" aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X size={19} /> : <Menu size={19} />}</button>
        <div className="workspace-controls">
          <button type="button" className="theme-toggle" role="switch" aria-label="Dark mode"
                  aria-checked={theme === 'dark'} onClick={toggleTheme}>
            <span className="theme-thumb" aria-hidden="true">{theme === 'dark' ? <Moon size={14} /> : <Sun size={14} />}</span>
          </button>
          <button type="button" className="account-button button" aria-label="Account" aria-disabled="true"><UserRound size={19} /></button>
        </div>
        {menu && <button type="button" aria-label="Close navigation" className="sidebar-backdrop" onClick={() => setMenu(false)} />}
        {course
          ? <CourseSidebar key={course.id} route={route} activeLesson={activeLessons[course.id]} completed={completed}
                           menu={menu} onSelect={closeMenuOnSelect} />
          : <Catalog sidebar progress={progress} menu={menu} onSelect={closeMenuOnSelect} />}
        <main id="main-content" className="main" tabIndex={-1}>
          {route.page === 'catalog' && <Catalog progress={progress} />}
          {route.page === 'sources' && <Suspense fallback={<p role="status">Loading sources…</p>}><Sources /></Suspense>}
          {lesson && <Lesson key={courseHref(course, lesson)} course={course} lesson={lesson} initialSection={route.section}
                             completed={completed.includes(lesson.id)} toggleComplete={toggleComplete} theme={theme} />}
        </main>
      </div>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
