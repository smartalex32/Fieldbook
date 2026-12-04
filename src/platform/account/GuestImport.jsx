import React, { useCallback, useEffect, useState } from 'react';
import { History, LayoutGrid, UserRound } from 'lucide-react';
import { portableProgress } from '../../../shared/contracts/learning.ts';
import { progressKey } from '../../catalog.js';
import { learningRecordKey } from '../../learning.js';
import { exportProgress } from '../../learning-store/guest.js';
import { AccountDialog, AccountToast, Banner } from './feedback.jsx';
import { accountError } from './session.js';

const reviewEvent = 'fieldbook:review-guest-import';
const noticeEvent = 'fieldbook:account-notice';

export function requestGuestImport() {
  window.dispatchEvent(new Event(reviewEvent));
}

export function announceAccount(message, accountId) {
  window.dispatchEvent(new CustomEvent(noticeEvent, { detail: { message, accountId } }));
}

function total(groups, count) {
  return Object.values(groups).reduce((sum, group) => sum + count(group), 0);
}

function counts(progress) {
  return {
    lessons: total(progress.completion, lessons => new Set(lessons).size),
    courses: Object.values(progress.completion).filter(lessons => lessons.length).length,
    attempts: total(progress.latestScores, scores => Object.keys(scores).length),
    resume: Object.keys(progress.resume).length,
  };
}

export function hasGuestProgress(view) {
  return Boolean(view && (
    Object.values(view.progress).some(lessons => lessons.length)
    || Object.values(view.records).some(record => record.lastLesson || Object.keys(record.scores ?? {}).length)
  ));
}

function countLabel(count, singular, plural = singular + 's') {
  return count + ' ' + (count === 1 ? singular : plural);
}

function comparison(label, Icon, data) {
  return (
    <div>
      <dt><Icon size={14} aria-hidden="true" />{label}</dt>
      <dd><b>{data.lessons}</b> {data.lessons === 1 ? 'lesson' : 'lessons'} completed in <b>{data.courses}</b> {data.courses === 1 ? 'course' : 'courses'}</dd>
      <dd><b>{data.attempts}</b> {data.attempts === 1 ? 'practice result' : 'practice results'}</dd>
      <dd><b>{data.resume}</b> {data.resume === 1 ? 'resume location' : 'resume locations'}</dd>
    </div>
  );
}

function cleanGuestRecords(platform, imported) {
  platform.guest.reload();
  const current = exportProgress(platform.guest.getSnapshot());
  const fields = ['completion', 'resume', 'latestScores'];
  if (fields.some(key => JSON.stringify(imported[key]) !== JSON.stringify(current[key]))) return false;

  try {
    for (const key of ['radar-fieldbook-progress', progressKey, learningRecordKey]) localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  } finally {
    platform.guest.reload();
  }
}

