import React, { useId, useLayoutEffect, useRef, useState } from 'react';
import { Archive, ArrowLeft, Check, CircleAlert, Copy, Download, Eye, RotateCcw } from 'lucide-react';
import { AccessDenied, AdminError, ArchiveConfirmation, Banner, Confirmation, FieldError, Loading, Status, useAdminAction, useAdminData } from './components.jsx';
import { CoursePicker } from '../CoursePicker.jsx';
import { CourseOrder } from './Courses.jsx';
import { copyEditedDraft, draftFields, editorErrors, exportPaths, pathEndpoint, pathHref, pathsApi, pathsHash, publishChecks, shortTime, slugFromName } from './data.js';

function useEditorNavigation(dirty, busy) {
  const accepted = useRef(window.location.hash);
  const approved = useRef(null);
  const [destination, setDestination] = useState(null);

  useLayoutEffect(() => {
    function onClick(event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target.closest?.('a[href^="#"]:not([target])');
      if (!anchor || anchor.hash === accepted.current || anchor.hash === '#main-content') return;
      if (!dirty && !busy) return;
      event.preventDefault();
      if (!busy) setDestination(anchor.hash);
    }

    function onHashChange(event) {
      const next = window.location.hash;
      if ((!dirty && !busy) || approved.current === next) {
        accepted.current = next;
        approved.current = null;
        return;
      }
      if (next === accepted.current) return;
      event.stopImmediatePropagation();
      window.history.replaceState(window.history.state, '', accepted.current);
      if (!busy) setDestination(next);
    }

    function onBeforeUnload(event) {
      if (dirty) {
        event.preventDefault();
        event.returnValue = '';
      }
    }

    document.addEventListener('click', onClick, true);
    window.addEventListener('hashchange', onHashChange, true);
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('hashchange', onHashChange, true);
      window.removeEventListener('beforeunload', onBeforeUnload);
    };
  }, [dirty, busy]);

  function go(hash) {
    if (hash === window.location.hash) return;
    approved.current = hash;
    window.location.hash = hash;
  }

  return { destination, stay: () => setDestination(null), go };
}

function Details({ fields, errors, update, published, disabled }) {
  const id = useId();
  return (
    <section className="surface-panel" aria-labelledby={id + '-heading'}>
      <h2 className="panel-title" id={id + '-heading'}>Details</h2>
      <div className="field">
        <label htmlFor={id + '-name'}>Name</label>
        <input className="text-input" id={id + '-name'} value={fields.name} maxLength={120} aria-required="true"
          disabled={disabled} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? id + '-name-error' : undefined}
          onChange={event => update('name', event.target.value)} />
        <FieldError id={id + '-name-error'}>{errors.name}</FieldError>
      </div>
      <div className="field">
        <label htmlFor={id + '-slug'}>URL</label>
        <div className="input-prefix"><span aria-hidden="true">#path/</span>
          <input className="text-input" id={id + '-slug'} value={fields.slug} maxLength={160} aria-required="true"
            disabled={disabled} aria-invalid={Boolean(errors.slug)} autoCapitalize="none" spellCheck={false}
            aria-describedby={id + '-slug-hint' + (errors.slug ? ' ' + id + '-slug-error' : '')}
            onChange={event => update('slug', event.target.value)} />
        </div>
        <p className="field-hint" id={id + '-slug-hint'}>
          Lowercase letters, numbers and hyphens.{published && ' Changing a published URL breaks shared links.'}
        </p>
        <FieldError id={id + '-slug-error'}>{errors.slug}</FieldError>
      </div>
      <div className="field">
        <label htmlFor={id + '-description'}>Description</label>
        <textarea className="textarea" id={id + '-description'} value={fields.description} maxLength={4000}
          disabled={disabled} aria-invalid={Boolean(errors.description)}
          aria-describedby={id + '-description-count' + (errors.description ? ' ' + id + '-description-error' : '')}
          onChange={event => update('description', event.target.value)} />
        <p className="field-hint num" id={id + '-description-count'}>{fields.description.length} / 4000</p>
        <FieldError id={id + '-description-error'}>{errors.description}</FieldError>
      </div>
    </section>
  );
}

