import React, { useEffect, useRef, useState } from 'react';
import { Download, LogOut, Upload } from 'lucide-react';
import { exportProgress } from '../../learning-store/guest.js';
import { AccountSync, useAccountSignOut } from './AccountControl.jsx';
import { AccountDialog, Banner } from './feedback.jsx';
import { announceAccount, hasGuestProgress, ImportReview, readProgressFile, requestGuestImport } from './GuestImport.jsx';
import { LearningInterests, ThemeSettings } from './Preferences.jsx';
import { accountError, providerLabel, signInHref } from './session.js';

const sections = {
  profile: 'Profile',
  preferences: 'Preferences',
  interests: 'Learning interests',
  data: 'Your learning data',
  danger: 'Reset or delete',
};

export function AccountPage({ platform, catalog }) {
  const { accountId } = platform;
  return <AccountSettings key={accountId ? 'account:' + accountId : 'guest'} platform={platform} catalog={catalog} />;
}

function AccountSettings({ platform, catalog }) {
  const { profile, configuration, accountStore, view } = platform;
  const signOut = useAccountSignOut(platform);
  const menuIds = profile ? Object.keys(sections) : ['preferences', 'interests', 'data'];
  const ready = accountStore && view.sync !== 'loading';

  return (
    <>
      <nav className="lesson-breadcrumb" aria-label="Breadcrumb">
        <a href="#learning">My learning</a><span aria-hidden="true">/</span>Account
      </nav>
      <header className="page-heading">
        <h1>Account &amp; preferences</h1>
        <p>Manage how Fieldbook personalizes suggestions and where your learning records live.</p>
      </header>
      <div className="page-layout">
        <div>
          {profile && (
            <Section name="profile">
              <dl className="overview-facts settings-facts">
                <div><dt>Name</dt><dd>{profile.user.name || '—'}</dd></div>
                <div><dt>Email</dt><dd>{profile.user.email}</dd></div>
                <div><dt>Signed in with</dt><dd>{providerLabel(configuration)}</dd></div>
              </dl>
              <p className="field-hint">Manage your name and email with your sign-in provider.</p>
            </Section>
          )}
          <Section name="preferences"><ThemeSettings /></Section>
          <Section name="interests"><LearningInterests platform={platform} catalog={catalog} /></Section>
          <Section name="data"><LearningData platform={platform} catalog={catalog} ready={ready} /></Section>
          {profile && <Section name="danger"><DangerSettings platform={platform} ready={ready} /></Section>}
        </div>
        <aside>
          <nav className="surface-panel" aria-label="On this page">
            <p className="panel-title">On this page</p>
            <ul className="overview-links toc-links">
              {menuIds.map(id => (
                <li key={id}>
                  <button type="button" className="account-toc-button" onClick={() => document.getElementById('account-' + id)?.focus()}>
                    {sections[id]}
                  </button>
                </li>
              ))}
            </ul>
            {signOut.error && <Banner tone="error">{signOut.error}</Banner>}
            {profile && (
              <button type="button" className="button" onClick={signOut.start} disabled={!accountStore || signOut.busy}>
                <LogOut size={16} aria-hidden="true" />{signOut.busy ? 'Signing out…' : 'Sign out'}
              </button>
            )}
          </nav>
        </aside>
      </div>
      {signOut.dialog}
    </>
  );
}

function Section({ name, children }) {
  const id = 'account-' + name;
  return (
    <section className="content-section" aria-labelledby={id}>
      <h2 id={id} tabIndex={-1}>{sections[name]}</h2>
      {children}
    </section>
  );
}

function downloadJSON(data, fileName) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

