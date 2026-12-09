import React from 'react';
import { Activity, ArrowDownRight, ArrowRight, BookOpen, Boxes, CircleDot, Compass, FlaskConical, GitBranch, Sigma } from 'lucide-react';
import { courseHref } from '../../catalog.js';
import { resumeLesson } from '../../learning.js';
import FeedbackButton from '../../platform/FeedbackButton.jsx';
import { Banner } from '../../platform/learner/ui.jsx';
import { completedLessons } from '../navigation.jsx';
import ResumeCourses from '../ResumeCourses.jsx';
import { SiteBrand } from '../SiteHeader.jsx';
import LandingCatalog from './LandingCatalog.jsx';
import LandingLabs from './LandingLabs.jsx';
import LandingWorkspace from './LandingWorkspace.jsx';
import '../../styles/landing.css';
import '../../styles/landing-labs.css';

const repository = 'https://github.com/smartalex32/Fieldbook';
const methodology = [
  [Compass, 'Intuition', 'Build a visual mental model before reaching for notation.'],
  [Sigma, 'Foundations', 'Work through the math, its assumptions, and the cases where it breaks down.'],
  [FlaskConical, 'Interactive labs', 'Change a parameter and see how the results respond.'],
  [CircleDot, 'Applications & practice', 'Work through engineering examples and check your understanding with practice questions.'],
];

export function landingReadingHref({ courses, coursesById }, { progress, records }) {
  const course = coursesById.get('radar') ?? courses[0];
  const lesson = course && resumeLesson(course, completedLessons(progress, course.id), records[course.id]?.lastLesson);
  return lesson ? courseHref(course, lesson) : '#curriculum';
}

export default function Landing({ catalog, upcoming, platform, readingHref, theme, children }) {
  const { courses, coursesById, domains } = catalog;
  const { view: { progress, records, snapshot }, sessionUnavailable } = platform;
  const radar = coursesById.get('radar');
  const sample = radar?.lessonsById.get('how-an-echo-measures-distance');
  const stats = [
    [courses.length, 'Available courses', BookOpen],
    [courses.reduce((count, course) => count + Object.keys(course.labs ?? {}).length, 0), 'Interactive labs', Activity],
    [domains.length, 'Disciplines', Boxes],
  ];

  return (
    <div className="landing">
      <main id="main-content" tabIndex={-1}>
        {sessionUnavailable && <div className="site-container landing-session">
          <Banner title="Couldn’t verify your session" tone="warning"
            actions={<button className="button" type="button" onClick={platform.retry}>Retry</button>}>
            Your saved progress will be available when your session can be verified.
          </Banner>
        </div>}
        <div className="landing-hero">
          <div className="site-container landing-hero-inner">
            <section className="landing-intro" aria-labelledby="landing-title">
              <p className="landing-eyebrow"><span /> Illustrated engineering courses</p>
              <h1 id="landing-title">Learn engineering by <em>working the problem.</em></h1>
              <p className="landing-intro-copy">Fieldbook helps STEM professionals get started in unfamiliar disciplines.
                Explore illustrated lessons, work through mathematical explanations, and apply what you learn in browser labs and practice exercises.</p>
              <div className="landing-actions">
                <a className="button button-primary button-large" href="#curriculum">Browse curriculum <ArrowDownRight size={17} aria-hidden="true" /></a>
                <a className="button button-large" href={sample ? courseHref(radar, sample) : readingHref}>Try a lesson <ArrowRight size={17} aria-hidden="true" /></a>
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
        <div className="site-container landing-content">
          <ResumeCourses {...{ courses, progress, records, snapshot }} />
          <LandingCatalog {...{ catalog, upcoming, progress, records }} />
          {children}
        </div>
        <LandingWorkspace course={radar} lesson={sample} platform={platform} />
        <section className="site-container landing-methodology" id="methodology" tabIndex={-1} aria-labelledby="methodology-heading">
          <p className="landing-eyebrow"><span /> Methodology</p>
          <h2 id="methodology-heading">How you’ll learn</h2>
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
        <div className="site-container landing-footer-inner">
          <SiteBrand />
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
