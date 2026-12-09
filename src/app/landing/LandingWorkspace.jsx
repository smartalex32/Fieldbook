import React from 'react';
import { ArrowRight, BookOpen, CircleHelp } from 'lucide-react';
import { courseHref } from '../../catalog.js';
import { LessonText, LessonTextProvider } from '../../components/lesson/LessonText.jsx';
import { AssessmentForm } from '../Assessment.jsx';

const checkpoint = {
  questions: [{
    id: 'echo-distance',
    prompt: 'How far away is a reflector if its echo returns in 4 µs?',
    choices: ['About 300 m', 'About 600 m', 'About 1,200 m'],
    correct: 1,
    explanation: 'At about 300 metres per microsecond the wave travels 1,200 m in all. Half of that path is the trip out to the reflector.',
  }],
};

export default function LandingWorkspace({ course, lesson }) {
  return (
    <section className="landing-workspace" id="workspace" tabIndex={-1} aria-labelledby="landing-workspace-heading">
      <div className="site-container">
        <header className="landing-section-heading">
          <div>
            <p className="landing-eyebrow"><span /> Lesson preview</p>
            <h2 id="landing-workspace-heading">Read, calculate, check.</h2>
            <p>Try a short radar example and answer a sample knowledge check.</p>
          </div>
          {lesson && <a className="landing-text-link" href={courseHref(course, lesson)}>Open full lesson <ArrowRight size={16} aria-hidden="true" /></a>}
        </header>
        <div className="landing-workspace-frame">
          <div className="landing-workspace-reading">
            {lesson && <>
              <p className="landing-workspace-path"><BookOpen size={15} aria-hidden="true" />
                <span>{course.title} / {lesson.group.title} / {lesson.unit.title}</span>
              </p>
              <h3>{lesson.title}</h3>
            </>}
            <LessonTextProvider lesson={lesson}>
              <p><LessonText>{String.raw`A pulse travels to a reflector and back. If the transmitter and receiver share a location, \(R = c\tau / 2\). Here \(R\) is the one-way range, \(c\) is the speed of the wave and \(\tau\) is the round-trip delay.`}</LessonText></p>
            </LessonTextProvider>
          </div>
          <div className="landing-checkpoint">
            <h4><CircleHelp size={17} aria-hidden="true" /> Sample knowledge check</h4>
            <AssessmentForm course={course} assessment={checkpoint} />
          </div>
        </div>
      </div>
    </section>
  );
}
