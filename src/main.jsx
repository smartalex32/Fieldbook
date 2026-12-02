import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Activity, ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen,
  Check, ChevronDown, CircleHelp, FlaskConical, Layers3, Menu,
  Radar, RotateCcw, Search, X,
} from 'lucide-react';
import '@fontsource-variable/manrope';
import '@fontsource/ibm-plex-mono/400.css';
import './styles.css';
import { course } from './content/course.js';
import { applications } from './content/applications.js';
import { technology } from './content/technology.js';
import { labs } from './labs/registry.js';
const Sources = lazy(() => import('./Sources.jsx'));

const groups = [
  { id: 'foundations', title: 'Foundations', description: 'Volume I · Core principles', lessons: course.foundations },
  { id: 'advanced', title: 'Advanced techniques', description: 'Volume II · Applied engineering', lessons: course.advanced },
  { id: 'technology', title: 'Radar technology', description: 'Radartutorial · Devices and displays', lessons: technology },
  { id: 'applications', title: 'Civilian applications', description: 'Supplementary reading', lessons: applications },
];
const lessons = groups.flatMap(group => group.lessons.map(lesson => ({ ...lesson, group })));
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

function getLocation(hash = window.location.hash) {
  const id = hash.slice(1);
  if (id === 'sources') return { page: 'sources' };
  if (id === 'labs' || id.startsWith('lab/')) {
    const lab = id.slice(4);
    return { page: 'labs', lab: Object.hasOwn(labs, lab) ? lab : 'pulse' };
  }
  return { page: 'lesson', lesson: lessons.find(lesson => lesson.id === id) ?? lessons[0] };
}

function loadProgress() {
  try {
    const progress = JSON.parse(localStorage.getItem('radar-fieldbook-progress'));
    return Array.isArray(progress) ? progress : [];
  } catch {
    return [];
  }
}

function LinkToLesson({ lesson, active, completed, onSelect }) {
  return (
    <a className={['lesson-link', active && 'selected'].filter(Boolean).join(' ')}
       aria-current={active ? 'page' : undefined} href={'#' + lesson.id} onClick={onSelect}>
      <span className="lesson-marker" aria-hidden="true">
        {completed ? <Check size={12} /> : <span />}
      </span>
      <span>{lesson.title}</span>
    </a>
  );
}

function Sidebar({ route, completed, onSelect, menu }) {
  const [query, setQuery] = useState('');
  const [opened, setOpened] = useState({ [route.lesson?.group.id ?? 'foundations']: true });
  const term = normalizeSearch(query);
  const terms = term.split(' ');
  const results = useRef(null);
  const input = useRef(null);
  const matchesQuery = lesson => terms.every(word => searchIndex[lesson.id].includes(word));
  useEffect(() => {
    if (menu) input.current?.focus();
  }, [menu]);
  useEffect(() => {
    if (route.lesson) setOpened(previous => ({ ...previous, [route.lesson.group.id]: true }));
  }, [route.lesson?.group.id]);
  useEffect(() => {
    const container = results.current;
    const active = container?.querySelector('[aria-current="page"]');
    if (!active || !container.clientHeight) return;
    const list = active.parentElement;
    const viewport = list.getBoundingClientRect();
    const bounds = active.getBoundingClientRect();
    if (bounds.top < viewport.top || bounds.bottom > viewport.bottom) {
      list.scrollTop += bounds.top - viewport.top - 8;
    }
  }, [route.lesson?.id, opened, menu]);
  const completedCount = lessons.filter(lesson => completed.includes(lesson.id)).length;
  return (
    <aside className="sidebar" id="course-sidebar">
      <div className="sidebar-top">
        <h2>Curriculum</h2>
        <label className="search-box">
          <Search size={16} aria-hidden="true" />
          <input ref={input} aria-label="Search curriculum" type="search" placeholder="Find a concept…" value={query}
                 onChange={event => setQuery(event.target.value)} />
        </label>
      </div>
      <div className="sidebar-scroll" ref={results}>
        {groups.map(group => {
          const matches = group.lessons.filter(matchesQuery);
          if (!matches.length) return null;
          const expanded = Boolean(term || opened[group.id]);
          return (
            <section className="side-group" key={group.id}>
              <button type="button" aria-expanded={expanded} aria-controls={'group-' + group.id}
                      className="group-button" onClick={() => term ? setQuery('') :
                        setOpened(previous => ({ ...previous, [group.id]: !expanded }))}>
                <span>{group.title}<small>{group.description}</small></span>
                <ChevronDown size={16} aria-hidden="true" />
              </button>
              <div id={'group-' + group.id} hidden={!expanded}>
                {matches.map(lesson => (
                  <LinkToLesson lesson={lesson} key={lesson.id} active={route.lesson?.id === lesson.id}
                                completed={completed.includes(lesson.id)} onSelect={onSelect} />
                ))}
              </div>
            </section>
          );
        })}
        {term && !lessons.some(matchesQuery) && <p className="no-results">No matching concepts.</p>}
      </div>
      <div className="sidebar-progress">
        <div><span>Course progress</span><strong>{completedCount} / {lessons.length}</strong></div>
        <progress aria-label="Course progress" value={completedCount} max={lessons.length} />
      </div>
    </aside>
  );
}

function LabCard({ id }) {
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
        <Suspense fallback={<p className="lab-loading" role="status">Loading lab…</p>}>
          <Lab key={revision} />
        </Suspense>
      </div>
    </section>
  );
}

