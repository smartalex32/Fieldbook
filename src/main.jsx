import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Activity, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen,
  Check, ChevronDown, CircleHelp, FileText, Layers3, Menu, Moon,
  Radar, RotateCcw, Search, Sun, X,
} from 'lucide-react';
import '@fontsource-variable/manrope';
import '@fontsource/ibm-plex-mono/400.css';
import './styles.css';
import { curriculum } from './content/curriculum.js';
import StaticIllustration from './StaticIllustration.jsx';
import { labs } from './labs/registry.js';
const Sources = lazy(() => import('./Sources.jsx'));

const lessons = curriculum.flatMap(group => group.units.flatMap(unit =>
  unit.lessons.map((lesson, index) => ({ ...lesson, group, unit, position: index + 1 })),
));
const lessonsById = new Map(lessons.map(lesson => [lesson.id, lesson]));
const labTitles = {
  pulse: 'Pulse and echo', range: 'Range and received power', doppler: 'Doppler sampling',
  array: 'Antenna pattern in 3D', chirp: 'Chirps and compression', propagation: 'Propagation geometry',
  detection: 'Thresholds and detection', tracking: 'Tracking a drifting buoy', imaging: 'Synthetic aperture',
  weather: 'Weather radar sweep', overview: 'The measurement chain',
  iq: 'I/Q and the rotating phasor', scopes: 'Compare radar displays',
  fmcw: 'FMCW beat frequency', cfar: 'CFAR in uneven clutter', matching: 'Transmission-line reflections', 'range-doppler': 'Range–Doppler map',
  pipeline: 'Latency and deadline budget', evidence: 'Rare events and validation', geometry: 'Slant range in 3D', ambiguity: 'Delay–Doppler ambiguity', gpr: 'Ground-penetrating radargram', 'micro-doppler': 'Micro-Doppler spectrogram',
};

