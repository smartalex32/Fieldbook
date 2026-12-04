import React from 'react';
import { useLearnerSession } from '../../learning-store/LearnerSession.jsx';
import { domainReadiness } from './labs/readiness.js';

export default function Readiness({ completed }) {
  const browser = useLearnerSession();
  const { domains, attempt } = domainReadiness(browser, completed);
  return (
    <section className="content-section">
      <h2>Domain readiness</h2>
      <p>Review objective coverage and your latest raw practice scores. These indicators support study planning.</p>
      {attempt && <p>Latest {attempt.timed ? 'timed' : 'untimed'} practice · {attempt.date} · {attempt.unanswered} unanswered</p>}
      <dl className="reference-list">
        {domains.map(({ number, title, weight, lessons, studied, next, practice }) => (
          <div key={number}>
            <dt>{title} · {weight}% of the blueprint</dt>
            <dd>
              <p>{studied} of {lessons} objective lessons completed</p>
              <p>{practice ? practice.score + ' of ' + practice.total + ' correct on latest practice' : 'Practice result pending'}</p>
              {next && <a href={'#course/security-plus/' + next.id}>Study objective {next.number}</a>}
            </dd>
          </div>
        ))}
      </dl>
      <a className="button" href="#course/security-plus/practice-exam">Open the practice exam</a>
    </section>
  );
}