function Lesson({ lesson, completed, toggleComplete }) {
  const allIndex = lessons.findIndex(item => item.id === lesson.id);
  const previous = lessons[allIndex - 1];
  const next = lessons[allIndex + 1];
  const [section, setSection] = useState('experiment');
  const sections = [
    { id: 'experiment', name: 'Lab', icon: Activity },
    { id: 'concepts', name: 'Concepts', icon: Layers3 },
    { id: 'practice', name: 'Practice', icon: CircleHelp },
  ];
  function scrollToSection(id) {
    setSection(id);
    const target = document.getElementById(id);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
  return (
    <>
      <div className="lesson-breadcrumb"><BookOpen size={15} /> {lesson.group.title}
        <span aria-hidden="true">/</span> Lesson {lesson.group.lessons.findIndex(item => item.id === lesson.id) + 1} of {lesson.group.lessons.length}
      </div>
      <header className="page-heading">
        <h1>{lesson.title}</h1>
        <p>{lesson.summary}</p>
      </header>
      <nav className="lesson-tabs" aria-label="Lesson sections">
        {sections.map(({ id, name, icon: Icon }) => (
          <button type="button" className={section === id ? 'current' : ''} key={id}
                  onClick={() => scrollToSection(id)}><Icon size={16} />{name}</button>
        ))}
      </nav>
      <div id="experiment" tabIndex={-1} className="section-anchor"><LabCard id={lesson.lab} /></div>
      <section id="concepts" tabIndex={-1} className="content-section section-anchor">
        <h2>Concepts</h2>
        <div className="concept-list">
          {lesson.concepts.map(concept => (
            <article key={concept.title}><h3>{concept.title}</h3><p>{concept.text}</p></article>
          ))}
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

function LabLibrary({ id }) {
  function chooseLab(key) {
    window.location.hash = key === 'pulse' ? 'labs' : 'lab/' + key;
  }
  return (
    <>
      <div className="lesson-breadcrumb"><FlaskConical size={15} /> Labs</div>
      <header className="page-heading"><h1>Radar labs</h1><p>Explore the models alongside their assumptions. Adjust a parameter and watch the measurement change.</p></header>
      <div className="lab-picker" aria-label="Select a radar lab">
        {Object.entries(labTitles).map(([key, title]) => (
          <button key={key} type="button" className="button" aria-pressed={key === id} onClick={() => chooseLab(key)}>{title}</button>
        ))}
      </div>
      <label className="lab-picker-mobile">
        <span>Choose a lab</span>
        <select value={id} onChange={event => chooseLab(event.target.value)}>
          {Object.entries(labTitles).map(([key, title]) => <option value={key} key={key}>{title}</option>)}
        </select>
      </label>
      <LabCard key={id} id={id} />
      <section className="content-section">
        <h2>Related lessons</h2>
        <div className="related-lessons">{lessons.filter(lesson => lesson.lab === id).map(lesson => (
          <a key={lesson.id} href={'#' + lesson.id}>{lesson.title}<ArrowUpRight size={15} /></a>
        ))}</div>
      </section>
    </>
  );
}

function App() {
  const [route, setRoute] = useState(getLocation);
  const [activeLessonId, setActiveLessonId] = useState(() => getLocation().lesson?.id ?? lessons[0].id);
  const [completed, setCompleted] = useState(loadProgress);
  const [menu, setMenu] = useState(false);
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
    function navigate(event) {
      const previous = getLocation(new URL(event.oldURL).hash);
      const next = getLocation();
      setRoute(next);
      if (next.lesson) setActiveLessonId(next.lesson.id);
      setMenu(false);
      if (previous.page === 'labs' && next.page === 'labs') return;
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
    document.title = route.lesson ? route.lesson.title + ' | Radar Fieldbook' : (route.page === 'labs' ? 'Labs' : 'Sources') + ' | Radar Fieldbook';
  }, [route]);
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
        <nav aria-label="Main navigation" className="top-links">
          <a href={'#' + activeLessonId} aria-current={route.page === 'lesson' ? 'page' : undefined}><BookOpen size={16} />Course</a>
          <a href="#labs" aria-current={route.page === 'labs' ? 'page' : undefined}><FlaskConical size={16} />Labs</a>
          <a href="#sources" aria-current={route.page === 'sources' ? 'page' : undefined}><ArrowDownRight size={16} />Sources</a>
        </nav>
        <button type="button" className="menu-toggle button" ref={menuButton} aria-label={menu ? 'Close curriculum' : 'Open curriculum'}
                aria-controls="course-sidebar" aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X size={19} /> : <Menu size={19} />}</button>
      </header>
      <div className={'layout' + (menu ? ' menu-open' : '')}>
        {menu && <button type="button" aria-label="Close curriculum" className="sidebar-backdrop" onClick={() => setMenu(false)} />}
        <Sidebar route={route} completed={completed} menu={menu} onSelect={() => {
          if (!menu) return;
          setMenu(false);
          document.getElementById('main-content')?.focus({ preventScroll: true });
        }} />
        <main id="main-content" className="main" tabIndex={-1}>
          {route.page === 'labs' && <LabLibrary id={route.lab} />}
          {route.page === 'sources' && <Suspense fallback={<p role="status">Loading sources…</p>}><Sources /></Suspense>}
          {route.lesson && <Lesson key={route.lesson.id} lesson={route.lesson} completed={completed.includes(route.lesson.id)}
                                   toggleComplete={toggleComplete} />}
        </main>
      </div>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
