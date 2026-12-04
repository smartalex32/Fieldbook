import React, { useEffect, useRef, useState } from 'react';
import { Archive, Copy, Download, Pencil, Plus, RotateCcw, TriangleAlert, Upload } from 'lucide-react';
import { AdminError, ArchiveConfirmation, Banner, Confirmation, Empty, Loading, ViewTabs, useAdminAction, useAdminData } from './components.jsx';
import { exportPaths, importReview, parseImport, pathEndpoint, pathHref, pathsApi, pathsHash, pathTabs, shortDate } from './data.js';

function sourceLabel(path) {
  if (path.origin === 'seed') return path.version > 1 ? 'Seeded, edited' : 'Seeded';
  return { import: 'Imported', suggestion: 'Suggestion', admin: 'Created here' }[path.origin];
}

export function PathList({ request, catalog, route, notify }) {
  const { data, error, reload } = useAdminData(request, pathsApi);
  const action = useAdminAction(request);
  const [dialog, setDialog] = useState(null);
  const [showWarnings, setShowWarnings] = useState(false);
  const fileInput = useRef(null);
  const transfer = useRef(null);
  const filter = route.query?.get('status');
  const status = pathTabs.some(([key]) => key === filter) ? filter : 'published';
  const label = status === 'draft' ? 'Draft' : pathTabs.find(([key]) => key === status)[1];
  const showTransfer = route.query?.has('transfer') || route.query?.get('section') === 'transfer';

  useEffect(() => {
    if (data && showTransfer) transfer.current?.scrollIntoView();
  }, [data, showTransfer]);

  if (error) return <AdminError error={error} retry={reload} />;
  if (!data) return <Loading />;

  const all = data.paths;
  const rows = all.filter(path => path.status === status);
  const unavailable = all.filter(path => path.unavailableCourseIds.length);
  const review = dialog?.importData ? importReview(dialog.importData.paths, all, catalog.coursesById) : [];
  const hasUnavailable = review.some(item => item.unavailable.length);

  function changePath(path, method, message) {
    action.run(
      send => send(pathEndpoint(path.id) + '/' + method, {
        method: 'POST',
        ...(method === 'duplicate' ? {} : { body: { version: path.version } }),
      }),
      result => {
        setDialog(null);
        notify(message);
        if (method === 'duplicate') window.location.hash = pathHref(result.id);
        else reload();
      },
      error => {
        setDialog(null);
        action.setError(error);
        if (error.code === 'version_conflict') reload();
      },
    );
  }

  function chooseFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    action.run(async () => {
      if (file.size > 4 * 1024 * 1024) throw new Error('Choose a JSON file smaller than 4 MB.');
      return parseImport(await file.text());
    }, importData => setDialog({ importData }));
  }

  function commitImport() {
    action.run(send => send(pathsApi + '/import', { method: 'POST', body: dialog.importData }),
      ({ results }) => {
        setDialog(null);
        const renamed = results.filter(({ path }, index) => path.slug !== dialog.importData.paths[index].slug);
        const summary = results.length === 1 ? 'Imported 1 draft.' : 'Imported ' + results.length + ' drafts.';
        notify(summary + (renamed.length ? ' ' + renamed.length + (renamed.length === 1 ? ' URL was' : ' URLs were') + ' renamed.' : ''));
        window.location.hash = pathsHash + '?status=draft';
        reload();
      },
      error => {
        setDialog(null);
        action.setError(error);
      },
    );
  }

  return (
    <>
      <header className="page-heading admin-list-heading">
        <h1>Learning paths</h1><p>Create and publish paths for this Fieldbook.</p>
      </header>
      <div className="path-toolbar">
        <ViewTabs label="Path status" tabs={pathTabs} status={status} rows={all}
          href={key => key === 'published' ? pathsHash : pathsHash + '?status=' + key} />
        <div className="button-row">
          <button type="button" className="button" disabled={action.busy} onClick={() => fileInput.current.click()}>
            <Upload size={16} aria-hidden="true" />Import JSON
          </button>
          <a className="button button-primary" href={pathHref('new')}><Plus size={16} aria-hidden="true" />New path</a>
          <input type="file" ref={fileInput} hidden accept=".json,application/json" onChange={chooseFile} aria-label="Path JSON file" />
        </div>
      </div>
      {action.error && <AdminError error={action.error} />}
      {unavailable.length > 0 && (
        <Banner tone="warning" title={unavailable.length === 1
          ? '1 path references unavailable courses.' : unavailable.length + ' paths reference unavailable courses.'}
          actions={unavailable.length === 1
            ? <a className="button" href={pathHref(unavailable[0].id)}>Review</a>
            : <button type="button" className="button" aria-expanded={showWarnings} aria-controls="admin-path-warnings"
              onClick={() => setShowWarnings(value => !value)}>Review</button>}>
          {unavailable.length > 1 && (
            <ul hidden={!showWarnings} id="admin-path-warnings">
              {unavailable.map(path => <li key={path.id}><a href={pathHref(path.id)}>{path.name}</a></li>)}
            </ul>
          )}
          <p>Edit these paths to remove or replace the missing courses.</p>
        </Banner>
      )}
      {rows.length === 0
        ? <Empty title={'No ' + status + ' paths'}><p>Paths with this status will appear here.</p></Empty>
        : (
          <div className="table-wrap spaced admin-path-table">
            <table className="data-table stack" role="table">
              <caption className="visually-hidden">{label} learning paths</caption>
              <thead><tr><th scope="col">Path</th><th scope="col">Courses</th><th scope="col">Updated</th>
                <th scope="col">Source</th><th scope="col"><span className="visually-hidden">Actions</span></th></tr></thead>
              <tbody>
                {rows.map(path => {
                  const missing = path.unavailableCourseIds.length;
                  return (
                    <tr key={path.id} role="row">
                      <td role="cell">
                        <a href={pathHref(path.id)}>{path.name}</a>
                        {missing > 0 && <span className="status" data-state="warning"><TriangleAlert size={12} aria-hidden="true" />
                          {missing} unavailable {missing === 1 ? 'course' : 'courses'}</span>}
                        <small>#path/{path.slug}</small>
                      </td>
                      <td role="cell" className="num" data-label="Courses">{path.courseIds.length}</td>
                      <td role="cell" data-label="Updated"><time dateTime={path.updatedAt}>{shortDate(path.updatedAt)}</time></td>
                      <td role="cell" data-label="Source">{sourceLabel(path)}</td>
                      <td role="cell" className="table-action-cell">
                        <div className="table-actions">
                          <a className="icon-button" href={pathHref(path.id)} aria-label={'Edit ' + path.name}><Pencil size={16} aria-hidden="true" /></a>
                          <button type="button" className="icon-button" disabled={action.busy} aria-label={'Duplicate ' + path.name}
                            onClick={() => changePath(path, 'duplicate', 'Draft copy created.')}><Copy size={16} aria-hidden="true" /></button>
                          <button type="button" className="icon-button" disabled={action.busy} aria-label={'Export ' + path.name + ' as JSON'}
                            onClick={() => action.run(send => exportPaths(send, path))}><Download size={16} aria-hidden="true" /></button>
                          {path.status === 'archived'
                            ? <button type="button" className="icon-button" disabled={action.busy} aria-label={'Restore ' + path.name}
                              onClick={() => changePath(path, 'unarchive', 'Path restored as a draft.')}><RotateCcw size={16} aria-hidden="true" /></button>
                            : <button type="button" className="icon-button" disabled={action.busy} aria-label={'Archive ' + path.name}
                              onClick={() => setDialog({ path })}><Archive size={16} aria-hidden="true" /></button>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      <section className="content-section" aria-labelledby="admin-transfer-title" id="transfer" ref={transfer}>
        <h2 id="admin-transfer-title">Import &amp; export</h2>
        <div className="settings-rows">
          <div className="settings-row"><div><strong>Export all paths</strong><p>Download path definitions as JSON.</p></div>
            <button type="button" className="button" disabled={action.busy || !all.length} onClick={() => action.run(send => exportPaths(send))}>
              <Download size={16} aria-hidden="true" />Export JSON
            </button></div>
          <div className="settings-row"><div><strong>Import paths</strong><p>Review URL changes and unavailable courses before importing paths as drafts.</p></div>
            <button type="button" className="button" disabled={action.busy} onClick={() => fileInput.current.click()}>
              <Upload size={16} aria-hidden="true" />Choose file…
            </button></div>
        </div>
      </section>
      {dialog?.path && <ArchiveConfirmation path={dialog.path} busy={action.busy} onCancel={() => setDialog(null)}
        onConfirm={() => changePath(dialog.path, 'archive', 'Path archived.')} />}
      {dialog?.importData && (
        <Confirmation title="Review path import" description={hasUnavailable
          ? 'Remove the unavailable course IDs from the file and choose it again.'
          : 'All paths will be imported as drafts. URLs are confirmed when you import.'}
          confirmText="Import drafts" disabled={hasUnavailable} busy={action.busy} onCancel={() => setDialog(null)} onConfirm={commitImport}>
          <ul className="admin-import-list">
            {review.map(({ path, slug, unavailable }, index) => (
              <li key={index}>
                <strong>{path.name}</strong>
                <div>{path.slug === slug ? 'New' : 'URL in use. Will import as'} <code>{slug}</code></div>
                {unavailable.length > 0 && <p className="field-error">Unavailable courses: {unavailable.join(', ')}</p>}
              </li>
            ))}
          </ul>
        </Confirmation>
      )}
    </>
  );
}
