import React, { Suspense, useState } from 'react';
import { Activity, RotateCcw } from 'lucide-react';
import { LessonText } from '../components/lesson/LessonText.jsx';

export default function LabCard({ lab: { title, Component }, theme, prompt, modelNote, options }) {
  const [revision, setRevision] = useState(0);
  return (
    <section className="experiment" aria-label={title}>
      <div className="experiment-heading">
        <div className="experiment-icon"><Activity size={19} /></div>
        <div><p className="eyebrow">Interactive lab</p><h2>{title}</h2></div>
        <button
          type="button"
          className="button lab-reset"
          aria-label="Reset lab parameters"
          onClick={() => setRevision(value => value + 1)}
        >
          <RotateCcw size={15} /> Reset
        </button>
      </div>
      <div className="experiment-body">
        {prompt && <p className="lab-prompt"><LessonText>{prompt}</LessonText></p>}
        <Suspense fallback={<p className="lab-loading" role="status">Loading lab…</p>}>
          <Component key={revision} {...options} theme={theme} />
        </Suspense>
        {modelNote && <p className="lab-model-note"><LessonText>{modelNote}</LessonText></p>}
      </div>
    </section>
  );
}
