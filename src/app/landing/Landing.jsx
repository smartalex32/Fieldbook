import React, { useLayoutEffect, useRef } from 'react';
import { Activity, ArrowDownRight, ArrowRight, BookOpen, Boxes, CircleDot, Compass, FlaskConical, GitBranch, Moon, Sigma, Sun } from 'lucide-react';
import { courseHref } from '../../catalog.js';
import { resumeLesson } from '../../learning.js';
import { AccountControl } from '../../platform/account/index.jsx';
import FeedbackButton from '../../platform/FeedbackButton.jsx';
import { Banner } from '../../platform/learner/ui.jsx';
import { completedLessons } from '../navigation.jsx';
import ResumeCourses from '../ResumeCourses.jsx';
import LandingCatalog from './LandingCatalog.jsx';
import LandingLabs from './LandingLabs.jsx';
import LandingWorkspace from './LandingWorkspace.jsx';
import { landingSections } from './sections.js';
import '../../styles/landing.css';
import '../../styles/landing-labs.css';

const repository = 'https://github.com/smartalex32/Fieldbook';
const methodology = [
  [Compass, 'Intuition', 'Build a visual mental model before reaching for notation.'],
  [Sigma, 'Foundations', 'Work through the math, its assumptions, and the cases where it breaks down.'],
  [FlaskConical, 'Interactive lab', 'Change a parameter and read the result in the plot and telemetry.'],
  [CircleDot, 'Case study & checkpoints', 'Apply the model to an engineering problem and check your understanding.'],
];

function LandingBrand() {
  return (
    <a className="landing-brand" href="#">
      <span className="landing-brand-icon"><BookOpen size={20} aria-hidden="true" /></span>
      <strong>Fieldbook</strong>
      <span className="landing-domain">fieldbooks.dev</span>
    </a>
  );
}

function LandingNavigation({ platform, hash, theme, setThemePreference, readingHref }) {
  const dark = theme === 'dark';
  const header = useRef(null);
  useLayoutEffect(() => {
    const root = document.documentElement;
    const navbar = header.current;
    function measure() {
      root.style.setProperty('--landing-nav-offset', navbar.offsetHeight + 'px');
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(navbar);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--landing-nav-offset');
    };
  }, []);
  return (
    <header className="landing-navbar" ref={header}>
      <div className="landing-container landing-navbar-inner">
        <LandingBrand />
        <div className="landing-navbar-actions">
          <button type="button" className="landing-theme" role="switch" aria-label="Dark mode"
            aria-checked={dark} onClick={() => setThemePreference(dark ? 'light' : 'dark')}>
            {dark ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}
            <span aria-hidden="true">{dark ? 'Blueprint Dark' : 'Field Paper'}</span>
          </button>
          <AccountControl platform={platform} hash={hash} />
          <a className="landing-button landing-button-primary landing-navbar-cta" href={platform.profile ? '#learning' : readingHref}>
            {platform.profile ? 'My learning' : 'Start reading'} <ArrowRight size={15} aria-hidden="true" />
          </a>
        </div>
        <nav className="landing-navbar-links" aria-label="Landing page">
          {landingSections.map(([id, label]) => (
            <a key={id} href={'#' + id} aria-current={hash === '#' + id ? 'location' : undefined}>{label}</a>
          ))}
        </nav>
      </div>
    </header>
  );
}

export default function Landing({ catalog, upcoming, platform, hash, theme, setThemePreference, children }) {
  const { courses, coursesById, domains } = catalog;
  const { view: { progress, records, snapshot }, sessionUnavailable } = platform;
  const radar = coursesById.get('radar');
  const sample = radar?.lessonsById.get('how-an-echo-measures-distance');
  const readingCourse = radar ?? courses[0];
  const readingLesson = readingCourse && resumeLesson(
    readingCourse, completedLessons(progress, readingCourse.id), records[readingCourse.id]?.lastLesson,
  );
  const readingHref = readingLesson ? courseHref(readingCourse, readingLesson) : '#curriculum';
  const stats = [
    [courses.length, 'Monographs', BookOpen],
    [courses.reduce((count, course) => count + Object.keys(course.labs ?? {}).length, 0), 'Interactive labs', Activity],
    [domains.length, 'Disciplines', Boxes],
  ];

  return (
    <div className="landing">
      <LandingNavigation {...{ platform, hash, theme, setThemePreference, readingHref }} />
      <main id="main-content" tabIndex={-1}>
        {sessionUnavailable && <div className="landing-container landing-session">
          <Banner title="Couldn’t verify your session" tone="warning"
            actions={<button className="button" type="button" onClick={platform.retry}>Retry</button>}>
            Your saved progress will be available when your session can be verified.
          </Banner>
        </div>}
        <div className="landing-hero">
          <div className="landing-container landing-hero-inner">
            <section className="landing-intro" aria-labelledby="landing-title">
              <p className="landing-eyebrow"><span /> Illustrated engineering monographs</p>
              <h1 id="landing-title">Learn engineering by <em>working the problem.</em></h1>
              <p className="landing-intro-copy">Fieldbook gives STEM professionals a way into unfamiliar disciplines.
                Start with the intuition, work through the math, then test it in a browser lab and an engineering case study.</p>
              <div className="landing-actions">
                <a className="landing-button landing-button-primary" href="#curriculum">Browse curriculum <ArrowDownRight size={17} aria-hidden="true" /></a>
                <a className="landing-button landing-button-secondary" href={sample ? courseHref(radar, sample) : readingHref}>Try a lesson <ArrowRight size={17} aria-hidden="true" /></a>
              </div>
              <dl className="landing-stats">
                {stats.map(([value, label, Icon]) => (
                  <div key={label}>
                    <dt><Icon size={14} aria-hidden="true" />{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
            <LandingLabs radar={radar} ai={coursesById.get('ai-ml')} />
          </div>
        </div>
        <div className="landing-container landing-content">
          <ResumeCourses {...{ courses, progress, records, snapshot }} />
          <LandingCatalog {...{ catalog, upcoming, progress, records }} />
          {children}
        </div>
        <LandingWorkspace course={radar} lesson={sample} platform={platform} />
        <section className="landing-container landing-methodology" id="methodology" tabIndex={-1} aria-labelledby="methodology-heading">
          <p className="landing-eyebrow"><span /> Methodology</p>
          <h2 id="methodology-heading">How a Fieldbook works</h2>
          <ol>
            {methodology.map(([Icon, title, description], index) => (
              <li key={title}>
                <div className="landing-method-mark"><Icon size={23} aria-hidden="true" /><span aria-hidden="true">0{index + 1}</span></div>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>
      <footer className="landing-footer">
        <div className="landing-container landing-footer-inner">
          <LandingBrand />
          <nav aria-label="Footer">
            <a href="#curriculum">Curriculum</a>
            <a href={repository}><GitBranch size={15} aria-hidden="true" />GitHub</a>
            <a href={repository + '/issues'}>Issues</a>
          </nav>
          <FeedbackButton platform={platform} />
          <span className="landing-theme-label">{theme === 'dark' ? 'Blueprint Dark' : 'Field Paper'}</span>
        </div>
      </footer>
    </div>
  );
}
