import React, { useId, useState } from 'react';
import { ArrowUpRight, Flag, Plus } from 'lucide-react';
import { feedbackLimits } from '../../shared/contracts/feedback.ts';
import { AccountDialog, Banner } from './account/feedback.jsx';
import { accountError } from './account/session.js';

const feedbackCopy = {
  'course-request': {
    title: 'Request a course',
    summaryLabel: 'Proposed course title',
    detailsHint: 'What would you like to learn in this course?',
    Icon: Plus,
  },
  'course-topic': {
    title: 'Suggest a lesson or topic',
    summaryLabel: 'Proposed lesson or topic',
    detailsHint: 'What should this lesson or topic cover?',
    Icon: Plus,
  },
  'lesson-error': {
    title: 'Report an error',
    summaryLabel: 'Error summary',
    detailsHint: 'Where is the error, and what should it say or do?',
    Icon: Flag,
  },
};

function FeedbackDialog({ api, accountId, target, contextTitle, close }) {
  const { title, summaryLabel, detailsHint } = feedbackCopy[target.kind];
  const id = useId();
  const summaryId = id + '-summary';
  const commentId = id + '-comment';
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    const summary = form.get('summary').trim();
    const comment = form.get('comment').trim();
    if (!summary || !comment) {
      setError('Enter a title and some details.');
      return;
    }
    setError('');
    setPending(true);
    try {
      setResult(await api.request('/api/me/feedback', {
        method: 'POST', body: { ...target, summary, comment }, accountId,
      }));
    } catch (failure) {
      setError(accountError(failure, failure.status
        ? failure.message : 'Couldn’t send your feedback. Check your connection and try again.'));
    } finally {
      setPending(false);
    }
  }

  const confirmation = {
    created: 'Your feedback was submitted.',
    commented: 'Your feedback was added to an existing issue.',
    duplicate: 'This feedback is already on an existing issue.',
  };
  return (
    <AccountDialog title={title} description="Your feedback will be posted to the Fieldbook repository on GitHub. Leave out personal information."
      busy={pending} onCancel={close}>
      {result ? <>
        <Banner tone="success">
          <span role="status">{confirmation[result.status]}</span>{' '}
          <a href={result.url} target="_blank" rel="noreferrer">View issue #{result.number} <ArrowUpRight size={14} aria-hidden="true" /></a>
        </Banner>
        <div className="dialog-actions"><button type="button" className="button button-primary" onClick={close} autoFocus>Done</button></div>
      </> : (
        <form className="form-stack" onSubmit={submit}>
          {contextTitle && <p className="field-hint">{contextTitle}</p>}
          <div className="field">
            <label htmlFor={summaryId}>{summaryLabel}</label>
            <input className="text-input" id={summaryId} name="summary" required maxLength={feedbackLimits.summary} readOnly={pending} />
          </div>
          <div className="field">
            <label htmlFor={commentId}>Details</label>
            <p className="field-hint" id={commentId + '-hint'}>{detailsHint}</p>
            <textarea className="textarea" id={commentId} name="comment" aria-describedby={commentId + '-hint'}
              rows={4} required maxLength={feedbackLimits.comment} readOnly={pending} />
          </div>
          {error && <Banner tone="error">{error}</Banner>}
          <div className="dialog-actions">
            <button type="button" className="button" onClick={close} disabled={pending}>Cancel</button>
            <button type="submit" className="button button-primary" disabled={pending}>
              {pending ? 'Submitting…' : 'Submit feedback'}
            </button>
          </div>
        </form>
      )}
    </AccountDialog>
  );
}

export default function FeedbackButton({ platform, course, lesson }) {
  const [open, setOpen] = useState(false);
  const { accountId, api, configuration } = platform;
  if (!accountId || !configuration?.feedbackEnabled) return null;
  const target = lesson ? { kind: 'lesson-error', courseId: course.id, lessonId: lesson.id }
    : course ? { kind: 'course-topic', courseId: course.id }
    : { kind: 'course-request' };
  const { title, Icon } = feedbackCopy[target.kind];

  return <>
    <button type="button" className="button" aria-haspopup="dialog" onClick={() => setOpen(true)}>
      <Icon size={16} aria-hidden="true" />{title}
    </button>
    {open && <FeedbackDialog api={api} accountId={accountId} target={target}
      contextTitle={lesson?.title ?? course?.title} close={() => setOpen(false)} />}
  </>;
}
