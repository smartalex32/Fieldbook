import React, { useState } from 'react';
import { Pencil, TriangleAlert } from 'lucide-react';
import { AdminError, Confirmation, Empty, Loading, Status, ViewTabs, useAdminAction, useAdminData } from './components.jsx';
import { pathHref, shortDate, suggestionsApi, suggestionsHash, suggestionTabs } from './data.js';

function suggestionHref(status, id) {
  return suggestionsHash + (id ? '/' + encodeURIComponent(id) : '') + (status === 'open' ? '' : '?status=' + status);
}

export function Suggestions({ request, catalog, route, notify }) {
  const { data, error, reload } = useAdminData(request, suggestionsApi);
  const action = useAdminAction(request);
  const [dismiss, setDismiss] = useState(false);
  if (error) return <AdminError error={error} retry={reload} />;
  if (!data) return <Loading />;

  const all = data.suggestions;
  const selected = route.id ? all.find(item => item.id === route.id) : null;
  const filter = route.query?.get('status');
  const status = selected?.status ?? (suggestionTabs.some(([key]) => key === filter) ? filter : 'open');
  const rows = all.filter(item => item.status === status);
  const detail = selected ?? rows[0];

  function review(method) {
    action.run(send => send(suggestionsApi + '/' + encodeURIComponent(detail.id) + '/' + method, { method: 'POST' }),
      result => {
        setDismiss(false);
        if (method === 'convert') {
          notify(result.unknownCourseIds?.length ? 'Draft created with the available courses.' : 'Draft created from suggestion.');
          window.location.hash = pathHref(result.id);
        } else {
          notify('Suggestion dismissed.');
          window.location.hash = suggestionHref('open');
          reload();
        }
      },
      error => {
        setDismiss(false);
        action.setError(error);
        if (error.status === 409) reload();
      },
    );
  }

  return (
    <>
      <header className="page-heading">
        <h1>Path suggestions</h1><p>Review suggestions from learners and turn them into drafts.</p>
      </header>
      <ViewTabs label="Suggestion status" tabs={suggestionTabs} status={status} rows={all} href={suggestionHref} />
      {action.error && <AdminError error={action.error} />}
      {route.id && !selected
        ? <Empty title="Suggestion not found"><a href={suggestionHref(status)}>Back to suggestions</a></Empty>
        : detail
          ? (
            <div className="editor-layout admin-suggestions" data-detail={Boolean(selected)}>
              <ul className="resume-list suggestion-list" aria-label={suggestionTabs.find(([key]) => key === status)[1] + ' suggestions'}>
                {rows.map(item => {
                  const unavailable = item.courseIds.filter(id => !catalog.coursesById.has(id)).length;
                  return (
                    <li key={item.id}>
                      <a className="resume-entry" href={suggestionHref(status, item.id)} aria-current={item.id === detail.id || undefined}>
                        <span><strong>{item.name}</strong><small>{item.courseIds.length} courses · {shortDate(item.createdAt)}
                          {unavailable > 0 && ' · ' + unavailable + ' unavailable'}</small></span>
                        <Status status={item.status} />
                      </a>
                    </li>
                  );
                })}
              </ul>
              <article className="surface-panel admin-suggestion-detail" aria-labelledby="admin-suggestion-title">
                {selected && <a className="course-back admin-suggestion-back" href={suggestionHref(status)}>Back to suggestions</a>}
                <h2 id="admin-suggestion-title" className="suggestion-title">{detail.name}</h2>
                {detail.description && <p className="panel-text">“{detail.description}”</p>}
                <h3 className="panel-title">Proposed order</h3>
                <ol className="suggestion-order">
                  {detail.courseIds.map(id => (
                    <li key={id}>{catalog.coursesById.get(id)?.title ?? (
                      <span className="field-error"><TriangleAlert size={14} aria-hidden="true" />Unavailable course ({id})</span>
                    )}</li>
                  ))}
                </ol>
                <p className="field-hint">Sent on {shortDate(detail.createdAt)}. Suggestions are shown without submitter details.</p>
                {detail.status === 'open' && (
                  <div className="button-row">
                    <button type="button" className="button button-primary" onClick={() => review('convert')} disabled={action.busy}>
                      <Pencil size={16} aria-hidden="true" />{action.busy && !dismiss ? 'Creating draft…' : 'Create draft from this'}
                    </button>
                    <button type="button" className="button" disabled={action.busy} onClick={() => setDismiss(true)}>Dismiss</button>
                  </div>
                )}
                {detail.status === 'converted' && detail.convertedPathId && <a href={pathHref(detail.convertedPathId)}>View path</a>}
              </article>
            </div>
          )
          : <Empty title="No suggestions in this view"><p>Suggestions with this status will appear here.</p></Empty>}
      {dismiss && (
        <Confirmation danger title={'Dismiss “' + detail.name + '”?'}
          description="The learner will see that their suggestion is closed."
          confirmText="Dismiss suggestion" onConfirm={() => review('dismiss')} onCancel={() => setDismiss(false)} busy={action.busy} />
      )}
    </>
  );
}