export function ImportReview({ platform, source, onClose }) {
  const { accountStore, guest, profile, view } = platform;
  const [remove, setRemove] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const guestReview = !source.fileName;
  const target = profile ? accountStore : guest;
  const title = guestReview ? 'Add this browser’s progress to your account?' : 'Import progress from ' + source.fileName + '?';
  const description = profile
    ? 'Fieldbook merges these records into your account and keeps your existing learning records.'
    : 'Fieldbook merges these records with the learning records saved in this browser.';
  const sourceCounts = source.progress && counts(source.progress);
  const canImport = sourceCounts && target && view.sync !== 'loading';
  const invalid = !source.progress;

  function dismiss() {
    if (guestReview) platform.markMigrationSeen();
    onClose();
  }

  async function confirm() {
    if (!canImport || busy) return;
    setBusy(true);
    setError('');
    try {
      const before = counts(exportProgress(target.getSnapshot()));
      const report = await target.importProgress(source.progress);
      const after = counts(exportProgress(target.getSnapshot()));
      const lessons = report?.lessons.added ?? after.lessons - before.lessons;
      const attempts = report?.attempts.added ?? after.attempts - before.attempts;
      const ignored = report?.ignored.length ?? source.unavailable ?? 0;
      const skipped = ignored ? ' Skipped ' + countLabel(ignored, 'item') + ' that couldn’t be imported.' : '';
      let copy = '';
      if (guestReview) {
        platform.markMigrationSeen();
        if (remove && (ignored || !cleanGuestRecords(platform, source.progress))) {
          copy = ' The guest copy was kept. Review it before removing it from this browser.';
        }
      }

      announceAccount(
        'Imported ' + countLabel(lessons, 'lesson') + ' and ' + countLabel(attempts, 'practice result') + '.' + skipped + copy,
        platform.accountId ?? null,
      );
      onClose();
    } catch (failure) {
      setError(accountError(failure, 'Fieldbook couldn’t import this progress. Try again.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AccountDialog title={title} description={description} onCancel={dismiss} busy={busy}>
      {invalid && <Banner tone="error">This file isn’t a Fieldbook progress export.</Banner>}
      {error && <Banner tone="error">{error}</Banner>}
      {sourceCounts && (
        <>
          <dl className="compare">
            {comparison(guestReview ? 'This browser' : 'Selected file', LayoutGrid, sourceCounts)}
            {comparison(profile ? 'Your account' : 'This browser', UserRound, counts(exportProgress(view)))}
          </dl>
          {source.unavailable > 0 && (
            <Banner tone="warning">Records with courses or material unavailable on this site: {source.unavailable}.</Banner>
          )}
          <details className="lesson-disclosure import-detail">
            <summary>How Fieldbook merges records</summary>
            <ul className="reason-list">
              <li><History size={14} aria-hidden="true" /><span>Existing resume locations take precedence. Unavailable records may be skipped.</span></li>
            </ul>
          </details>
          {guestReview && (
            <label className="choice">
              <input type="checkbox" checked={remove} disabled={busy} onChange={event => setRemove(event.target.checked)} />
              <span>Remove the guest copy from this browser after importing<small>Recommended on shared computers.</small></span>
            </label>
          )}
        </>
      )}
      <div className="dialog-actions">
        <button type="button" className="button" disabled={busy} onClick={dismiss}>
          {invalid ? 'Close' : 'Not now'}
        </button>
        {!invalid && (
          <button type="button" className="button button-primary" disabled={!canImport || busy}
            aria-busy={busy} onClick={() => void confirm()}>
            {busy ? 'Importing…' : error ? 'Retry import' : 'Import progress'}
          </button>
        )}
      </div>
    </AccountDialog>
  );
}

export async function readProgressFile(file, catalog) {
  let progress = null;
  try {
    progress = portableProgress.parse(JSON.parse(await file.text()));
  } catch {
    return { fileName: file.name, progress };
  }
  const { coursesById } = catalog;
  let unavailable = 0;
  for (const [courseId, lessonIds] of Object.entries(progress.completion)) {
    const course = coursesById.get(courseId);
    unavailable += [...new Set(lessonIds)].filter(id => !course?.lessonsById.has(id)).length;
  }
  for (const [courseId, lessonId] of Object.entries(progress.resume)) {
    if (!coursesById.get(courseId)?.lessonsById.has(lessonId)) unavailable++;
  }
  for (const [courseId, scores] of Object.entries(progress.latestScores)) {
    const course = coursesById.get(courseId);
    unavailable += Object.keys(scores).filter(id => !course?.assessments.has(id)).length;
  }
  return { fileName: file.name, progress, unavailable };
}

export function GuestImport({ platform }) {
  const [notice, setNotice] = useState(null);
  const dismissToast = useCallback(() => setNotice(null), []);
  const accountId = platform.accountId ?? null;
  const visible = notice && (notice.accountId === undefined || notice.accountId === accountId);

  useEffect(() => {
    function notify(event) {
      const next = event.detail;
      if (next.accountId === undefined || next.accountId === accountId) setNotice(next);
    }
    window.addEventListener(noticeEvent, notify);
    return () => window.removeEventListener(noticeEvent, notify);
  }, [accountId]);

  useEffect(() => {
    setNotice(current => current && (current.accountId === undefined || current.accountId === accountId) ? current : null);
  }, [accountId]);

  return (
    <>
      {platform.accountId && <GuestMigration key={platform.accountId} platform={platform} />}
      <AccountToast message={visible ? notice.message : ''} onDismiss={dismissToast} />
    </>
  );
}

function GuestMigration({ platform }) {
  const [review, setReview] = useState(null);
  const [autoOffered, setAutoOffered] = useState(false);
  const { accountStore, guest, guestView } = platform;

  useEffect(() => {
    function openReview() {
      const current = guest.getSnapshot();
      if (accountStore && hasGuestProgress(current)) setReview({ progress: exportProgress(current, window.location.origin) });
    }
    window.addEventListener(reviewEvent, openReview);
    return () => window.removeEventListener(reviewEvent, openReview);
  }, [accountStore, guest]);

  useEffect(() => {
    if (autoOffered || !accountStore || platform.view.sync === 'loading' ||
        !hasGuestProgress(guestView) || platform.migrationSeen()) return;
    setAutoOffered(true);
    setReview({ progress: exportProgress(guestView, window.location.origin) });
  }, [accountStore, autoOffered, guestView, platform]);

  return review && <ImportReview platform={platform} source={review} onClose={() => setReview(null)} />;
}