function Editor({ initialPath, request, catalog, notify }) {
  const [saved, setSaved] = useState(initialPath);
  const [fields, setFields] = useState(() => draftFields(initialPath ?? undefined));
  const [slugEdited, setSlugEdited] = useState(Boolean(initialPath));
  const [dialog, setDialog] = useState(null);
  const [conflict, setConflict] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const searchRef = useRef(null);
  const action = useAdminAction(request);
  const endpoint = saved && pathEndpoint(saved.id);
  const dirty = JSON.stringify(fields) !== JSON.stringify(draftFields(saved ?? undefined));
  const navigation = useEditorNavigation(dirty, action.busy);
  const published = saved?.status === 'published';
  const archived = saved?.status === 'archived';
  const unavailable = fields.courseIds.some(id => !catalog.coursesById.has(id));
  const checks = publishChecks(fields, catalog);
  const failed = action.error || conflict || Object.values(errors).some(Boolean);
  const saveState = saving ? 'Saving…' : failed ? 'Couldn’t save' : dirty ? 'Unsaved changes'
    : saved ? 'Saved ' + shortTime(saved.updatedAt) : 'New draft';

  function update(field, value) {
    if (field === 'slug') setSlugEdited(true);
    setFields(current => ({
      ...current, [field]: value,
      ...(field === 'name' && !slugEdited ? { slug: slugFromName(value) } : {}),
    }));
    setErrors(current => ({
      ...current, [field]: undefined,
      ...(field === 'name' && !slugEdited ? { slug: undefined } : {}),
    }));
    if (action.error) action.setError(null);
  }

  function adopt(path) {
    setSaved(path);
    setFields(draftFields(path));
    setSlugEdited(true);
  }

  function handleError(error) {
    setDialog(null);
    if (error.code === 'version_conflict') {
      setConflict(error.details ?? {});
      return;
    }
    const issues = editorErrors(error);
    if (Object.keys(issues).length) setErrors(issues);
    else action.setError(error);
  }

  function save(publish) {
    setErrors({});
    setSaving(true);
    action.run(async (send, signal) => {
      let path = saved;
      if (!path || dirty) {
        path = await send(endpoint ?? pathsApi, {
          method: endpoint ? 'PUT' : 'POST',
          body: endpoint ? { ...fields, version: saved.version } : fields,
        });
      }
      if (publish && path.status === 'draft' && !signal.aborted) {
        // A draft write can succeed even if publication fails. Use its new version for subsequent edits.
        adopt(path);
        path = await send(pathEndpoint(path.id) + '/publish', { method: 'POST', body: { version: path.version } });
      }
      return path;
    }, path => {
      setSaving(false);
      adopt(path);
      setDialog(null);
      notify(publish ? (published ? 'Published path updated.' : 'Path published. It’s live in Learning paths.')
        : archived ? 'Archived path saved.' : 'Draft saved.');
      navigation.go(pathHref(path.id));
    }, error => {
      setSaving(false);
      handleError(error);
    });
  }

  function transition(method) {
    action.run(send => send(endpoint + '/' + method, { method: 'POST', body: { version: saved.version } }),
      path => {
        adopt(path);
        setDialog(null);
        notify(method === 'archive' ? 'Path archived.' : 'Path restored as a draft.');
      }, handleError);
  }

  function loadLatest() {
    action.run(send => send(endpoint), path => {
      adopt(path);
      setConflict(null);
      setErrors({});
      notify('Latest version loaded.');
    });
  }

  function copyMine() {
    action.run(send => copyEditedDraft(send, fields, catalog.coursesById), path => {
      notify('Your changes were saved as a draft copy.');
      navigation.go(pathHref(path.id));
    }, handleError);
  }

  if (action.error?.code === 'forbidden' || action.error?.code === 'account_changed') return <AccessDenied />;

  return (
    <>
      <header className="admin-header">
        <div className="admin-title">
          <a className="course-back" href={pathsHash}><ArrowLeft size={14} aria-hidden="true" />Paths</a>
          <h1>{saved?.name ?? 'New path'}</h1>
          <Status status={saved?.status ?? 'draft'} />
          <span className="save-state" role="status">{saveState}</span>
        </div>
        <div className="button-row">
          {saved && <a className="button" href={pathHref(saved.id) + '/preview'}><Eye size={16} aria-hidden="true" />Preview</a>}
          {!published && <button type="button" className="button" onClick={() => save(false)}
            disabled={action.busy || Boolean(conflict) || (!dirty && Boolean(saved))}>{archived ? 'Save changes' : 'Save draft'}</button>}
          {!archived && <button type="button" className="button button-primary" onClick={() => setDialog('publish')}
            disabled={action.busy || Boolean(conflict) || (published && !dirty)}>{published ? 'Publish changes…' : 'Publish…'}</button>}
        </div>
      </header>
      {conflict && (
        <Banner tone="error" title={conflict.updatedAt ? 'Someone else saved this path at ' + shortTime(conflict.updatedAt) + '.' : 'This path changed.'}
          actions={<>
            <button type="button" className="button" disabled={action.busy} onClick={loadLatest}>Load latest version</button>
            <button type="button" className="button" disabled={action.busy} onClick={copyMine}>Save mine as a copy</button>
          </>}>
          <p>Your changes weren’t saved. Load the latest version or keep your edits in a separate draft.</p>
        </Banner>
      )}
      {action.error && <AdminError error={action.error} />}
      <div className="editor-layout spaced">
        <div className="form-stack">
          <Details fields={fields} errors={errors} update={update} published={published} disabled={action.busy} />
          <CourseOrder coursesById={catalog.coursesById} courseIds={fields.courseIds}
            onChange={ids => update('courseIds', ids)} searchRef={searchRef}
            error={errors.courseIds} unavailable={unavailable} disabled={action.busy} />
          {saved && (
            <details className="surface-panel lesson-disclosure" aria-label="More actions">
              <summary>More actions</summary>
              <div className="button-row spaced">
                <button type="button" className="button" disabled={action.busy} onClick={() => {
                  if (dirty) setDialog('duplicate');
                  else duplicate();
                }}><Copy size={16} aria-hidden="true" />Duplicate</button>
                <button type="button" className="button" disabled={action.busy}
                  onClick={() => action.run(send => exportPaths(send, saved))}><Download size={16} aria-hidden="true" />Export JSON</button>
                {archived
                  ? <button type="button" className="button" disabled={action.busy || dirty || Boolean(conflict)}
                    onClick={() => transition('unarchive')}><RotateCcw size={16} aria-hidden="true" />Restore to draft</button>
                  : <button type="button" className="button button-danger" disabled={action.busy || dirty || Boolean(conflict)}
                    onClick={() => setDialog('archive')}><Archive size={16} aria-hidden="true" />Archive…</button>}
              </div>
            </details>
          )}
        </div>
        <CoursePicker catalog={catalog} courseIds={fields.courseIds} searchRef={searchRef}
          onAdd={id => update('courseIds', [...fields.courseIds, id])} disabled={action.busy} />
      </div>
      {dialog === 'publish' && !navigation.destination && (
        <Confirmation title={published ? 'Publish changes to “' + saved.name + '”?' : fields.name.trim()
          ? 'Publish “' + fields.name.trim() + '”?' : 'Publish path?'}
          description={published ? 'These changes will go live in Learning paths.' : 'This path will appear in Learning paths. Existing course progress counts immediately.'}
          confirmText={published ? 'Publish changes' : 'Publish path'} busy={action.busy} disabled={checks.some(([, issue]) => issue)}
          onConfirm={() => save(true)} onCancel={() => setDialog(null)}>
          <ul className="reason-list">
            {checks.map(([label, issue]) => (
              <li key={label} className={issue ? 'field-error' : undefined}>
                {issue ? <CircleAlert size={14} aria-hidden="true" /> : <Check size={14} aria-hidden="true" />}{issue || label}
              </li>
            ))}
          </ul>
        </Confirmation>
      )}
      {dialog === 'archive' && !navigation.destination && <ArchiveConfirmation path={saved}
        busy={action.busy} onCancel={() => setDialog(null)} onConfirm={() => transition('archive')} />}
      {dialog === 'duplicate' && !navigation.destination && (
        <Confirmation danger title="Duplicate the saved path?" description="The draft copy will use the saved version. Your unsaved edits will be discarded."
          confirmText="Duplicate saved path" busy={action.busy} onCancel={() => setDialog(null)} onConfirm={duplicate} />
      )}
      {navigation.destination && (
        <Confirmation danger title="Discard unsaved changes?" description="Your edits will be lost if you leave this page."
          confirmText="Discard changes" cancelText="Keep editing" onCancel={navigation.stay}
          onConfirm={() => navigation.go(navigation.destination)} />
      )}
    </>
  );

  function duplicate() {
    action.run(send => send(endpoint + '/duplicate', { method: 'POST' }), copy => {
      setDialog(null);
      notify('Draft copy created.');
      navigation.go(pathHref(copy.id));
    }, handleError);
  }
}

export function PathEditor({ request, catalog, route, notify }) {
  const isNew = !route.id || route.id === 'new';
  const { data, error, reload } = useAdminData(request, isNew ? null : pathEndpoint(route.id));
  if (error) return <AdminError error={error} retry={reload} />;
  if (!isNew && !data) return <Loading />;
  return <Editor initialPath={data ?? null} request={request} catalog={catalog} notify={notify} />;
}