function LearningData({ platform, catalog, ready }) {
  const { api, profile, accountId, configuration, guestView, view } = platform;
  const input = useRef(null);
  const exportRequest = useRef(null);
  const [file, setFile] = useState(null);
  const [reading, setReading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => () => exportRequest.current?.abort(), []);

  async function downloadAccount() {
    const abort = new AbortController();
    exportRequest.current = abort;
    setExporting(true);
    setError('');
    try {
      const data = await api.request('/api/me/export', { accountId, signal: abort.signal });
      if (!abort.signal.aborted) downloadJSON(data, 'fieldbook-account.json');
    } catch (failure) {
      if (!abort.signal.aborted) setError(accountError(failure, 'Fieldbook couldn’t download your account data. Try again.'));
    } finally {
      if (!abort.signal.aborted) setExporting(false);
    }
  }

  async function choose(event) {
    const selected = event.target.files[0];
    event.target.value = '';
    if (!selected) return;
    setReading(true);
    try {
      setFile(await readProgressFile(selected, catalog));
    } finally {
      setReading(false);
    }
  }

  return (
    <>
      {profile ? <AccountSync platform={platform} /> : (
        <Banner action={configuration?.providers.length > 0 && (
          <a className="button" href={signInHref('#account')}>Sign in</a>
        )}>
          <strong>Progress is saved in this browser only.</strong>
          {configuration?.providers.length > 0 && <p>Sign in to keep it across devices.</p>}
        </Banner>
      )}
      {error && <Banner tone="error">{error}</Banner>}
      <div className="settings-rows">
        {profile && (
          <SettingsRow title="Download my data"
            description="A JSON file with your profile, progress, practice history, saved paths, suggestions and preferences.">
            <button type="button" className="button" disabled={exporting} onClick={() => void downloadAccount()}>
              <Download size={16} aria-hidden="true" />{exporting ? 'Downloading…' : 'Download'}
            </button>
          </SettingsRow>
        )}
        <SettingsRow title="Export a progress file"
          description="Download lesson completion, resume locations and latest practice results for import into Fieldbook.">
          <button type="button" className="button" disabled={Boolean(profile && !ready)}
            onClick={() => downloadJSON(exportProgress(view, window.location.origin), 'fieldbook-progress.json')}>
            <Download size={16} aria-hidden="true" />Export progress
          </button>
        </SettingsRow>
        <SettingsRow title="Import a progress file" description="Choose a Fieldbook progress file to review before merging it.">
          <button type="button" className="button" disabled={reading || Boolean(profile && !ready)}
            onClick={() => input.current.click()}>
            <Upload size={16} aria-hidden="true" />Choose file…
          </button>
          <input type="file" ref={input} hidden accept=".json,application/json" aria-label="Choose a progress file" onChange={choose} />
        </SettingsRow>
        {profile && hasGuestProgress(guestView) && (
          <SettingsRow title="Guest progress on this browser" description="Review the learning records saved before signing in.">
            <button type="button" className="button" disabled={!ready} onClick={requestGuestImport}>Review import…</button>
          </SettingsRow>
        )}
      </div>
      {file && <ImportReview source={file} platform={platform} onClose={() => setFile(null)} />}
    </>
  );
}

function SettingsRow({ title, description, children }) {
  return (
    <div className="settings-row">
      <div><strong>{title}</strong><p>{description}</p></div>
      {children}
    </div>
  );
}

function DangerSettings({ platform, ready }) {
  const [action, setAction] = useState(null);
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const deleting = action === 'delete';

  function choose(next) {
    setConfirm('');
    setError('');
    setAction(next);
  }

  async function apply(event) {
    event.preventDefault();
    if (busy || (deleting && confirm !== 'delete')) return;
    setError('');
    setBusy(true);
    try {
      if (deleting) {
        await platform.api.request('/api/me', {
          method: 'DELETE', accountId: platform.accountId, body: { confirm },
        });
        platform.forgetAccount();
        announceAccount('Your account was deleted.');
        window.location.hash = '#courses';
      } else {
        await platform.accountStore.reset({ scope: 'all' });
        announceAccount('Lesson completion and resume locations were reset.', platform.accountId);
      }
      setAction(null);
    } catch (failure) {
      setError(accountError(failure, deleting
        ? 'Fieldbook couldn’t delete your account. Try again.'
        : 'Fieldbook couldn’t reset your progress. Try again.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="settings-rows danger">
        <SettingsRow title="Reset all progress" description="Clears lesson completion and resume locations across devices.
          Practice attempt history and saved paths are kept.">
          <button type="button" className="button button-danger" disabled={!ready}
            onClick={() => choose('reset')}>Reset progress…</button>
        </SettingsRow>
        <SettingsRow title="Delete account" description="Permanently removes your account, learning records and path suggestions from Fieldbook.">
          <button type="button" className="button button-danger" onClick={() => choose('delete')}>Delete account…</button>
        </SettingsRow>
      </div>
      {action && (
        <AccountDialog alert title={deleting ? 'Delete your Fieldbook account?' : 'Reset all progress?'}
          description={deleting
            ? 'Your account, learning records and suggestions will be permanently removed. You’ll be signed out on all devices.'
            : 'This clears lesson completion and resume locations for every course across devices. Practice history and saved paths are kept.'}
          onCancel={() => setAction(null)} busy={busy}>
          <form className="form-stack" onSubmit={apply}>
            {error && <Banner tone="error">{error}</Banner>}
            {deleting && (
              <label className="field">
                <span className="field-label">Type <code>delete</code> to confirm</span>
                <input className="text-input" value={confirm} onChange={event => setConfirm(event.target.value)}
                  autoComplete="off" autoCapitalize="none" spellCheck={false} disabled={busy} />
              </label>
            )}
            <div className="dialog-actions">
              <button type="button" className="button" disabled={busy} onClick={() => setAction(null)}>Cancel</button>
              <button type="submit" className="button button-danger"
                disabled={busy || (deleting && confirm !== 'delete')} aria-busy={busy}>
                {busy ? (deleting ? 'Deleting…' : 'Resetting…') : (deleting ? 'Delete account' : 'Reset progress')}
              </button>
            </div>
          </form>
        </AccountDialog>
      )}
    </>
  );
}