function normalizeSearch(value) {
  return value.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

const searchIndex = Object.fromEntries(lessons.map(lesson => [
  lesson.id,
  normalizeSearch([
    lesson.title, lesson.summary, ...lesson.concepts.flatMap(({ title, text }) => [title, text]),
  ].join(' ')),
]));

function getLocation() {
  const id = window.location.hash.slice(1);
  if (id === 'sources') return { page: 'sources' };
  if (id === 'labs' || id.startsWith('lab/')) {
    const lesson = lessons.find(entry => entry.lab === (id === 'labs' ? 'pulse' : id.slice(4)));
    if (lesson) return { page: 'lesson', lesson, section: 'illustrations' };
  }
  return { page: 'lesson', lesson: lessonsById.get(id) ?? lessons[0] };
}

function loadProgress() {
  try {
    const progress = JSON.parse(localStorage.getItem('radar-fieldbook-progress'));
    return Array.isArray(progress) ? progress : [];
  } catch {
    return [];
  }
}

function LinkToLesson({ lesson, active, completed, onSelect, linkRef }) {
  return (
    <a className={['lesson-link', active && 'selected'].filter(Boolean).join(' ')}
       ref={linkRef} aria-current={active ? 'page' : undefined} href={'#' + lesson.id} onClick={onSelect}>
      <span className="lesson-marker" aria-hidden="true">
        {completed ? <Check size={12} /> : <span />}
      </span>
      <span>{lesson.title}</span>
    </a>
  );
}

function Sidebar({ route, activeLessonId, completed, onSelect, menu }) {
  const [query, setQuery] = useState('');
  const current = route.lesson ?? lessonsById.get(activeLessonId);
  const [opened, setOpened] = useState({ [current.group.id]: true, [current.unit.id]: true });
  const term = normalizeSearch(query);
  const terms = term.split(' ');
  const input = useRef(null);
  const sourcesLink = useRef(null);
  const activeLink = useRef(null);
  const matchesQuery = lesson => terms.every(word => searchIndex[lesson.id].includes(word));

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
  const completedCount = lessons.filter(lesson => completed.includes(lesson.id)).length;

  function toggle(id) {
    setOpened(previous => ({ ...previous, [id]: !previous[id] }));
  }

  function selectLesson() {
    setQuery('');
    onSelect();
  }

  return (
    <aside className="sidebar" id="course-sidebar">
      <nav className="sidebar-nav" aria-label="Fieldbook navigation">
        <a className="sidebar-nav-link" href={'#' + activeLessonId}
           aria-current={route.page === 'lesson' ? 'page' : undefined} onClick={onSelect}><BookOpen size={17} />Curriculum</a>
        <a className="sidebar-nav-link" href="#sources" ref={sourcesLink}
           aria-current={route.page === 'sources' ? 'page' : undefined} onClick={onSelect}><FileText size={17} />Sources</a>
      </nav>
      {route.page === 'lesson' && <>
        <div className="sidebar-top">
          <label className="search-box">
            <Search size={16} aria-hidden="true" />
            <input ref={input} aria-label="Search curriculum" type="search" placeholder="Find a concept…" value={query}
                   onChange={event => setQuery(event.target.value)} />
          </label>
        </div>
        <nav className="sidebar-scroll" aria-label="Course units">
          {curriculum.map(group => {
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
                            <LinkToLesson lesson={lesson} key={lesson.id} active={route.lesson.id === lesson.id}
                                          linkRef={route.lesson.id === lesson.id ? activeLink : undefined}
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
          {term && !lessons.some(matchesQuery) && <p className="no-results">No matching concepts.</p>}
        </nav>
      </>}
      <div className="sidebar-progress">
        <div><span>Course progress</span><strong>{completedCount} / {lessons.length}</strong></div>
        <progress aria-label="Course progress" value={completedCount} max={lessons.length} />
      </div>
    </aside>
  );
}

function LabCard({ id, theme, prompt, introductory }) {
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
          <Lab key={revision} theme={theme} introductory={introductory} />
        </Suspense>
      </div>
    </section>
  );
}

function Lesson({ lesson, initialSection, completed, toggleComplete, theme }) {
  const allIndex = lessons.findIndex(item => item.id === lesson.id);
  const previous = lessons[allIndex - 1];
  const next = lessons[allIndex + 1];
  const [section, setSection] = useState(initialSection ?? 'concepts');
  const sections = [
    { id: 'concepts', name: 'Concepts', icon: Layers3 },
    { id: 'illustrations', name: 'Illustrations', icon: Activity },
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
      <div className="lesson-breadcrumb"><BookOpen size={15} /> {lesson.group.title}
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
      <section id="illustrations" tabIndex={-1} className="content-section section-anchor">
        <h2>Illustrations</h2>
        <div className="illustration-list">
          <StaticIllustration lesson={lesson} />
          <LabCard id={lesson.lab} theme={theme} prompt={lesson.labPrompt} introductory={lesson.id === 'what-is-radar'} />
        </div>
      </section>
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
        {previous ? <a className="button" href={'#' + previous.id}><ArrowLeft size={16} />Previous</a> : <span />}
        <button type="button" className="button complete-button" aria-pressed={completed} onClick={toggleComplete}>
          <Check size={17} />{completed ? 'Completed' : 'Mark complete'}
        </button>
        {next && <a className="button button-primary" href={'#' + next.id}>Next lesson <ArrowRight size={16} /></a>}
      </footer>
    </>
  );
}

function App() {
  const [route, setRoute] = useState(getLocation);
  const [activeLessonId, setActiveLessonId] = useState(() => getLocation().lesson?.id ?? lessons[0].id);
  const [completed, setCompleted] = useState(loadProgress);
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
      if (next.lesson) setActiveLessonId(next.lesson.id);
      setMenu(false);
      window.scrollTo({ top: 0, behavior: 'instant' });
      document.getElementById('main-content')?.focus({ preventScroll: true });
    }
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem('radar-fieldbook-progress', JSON.stringify(completed));
    } catch {
      // The current session still tracks completion when storage is unavailable.
    }
  }, [completed]);
  useEffect(() => {
    document.title = (route.lesson?.title ?? 'Sources') + ' | Radar Fieldbook';
  }, [route]);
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
    const id = route.lesson.id;
    setCompleted(previous => previous.includes(id) ? previous.filter(entry => entry !== id) : [...previous, id]);
  }
  return (
    <>
      <a className="skip-link" href="#main-content" onClick={event => {
        event.preventDefault();
        document.getElementById('main-content')?.focus();
      }}>Skip to content</a>
      <header className="topbar">
        <a className="brand" href={'#' + lessons[0].id}><span className="brand-icon"><Radar size={24} /></span><span>Radar <strong>Fieldbook</strong></span></a>
        <span className="top-context">{route.lesson?.group.title ?? 'Sources'}</span>
        <button type="button" className="button theme-toggle" aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
                onClick={toggleTheme}>{theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          <span>{theme === 'light' ? 'Dark mode' : 'Light mode'}</span>
        </button>
        <button type="button" className="menu-toggle button" ref={menuButton} aria-label={menu ? 'Close curriculum' : 'Open curriculum'}
                aria-controls="course-sidebar" aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X size={19} /> : <Menu size={19} />}</button>
      </header>
      <div className={'layout' + (menu ? ' menu-open' : '')}>
        {menu && <button type="button" aria-label="Close curriculum" className="sidebar-backdrop" onClick={() => setMenu(false)} />}
        <Sidebar route={route} activeLessonId={activeLessonId} completed={completed} menu={menu} onSelect={() => {
          if (!menu) return;
          setMenu(false);
          document.getElementById('main-content')?.focus({ preventScroll: true });
        }} />
        <main id="main-content" className="main" tabIndex={-1}>
          {route.page === 'sources' && <Suspense fallback={<p role="status">Loading sources…</p>}><Sources /></Suspense>}
          {route.lesson && <Lesson key={route.lesson.id} lesson={route.lesson} initialSection={route.section} completed={completed.includes(route.lesson.id)}
                                   toggleComplete={toggleComplete} theme={theme} />}
        </main>
      </div>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
