import React, { useId, useState } from 'react';
import { ArrowRight, BookOpen, CircleHelp, HardDrive, NotebookPen } from 'lucide-react';
import { courseHref } from '../../catalog.js';
import { LessonText, LessonTextProvider } from '../../components/lesson/LessonText.jsx';
import FeedbackButton from '../../platform/FeedbackButton.jsx';
import { AssessmentForm } from '../Assessment.jsx';

const notesKey = 'fieldbook:landing:demo-notes';
const checkpoint = {
  questions: [{
    id: 'echo-distance',
    prompt: 'How far away is a reflector if its echo returns in 4 µs?',
    choices: ['About 300 m', 'About 600 m', 'About 1,200 m'],
    correct: 1,
    explanation: 'At about 300 metres per microsecond the wave travels 1,200 m in all. Half of that path is the trip out to the reflector.',
  }],
};

function readNotes() {
  try {
    return { text: localStorage.getItem(notesKey) ?? '', state: 'idle' };
  } catch {
    return { text: '', state: 'unavailable' };
  }
}

function LocalNotes() {
  const id = useId();
  const [{ text, state }, setNotes] = useState(readNotes);

  function updateNotes(event) {
    const text = event.target.value;
    try {
      if (text) localStorage.setItem(notesKey, text);
      else localStorage.removeItem(notesKey);
      setNotes({ text, state: text ? 'saved' : 'idle' });
    } catch {
      setNotes({ text, state: 'unavailable' });
    }
  }

  return (
    <div className="landing-notes">
      <h3><NotebookPen size={19} aria-hidden="true" /><label htmlFor={id}>Local notes</label></h3>
      <p id={id + '-hint'}>Use this scratchpad to jot down a calculation or a question.</p>
      <textarea id={id} rows={7} aria-describedby={id + '-hint'} placeholder="Try calculating the range for a 4 µs echo…"
        value={text} onChange={updateNotes} />
      <p className="landing-note-status" role="status"><HardDrive size={15} aria-hidden="true" />
        {state === 'unavailable' ? 'Browser storage is unavailable.'
          : state === 'saved' || text ? 'Saved locally in this browser' : 'Notes stay in this browser'}
      </p>
    </div>
  );
}

export default function LandingWorkspace({ course, lesson, platform }) {
  return (
    <section className="landing-workspace" id="workspace" tabIndex={-1} aria-labelledby="landing-workspace-heading">
      <div className="landing-container">
        <header className="landing-section-heading">
          <div>
            <p className="landing-eyebrow"><span /> Lesson workspace</p>
            <h2 id="landing-workspace-heading">Read, calculate, check.</h2>
            <p>Work through a short excerpt and keep your working beside it.</p>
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
            <div className="landing-checkpoint">
              <h4><CircleHelp size={17} aria-hidden="true" /> Checkpoint quiz</h4>
              <AssessmentForm course={course} assessment={checkpoint} />
            </div>
          </div>
          <LocalNotes />
        </div>
        {platform.accountId && platform.configuration?.feedbackEnabled && <div className="landing-workspace-feedback">
          <p>Curriculum feedback is published to GitHub Issues.</p>
          <FeedbackButton platform={platform} course={course} lesson={lesson} />
        </div>}
      </div>
    </section>
  );
}
