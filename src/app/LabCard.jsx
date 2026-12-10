import React, { Suspense, useState } from 'react';
import { Activity, RotateCcw } from 'lucide-react';
import { LessonText } from '../components/lesson/LessonText.jsx';
import LoadBoundary from './LoadBoundary.js';

export default function LabCard({ lab: { title, Component }, theme, prompt, modelNote, options }) {
  const [revision, setRevision] = useState(0);
  const [failed, setFailed] = useState(false);
  return (
    <section className="experiment" aria-label={title}>
      <div className="experiment-heading">
        <div className="experiment-icon"><Activity size={19} /></div>
        <div><p className="eyebrow">Interactive lab</p><h2>{title}</h2></div>
        <button
          type="button"
          className="button lab-reset"
          aria-label="Reset lab parameters"
          disabled={failed}
          onClick={() => setRevision(value => value + 1)}
        >
          <RotateCcw size={15} /> Reset
        </button>
      </div>
      <div className="experiment-body">
        {prompt && <p className="lab-prompt"><LessonText>{prompt}</LessonText></p>}
        <LoadBoundary onFailure={() => setFailed(true)} fallback={
          <div className="lab-load-error">
            <p role="alert">This lab could not load.</p>
            <button className="button" type="button" onClick={() => window.location.reload()}>Reload lesson</button>
          </div>
        }>
          <Suspense fallback={<p className="lab-loading" role="status">Loading lab…</p>}>
            <Component key={revision} {...options} theme={theme} />
          </Suspense>
        </LoadBoundary>
        {modelNote && <p className="lab-model-note"><LessonText>{modelNote}</LessonText></p>}
      </div>
    </section>
  );
}
